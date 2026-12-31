package main

import (
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

// routeOp is one operation of the server's route list.
type routeOp struct {
	Method      string
	Path        string // the pattern, with {placeholders}
	Summary     string
	Description string
	Permission  string
	Scope       string
	Part        string
	Params      []routeParam
	BodyFields  []string
}

// routeParam is one parameter of an operation.
type routeParam struct {
	Name        string
	In          string
	Required    bool
	Description string
}

// serverSpec is the route list of one server.
type serverSpec struct {
	Version string
	Routes  []routeOp
}

// The openapi.json parts the program reads.
type openapiDoc struct {
	Info struct {
		Version string `json:"version"`
	} `json:"info"`
	Paths map[string]map[string]openapiOp `json:"paths"`
}

type openapiOp struct {
	Summary     string         `json:"summary"`
	Description string         `json:"description"`
	Permission  string         `json:"x-holyarrs-permission"`
	Scope       string         `json:"x-holyarrs-scope"`
	Part        string         `json:"x-holyarrs-part"`
	Parameters  []openapiParam `json:"parameters"`
	RequestBody openapiBody    `json:"requestBody"`
}

type openapiParam struct {
	Name        string `json:"name"`
	In          string `json:"in"`
	Required    bool   `json:"required"`
	Description string `json:"description"`
}

type openapiBody struct {
	Content map[string]struct {
		Schema struct {
			Properties map[string]json.RawMessage `json:"properties"`
		} `json:"schema"`
	} `json:"content"`
}

// apiMethods are the operation names openapi.json uses.
var apiMethods = map[string]bool{
	"get": true, "put": true, "post": true, "delete": true,
	"patch": true, "head": true, "options": true,
}

// parseSpec turns the route list of a server into operations.
func parseSpec(b []byte) (*serverSpec, *cliError) {
	var doc openapiDoc
	if err := json.Unmarshal(b, &doc); err != nil {
		return nil, errf(exitFail, "The route list of the server is not readable JSON.")
	}
	s := &serverSpec{Version: doc.Info.Version}
	for path, ops := range doc.Paths {
		for method, op := range ops {
			if !apiMethods[method] {
				continue
			}
			r := routeOp{
				Method:      strings.ToUpper(method),
				Path:        path,
				Summary:     op.Summary,
				Description: op.Description,
				Permission:  op.Permission,
				Scope:       op.Scope,
				Part:        op.Part,
			}
			for _, p := range op.Parameters {
				r.Params = append(r.Params, routeParam{
					Name: p.Name, In: p.In, Required: p.Required, Description: p.Description,
				})
			}
			for _, media := range op.RequestBody.Content {
				for name := range media.Schema.Properties {
					r.BodyFields = append(r.BodyFields, name)
				}
			}
			sort.Strings(r.BodyFields)
			s.Routes = append(s.Routes, r)
		}
	}
	sort.Slice(s.Routes, func(i, j int) bool {
		if s.Routes[i].Path != s.Routes[j].Path {
			return s.Routes[i].Path < s.Routes[j].Path
		}
		return s.Routes[i].Method < s.Routes[j].Method
	})
	return s, nil
}

// loadSpec returns the route list of the server: the cache when it is fresh,
// else a fresh read that also writes the cache. allowStale lets a command
// fall back to the last good copy, but only when the server could not be
// reached or answered 5xx. A refused key or any other answer ends with its
// own exit code. The fallback says on standard error that the list is an
// old copy.
func loadSpec(c *client, cacheFile string, refresh, allowStale bool, stderr io.Writer) (*serverSpec, *cliError) {
	if !refresh {
		if s, ok := readCache(cacheFile, time.Hour); ok {
			return s, nil
		}
	}
	resp, cerr := c.do("GET", "/api/v1/openapi.json", nil)
	if cerr != nil {
		if allowStale && staleFallbackOK(cerr) {
			if s, ok := readCache(cacheFile, 0); ok {
				fmt.Fprintf(stderr, "The route list could not be read from the server. An old copy is used.\n")
				return s, nil
			}
		}
		return nil, cerr
	}
	s, cerr := parseSpec(resp.body)
	if cerr != nil {
		return nil, cerr
	}
	// Keep the last good copy. The cache holds no key: a key text is
	// scrubbed before it is written, and mode 0600 keeps the file for the
	// person alone. Field names stay as they are, because the route list
	// names parameters like key and hiding them would break the list.
	if err := os.MkdirAll(filepath.Dir(cacheFile), 0o700); err == nil {
		if f, err := os.OpenFile(cacheFile, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0o600); err == nil {
			_, _ = f.Write([]byte(scrubText(string(resp.body))))
			_ = f.Close()
		}
	}
	return s, nil
}

// staleFallbackOK says the route list may come from the last good copy: the
// server could not be reached, or it answered with a 5xx status. Any other
// answer, such as a refused key, keeps its own exit code.
func staleFallbackOK(cerr *cliError) bool {
	if cerr.status >= 500 {
		return true
	}
	return cerr.code == exitUnreachable && cerr.status == 0
}

// readCache parses the cache file when it exists and is younger than maxAge.
// A maxAge of 0 accepts any age.
func readCache(cacheFile string, maxAge time.Duration) (*serverSpec, bool) {
	st, err := os.Stat(cacheFile)
	if err != nil {
		return nil, false
	}
	if maxAge > 0 && time.Since(st.ModTime()) > maxAge {
		return nil, false
	}
	b, err := os.ReadFile(cacheFile)
	if err != nil {
		return nil, false
	}
	s, cerr := parseSpec(b)
	if cerr != nil {
		return nil, false
	}
	return s, true
}

// splitPath breaks a path into segments.
func splitPath(p string) []string {
	p = strings.Trim(p, "/")
	if p == "" {
		return nil
	}
	return strings.Split(p, "/")
}

// fitScore says how many literal segments of the pattern match the path, or
// -1 when the pattern does not fit. A {placeholder} segment takes any one
// segment.
func fitScore(pattern, path string) int {
	psegs := splitPath(pattern)
	segs := splitPath(path)
	if len(psegs) != len(segs) {
		return -1
	}
	literal := 0
	for i := range psegs {
		if strings.HasPrefix(psegs[i], "{") && strings.HasSuffix(psegs[i], "}") {
			continue
		}
		if psegs[i] != segs[i] {
			return -1
		}
		literal++
	}
	return literal
}

// match finds the operation for a real path. Among the patterns that fit,
// the one with the most literal segments wins, so /titles/special beats
// /titles/{id}.
func (s *serverSpec) match(method, path string) *routeOp {
	var best *routeOp
	bestScore := -1
	for i := range s.Routes {
		r := &s.Routes[i]
		if r.Method != method {
			continue
		}
		if score := fitScore(r.Path, path); score > bestScore {
			best, bestScore = r, score
		}
	}
	return best
}

// pathKnown says any operation's pattern fits the path, whatever the method.
func (s *serverSpec) pathKnown(path string) bool {
	for i := range s.Routes {
		if fitScore(s.Routes[i].Path, path) >= 0 {
			return true
		}
	}
	return false
}
