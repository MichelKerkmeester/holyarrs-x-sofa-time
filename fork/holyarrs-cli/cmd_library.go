package main

import (
	"io"
	"net/url"
	"strings"
)

// libraryKinds are the kind words the library command takes, and the kind
// filter each one sends to GET /api/v1/titles.
var libraryKinds = map[string]string{
	"movies":  "movie",
	"shows":   "show",
	"artists": "artist",
}

// cmdLibrary runs library [movies|shows|artists]. It reads GET /api/v1/titles
// with brief=1, so every title shows as one short row.
func cmdLibrary(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var kindFilter string
	var positional []string
	for _, a := range args {
		switch {
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli library [movies|shows|artists]", a)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) > 1 {
		return errf(exitUsage, "Run: holyarrs-cli library [movies|shows|artists]")
	}
	if len(positional) == 1 {
		k, ok := libraryKinds[positional[0]]
		if !ok {
			return errf(exitUsage, "Run: holyarrs-cli library [movies|shows|artists]")
		}
		kindFilter = k
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{"brief": []string{"1"}}
	if kindFilter != "" {
		query.Set("kind", kindFilter)
	}
	return gateCall(g, dir, name, c, spec, "GET", "/api/v1/titles", query, nil, "", printLibraryTable, nil, stdout, stderr)
}

// cmdTitle runs title <id>. It reads GET /api/v1/titles/{id} and shows the
// name, year, kind, folder, state and versions of the title.
func cmdTitle(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var positional []string
	for _, a := range args {
		switch {
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli title <id>", a)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli title <id>")
	}
	id := positional[0]
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return gateCall(g, dir, name, c, spec, "GET", "/api/v1/titles/"+url.PathEscape(id), nil, nil, "", printTitleSummary, nil, stdout, stderr)
}
