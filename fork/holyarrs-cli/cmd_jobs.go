package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/url"
	"strconv"
	"strings"
)

// The jobs command reads GET /api/v1/jobs, GET /api/v1/jobs/active and
// GET /api/v1/jobs/{id}. All three sit in group see, so they run at once.
// The answer shapes come from the release. The list answers {"jobs": [...]}
// with Job records as Shown sends them, newest id first
// (app/backend/cmd/holyarrs/wire_health.go:30, answer :40). A Job record
// carries its Go field names because it has no json tags
// (app/backend/internal/core/jobs/records.go:16), and Shown strips the params
// only the job itself needs (app/backend/internal/core/jobs/shown.go:9). The
// active list answers {"jobs": [...]} with ActiveJob rows
// (app/backend/internal/health/routes_schedules.go:287, answer :323), running
// first. One job answers the same record from
// app/backend/internal/library/routes_organise.go:287, with 404 "no such job"
// (:293) for an unknown id and 404 "not found" for an id that is not a
// number (pathID, routes_organise.go:447).

const jobsUsage = "Run: holyarrs-cli jobs [<id>] [--active]"

// cmdJobs runs jobs, jobs <id> and jobs --active.
func cmdJobs(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var positional []string
	active := false
	for _, a := range args {
		switch {
		case a == "--active":
			active = true
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, jobsUsage)
		default:
			positional = append(positional, a)
		}
	}
	if active && len(positional) != 0 {
		return errf(exitUsage, "--active takes no id. %s", jobsUsage)
	}
	if len(positional) > 1 {
		return errf(exitUsage, "%s", jobsUsage)
	}
	switch {
	case active:
		return cmdJobsActive(g, stdout, stderr)
	case len(positional) == 1:
		return cmdJobsOne(g, positional[0], stdout, stderr)
	default:
		return cmdJobsList(g, stdout, stderr)
	}
}

// cmdJobsList runs jobs. It reads GET /api/v1/jobs and prints the rows as a
// table.
func cmdJobsList(g *globals, stdout, stderr io.Writer) *cliError {
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{}
	if cerr := applyLimitFlag(spec, "GET", "/api/v1/jobs", query, g.limit); cerr != nil {
		return cerr
	}
	return nameRight(spec, "GET", "/api/v1/jobs", gateCall(g, dir, name, c, spec, "GET", "/api/v1/jobs", query, nil, "", printJobsList, nil, stdout, stderr))
}

// cmdJobsActive runs jobs --active. It reads GET /api/v1/jobs/active, the
// jobs running or waiting right now.
func cmdJobsActive(g *globals, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	return nameRight(spec, "GET", "/api/v1/jobs/active", gateCall(g, dir, name, c, spec, "GET", "/api/v1/jobs/active", nil, nil, "", printJobsActive, nil, stdout, stderr))
}

// cmdJobsOne runs jobs <id>. It reads GET /api/v1/jobs/{id} and prints the
// whole record. The id goes to the server unchanged, so the server words a
// refusal for an id it does not know.
func cmdJobsOne(g *globals, id string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	path := "/api/v1/jobs/" + url.PathEscape(id)
	return nameRight(spec, "GET", path, gateCall(g, dir, name, c, spec, "GET", path, nil, nil, "", printJobOne, nil, stdout, stderr))
}

// codeText reads a code as plain words: the word of the English message
// catalogue when the map holds one, else the code with its underscores as
// spaces.
func codeText(words map[string]string, code string) string {
	if w, ok := words[code]; ok {
		return w
	}
	return strings.ReplaceAll(code, "_", " ")
}

// jobKindText reads a kind code as words: underscores become spaces, the way
// the server builds the label of an active job (routes_schedules.go:313).
func jobKindText(kind string) string {
	return codeText(nil, kind)
}

// jobWhen picks the time that matches the state of a job row: when it ended
// for a finished job, when it started for a running one, when it runs next
// for a queued one, else when it was created.
func jobWhen(m map[string]any) string {
	for _, key := range []string{"endedat", "startedat", "runafter", "createdat"} {
		if s := strFieldFold(m, key); s != "" {
			return localTimeText(s)
		}
	}
	return ""
}

// jobNote reads the note of a job row: its progress note, else the message
// of its error. JobError carries json tags (records.go:10), so the message
// is read by its own name.
func jobNote(m map[string]any) string {
	if s := strFieldFold(m, "progressnote"); s != "" {
		return s
	}
	if v, ok := fieldFold(m, "error"); ok {
		if e, ok := v.(map[string]any); ok {
			return strFieldFold(e, "message")
		}
	}
	return ""
}

// jobAskedBy reads the AskedBy actor of a job row as words: its kind and its
// id when it has one (database/row.go:9).
func jobAskedBy(m map[string]any) string {
	v, ok := fieldFold(m, "askedby")
	if !ok {
		return ""
	}
	a, ok := v.(map[string]any)
	if !ok {
		return ""
	}
	kind := strFieldFold(a, "kind")
	if n, ok := numField(a, "id"); ok && n != 0 {
		return fmt.Sprintf("%s %d", kind, n)
	}
	return kind
}

// floatField reads a numeric field as a float. The progress of a job is a
// fraction between 0 and 1, which numField would cut to a whole number.
func floatField(m map[string]any, key string) (float64, bool) {
	v, ok := fieldFold(m, key)
	if !ok {
		return 0, false
	}
	switch t := v.(type) {
	case json.Number:
		f, err := t.Float64()
		return f, err == nil
	case float64:
		return t, true
	case string:
		f, err := strconv.ParseFloat(t, 64)
		return f, err == nil
	}
	return 0, false
}

// progressText formats a job progress as a percent.
func progressText(m map[string]any) string {
	p, ok := floatField(m, "progress")
	if !ok {
		return ""
	}
	return fmt.Sprintf("%d%%", int64(p*100+0.5))
}

// printJobsList prints the jobs list answer as a table. The table keeps to
// the main fields of a Job record. One whole record is a jobs <id> read away,
// so the pointer under the table says so and nothing else.
func printJobsList(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["jobs"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "No jobs yet.")
		return nil
	}
	head := []string{"ID", "Kind", "State", "Progress", "When", "Asked by", "Note"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		j, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, _ := numField(j, "id")
		rows = append(rows, []string{
			fmt.Sprintf("%d", id),
			jobKindText(strFieldFold(j, "kind")),
			strFieldFold(j, "state"),
			progressText(j),
			jobWhen(j),
			jobAskedBy(j),
			jobNote(j),
		})
	}
	head, rows = dropEmptyColumns(head, rows)
	printTable(w, head, rows)
	fmt.Fprintln(w, "Run jobs <id> to see one whole record.")
	return nil
}

// printJobsActive prints the active jobs answer as a table. The rows are
// ActiveJob views (routes_schedules.go:287), so every field has a column. The
// Job column shows the label the server gives the kind of each job.
func printJobsActive(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["jobs"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "No jobs are running or waiting.")
		return nil
	}
	head := []string{"ID", "Job", "State", "Progress", "Queued", "Started", "Note", "Asked by"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		j, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, _ := numField(j, "id")
		label := strFieldFold(j, "label")
		if label == "" {
			label = jobKindText(strFieldFold(j, "kind"))
		}
		asked := "the clock"
		if byPerson, ok := j["by_person"].(bool); ok && byPerson {
			asked = "a person"
		}
		rows = append(rows, []string{
			fmt.Sprintf("%d", id),
			label,
			strFieldFold(j, "state"),
			progressText(j),
			localTimeText(strFieldFold(j, "queued_at")),
			localTimeText(strFieldFold(j, "started_at")),
			strFieldFold(j, "note"),
			asked,
		})
	}
	head, rows = dropEmptyColumns(head, rows)
	printTable(w, head, rows)
	return nil
}

// printJobOne prints one job record as lines, every field the server sent.
// Objects are printed as JSON with secrets hidden, the way printJSON does.
func printJobOne(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	id, _ := numField(m, "id")
	fmt.Fprintf(w, "Job %d.\n", id)
	fmt.Fprintf(w, "Kind: %s\n", outText(jobKindText(strFieldFold(m, "kind"))))
	fmt.Fprintf(w, "State: %s\n", outText(strFieldFold(m, "state")))
	if p := progressText(m); p != "" {
		fmt.Fprintf(w, "Progress: %s\n", p)
	}
	if s := strFieldFold(m, "priority"); s != "" {
		fmt.Fprintf(w, "Priority: %s\n", outText(s))
	}
	if n, ok := numField(m, "attempt"); ok {
		max, _ := numField(m, "maxattempts")
		if max > 0 {
			fmt.Fprintf(w, "Attempt: %d of %d\n", n, max)
		} else {
			fmt.Fprintf(w, "Attempt: %d\n", n)
		}
	}
	if s := strFieldFold(m, "progressnote"); s != "" {
		fmt.Fprintf(w, "Note: %s\n", outText(s))
	}
	for _, pair := range [][2]string{
		{"runafter", "Run after"},
		{"startedat", "Started"},
		{"endedat", "Ended"},
		{"createdat", "Created"},
		{"updatedat", "Updated"},
	} {
		if s := strFieldFold(m, pair[0]); s != "" {
			fmt.Fprintf(w, "%s: %s\n", pair[1], localTimeText(s))
		}
	}
	if s := jobAskedBy(m); s != "" {
		fmt.Fprintf(w, "Asked by: %s\n", outText(s))
	}
	for _, pair := range [][2]string{
		{"createdby", "Created by"},
		{"updatedby", "Updated by"},
	} {
		if v, ok := fieldFold(m, pair[0]); ok {
			if a, ok := v.(map[string]any); ok {
				kind := strFieldFold(a, "kind")
				if n, ok := numField(a, "id"); ok && n != 0 {
					kind = fmt.Sprintf("%s %d", kind, n)
				}
				if kind != "" {
					fmt.Fprintf(w, "%s: %s\n", pair[1], outText(kind))
				}
			}
		}
	}
	for _, pair := range [][2]string{
		{"subject", "Subject"},
		{"params", "Params"},
		{"result", "Result"},
	} {
		if v, ok := fieldFold(m, pair[0]); ok && nonEmptyField(m, pair[0]) {
			b, err := marshalJSON(hideSecrets(v), false)
			if err == nil {
				fmt.Fprintf(w, "%s: %s", pair[1], b)
			}
		}
	}
	if v, ok := fieldFold(m, "error"); ok {
		if e, ok := v.(map[string]any); ok && len(e) > 0 {
			code := strFieldFold(e, "code")
			msg := strFieldFold(e, "message")
			if code != "" && msg != "" {
				fmt.Fprintf(w, "Error: %s: %s\n", outText(code), outText(msg))
			} else if msg != "" {
				fmt.Fprintf(w, "Error: %s\n", outText(msg))
			}
		}
	}
	if s := strFieldFold(m, "dedupekey"); s != "" {
		fmt.Fprintf(w, "Dedupe key: %s\n", outText(s))
	}
	return nil
}
