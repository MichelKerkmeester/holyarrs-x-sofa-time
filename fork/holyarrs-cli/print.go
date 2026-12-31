package main

import (
	"fmt"
	"io"
	"slices"
	"strings"
)

// The printers of the everyday commands. Each one reads the fields the real
// server sends and prints the short text of the plan table. With --json the
// printer prints the JSON of the server, unchanged. The source line of each
// answer shape is named in the comment of its printer.

// yearText returns the year as text, or "" when the year is 0 or missing. A
// lookup result without a year sends 0; it is left out everywhere, so nobody
// reads "Big Buck Bunny (0)".
func yearText(m map[string]any) string {
	y, ok := numField(m, "year")
	if !ok || y == 0 {
		return ""
	}
	return fmt.Sprintf("%d", y)
}

// nameYear returns the name with its year in brackets, or the name alone
// when the year is 0 or missing.
func nameYear(m map[string]any) string {
	name := strField(m, "name")
	if y := yearText(m); y != "" {
		return name + " (" + y + ")"
	}
	return name
}

// printAdded prints the answer of POST /api/v1/titles, /shows or /artists:
// "Added <name> (title <id>)." The answer is {"title": {...}, "job_id": N}
// from discover/title_routes.go addTitle (line: WriteJSON StatusCreated with
// "title" and "job_id"), shows/routes_add.go addShow and music/music.go
// addArtist.
func printAdded(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	t, ok := m["title"].(map[string]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	id, _ := numField(t, "id")
	fmt.Fprintf(w, "Added %s (title %d).\n", outText(nameYear(t)), id)
	return nil
}

// printAsked prints the answer of POST /api/v1/asks: "Asked for <name>." or
// the joined text. The answer is {"ask": {...}, "joined": bool, "already":
// bool} from requests/routes_asks.go answerAsk (line: out := map[string]any{
// "ask": vs[0]} with "joined" and "already" in extra).
func printAsked(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	if joined, _ := m["joined"].(bool); joined {
		fmt.Fprintln(w, "Someone asked for this already. You are added.")
		return nil
	}
	if already, _ := m["already"].(bool); already {
		fmt.Fprintln(w, "You asked for this already.")
		return nil
	}
	a, ok := m["ask"].(map[string]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	fmt.Fprintf(w, "Asked for %s.\n", outText(nameYear(a)))
	return nil
}

// printApproved prints the answer of POST /api/v1/asks/{id}/approve:
// "Approved request <id>." The answer is {"ask": {...}} from
// requests/routes_asks.go answerAsk.
func printApproved(w io.Writer, resp *response, jsonOut bool) *cliError {
	return printAskDecided(w, resp, jsonOut, "Approved")
}

// printTurnedDown prints the answer of POST /api/v1/asks/{id}/turn-down:
// "Turned down request <id>." The answer is {"ask": {...}} from
// requests/routes_asks.go answerAsk.
func printTurnedDown(w io.Writer, resp *response, jsonOut bool) *cliError {
	return printAskDecided(w, resp, jsonOut, "Turned down")
}

// printAskDecided prints the decision text of an approve or turn-down
// answer.
func printAskDecided(w io.Writer, resp *response, jsonOut bool, verb string) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	a, ok := m["ask"].(map[string]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	id, _ := numField(a, "id")
	fmt.Fprintf(w, "%s request %d.\n", verb, id)
	return nil
}

// printAsksList prints the answer of GET /api/v1/asks as a table: id, name,
// kind, seasons, state, who asked and when. The answer is {"asks": [...],
// "counts": {...}, "total": N} from requests/routes_asks.go listAsks (line:
// WriteJSON with "asks", "counts" and "total"). Each ask is a requests.View
// from requests/views.go: id, kind, name, season_words, state, state_label,
// asked_by.name, asked_at. An empty list prints "No requests are waiting."
// when the list asked for waiting requests, else "Nothing found."
func printAsksList(waiting bool) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		var m map[string]any
		if decodeJSON(resp.body, &m) != nil {
			return printAnswer(w, resp, false)
		}
		list, ok := m["asks"].([]any)
		if !ok {
			return printAnswer(w, resp, false)
		}
		if len(list) == 0 {
			if waiting {
				fmt.Fprintln(w, "No requests are waiting.")
			} else {
				fmt.Fprintln(w, "Nothing found.")
			}
			return nil
		}
		head := []string{"ID", "Name", "Kind", "Seasons", "State", "Asked by", "When"}
		rows := make([][]string, 0, len(list))
		for _, item := range list {
			a, ok := item.(map[string]any)
			if !ok {
				continue
			}
			id, _ := numField(a, "id")
			askedBy := ""
			if ab, ok := a["asked_by"].(map[string]any); ok {
				askedBy = strField(ab, "name")
			}
			rows = append(rows, []string{
				fmt.Sprintf("%d", id),
				nameYear(a),
				strField(a, "kind"),
				strField(a, "season_words"),
				strField(a, "state_label"),
				askedBy,
				// The server sends asked_at in UTC. The When column shows
				// it in the local zone, like the activity commands do.
				localTimeText(strField(a, "asked_at")),
			})
		}
		printTable(w, head, rows)
		return nil
	}
}

// printSearching prints the answer of POST /api/v1/titles/{id}/search:
// "Searching for <name>." The answer is {"job_ids": [...], "imports_again":
// N} from sources/routes_search_title.go searchTitle (line: WriteJSON
// StatusAccepted with "job_ids" and "imports_again"). The name comes from the
// title the command read before the search.
func printSearching(name string) func(w io.Writer, resp *response, jsonOut bool) *cliError {
	return func(w io.Writer, resp *response, jsonOut bool) *cliError {
		if jsonOut {
			return printAnswer(w, resp, true)
		}
		fmt.Fprintf(w, "Searching for %s.\n", outText(name))
		return nil
	}
}

// printDeleted prints the answer of POST /api/v1/titles/{id}/delete with
// apply true: "Deleted <name>." The answer is the RemovePlan of
// library/delete.go from library/routes_organise.go deleteTitle (line:
// WriteJSON StatusOK with p).
func printDeleted(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	fmt.Fprintf(w, "Deleted %s.\n", outText(strField(m, "name")))
	return nil
}

// deletePlanNote prints the delete plan sentence above the plan id: "This
// would delete <name>: <files> files, <held> into the holding folder for
// <holding_days> days." The preview is the RemovePlan of library/delete.go
// with apply false, from library/routes_organise.go deleteTitle.
func deletePlanNote(w io.Writer, preview []byte) {
	var m map[string]any
	if decodeJSON(preview, &m) != nil {
		return
	}
	name := strField(m, "name")
	held := 0
	if l, ok := m["held"].([]any); ok {
		held = len(l)
	}
	kept := 0
	if l, ok := m["kept"].([]any); ok {
		kept = len(l)
	}
	days, _ := numField(m, "holding_days")
	fmt.Fprintf(w, "This would delete %s: %d files, %d into the holding folder for %d days.\n",
		outText(name), held+kept, held, days)
}

// printLibraryTable prints the answer of GET /api/v1/titles?brief=1 as a
// table: id, name, kind, year and state. The answer is {"titles": [...]} from
// cmd/holyarrs/wire_titles.go listTitles with brief (line: a.listTitlesBrief).
// Each row is a mediafiles.TitleBrief from mediafiles/titles_brief.go: id,
// kind, name, slots. The state of a brief row stands in slots[].state.
func printLibraryTable(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["titles"].([]any)
	if !ok {
		return printAnswer(w, resp, false)
	}
	if len(list) == 0 {
		fmt.Fprintln(w, "Nothing found.")
		return nil
	}
	head := []string{"ID", "Name", "Kind", "Year", "State"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		t, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, _ := numField(t, "id")
		state := ""
		if slots, ok := t["slots"].([]any); ok && len(slots) > 0 {
			if s, ok := slots[0].(map[string]any); ok {
				state = strField(s, "state")
			}
		}
		rows = append(rows, []string{
			fmt.Sprintf("%d", id),
			strField(t, "name"),
			strField(t, "kind"),
			yearText(t),
			state,
		})
	}
	head, rows = dropEmptyColumns(head, rows)
	printTable(w, head, rows)
	return nil
}

// printTitleSummary prints the answer of GET /api/v1/titles/{id}: name, year,
// kind, folder, state and each version with its label, state and pick rules
// name. The answer is a discover.TitleView from discover/title_view.go (line:
// type TitleView struct). A deleted title still answers with a slot state
// "removed"; it is shown, so nobody thinks the title is still there.
func printTitleSummary(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	fmt.Fprintf(w, "Name: %s\n", outText(strField(m, "name")))
	if y := yearText(m); y != "" {
		fmt.Fprintf(w, "Year: %s\n", outText(y))
	}
	if kind := strField(m, "kind"); kind != "" {
		fmt.Fprintf(w, "Kind: %s\n", outText(kind))
	}
	if folder := strField(m, "folder_path"); folder != "" {
		fmt.Fprintf(w, "Folder: %s\n", outText(folder))
	}
	// The state of the title is the state of its first slot. A removed
	// title answers with the slot state "removed".
	if slots, ok := m["slots"].([]any); ok && len(slots) > 0 {
		if s, ok := slots[0].(map[string]any); ok {
			state := strField(s, "state_label")
			if state == "" {
				state = strField(s, "state")
			}
			if state != "" {
				fmt.Fprintf(w, "State: %s\n", outText(state))
			}
		}
	}
	if versions, ok := m["versions"].([]any); ok {
		for _, item := range versions {
			v, ok := item.(map[string]any)
			if !ok {
				continue
			}
			label := strField(v, "label")
			rules := strField(v, "pick_rules_name")
			main := ""
			if b, ok := v["main"].(bool); ok && b {
				main = " (main)"
			}
			fmt.Fprintf(w, "Version: %s%s, pick rules %s\n", outText(label), main, outText(rules))
		}
	}
	return nil
}

// dropEmptyColumns leaves out each column that no row fills, so a field the
// server does not send shows no empty column.
func dropEmptyColumns(head []string, rows [][]string) ([]string, [][]string) {
	var keep []int
	for i := range head {
		if slices.ContainsFunc(rows, func(r []string) bool { return r[i] != "" }) {
			keep = append(keep, i)
		}
	}
	pick := func(r []string) []string {
		out := make([]string, 0, len(keep))
		for _, i := range keep {
			out = append(out, r[i])
		}
		return out
	}
	kept := make([][]string, 0, len(rows))
	for _, r := range rows {
		kept = append(kept, pick(r))
	}
	return pick(head), kept
}

// printFindPeople and printFindAlbums print the other two lists of the
// Library search. They return the number of hits.
func printFindPeople(w io.Writer, m map[string]any) int {
	rows := [][]string{}
	list, _ := m["people"].([]any)
	for _, item := range list {
		p, ok := item.(map[string]any)
		if !ok {
			continue
		}
		var in []string
		titles, _ := p["titles"].([]any)
		for _, x := range titles {
			if t, ok := x.(map[string]any); ok {
				in = append(in, fmt.Sprintf("%s (title %s)", strField(t, "name"), strField(t, "id")))
			}
		}
		rows = append(rows, []string{strField(p, "name"), strings.Join(in, ", ")})
	}
	if len(rows) > 0 {
		fmt.Fprintln(w, "People in your Library:")
		printTable(w, []string{"Name", "In"}, rows)
	}
	return len(rows)
}

func printFindAlbums(w io.Writer, m map[string]any) int {
	rows := [][]string{}
	list, _ := m["albums"].([]any)
	for _, item := range list {
		a, ok := item.(map[string]any)
		if !ok {
			continue
		}
		rows = append(rows, []string{strField(a, "name"), strField(a, "artist"), yearText(a), strField(a, "title_id")})
	}
	if len(rows) > 0 {
		fmt.Fprintln(w, "Albums in your Library:")
		printTable(w, []string{"Album", "Artist", "Year", "Artist title ID"}, rows)
	}
	return len(rows)
}

// printFindLibrary prints the Library hits of GET /api/v1/library/search as
// a table with the title id. The answer is {"titles": [...], "albums": [...],
// "people": [...]} from mediafiles/routes_library_search.go librarySearch
// (line: out := map[string]any{"titles": ..., "albums": ..., "people": ...}).
func printFindLibrary(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, _ := m["titles"].([]any)
	head := []string{"ID", "Name", "Kind", "Year"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		t, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id, _ := numField(t, "id")
		rows = append(rows, []string{
			fmt.Sprintf("%d", id),
			strField(t, "name"),
			strField(t, "kind"),
			yearText(t),
		})
	}
	if len(rows) > 0 {
		fmt.Fprintln(w, "In your Library:")
		printTable(w, head, rows)
	}
	if len(rows)+printFindAlbums(w, m)+printFindPeople(w, m) == 0 {
		fmt.Fprintln(w, "Nothing found.")
	}
	return nil
}

// printFindOutside prints the titles from outside the Library of
// GET /api/v1/search as a table with the id to add them by. The answer is
// {"query": {...}, "titles": [...], "more": [...]} from
// discover/plain_search.go plainSearch (line: out := map[string]any{"query":
// q, "titles": ..., "more": ...}). The more rows are discover.ItemView with
// tmdb_id and kind from metadata.DiscoverItem. A Library title is not shown
// twice: the server already leaves out the rows it holds.
func printFindOutside(w io.Writer, resp *response, jsonOut bool) *cliError {
	if jsonOut {
		return printAnswer(w, resp, true)
	}
	var m map[string]any
	if decodeJSON(resp.body, &m) != nil {
		return printAnswer(w, resp, false)
	}
	list, ok := m["more"].([]any)
	if !ok || len(list) == 0 {
		// For a plain name the server leaves the outside titles to the
		// lookup, which add uses.
		fmt.Fprintln(w, "To add a title that is not there, run: holyarrs-cli add movie|show|artist <name>")
		return nil
	}
	fmt.Fprintln(w, "To add:")
	head := []string{"Add by", "Name", "Kind", "Year"}
	rows := make([][]string, 0, len(list))
	for _, item := range list {
		t, ok := item.(map[string]any)
		if !ok {
			continue
		}
		tmdbID := strField(t, "tmdb_id")
		kind := strField(t, "kind")
		addID := ""
		if tmdbID != "" {
			addID = "tmdb:" + tmdbID
		}
		rows = append(rows, []string{
			addID,
			strField(t, "name"),
			kind,
			yearText(t),
		})
	}
	printTable(w, head, rows)
	return nil
}

// printChoices prints the lookup choices of an add by name, each with the id
// to add it by. The person picks one; the command never picks for them. One
// match says "Found one match. Run:". More say "More than one match. Run one
// of:". Results already in the Library are named before the list.
func printChoices(w io.Writer, kind string, rows [][]string, inLibrary []string) {
	for _, line := range inLibrary {
		fmt.Fprintln(w, line)
	}
	if len(rows) == 1 {
		fmt.Fprintln(w, "Found one match. Run:")
	} else {
		fmt.Fprintln(w, "More than one match. Run one of:")
	}
	for _, r := range rows {
		fmt.Fprintf(w, "  add %s %s  %s\n", outText(kind), outText(r[0]), outText(r[1]))
	}
}

// choicesJSON builds the --json answer of an add by name: an object with
// choices (id, name, year) and in_library.
func choicesJSON(rows [][]string, inLibrary []string) map[string]any {
	choices := make([]any, 0, len(rows))
	for _, r := range rows {
		choices = append(choices, map[string]any{
			"id":   r[0],
			"name": r[1],
			"year": r[2],
		})
	}
	return map[string]any{
		"choices":    choices,
		"in_library": inLibrary,
	}
}
