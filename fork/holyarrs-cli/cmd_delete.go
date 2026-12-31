package main

import (
	"io"
	"net/url"
	"strconv"
	"strings"
)

// cmdDelete runs delete <title id> [--files] [--never-add] [--season <n>].
// It posts to POST /api/v1/titles/{id}/delete, group delete. The gate first
// sends the same call with apply false, which reads the server plan and
// changes nothing. It prints the plan and ends with exit 10. Only the same
// command with --yes <id> sends apply true.
func cmdDelete(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var positional []string
	body := map[string]any{}
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--files":
			body["delete_files"] = true
		case a == "--never-add":
			body["never_add"] = true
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
			return errf(exitUsage, "Unknown flag %s. Run: holyarrs-cli delete <title id> [--files] [--never-add] [--season <n>]", a)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "Run: holyarrs-cli delete <title id> [--files] [--never-add] [--season <n>]")
	}
	id := positional[0]
	// The body carries apply true. The gate overrides it to apply false for
	// the preview, so the plan reads what the delete would do. Only the yes
	// sends the body as built, with apply true.
	body["apply"] = true
	b, err := marshalJSON(body, false)
	if err != nil {
		return errf(exitFail, "Cannot build the body: %s", err)
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	path := "/api/v1/titles/" + url.PathEscape(id) + "/delete"
	return gateCall(g, dir, name, c, spec, "POST", path, nil, b, "application/json", printDeleted, deletePlanNote, stdout, stderr)
}
