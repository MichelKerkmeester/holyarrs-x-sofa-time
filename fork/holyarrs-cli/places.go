package main

import (
	_ "embed"
	"fmt"
	"strings"
)

// routePlacesText is the place list, built into the program so the program
// and its tests always read the same list.
//
//go:embed route-places.txt
var routePlacesText string

// placeText is the refusal text of each closed place. A closed route is
// never sent, so the text says what the person does instead.
var placeText = map[string]string{
	"closed:browser": "This needs a signed-in browser. Do it in the web app.",
	"closed:plugin":  "Only a plugin can call this.",
	"closed:signin":  "This is part of signing in. Do it in the browser.",
	"closed:arr":     "This is the old app API. It takes its own keys.",
	"closed:ai":      "This is the AI connection. It takes an AI key.",
	"closed:page":    "This is part of the web app.",
}

// closedLine is one route a key may not call. ref names the file and line of
// the check that closes it, so a person can audit the list against the source.
type closedLine struct {
	class   string
	method  string
	pattern string
	ref     string
}

// placeFile is the parsed place list.
type placeFile struct {
	apiModules map[string]bool
	closed     []closedLine
	byKey      map[string]int // "METHOD pattern" -> index in closed
}

// places is the place list of the source this program was built against.
var places = mustParsePlaces(routePlacesText)

// parsePlaces reads the place list. A line that cannot be read is an error,
// so a broken list fails loudly and never silently drops a route.
func parsePlaces(text string) (*placeFile, error) {
	p := &placeFile{apiModules: map[string]bool{}, byKey: map[string]int{}}
	for n, raw := range strings.Split(text, "\n") {
		line := strings.TrimSpace(raw)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		body, ref := line, ""
		if i := strings.Index(line, "#"); i >= 0 {
			body = strings.TrimSpace(line[:i])
			ref = strings.TrimSpace(line[i+1:])
		}
		fields := strings.Fields(body)
		switch {
		case len(fields) == 2 && fields[0] == "api":
			p.apiModules[fields[1]] = true
		case len(fields) == 3 && strings.HasPrefix(fields[0], "closed:"):
			if _, ok := placeText[fields[0]]; !ok {
				return nil, fmt.Errorf("line %d: unknown place %q", n+1, fields[0])
			}
			p.byKey[fields[1]+" "+fields[2]] = len(p.closed)
			p.closed = append(p.closed, closedLine{
				class: fields[0], method: fields[1], pattern: fields[2], ref: ref,
			})
		default:
			return nil, fmt.Errorf("line %d: cannot read %q", n+1, line)
		}
	}
	return p, nil
}

// mustParsePlaces parses the embedded list and panics on a broken line. The
// list is built into the program, so a broken line is a build-time mistake.
func mustParsePlaces(text string) *placeFile {
	p, err := parsePlaces(text)
	if err != nil {
		panic("route-places.txt: " + err.Error())
	}
	return p
}

// placeOf works out the place of a method and a path. The path may be a real
// path or the pattern of a matched route. A closed line wins over an api
// module line, so an id can never open a closed route. HEAD follows GET, the
// way the server reads it. ok is false when no line names the route.
func (p *placeFile) placeOf(method, path string) (class string, ok bool) {
	look := strings.ToUpper(method)
	if look == "HEAD" {
		look = "GET"
	}
	if i, found := p.byKey[look+" "+path]; found {
		return p.closed[i].class, true
	}
	best, bestClass := -1, ""
	for i := range p.closed {
		cl := &p.closed[i]
		if cl.method != look {
			continue
		}
		// Among the closed lines that fit, the most literal one wins, so a
		// specific route beats a wildcard.
		if score := fitPlace(cl.pattern, path); score > best {
			best, bestClass = score, cl.class
		}
	}
	if best >= 0 {
		return bestClass, true
	}
	if p.apiModules[moduleOf(path)] {
		return "api", true
	}
	return "", false
}

// fitPlace says how many literal segments of the pattern match the path, or
// -1 when the pattern does not fit. A {name} segment takes any one segment
// and a {name...} segment takes one or more. A pattern that ends in / and is
// not the root takes every path under it, the way the server mounts the old
// app API under /sonarr/ and its siblings. The root pattern stays exact, so
// the start page never closes every route. A placeholder in the path fits a
// placeholder in the pattern, so the pattern of a matched route can be
// checked against the closed lines too.
func fitPlace(pattern, path string) int {
	psegs := splitPath(pattern)
	segs := splitPath(path)
	var cmpP, cmpS []string
	switch {
	case strings.HasSuffix(pattern, "/") && pattern != "/":
		if len(segs) < len(psegs) {
			return -1
		}
		cmpP, cmpS = psegs, segs[:len(psegs)]
	case len(psegs) > 0 && isWildcard(psegs[len(psegs)-1]):
		if len(segs) < len(psegs) {
			return -1
		}
		cmpP, cmpS = psegs[:len(psegs)-1], segs[:len(psegs)-1]
	default:
		if len(psegs) != len(segs) {
			return -1
		}
		cmpP, cmpS = psegs, segs
	}
	literal := 0
	for i := range cmpP {
		if isPlaceholder(cmpP[i]) {
			continue
		}
		if cmpP[i] != cmpS[i] {
			return -1
		}
		literal++
	}
	return literal
}

// isPlaceholder says a segment is a {name} placeholder.
func isPlaceholder(seg string) bool {
	return strings.HasPrefix(seg, "{") && strings.HasSuffix(seg, "}")
}

// isWildcard says a segment is a {name...} wildcard.
func isWildcard(seg string) bool {
	return strings.HasPrefix(seg, "{") && strings.HasSuffix(seg, "...}")
}

// modules returns every module the place list names: the api modules and the
// modules of the closed patterns. A route in a module outside this set has no
// place, and a write there waits for a plan and a yes until the list is
// updated.
func (p *placeFile) modules() map[string]bool {
	m := make(map[string]bool, len(p.apiModules)+len(p.closed))
	for mod := range p.apiModules {
		m[mod] = true
	}
	for i := range p.closed {
		m[moduleOf(p.closed[i].pattern)] = true
	}
	return m
}

// checkPlaces says every route has a place. The error names the routes
// without one, so a move to a newer release fails where it looks.
func (p *placeFile) checkPlaces(routes []string) error {
	var missing []string
	for _, r := range routes {
		method, path, ok := strings.Cut(r, " ")
		if !ok {
			return fmt.Errorf("cannot read the route %q", r)
		}
		if _, ok := p.placeOf(method, path); !ok {
			missing = append(missing, r)
		}
	}
	if len(missing) > 0 {
		return fmt.Errorf("routes without a place: %s", strings.Join(missing, ", "))
	}
	return nil
}
