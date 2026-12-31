package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/url"
	"strconv"
	"strings"
)

// The downloads command shows the queue and changes one download. The list
// reads GET /api/v1/downloads/view. pause and resume post to their routes in
// group control, so they run at once. remove posts in group delete, so the
// gate prints a plan and waits for the yes.
//
// Answer shapes come from the release: the view answer is built in
// app/backend/internal/downloads/routes_downloads.go:600 (DownloadsView) from
// DownloadRow rows (routes_downloads.go:37) that embed DownloadView
// (download_view.go:13). pause and resume answer {"ok": true} from
// routes_control.go:104 (downloadAct), pause-all and resume-all answer
// {"clients": [...]} from routes_control.go:390 (allAct). remove answers a
// DownloadView with client_note and left from routes_downloads_decide.go:25
// (removeDownload). A refusal comes from clientControlError
// (routes_control.go:68): 404 "no such download", 403 for a download that
// belongs to another app, 409 for one that is not active or read only.

// cmdDownloads runs downloads with its subcommands.
func cmdDownloads(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if len(args) == 0 {
		return cmdDownloadsList(g, stdout, stderr)
	}
	switch args[0] {
	case "pause", "resume":
		return cmdDownloadsAct(g, args[1:], args[0], stdout, stderr)
	case "remove":
		return cmdDownloadsRemove(g, args[1:], stdout, stderr)
	default:
		return errf(exitUsage, "Unknown downloads action %s. Run: holyarrs-cli downloads [pause|resume <id>|all] [remove <id> [--files] [--turn-down] [--search-again]]", outText(args[0]))
	}
}

// downloadsUsage is the line a wrong call points to.
const downloadsUsage = "Run: holyarrs-cli downloads [pause|resume <id>|all] [remove <id> [--files] [--turn-down] [--search-again]]"

// cmdDownloadsList runs downloads. It reads GET /api/v1/downloads/view and
// prints the rows as a table.
func cmdDownloadsList(g *globals, stdout, stderr io.Writer) *cliError {
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{}
	// The view route reads limit for its history rows only. The open rows
	// this command shows are always sent (store_history.go:17), so the flag
	// would change nothing a person sees. It is refused instead of being
	// sent and silently ignored.
	if g.limit > 0 {
		return errf(exitUsage, "This route limits old rows only, not the queue. --limit is not used.")
	}
	return nameRight(spec, "GET", "/api/v1/downloads/view", gateCall(g, dir, name, c, spec, "GET", "/api/v1/downloads/view", query, nil, "", printDownloadsList, nil, stdout, stderr))
}

// printDownloadsList prints the view answer as a table: id, name, title,
// phase, size and downloader. The phase shows in the plain words of its
// label. An empty list says so in words. The speeds, the outside rows and
// the rows left out are named under the table, so no part of the answer is
// dropped in silence.
func printDownloadsList(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["downloads"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "Nothing is downloading.")
		return nil
	}
	head := []string{"ID", "Name", "Title", "Phase", "Size", "Downloader"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		d, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, _ := numField(d, "id")
		// A row straight from a Downloader carries the id 0 and has no
		// HolyArrs id (routes_downloads.go:95), so its cell stays empty.
		idText := ""
		if id != 0 {
			idText = fmt.Sprintf("%d", id)
		}
		phase := strFieldFold(d, "label")
		if phase == "" {
			phase = strFieldFold(d, "phase")
		}
		size, _ := numField(d, "size")
		rows = append(rows, []string{
			idText,
			strFieldFold(d, "name"),
			strFieldFold(d, "title"),
			phase,
			bytesText(size),
			strFieldFold(d, "downloader"),
		})
	}
	head, rows = dropEmptyColumns(head, rows)
	printTable(w, head, rows)
	// The totals hold the speeds of everything moving.
	if t, ok := m["totals"].(map[string]any); ok {
		down, _ := numField(t, "speed")
		up, _ := numField(t, "up_speed")
		if down != 0 || up != 0 {
			fmt.Fprintf(w, "Speeds: down %s/s, up %s/s.\n", bytesText(down), bytesText(up))
		}
	}
	// The clients list holds the health of each Downloader's background
	// read. A client that is not ok is named.
	if clients, ok := m["clients"].([]any); ok {
		for _, item := range clients {
			cl, ok := item.(map[string]any)
			if !ok {
				continue
			}
			if h := strFieldFold(cl, "health"); h != "" && h != "ok" {
				fmt.Fprintf(w, "Downloader %s: %s.\n", outText(strFieldFold(cl, "name")), outText(h))
			}
		}
	}
	if n, ok := numField(m, "outside_total"); ok && n > 0 {
		fmt.Fprintf(w, "%d rows come straight from the Downloaders, not from HolyArrs.\n", n)
	}
	// next_cursor, outside_rest and own_rest say the answer left rows out.
	if strFieldFold(m, "next_cursor") != "" || nonEmptyField(m, "outside_rest") || nonEmptyField(m, "own_rest") {
		fmt.Fprintln(w, "Not every download is shown. The web app shows the rest.")
	}
	return nil
}

// cmdDownloadsAct runs downloads pause|resume <id>|all. It reads the view
// first to name the download and to see whether HolyArrs may change it. A
// row whose client_locked is set cannot be changed, so the command says so
// and sends nothing. Otherwise the post runs at once (group control), and
// only the server's yes prints the paused or resumed text. A refusal shows
// the server's own text.
func cmdDownloadsAct(g *globals, args []string, action string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	var positional []string
	for _, a := range args {
		switch {
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, downloadsUsage)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "%s", downloadsUsage)
	}
	target := positional[0]
	if cerr := noIdTarget(target); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	if target == "all" {
		path := "/api/v1/downloads/" + action + "-all"
		cerr = gateCall(g, dir, name, c, spec, "POST", path, nil, nil, "", printDownloadsAllActed(action), nil, stdout, stderr)
		return nameRight(spec, "POST", path, cerr)
	}
	// One download: read the view to name it and to check client_locked. A
	// dry run sends nothing, not even the read. A yes run reads only for the
	// name, and a failed read must not block the call the person approved,
	// so its error is left out there.
	var row map[string]any
	if !g.dryRun {
		if g.yes != "" {
			row, _ = findDownloadRow(dir, name, c, spec, target, stderr)
		} else {
			row, cerr = findDownloadRow(dir, name, c, spec, target, stderr)
			if cerr != nil {
				return cerr
			}
			// ClientLocked says the Downloader is read only here, so pause
			// and resume are off for the row (routes_downloads.go:59). The
			// command refuses with the conflict code on the error output and
			// sends nothing, so a script does not read the refusal as done.
			if locked, ok := row["client_locked"].(bool); ok && locked {
				return errf(exitConflict, "HolyArrs may not change this download.")
			}
		}
	}
	path := "/api/v1/downloads/" + url.PathEscape(target) + "/" + action
	printer := printDownloadActed(action, downloadRowName(row, target))
	cerr = gateCall(g, dir, name, c, spec, "POST", path, nil, nil, "", printer, nil, stdout, stderr)
	return nameRight(spec, "POST", path, cerr)
}

// cmdDownloadsRemove runs downloads remove <id> [--files] [--turn-down]
// [--search-again]. The flags go into the body fields the real route reads
// (routes_downloads_decide.go:41). A row whose can_act is false cannot be
// removed, so the command says so and sends nothing. Otherwise the post
// goes through the gate in group delete: a plan, then the yes.
func cmdDownloadsRemove(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	var positional []string
	body := map[string]any{}
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch a {
		case "--files":
			body["delete_files"] = true
		case "--turn-down":
			body["turn_down"] = true
		case "--search-again":
			body["search_again"] = true
		default:
			if strings.HasPrefix(a, "-") {
				return errf(exitUsage, "Unknown flag %s. %s", a, downloadsUsage)
			}
			positional = append(positional, a)
		}
	}
	if len(positional) != 1 {
		return errf(exitUsage, "%s", downloadsUsage)
	}
	id := positional[0]
	if cerr := noIdTarget(id); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	// The view read follows the same rule as in pause: a dry run sends
	// nothing, a yes run reads only for the name.
	var row map[string]any
	if !g.dryRun {
		if g.yes != "" {
			row, _ = findDownloadRow(dir, name, c, spec, id, stderr)
		} else {
			row, cerr = findDownloadRow(dir, name, c, spec, id, stderr)
			if cerr != nil {
				return cerr
			}
			// CanAct covers Mark failed and Remove (routes_downloads.go:58).
			// A row that says no is refused here with the conflict code on
			// the error output. A row the view does not hold is left to the
			// server, which refuses with its own text.
			if canAct, ok := row["can_act"].(bool); ok && !canAct {
				return errf(exitConflict, "HolyArrs may not change this download.")
			}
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
	path := "/api/v1/downloads/" + url.PathEscape(id) + "/remove"
	printer := printDownloadRemoved(downloadRowName(row, id))
	cerr = gateCall(g, dir, name, c, spec, "POST", path, nil, b, contentTypeOf(b), printer, nil, stdout, stderr)
	return nameRight(spec, "POST", path, cerr)
}

// noIdTarget refuses a target that names no HolyArrs download. A row that
// comes straight from a Downloader carries the id 0 and has no HolyArrs id
// (routes_downloads.go:95), and no route addresses it. The refusal comes
// before any read or write, so a script never sends a call for such a row.
func noIdTarget(target string) *cliError {
	n, err := strconv.ParseInt(target, 10, 64)
	if err == nil && n <= 0 {
		return errf(exitNotFound, "No download has id %s. Rows without an id come straight from a Downloader. HolyArrs cannot change them.", target)
	}
	return nil
}

// findDownloadRow reads the view and returns the row with the given id, or
// nil when the view does not hold it. The read passes the same gate check as
// every call, but not the care gate: it must not take the yes, the dry run,
// the reveal file or the paging of the write that follows it. The view caps
// its rows, so a missing row is not a refusal: the server decides the call
// itself.
func findDownloadRow(dir, name string, c *client, spec *serverSpec, id string, stderr io.Writer) (map[string]any, *cliError) {
	if _, _, cerr := gateCheck(c, spec, cachePath(dir, name), "GET", "GET", "/api/v1/downloads/view", stderr); cerr != nil {
		return nil, cerr
	}
	resp, cerr := c.do("GET", "/api/v1/downloads/view", nil)
	if cerr != nil {
		return nil, cerr
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return nil, nil
	}
	list, ok := m["downloads"].([]any)
	if !ok {
		return nil, nil
	}
	for _, item := range list {
		d, ok := item.(map[string]any)
		if !ok {
			continue
		}
		// A Downloader row carries the id 0 and no target names it.
		if mustNum(d, "id") == 0 {
			continue
		}
		if fmt.Sprintf("%d", mustNum(d, "id")) == id {
			return d, nil
		}
	}
	return nil, nil
}

// mustNum reads a numeric field, or 0 when it is missing.
func mustNum(m map[string]any, key string) int64 {
	n, _ := numField(m, key)
	return n
}

// downloadRowName names a download row for the acted texts: its title when
// the row has one, else its name, else the id.
func downloadRowName(row map[string]any, id string) string {
	if row == nil {
		return "download " + id
	}
	if t := strFieldFold(row, "title"); t != "" {
		return t
	}
	if n := strFieldFold(row, "name"); n != "" {
		return n
	}
	return "download " + id
}

// printDownloadActed prints the text of a pause or resume that the server
// agreed to. The answer is {"ok": true} (routes_control.go:104), so the
// name comes from the view read before the call.
func printDownloadActed(action, name string) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		var verb string
		if action == "pause" {
			verb = "Paused"
		} else {
			verb = "Resumed"
		}
		fmt.Fprintf(w, "%s %s.\n", verb, outText(name))
		return nil
	}
}

// printDownloadsAllActed prints the text of a pause-all or resume-all. The
// answer holds the clients the call acted on (routes_control.go:390), so
// they are named under the text.
func printDownloadsAllActed(action string) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		var verb string
		if action == "pause" {
			verb = "Paused"
		} else {
			verb = "Resumed"
		}
		fmt.Fprintf(w, "%s all downloads.\n", verb)
		var m map[string]any
		if decodeJSON(resp.body, &m) != nil {
			return nil
		}
		clients, ok := m["clients"].([]any)
		if !ok || len(clients) == 0 {
			return nil
		}
		head := []string{"Downloader", "Kind", "Error"}
		var rows [][]string
		for _, item := range clients {
			cl, ok := item.(map[string]any)
			if !ok {
				continue
			}
			rows = append(rows, []string{
				strFieldFold(cl, "name"),
				strFieldFold(cl, "kind"),
				strFieldFold(cl, "error"),
			})
		}
		if len(rows) > 0 {
			head, rows = dropEmptyColumns(head, rows)
			printTable(w, head, rows)
		}
		return nil
	}
}

// printDownloadRemoved prints the text of a remove the server applied. The
// answer is a DownloadView with client_note and left
// (routes_downloads_decide.go:25); the name comes from the view read before
// the call. A note from the Downloader is shown when the server sends one.
func printDownloadRemoved(name string) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		fmt.Fprintf(w, "Removed %s.\n", outText(name))
		var m map[string]any
		if decodeJSON(resp.body, &m) != nil {
			return nil
		}
		if note := strFieldFold(m, "client_note"); note != "" {
			fmt.Fprintf(w, "%s\n", outText(note))
		}
		if left, ok := m["left"].(bool); ok && left {
			fmt.Fprintln(w, "The download stays in its Downloader.")
		}
		return nil
	}
}

// bytesText formats a byte count the way the HolyArrs pages do
// (app/frontend/src/lib/core/format.ts:16): 1024 bytes to a unit, one
// decimal below 10 and none from 10 up. So 1500000000 reads as 1.4 GB and
// 314572800 reads as 300 MB.
func bytesText(n int64) string {
	if n < 0 {
		n = 0
	}
	const unit = 1024
	if n < unit {
		return fmt.Sprintf("%d B", n)
	}
	div, exp := int64(unit), 0
	for m := n / unit; m >= unit; m /= unit {
		div *= unit
		exp++
	}
	units := []string{"KB", "MB", "GB", "TB", "PB"}
	if exp >= len(units) {
		exp = len(units) - 1
	}
	v := float64(n) / float64(div)
	if v < 10 {
		return fmt.Sprintf("%.1f %s", v, units[exp])
	}
	return fmt.Sprintf("%.0f %s", v, units[exp])
}

// strFieldFold reads a string field of a JSON object, ignoring case. Some
// records of the server carry their Go field names (Event, Job) and others
// their json tags, so the case is not fixed. A bool comes out as its word.
func strFieldFold(m map[string]any, key string) string {
	v, ok := fieldFold(m, key)
	if !ok {
		return ""
	}
	switch t := v.(type) {
	case string:
		return t
	case bool:
		return fmt.Sprintf("%v", t)
	case json.Number:
		return t.String()
	case float64:
		return fmt.Sprintf("%v", t)
	}
	return ""
}

// nonEmptyField says a field holds something: a non-empty object or list, a
// number that is not zero, a true bool or a non-empty text.
func nonEmptyField(m map[string]any, key string) bool {
	v, ok := fieldFold(m, key)
	if !ok {
		return false
	}
	switch t := v.(type) {
	case map[string]any:
		return len(t) > 0
	case []any:
		return len(t) > 0
	case string:
		return t != ""
	case bool:
		return t
	case json.Number:
		n, err := t.Int64()
		return err == nil && n != 0
	case float64:
		return t != 0
	}
	return false
}

// applyLimitFlag puts --limit into the query when the route names a limit
// parameter, and refuses the flag when it does not. A flag the command
// cannot use is refused with exit 2, never accepted in silence.
func applyLimitFlag(spec *serverSpec, method, path string, query url.Values, limit int) *cliError {
	if limit <= 0 {
		return nil
	}
	op := spec.match(method, path)
	if !hasQueryParam(op, "limit") {
		return errf(exitUsage, "This route has no limit parameter. --limit is not used.")
	}
	query.Set("limit", strconv.Itoa(limit))
	// The person asked for a number of rows, so the table prints every row
	// that comes instead of cutting at its short length.
	tableFull = true
	return nil
}

// noLimitFlag refuses --limit for a command whose call has no list to limit.
// The global parser takes the flag out of the arguments, so the command
// checks it itself.
func noLimitFlag(g *globals) *cliError {
	if g.limit > 0 {
		return errf(exitUsage, "This command has no limit parameter. --limit is not used.")
	}
	return nil
}

// nameRight appends the right a route needs to a 403 refusal. The server
// words the refusal itself (app/backend/internal/accounts/scopes.go, Gate:
// "your account may not do this; ask the owner", and the scope refusal
// names the scope). The route list names the permission and the scope, so
// the person sees what is missing.
func nameRight(spec *serverSpec, method, path string, cerr *cliError) *cliError {
	if cerr == nil || cerr.status != 403 || spec == nil {
		return cerr
	}
	op := spec.match(method, path)
	if op == nil {
		return cerr
	}
	parts := []string{}
	if op.Permission != "" {
		parts = append(parts, "the "+op.Permission+" right")
	}
	if op.Scope != "" {
		parts = append(parts, "the "+op.Scope+" scope")
	}
	if len(parts) == 0 {
		return cerr
	}
	msg := strings.TrimSuffix(cerr.msg, ".")
	return errStatus(cerr.code, cerr.status, "%s. This route needs %s.", msg, strings.Join(parts, " and "))
}
