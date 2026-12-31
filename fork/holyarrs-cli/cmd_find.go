package main

import (
	"io"
	"net/url"
	"strings"
)

// findKinds are the kinds the --kind flag of find takes, as the Library
// search reads them.
var findKinds = map[string]bool{
	"movie": true, "show": true, "music": true, "people": true,
}

// cmdFind runs find <words> [--kind movie|show|music|people]. It shows the
// Library hits of GET /api/v1/library/search and, without --kind, the titles
// of GET /api/v1/search, each with its id to add. Both are reads, so the gate
// runs them at once. With --json one object holds both answers under library
// and search.
func cmdFind(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var kind string
	var words []string
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--kind":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --kind needs one of movie, show, music or people.")
			}
			i++
			kind = args[i]
		case strings.HasPrefix(a, "--kind="):
			kind = strings.TrimPrefix(a, "--kind=")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli find <words> [--kind movie|show|music|people]", a)
		default:
			words = append(words, a)
		}
	}
	if len(words) == 0 {
		return errf(exitUsage, "Run: holyarrs-cli find <words> [--kind movie|show|music|people]")
	}
	if kind != "" && !findKinds[kind] {
		return errf(exitUsage, "Flag --kind needs one of movie, show, music or people.")
	}
	term := strings.Join(words, " ")
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	// The Library search comes first. It reads only the local database.
	libQuery := url.Values{"q": []string{term}}
	if kind != "" {
		libQuery.Set("kind", kind)
	}
	libResp, cerr := findRead(g, dir, name, c, spec, "/api/v1/library/search", libQuery, stdout, stderr)
	if cerr != nil {
		return cerr
	}
	if kind != "" {
		// With --kind only the Library search runs.
		return printFindLibrary(stdout, libResp, g.json)
	}
	// Without --kind the plain-words search adds titles from outside the
	// Library, each with the id to add them by.
	plainQuery := url.Values{"q": []string{term}}
	plainResp, cerr := findRead(g, dir, name, c, spec, "/api/v1/search", plainQuery, stdout, stderr)
	if cerr != nil {
		return cerr
	}
	if g.json {
		// One object holds both answers, so a program can read them.
		var libJSON, plainJSON any
		_ = decodeJSON(libResp.body, &libJSON)
		_ = decodeJSON(plainResp.body, &plainJSON)
		printJSON(stdout, map[string]any{"library": libJSON, "search": plainJSON})
		return nil
	}
	if cerr := printFindLibrary(stdout, libResp, false); cerr != nil {
		return cerr
	}
	return printFindOutside(stdout, plainResp, false)
}

// findRead sends one read of the find command through the gate and returns
// the answer, without printing it. The caller prints both answers together.
// The gate runs as for every call: the place check, the route match and the
// care decision. A capturing printer holds the answer back. Any plan the gate
// shows goes to stdout, as for every other command.
func findRead(g *globals, dir, name string, c *client, spec *serverSpec, rawPath string, query url.Values, stdout, stderr io.Writer) (*response, *cliError) {
	var captured *response
	printer := func(w io.Writer, resp *response, jsonOut bool) *cliError {
		captured = resp
		return nil
	}
	cerr := gateCall(g, dir, name, c, spec, "GET", rawPath, query, nil, "", printer, nil, stdout, stderr)
	if cerr != nil {
		return nil, cerr
	}
	if captured == nil {
		return nil, &cliError{code: 1, msg: "the call did not run"}
	}
	return captured, nil
}

// gateCall is the one way a command sends a call through the gate. It runs
// the gate check, builds the call and hands it to the care gate. printer is
// the custom answer printer of a command, nil for the default. planNote
// prints a short text above the plan id, nil for none.
func gateCall(g *globals, dir, name string, c *client, spec *serverSpec, method, rawPath string, query url.Values, body []byte, contentType string, printer func(w io.Writer, resp *response, jsonOut bool) *cliError, planNote func(w io.Writer, preview []byte), stdout, stderr io.Writer) *cliError {
	decoded, op, cerr := gateCheck(c, spec, cachePath(dir, name), method, method, rawPath, stderr)
	if cerr != nil {
		return cerr
	}
	call := &apiCall{
		method: method, path: rawPath, decodedPath: decoded, query: query,
		body: body, contentType: contentType, printer: printer, planNote: planNote,
	}
	return careRun(g, dir, name, c, op, call, stdout, stderr)
}

// prepare connects, loads the route list and returns what the gate helpers
// need. Commands that make more than one call use it once.
func prepare(g *globals, stderr io.Writer) (dir, name string, c *client, spec *serverSpec, cerr *cliError) {
	dir, name, c, cerr = connect(g)
	if cerr != nil {
		return
	}
	spec, cerr = loadSpec(c, cachePath(dir, name), false, false, stderr)
	if cerr != nil {
		return
	}
	return
}
