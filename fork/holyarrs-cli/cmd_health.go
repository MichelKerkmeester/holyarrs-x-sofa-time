package main

import (
	"fmt"
	"io"
	"strings"
)

// The health command reads GET /api/v1/health/checks and
// GET /api/v1/health/disks, and runs the checks with
// POST /api/v1/health/checks/run. The two reads sit in group see, so they run
// at once. The run sits in group settings (group.go settingsPrefixes), so the
// gate prints a plan and waits for the yes.
//
// The answer shapes come from the release. The checks answer is built in
// app/backend/internal/health/routes.go:110 (answerChecks): {"checks": [...],
// "worst": <state of the first row>, "sync": [...]}, the worst state first.
// A check row is a HealthCheck
// (app/backend/internal/core/model/model.go:522) with the json names id, key,
// kind, subject, state (ok, warning or error), message, since, checked_at and
// confirmed. The sync list holds the ClientHealth rows of the Downloaders
// whose background reads fail (app/backend/internal/downloads/routes_sync.go:90,
// ClientHealth in routes_client.go:32). The disks answer is {"disks": [...]}
// (routes.go:187) with DiskView rows (routes.go:54): path, kind, label,
// free_bytes, total_bytes and full_on, where -1 bytes means unknown. The run
// answers the same checks shape (routes.go:92).

const healthUsage = "Run: holyarrs-cli health [--disks] | health run"

// cmdHealth runs health, health --disks and health run.
func cmdHealth(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var positional []string
	disks := false
	for _, a := range args {
		switch {
		case a == "--disks":
			disks = true
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, healthUsage)
		default:
			positional = append(positional, a)
		}
	}
	if len(positional) > 1 {
		return errf(exitUsage, "%s", healthUsage)
	}
	if len(positional) == 1 {
		if positional[0] != "run" {
			return errf(exitUsage, "Unknown health action %s. %s", outText(positional[0]), healthUsage)
		}
		if disks {
			return errf(exitUsage, "--disks takes no action. %s", healthUsage)
		}
		return cmdHealthRun(g, stdout, stderr)
	}
	if disks {
		return cmdHealthDisks(g, stdout, stderr)
	}
	return cmdHealthChecks(g, stdout, stderr)
}

// cmdHealthChecks runs health. It reads GET /api/v1/health/checks and prints
// the checks as a table.
func cmdHealthChecks(g *globals, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return nameRight(spec, "GET", "/api/v1/health/checks", gateCall(g, dir, name, c, spec, "GET", "/api/v1/health/checks", nil, nil, "", printHealthChecks, nil, stdout, stderr))
}

// cmdHealthDisks runs health --disks. It reads GET /api/v1/health/disks and
// prints the free and total space of every Library folder.
func cmdHealthDisks(g *globals, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return nameRight(spec, "GET", "/api/v1/health/disks", gateCall(g, dir, name, c, spec, "GET", "/api/v1/health/disks", nil, nil, "", printHealthDisks, nil, stdout, stderr))
}

// cmdHealthRun runs health run. It posts to POST /api/v1/health/checks/run
// with no body. The route sits in group settings, so the gate prints a plan
// and sends the post only after the yes. The answer is the checks shape, so
// the same printer as health uses it.
func cmdHealthRun(g *globals, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return nameRight(spec, "POST", "/api/v1/health/checks/run", gateCall(g, dir, name, c, spec, "POST", "/api/v1/health/checks/run", nil, nil, "", printHealthRan, nil, stdout, stderr))
}

// printHealthRan prints the answer of health run. The plain text says what
// was done before the checks table. The printer runs only after the server
// agreed, so the text never claims a run that was refused. With --json the
// answer of the server stays unchanged.
func printHealthRan(w io.Writer, resp *response, jsonOut bool) *cliError {
	if !jsonOut {
		fmt.Fprintln(w, "Ran the health checks.")
	}
	return printHealthChecks(w, resp, jsonOut)
}

// healthKindWords holds the plain words of the health check kinds the
// English message catalogue of HolyArrs names (health.json, the kinds map of
// app/frontend/src/lib/health/checks.ts). A kind it does not name, like
// no_downloader, keeps its code with the underscores as spaces. The Check
// column keeps the key of the row, which is an identifier and not a code.
var healthKindWords = map[string]string{
	"library_folder":      "Library folder",
	"disk_space":          "Free space",
	"source":              "Indexer",
	"downloader":          "Downloader",
	"backups":             "Backups",
	"update":              "Update",
	"config_disk":         "Config folder space",
	"config_folder":       "Config folder",
	"waiting_downloads":   "Downloads waiting for files",
	"clear_waiting":       "Imported downloads still in a Downloader",
	"save_folder":         "Downloader save folder",
	"same_downloader":     "Downloader added twice",
	"unconfirmed_send":    "Unconfirmed send",
	"trailers":            "Trailer reader",
	"people_check":        "People check",
	"plugin_import_check": "Plugin import check",
}

// printHealthChecks prints the checks answer as a table, then the worst state
// and the Downloaders whose background reads fail. Every list of the answer is
// shown or named, so none is dropped in silence.
func printHealthChecks(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["checks"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "No health checks are stored.")
	} else {
		head := []string{"Check", "Kind", "State", "Subject", "Message", "Since", "Checked"}
		rows := make([][]string, 0, len(list))
		for _, item := range list {
			cs, ok := item.(map[string]any)
			if !ok {
				continue
			}
			rows = append(rows, []string{
				strFieldFold(cs, "key"),
				codeText(healthKindWords, strFieldFold(cs, "kind")),
				strFieldFold(cs, "state"),
				strFieldFold(cs, "subject"),
				strFieldFold(cs, "message"),
				localTimeText(strFieldFold(cs, "since")),
				localTimeText(strFieldFold(cs, "checked_at")),
			})
		}
		head, rows = dropEmptyColumns(head, rows)
		printTable(w, head, rows)
	}
	if worst := strFieldFold(m, "worst"); worst != "" {
		switch {
		case worst == "ok" && len(list) > 0:
			fmt.Fprintln(w, "All health checks are fine.")
		case worst != "ok":
			fmt.Fprintf(w, "Worst state: %s.\n", outText(worst))
		}
	}
	// The sync list holds the Downloaders whose background reads are
	// degraded or being checked again (routes_sync.go:90). It is empty
	// while nothing is wrong, so only trouble is named.
	if sync, ok := m["sync"].([]any); ok {
		for _, item := range sync {
			cl, ok := item.(map[string]any)
			if !ok {
				continue
			}
			fmt.Fprintf(w, "Downloader %s: background reads %s.\n", outText(strFieldFold(cl, "name")), outText(strFieldFold(cl, "health")))
		}
	}
	return nil
}

// diskBytes formats a byte count of a disk row. -1 means the server could not
// read the size, and says so in words instead of showing zero. The server
// answers -1 for every folder on a system its free space call does not read,
// like the darwin stub of app/backend/internal/importer/freespace_other.go,
// which returns -1 for all paths. Linux reads the real sizes with statfs
// (freespace_linux.go:11), and a real size prints through bytesText.
func diskBytes(n int64) string {
	if n < 0 {
		return "unknown"
	}
	return bytesText(n)
}

// printHealthDisks prints the disks answer as a table. Every field of a
// DiskView row has a column.
func printHealthDisks(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["disks"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "No disks are listed.")
		return nil
	}
	head := []string{"Disk", "Path", "Kind", "Free", "Total", "Full on"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		d, ok := item.(map[string]any)
		if !ok {
			continue
		}
		label := strFieldFold(d, "label")
		if label == "" {
			label = strFieldFold(d, "path")
		}
		free, _ := numField(d, "free_bytes")
		total, _ := numField(d, "total_bytes")
		rows = append(rows, []string{
			label,
			strFieldFold(d, "path"),
			strFieldFold(d, "kind"),
			diskBytes(free),
			diskBytes(total),
			strFieldFold(d, "full_on"),
		})
	}
	head, rows = dropEmptyColumns(head, rows)
	printTable(w, head, rows)
	return nil
}
