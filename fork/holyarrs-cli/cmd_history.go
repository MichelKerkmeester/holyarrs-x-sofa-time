package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"
)

// The history and watched commands read GET /api/v1/events and
// GET /api/v1/my/watched. The events answer is built in
// app/backend/internal/shows/history_events.go:337 from EventView rows (:22)
// that embed database.Event (app/backend/internal/core/database/events.go:36),
// which carries its Go field names. The watched answer is MyWatched
// (app/backend/internal/mediaservers/watched_mine.go:15). The ids of watched
// titles get their names from GET /api/v1/titles?ids=...&brief=1, whose rows
// are TitleBrief (app/backend/internal/mediafiles/titles_brief.go:16).

const historyUsage = "Run: holyarrs-cli history [--title <text|id>] [--kind <k>] [--from <date>] [--to <date>]"
const watchedUsage = "Run: holyarrs-cli watched"

// cmdHistory runs history. It reads GET /api/v1/events with the filters the
// person gives and prints the rows as a table.
func cmdHistory(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	var title, kind, from, to string
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case a == "--title":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --title needs a name or an id. %s", historyUsage)
			}
			i++
			title = args[i]
		case strings.HasPrefix(a, "--title="):
			title = strings.TrimPrefix(a, "--title=")
		case a == "--kind":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --kind needs a kind. %s", historyUsage)
			}
			i++
			kind = args[i]
		case strings.HasPrefix(a, "--kind="):
			kind = strings.TrimPrefix(a, "--kind=")
		case a == "--from":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --from needs a date like 2026-10-01. %s", historyUsage)
			}
			i++
			from = args[i]
		case strings.HasPrefix(a, "--from="):
			from = strings.TrimPrefix(a, "--from=")
		case a == "--to":
			if i+1 >= len(args) {
				return errf(exitUsage, "Flag --to needs a date like 2026-10-31. %s", historyUsage)
			}
			i++
			to = args[i]
		case strings.HasPrefix(a, "--to="):
			to = strings.TrimPrefix(a, "--to=")
		case strings.HasPrefix(a, "-"):
			return errf(exitUsage, "Unknown flag %s. %s", a, historyUsage)
		default:
			return errf(exitUsage, "%s", historyUsage)
		}
	}
	if from != "" && !validEventDay(from) {
		return errf(exitUsage, "Flag --from needs a date like 2026-10-01 or a full time.")
	}
	if to != "" && !validEventDay(to) {
		return errf(exitUsage, "Flag --to needs a date like 2026-10-31 or a full time.")
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	query := url.Values{}
	if kind != "" {
		query.Set("kind", kind)
	}
	if from != "" {
		query.Set("from", from)
	}
	if to != "" {
		query.Set("to", to)
	}
	if cerr := applyLimitFlag(spec, "GET", "/api/v1/events", query, g.limit); cerr != nil {
		return cerr
	}
	if title != "" {
		if id, err := strconv.ParseInt(title, 10, 64); err == nil && id > 0 {
			query.Set("title", title)
		} else {
			// A name is looked up, never guessed.
			id, cerr := resolveTitleID(g, dir, name, c, spec, title, stdout, stderr)
			if cerr != nil {
				return cerr
			}
			query.Set("title", strconv.FormatInt(id, 10))
		}
	}
	return nameRight(spec, "GET", "/api/v1/events", gateCall(g, dir, name, c, spec, "GET", "/api/v1/events", query, nil, "", printHistory(kind), nil, stdout, stderr))
}

// validEventDay says the value is a day or a full RFC 3339 time, the two
// shapes parseDay of history_events.go:60 reads.
func validEventDay(v string) bool {
	if _, err := time.Parse("2006-01-02", v); err == nil {
		return true
	}
	_, err := time.Parse(time.RFC3339, v)
	return err == nil
}

// eventKindWords holds the plain words of the event kinds the English
// message catalogue of HolyArrs names (downloads.json, the SYSTEM_LINE map
// of app/frontend/src/lib/downloads/history-panel.ts). A kind it does not
// name keeps its code with the underscores as spaces.
var eventKindWords = map[string]string{
	"signed_in":       "Signed in",
	"signed_out":      "Signed out",
	"sign_in_failed":  "Sign-in failed",
	"api_key_created": "Key made",
	"api_key_deleted": "Key deleted",
}

// printHistory prints the events answer as a table: when it happened in the
// local zone, the kind in plain words, the summary, the title, the episode,
// the actor and who asked. The gate prints the note when the server cut the
// list. An empty list names the kind that was asked for, because the server
// takes any kind and answers no list of known ones
// (app/backend/internal/shows/history_events.go:193).
func printHistory(kind string) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		var m map[string]any
		if decodeJSON(resp.body, &m) != nil {
			return printAnswer(w, resp, false)
		}
		list, ok := m["events"].([]any)
		if !ok {
			return printAnswer(w, resp, false)
		}
		if len(list) == 0 {
			if kind != "" {
				fmt.Fprintf(w, "No history entries match. The kind %q may not exist. Run history without --kind to see the kinds this server has.\n", outText(kind))
			} else {
				fmt.Fprintln(w, "No history entries match.")
			}
			return nil
		}
		head := []string{"When", "Kind", "Summary", "Title", "Episode", "Actor", "Asked by"}
		rows := make([][]string, 0, len(list))
		for _, item := range list {
			e, ok := item.(map[string]any)
			if !ok {
				continue
			}
			rows = append(rows, []string{
				localTimeText(strFieldFold(e, "at")),
				codeText(eventKindWords, strFieldFold(e, "kind")),
				strFieldFold(e, "summary"),
				strFieldFold(e, "title_name"),
				strFieldFold(e, "episode"),
				strFieldFold(e, "actor_name"),
				listText(e, "asked_names"),
			})
		}
		head, rows = dropEmptyColumns(head, rows)
		fitHistoryTable(head, rows)
		printTable(w, head, rows)
		return nil
	}
}

// historyLineMax is the longest line the history table prints, in
// characters.
const historyLineMax = 200

// fitHistoryTable shortens the cells of a history table until no line is
// longer than historyLineMax. A long summary made lines of more than 200
// characters. The widest column gives way first, every cut is marked with
// "...", and the When column keeps its fixed format. History has no id
// column, so no id is cut. The widths are read the way printTable reads
// them, over the rows it shows, so the bound holds for what is printed.
// With --all or --limit printTable shows every row, so every row is read
// here too.
func fitHistoryTable(head []string, rows [][]string) {
	shown := rows
	if !tableFull && len(shown) > 20 {
		shown = shown[:20]
	}
	// The When column keeps its fixed format.
	exempt := -1
	for i, h := range head {
		if h == "When" {
			exempt = i
		}
	}
	for {
		widths := make([]int, len(head))
		for i, h := range head {
			widths[i] = len(h)
		}
		for _, r := range shown {
			for i, cell := range r {
				if i < len(widths) && len(cell) > widths[i] {
					widths[i] = len(cell)
				}
			}
		}
		total := 2 * (len(head) - 1)
		for _, w := range widths {
			total += w
		}
		if total <= historyLineMax {
			return
		}
		// The widest column but When gives way, never below a floor that
		// keeps a word readable.
		const floor = 8
		widest := -1
		for i := range widths {
			if i == exempt {
				continue
			}
			if widths[i] > floor && (widest == -1 || widths[i] > widths[widest]) {
				widest = i
			}
		}
		if widest == -1 {
			return
		}
		cut := widths[widest] - 10
		if cut < floor {
			cut = floor
		}
		for _, r := range shown {
			if widest < len(r) && len(r[widest]) > cut {
				r[widest] = cutCell(r[widest], cut)
			}
		}
	}
}

// cutCell shortens a cell to at most n bytes and marks the cut with "...".
// It never splits a rune.
func cutCell(s string, n int) string {
	if len(s) <= n {
		return s
	}
	if n < 4 {
		n = 4
	}
	end := 0
	for i, r := range s {
		if i+utf8.RuneLen(r) > n-3 {
			break
		}
		end = i + utf8.RuneLen(r)
	}
	return s[:end] + "..."
}

// listText joins the texts of a list field, so a list the server sends is
// named in the table instead of dropped. An object in the list gives its
// name.
func listText(m map[string]any, key string) string {
	v, ok := fieldFold(m, key)
	if !ok {
		return ""
	}
	list, ok := v.([]any)
	if !ok {
		return ""
	}
	var parts []string
	for _, item := range list {
		switch t := item.(type) {
		case string:
			parts = append(parts, t)
		case map[string]any:
			if n := strFieldFold(t, "name"); n != "" {
				parts = append(parts, n)
			}
		}
	}
	return strings.Join(parts, ", ")
}

// intOf reads a bare JSON number as an int64.
func intOf(v any) (int64, bool) {
	switch t := v.(type) {
	case json.Number:
		n, err := t.Int64()
		return n, err == nil
	case float64:
		return int64(t), true
	}
	return 0, false
}

// resolveTitleID reads the id of one title name through GET /api/v1/titles
// with q and brief=1. No match and several matches end the run with exit 2
// and the choices in words. One match gives its id. A name is never guessed.
func resolveTitleID(g *globals, dir, name string, c *client, spec *serverSpec, term string, stdout, stderr io.Writer) (int64, *cliError) {
	m, cerr := readTitlesBrief(dir, name, c, spec, url.Values{"q": []string{term}, "brief": []string{"1"}}, stderr)
	if cerr != nil {
		return 0, cerr
	}
	list, _ := m["titles"].([]any)
	type choice struct {
		id   int64
		name string
		kind string
	}
	var choices []choice
	for _, item := range list {
		t, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, ok := numField(t, "id")
		if !ok {
			continue
		}
		choices = append(choices, choice{id, strFieldFold(t, "name"), strFieldFold(t, "kind")})
	}
	if len(choices) == 1 {
		return choices[0].id, nil
	}
	if g.json {
		rows := make([]any, 0, len(choices))
		for _, ch := range choices {
			rows = append(rows, map[string]any{"id": ch.id, "name": ch.name, "kind": ch.kind})
		}
		printJSON(stdout, map[string]any{"choices": rows})
		return 0, errf(exitUsage, "")
	}
	if len(choices) == 0 {
		fmt.Fprintf(stdout, "Nothing found for %s.\n", outText(term))
		return 0, errf(exitUsage, "")
	}
	fmt.Fprintln(stdout, "More than one match. Run again with --title <id>:")
	head := []string{"ID", "Name", "Kind"}
	rows := make([][]string, 0, len(choices))
	for _, ch := range choices {
		rows = append(rows, []string{strconv.FormatInt(ch.id, 10), ch.name, ch.kind})
	}
	printTable(stdout, head, rows)
	return 0, errf(exitUsage, "")
}

// readTitlesBrief sends GET /api/v1/titles with the given query as an
// internal read: the same gate check as every call, but not the care gate,
// so it cannot take the yes, the dry run or the reveal file of the call that
// follows it.
func readTitlesBrief(dir, name string, c *client, spec *serverSpec, query url.Values, stderr io.Writer) (map[string]any, *cliError) {
	if _, _, cerr := gateCheck(c, spec, cachePath(dir, name), "GET", "GET", "/api/v1/titles", stderr); cerr != nil {
		return nil, cerr
	}
	resp, cerr := c.do("GET", "/api/v1/titles", query)
	if cerr != nil {
		return nil, cerr
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return nil, errf(exitFail, "The server did not answer with JSON.")
	}
	return m, nil
}

// gateRead sends one read through the gate and returns the answer, without
// printing it. The caller prints the answers of its reads together. A dry
// run prints its block and sends nothing, so the answer is nil then.
func gateRead(g *globals, dir, name string, c *client, spec *serverSpec, rawPath string, query url.Values, stdout, stderr io.Writer) (*response, *cliError) {
	var captured *response
	printer := func(w io.Writer, resp *response, jsonOut bool) *cliError {
		captured = resp
		return nil
	}
	cerr := gateCall(g, dir, name, c, spec, "GET", rawPath, query, nil, "", printer, nil, stdout, stderr)
	if cerr != nil {
		return nil, cerr
	}
	return captured, nil
}

// cmdWatched runs watched. It reads GET /api/v1/my/watched and resolves the
// names of the watched titles with GET /api/v1/titles?ids=...&brief=1, at
// most 500 ids per call, the way the server reads them (titles_brief.go:31).
func cmdWatched(g *globals, args []string, stdout, stderr io.Writer) *cliError {
	if cerr := noLimitFlag(g); cerr != nil {
		return cerr
	}
	if len(args) != 0 {
		return errf(exitUsage, "%s", watchedUsage)
	}
	dir, name, c, spec, cerr := prepare(g, stderr)
	if cerr != nil {
		return cerr
	}
	resp, cerr := gateRead(g, dir, name, c, spec, "/api/v1/my/watched", nil, stdout, stderr)
	if cerr != nil {
		return nameRight(spec, "GET", "/api/v1/my/watched", cerr)
	}
	if resp == nil {
		// A dry run printed its block and sent nothing.
		return nil
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return errf(exitFail, "The server did not answer with JSON.")
	}
	enabled, okEnabled := m["enabled"].(bool)
	linked, okLinked := m["linked"].(bool)
	if !okEnabled || !okLinked {
		return printAnswer(stdout, resp, g.json)
	}
	if !g.json && !enabled {
		fmt.Fprintln(stdout, "Watch history is off on this server.")
		return nil
	}
	if !g.json && !linked {
		fmt.Fprintln(stdout, "No Plex, Jellyfin or Emby account is linked to you.")
		return nil
	}
	// The ids of the watched movies and shows.
	var movieIDs []int64
	if list, ok := m["movies"].([]any); ok {
		for _, item := range list {
			if id, ok := intOf(item); ok {
				movieIDs = append(movieIDs, id)
			}
		}
	}
	type seasonCount struct {
		show   int64
		season int64
		count  int64
	}
	var showRows []seasonCount
	if shows, ok := m["shows"].(map[string]any); ok {
		for showKey, seasons := range shows {
			showID, err := strconv.ParseInt(showKey, 10, 64)
			if err != nil {
				continue
			}
			sm, ok := seasons.(map[string]any)
			if !ok {
				continue
			}
			for seasonKey, count := range sm {
				season, err := strconv.ParseInt(seasonKey, 10, 64)
				if err != nil {
					continue
				}
				n, ok := intOf(count)
				if !ok {
					continue
				}
				showRows = append(showRows, seasonCount{showID, season, n})
			}
		}
	}
	// Every id gets its name, in chunks of 500 like the server reads them.
	// The ids are sorted and held once, so the calls read the same on every
	// run and a show with several seasons is read once.
	ids := append([]int64(nil), movieIDs...)
	for _, r := range showRows {
		ids = append(ids, r.show)
	}
	sort.Slice(ids, func(i, j int) bool { return ids[i] < ids[j] })
	unique := ids[:0]
	for _, id := range ids {
		if len(unique) == 0 || unique[len(unique)-1] != id {
			unique = append(unique, id)
		}
	}
	ids = unique
	names := map[int64]string{}
	var briefRows []any
	for start := 0; start < len(ids); start += 500 {
		end := start + 500
		if end > len(ids) {
			end = len(ids)
		}
		parts := make([]string, 0, end-start)
		for _, id := range ids[start:end] {
			parts = append(parts, strconv.FormatInt(id, 10))
		}
		query := url.Values{"ids": []string{strings.Join(parts, ",")}, "brief": []string{"1"}}
		brief, cerr := readTitlesBrief(dir, name, c, spec, query, stderr)
		if cerr != nil {
			return cerr
		}
		list, _ := brief["titles"].([]any)
		briefRows = append(briefRows, list...)
		for _, item := range list {
			t, ok := item.(map[string]any)
			if !ok {
				continue
			}
			id, ok := numField(t, "id")
			if !ok {
				continue
			}
			names[id] = strFieldFold(t, "name")
		}
	}
	nameOf := func(id int64) string {
		if n := names[id]; n != "" {
			return n
		}
		return fmt.Sprintf("title %d", id)
	}
	if g.json {
		// One object holds both answers, so a program can read them.
		out := map[string]any{"watched": m}
		if briefRows != nil {
			out["titles"] = briefRows
		}
		printJSON(stdout, out)
		return nil
	}
	if len(movieIDs) == 0 && len(showRows) == 0 {
		fmt.Fprintln(stdout, "Nothing is marked as watched.")
		return nil
	}
	sort.Slice(movieIDs, func(i, j int) bool {
		ni, nj := nameOf(movieIDs[i]), nameOf(movieIDs[j])
		if ni != nj {
			return ni < nj
		}
		return movieIDs[i] < movieIDs[j]
	})
	sort.Slice(showRows, func(i, j int) bool {
		ni, nj := nameOf(showRows[i].show), nameOf(showRows[j].show)
		if ni != nj {
			return ni < nj
		}
		if showRows[i].show != showRows[j].show {
			return showRows[i].show < showRows[j].show
		}
		return showRows[i].season < showRows[j].season
	})
	if len(movieIDs) > 0 {
		rows := make([][]string, 0, len(movieIDs))
		for _, id := range movieIDs {
			rows = append(rows, []string{strconv.FormatInt(id, 10), nameOf(id)})
		}
		printTable(stdout, []string{"ID", "Watched movies"}, rows)
	}
	if len(showRows) > 0 {
		rows := make([][]string, 0, len(showRows))
		for _, r := range showRows {
			rows = append(rows, []string{
				strconv.FormatInt(r.show, 10),
				nameOf(r.show),
				strconv.FormatInt(r.season, 10),
				strconv.FormatInt(r.count, 10),
			})
		}
		printTable(stdout, []string{"ID", "Show", "Season", "Watched"}, rows)
	}
	return nil
}
