package main

import (
	"encoding/json"
	"fmt"
	"io"
	"strings"
)

// cmdStatus runs status. It shows the server, who the key is, the rights,
// the Kid limit, the version and the health. Health needs the
// manage_library right; without it the command says why health is missing.
func cmdStatus(g *globals, stdout, stderr io.Writer) *cliError {
	dir, name, c, cerr := connect(g)
	if cerr != nil {
		return cerr
	}
	resp, cerr := c.do("GET", "/api/v1/auth/me", nil)
	if cerr != nil {
		return cerr
	}
	var who map[string]any
	if err := decodeJSON(resp.body, &who); err != nil {
		return errf(exitFail, "The server did not answer with JSON.")
	}
	person := strField(who, "name")
	role := strField(who, "role")
	perms := listField(who, "perms")
	kidLimit := strField(who, "max_rating")
	if kidLimit == "" {
		kidLimit = "none"
	}
	hasManage := false
	for _, p := range perms {
		if p == "manage_library" {
			hasManage = true
		}
	}
	var version, health, healthNote string
	if hasManage {
		hresp, herr := c.do("GET", "/api/v1/health", nil)
		if herr != nil {
			healthNote = "Health could not be read: " + herr.msg
		} else {
			var h map[string]any
			if decodeJSON(hresp.body, &h) == nil {
				version = strField(h, "version")
				if strField(h, "ok") == "true" {
					health = "ok"
				} else {
					health = "not ok"
				}
			}
		}
		cresp, cerr2 := c.do("GET", "/api/v1/health/checks", nil)
		if cerr2 == nil {
			var checks map[string]any
			if decodeJSON(cresp.body, &checks) == nil {
				worst := strField(checks, "worst")
				n := 0
				if list, ok := checks["checks"].([]any); ok {
					n = len(list)
				}
				health = healthText(health, worst, n)
			}
		}
	} else {
		healthNote = "Health is missing: this key's person has no manage_library right."
	}
	apiVersion := "unknown"
	if spec, serr := loadSpec(c, cachePath(dir, name), false, true, stderr); serr == nil && spec.Version != "" {
		apiVersion = spec.Version
	}
	if g.json {
		out := map[string]any{
			"server":      name,
			"address":     c.base,
			"name":        person,
			"role":        role,
			"rights":      perms,
			"kid_limit":   kidLimit,
			"version":     version,
			"health":      health,
			"api_version": apiVersion,
		}
		if healthNote != "" {
			out["health_note"] = healthNote
		}
		printJSON(stdout, out)
		return nil
	}
	fmt.Fprintf(stdout, "Server: %s\n", outText(name))
	fmt.Fprintf(stdout, "Address: %s\n", outText(c.base))
	fmt.Fprintf(stdout, "Name: %s\n", outText(person))
	fmt.Fprintf(stdout, "Role: %s\n", outText(role))
	fmt.Fprintf(stdout, "Rights: %s\n", outText(strings.Join(perms, ", ")))
	fmt.Fprintf(stdout, "Kid limit: %s\n", outText(kidLimit))
	if version != "" {
		fmt.Fprintf(stdout, "Version: %s\n", outText(version))
	}
	fmt.Fprintf(stdout, "API version: %s\n", outText(apiVersion))
	if health != "" {
		fmt.Fprintf(stdout, "Health: %s\n", outText(health))
	}
	if healthNote != "" {
		fmt.Fprintf(stdout, "%s\n", outText(healthNote))
	}
	return nil
}

// healthText joins the two health answers. The field ok of /health only says
// that the server runs, so a check that is not fine leads the text. Without
// that a server with a failing check reads as healthy.
func healthText(health, worst string, checks int) string {
	switch worst {
	case "":
		return health
	case "ok":
		return fmt.Sprintf("%s (%d checks)", health, checks)
	default:
		return fmt.Sprintf("needs a look (%d checks, worst %s)", checks, worst)
	}
}

// strField reads a string field of a JSON object. A bool comes out as its
// word, so ok reads as true or false.
func strField(m map[string]any, key string) string {
	switch v := m[key].(type) {
	case string:
		return v
	case bool:
		return fmt.Sprintf("%v", v)
	case json.Number:
		return v.String()
	case float64:
		return fmt.Sprintf("%v", v)
	default:
		return ""
	}
}

// listField reads a string list field of a JSON object.
func listField(m map[string]any, key string) []string {
	list, ok := m[key].([]any)
	if !ok {
		return nil
	}
	out := make([]string, 0, len(list))
	for _, item := range list {
		if s, ok := item.(string); ok {
			out = append(out, s)
		}
	}
	return out
}
