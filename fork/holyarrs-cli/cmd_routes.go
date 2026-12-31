package main

import (
	"fmt"
	"io"
	"strings"
)

// cmdRoutes runs routes [words] [--refresh]. Every word must match the
// method, path or summary of a route, ignoring case.
func cmdRoutes(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	refresh, words, cerr := parseRefresh(args)
	if cerr != nil {
		return cerr
	}
	dir, name, c, cerr := connect(g)
	if cerr != nil {
		return cerr
	}
	// Routes may fall back to the last good copy of the route list.
	spec, cerr := loadSpec(c, cachePath(dir, name), refresh, true, stderr)
	if cerr != nil {
		return cerr
	}
	var matched []routeOp
	for _, r := range spec.Routes {
		if matchesAll(r, words) {
			matched = append(matched, r)
		}
	}
	if len(matched) == 0 {
		fmt.Fprintln(stdout, "Nothing found.")
		return nil
	}
	if g.json {
		out := make([]map[string]any, 0, len(matched))
		for _, r := range matched {
			out = append(out, map[string]any{
				"method": r.Method, "path": r.Path, "summary": r.Summary,
				"scope": r.Scope, "permission": r.Permission,
				"place": placeNameOf(r.Method, r.Path, r.Path),
				"group": groupTextOf(r.Method, r.Path, r.Path), "care": careText(r.Method, r.Path, r.Path),
			})
		}
		printJSON(stdout, out)
		return nil
	}
	var rows [][]string
	for _, r := range matched {
		rows = append(rows, []string{r.Method, r.Path, r.Summary, placeNameOf(r.Method, r.Path, r.Path), groupTextOf(r.Method, r.Path, r.Path), careText(r.Method, r.Path, r.Path)})
	}
	printTable(stdout, []string{"Method", "Path", "Summary", "Place", "Group", "Care"}, rows)
	return nil
}

// cmdRoute runs route <METHOD> <path> [--refresh].
func cmdRoute(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	refresh, positional, cerr := parseRefresh(args)
	if cerr != nil {
		return cerr
	}
	if len(positional) != 2 {
		return errf(exitUsage, "Run: holyarrs-cli route <METHOD> <path> [--refresh]")
	}
	method := strings.ToUpper(positional[0])
	// The path is checked and decoded before anything is sent, like the api
	// command does, so the shown route is the one the server would read.
	path, cerr := decodePath(positional[1])
	if cerr != nil {
		return cerr
	}
	dir, name, c, cerr := connect(g)
	if cerr != nil {
		return cerr
	}
	spec, cerr := loadSpec(c, cachePath(dir, name), refresh, true, stderr)
	if cerr != nil {
		return cerr
	}
	op := spec.match(method, path)
	if op == nil && !refresh {
		// The list may have changed. Read it once more before saying no.
		spec, cerr = loadSpec(c, cachePath(dir, name), true, false, stderr)
		if cerr != nil {
			return cerr
		}
		op = spec.match(method, path)
	}
	if op == nil {
		return errf(exitNotFound, "This server has no such route. Try: holyarrs-cli routes <words>")
	}
	if g.json {
		printJSON(stdout, opJSON(op, path))
		return nil
	}
	fmt.Fprintf(stdout, "Method: %s\n", op.Method)
	fmt.Fprintf(stdout, "Path: %s\n", outText(op.Path))
	fmt.Fprintf(stdout, "Summary: %s\n", outText(op.Summary))
	fmt.Fprintf(stdout, "Description: %s\n", outText(op.Description))
	fmt.Fprintf(stdout, "Permission: %s\n", outText(op.Permission))
	fmt.Fprintf(stdout, "Scope: %s\n", outText(op.Scope))
	fmt.Fprintf(stdout, "Part: %s\n", outText(op.Part))
	fmt.Fprintf(stdout, "Place: %s\n", outText(placeNameOf(op.Method, op.Path, path)))
	fmt.Fprintf(stdout, "Group: %s\n", outText(groupTextOf(op.Method, op.Path, path)))
	fmt.Fprintf(stdout, "Care: %s\n", outText(careText(op.Method, op.Path, path)))
	if len(op.Params) > 0 {
		fmt.Fprintln(stdout, "Parameters:")
		for _, p := range op.Params {
			req := ""
			if p.Required {
				req = ", required"
			}
			fmt.Fprintf(stdout, "  %s (%s%s): %s\n", outText(p.Name), outText(p.In), req, outText(p.Description))
		}
	}
	if len(op.BodyFields) > 0 {
		fmt.Fprintf(stdout, "Body fields: %s\n", outText(strings.Join(op.BodyFields, ", ")))
	}
	return nil
}

func opJSON(op *routeOp, path string) map[string]any {
	params := make([]map[string]any, 0, len(op.Params))
	for _, p := range op.Params {
		params = append(params, map[string]any{
			"name": p.Name, "in": p.In, "required": p.Required, "description": p.Description,
		})
	}
	return map[string]any{
		"method": op.Method, "path": op.Path, "summary": op.Summary,
		"description": op.Description, "permission": op.Permission,
		"scope": op.Scope, "part": op.Part, "parameters": params,
		"body_fields": op.BodyFields,
		"place":       placeNameOf(op.Method, op.Path, path),
		"group":       groupTextOf(op.Method, op.Path, path), "care": careText(op.Method, op.Path, path),
	}
}

// placeNameOf names the place of a route, read from the pattern of the
// matched route and from the real path. A closed place wins over an open
// one, so an id can never open a closed route. It says unknown when no line
// of the place list names the route.
func placeNameOf(method, pattern, path string) string {
	name := "unknown"
	for _, p := range []string{pattern, path} {
		class, ok := places.placeOf(method, p)
		if !ok {
			continue
		}
		if class != "api" {
			return class
		}
		name = "api"
	}
	return name
}

// groupTextOf names the group of a route, or says it is unknown. It reads the
// pattern of the matched route and the real path and takes the stricter, so an
// id that looks like a strict ending cannot lower the care.
func groupTextOf(method, pattern, path string) string {
	g, ok := careGroup(method, pattern, path)
	if !ok {
		return "unknown"
	}
	return g
}

// careText says what the gate does with this route: a read runs at once, a
// write in a free group of a known route runs at once, and anything else
// prints a plan and waits for a yes. A read that saves its secrets with
// --reveal-to needs the yes in the risky groups and on unknown routes. The
// group comes from the pattern and the path, the stricter of the two.
func careText(method, pattern, path string) string {
	g, known := careGroup(method, pattern, path)
	if method == "GET" || method == "HEAD" {
		if !known || riskyGroups[g] {
			return "read, at once (reveal needs a yes)"
		}
		return "read, at once"
	}
	if !known || riskyGroups[g] {
		return "plan and yes"
	}
	return "write, at once"
}

// matchesAll says every word stands in the method, path or summary.
func matchesAll(r routeOp, words []string) bool {
	hay := strings.ToLower(r.Method + " " + r.Path + " " + r.Summary)
	for _, w := range words {
		if !strings.Contains(hay, strings.ToLower(w)) {
			return false
		}
	}
	return true
}

// parseRefresh takes --refresh out of the arguments and returns the rest.
func parseRefresh(args []string) (bool, []string, *cliError) {
	refresh := false
	var rest []string
	for _, a := range args {
		switch {
		case a == "--refresh":
			refresh = true
		case strings.HasPrefix(a, "-"):
			return false, nil, errf(exitUsage, "Unknown flag %s.", a)
		default:
			rest = append(rest, a)
		}
	}
	return refresh, rest, nil
}
