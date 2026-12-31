package main

import (
	"io"
	"net/url"
	"strconv"
	"strings"
)

// cmdSearchNow runs search-now <title id> [--season n] [--wait]. It posts to
// POST /api/v1/titles/{id}/search, group control. The gate runs a control
// write at once. With --wait the program waits for the jobs the answer
// queues. The command reads the title first, so the answer can say
// "Searching for <name>."
func cmdSearchNow(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var positional []string
	body := map[string]any{}
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--season":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --season needs a season number.")
			}
			i++
			n, err := strconv.Atoi(args[i])
			if err != nil || n < 0 {
				return errf(exitUsage, "Flag --season needs a season number.")
			}
			body["season"] = n
		case strings.HasPrefix(a, "--season="):
			n, err := strconv.Atoi(strings.TrimPrefix(a, "--season="))
			if err != nil || n < 0 {
				return errf(exitUsage, "Flag --season needs a season number.")
			}
			body["season"] = n
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli search-now <title id> [--season n] [--wait]", a)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli search-now <title id> [--season n] [--wait]")
	}
	id := positional[0]
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	// Read the title first, so the answer names it. A wrong id fails here
	// with the server text, before the search is sent.
	titleResp, cerr := findRead(g, dir, name, c, spec, "/api/v1/titles/"+url.PathEscape(id), nil, stdout, stderr)
	if cerr != nil {
		return cerr
	}
	titleName := id
	var tm map[string]any
	if decodeJSON(titleResp.body, &tm) == nil {
		if n := strField(tm, "name"); n != "" {
			titleName = n
		}
	}
	var b []byte
	if len(body) > 0 {
		var err error
		b, err = marshalJSON(body, false)
		if err != nil {
			return errf(exitFail, "Cannot build the body: %s", err)
		}
	}
	path := "/api/v1/titles/" + url.PathEscape(id) + "/search"
	return gateCall(g, dir, name, c, spec, "POST", path, nil, b, contentTypeOf(b), printSearching(titleName), nil, stdout, stderr)
}
