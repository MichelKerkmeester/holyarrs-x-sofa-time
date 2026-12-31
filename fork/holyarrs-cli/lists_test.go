package main

import (
	"fmt"
	"strings"
	"testing"
)

// The fixtures of TestListTables are long lists in the shapes the real
// handlers answer, so a table that cuts its rows can be told from one that
// shows every row that came.

// manyEvents builds n history rows with the Go field names of database.Event
// and the json names of EventView, like defaultEvents.
func manyEvents(n int) []map[string]any {
	rows := make([]map[string]any, 0, n)
	for i := 1; i <= n; i++ {
		rows = append(rows, map[string]any{
			"ID": int64(i), "At": "2026-01-02T15:04:05Z",
			"Kind": "download_sent", "Summary": fmt.Sprintf("Row%02d", i),
			"title_name": "Example Movie",
		})
	}
	return rows
}

// manyJobRows builds n job rows with the Go field names of the Job record,
// like defaultJobRows.
func manyJobRows(n int) []map[string]any {
	rows := make([]map[string]any, 0, n)
	for i := 1; i <= n; i++ {
		rows = append(rows, map[string]any{
			"ID": int64(900 + i), "Kind": "standin_search", "State": "done",
			"CreatedAt": "2026-01-02T15:00:00Z",
		})
	}
	return rows
}

// manyMessages builds n message rows with the json names of Message, like
// defaultMessages. No row carries read_at, so all are unread.
func manyMessages(n int) []map[string]any {
	rows := make([]map[string]any, 0, n)
	for i := 1; i <= n; i++ {
		rows = append(rows, map[string]any{
			"id": int64(i), "created_at": "2026-01-02T15:04:05Z",
			"kind": "ready", "text": fmt.Sprintf("Message %02d text", i),
		})
	}
	return rows
}

// manyAskRows builds n ask rows with the json names of requests.View, like
// the built-in asks of the stand-in.
func manyAskRows(n int) []map[string]any {
	rows := make([]map[string]any, 0, n)
	for i := 1; i <= n; i++ {
		rows = append(rows, map[string]any{
			"id": int64(i), "kind": "movie", "name": fmt.Sprintf("Request %02d", i),
			"state": "asked", "state_label": "Asked",
			"asked_by": map[string]any{"id": 2, "name": "Ada Example"},
			"asked_at": "2026-01-02T15:04:05Z",
		})
	}
	return rows
}

// manyDownloadRows builds n download rows with the field names of
// DownloadRow, like defaultDownloadRows.
func manyDownloadRows(n int) []map[string]any {
	rows := make([]map[string]any, 0, n)
	for i := 1; i <= n; i++ {
		rows = append(rows, map[string]any{
			"id": int64(i), "state": "downloading", "label": "Downloading", "active": true,
			"phase": "downloading", "name": fmt.Sprintf("Download %02d", i),
			"title": "Example Movie", "downloader": "nas", "size": int64(1000), "can_act": true,
		})
	}
	return rows
}

// manyWatched builds a my/watched answer with n watched seasons of the show
// 201, whose brief name the stand-in knows.
func manyWatched(n int) map[string]any {
	seasons := map[string]any{}
	for i := 1; i <= n; i++ {
		seasons[fmt.Sprintf("%d", i)] = 1
	}
	return map[string]any{
		"enabled": true, "linked": true,
		"movies": []any{},
		"shows":  map[string]any{"201": seasons},
	}
}

// cutLines returns the count lines of an output: the lines that say how many
// rows show of how many there are. The paging notes of --all start with
// other words and are not count lines.
func cutLines(out string) []string {
	var lines []string
	for _, l := range strings.Split(out, "\n") {
		if strings.HasPrefix(l, "Showing ") && strings.Contains(l, " of ") {
			lines = append(lines, l)
		}
	}
	return lines
}

// TestListTables proves how the list commands print a long answer. With
// --all or --limit a table shows every row that came. Without them it shows
// 20 rows and one last line says how many there are and names the flags,
// the same words for the display cut and for a cut of the server. Never do
// two count lines stand side by side. With --json the answer of the server
// goes out unchanged.
func TestListTables(t *testing.T) {
	tests := []struct {
		name     string
		key      string
		setup    func(st *standin)
		args     []string
		mark     string // text every printed row of the list carries
		wantRows int    // rows of the list the output shows
		wantLine string // the one count line, empty when none may appear
		json     bool   // the answer goes out as JSON, counted by field
	}{
		{
			name:     "history --all shows every row",
			key:      adminKey,
			setup:    func(st *standin) { st.setEvents(manyEvents(45)) },
			args:     []string{"history", "--all"},
			mark:     "Row",
			wantRows: 45,
		},
		{
			name:     "history --limit shows every row that came",
			key:      adminKey,
			setup:    func(st *standin) { st.setEvents(manyEvents(45)) },
			args:     []string{"history", "--limit", "30"},
			mark:     "Row",
			wantRows: 30,
			wantLine: "Showing 30 of 45. Use --all or --limit.",
		},
		{
			name:     "history without flags shows 20 rows and names the flags",
			key:      adminKey,
			setup:    func(st *standin) { st.setEvents(manyEvents(45)) },
			args:     []string{"history"},
			mark:     "Row",
			wantRows: 20,
			wantLine: "Showing 20 of 45. Use --all or --limit.",
		},
		{
			// The server sends 50 of the 60 events and the table cuts its
			// rows too. One line says both: 20 rows show of the 60 there
			// are, and it names the flags.
			name:     "history with a server cut and a display cut prints one line",
			key:      adminKey,
			setup:    func(st *standin) { st.setEvents(manyEvents(60)) },
			args:     []string{"history"},
			mark:     "Row",
			wantRows: 20,
			wantLine: "Showing 20 of 60. Use --all or --limit.",
		},
		{
			name:     "history --all --json keeps the answer of the server",
			key:      adminKey,
			setup:    func(st *standin) { st.setEvents(manyEvents(45)) },
			args:     []string{"history", "--all", "--json"},
			wantRows: 45,
			json:     true,
		},
		{
			name:     "jobs --all shows every row",
			key:      adminKey,
			setup:    func(st *standin) { st.setJobRows(manyJobRows(45)) },
			args:     []string{"jobs", "--all"},
			mark:     "standin search",
			wantRows: 45,
		},
		{
			name:     "jobs --limit shows every row that came",
			key:      adminKey,
			setup:    func(st *standin) { st.setJobRows(manyJobRows(45)) },
			args:     []string{"jobs", "--limit", "30"},
			mark:     "standin search",
			wantRows: 30,
		},
		{
			name:     "messages --limit shows every row that came",
			key:      readKey,
			setup:    func(st *standin) { st.setMessages(manyMessages(45)) },
			args:     []string{"messages", "--limit", "45"},
			mark:     "Message ",
			wantRows: 45,
		},
		{
			// The messages route answers at most 30 rows without a limit,
			// so 30 come and the table shows 20 of them.
			name:     "messages without flags shows 20 rows and names the flags",
			key:      readKey,
			setup:    func(st *standin) { st.setMessages(manyMessages(45)) },
			args:     []string{"messages"},
			mark:     "Message ",
			wantRows: 20,
			wantLine: "Showing 20 of 30. Use --all or --limit.",
		},
		{
			name:     "asks --all shows every row",
			key:      readKey,
			setup:    func(st *standin) { st.setAskRows(manyAskRows(45)) },
			args:     []string{"asks", "--all"},
			mark:     "Request ",
			wantRows: 45,
		},
		{
			name:     "asks --limit shows as many rows as asked for",
			key:      readKey,
			setup:    func(st *standin) { st.setAskRows(manyAskRows(45)) },
			args:     []string{"asks", "--limit", "30"},
			mark:     "Request ",
			wantRows: 30,
			wantLine: "Showing 30 of 45. Use --all or --limit.",
		},
		{
			name:     "asks without flags shows 20 rows and names the flags",
			key:      readKey,
			setup:    func(st *standin) { st.setAskRows(manyAskRows(45)) },
			args:     []string{"asks"},
			mark:     "Request ",
			wantRows: 20,
			wantLine: "Showing 20 of 45. Use --all or --limit.",
		},
		{
			name:     "library --all shows every row",
			key:      readKey,
			setup:    func(st *standin) { st.setTitleCount(45) },
			args:     []string{"library", "--all"},
			mark:     "Title ",
			wantRows: 45,
		},
		{
			name:     "library without flags shows 20 rows and names the flags",
			key:      readKey,
			setup:    func(st *standin) { st.setTitleCount(45) },
			args:     []string{"library"},
			mark:     "Title ",
			wantRows: 20,
			wantLine: "Showing 20 of 45. Use --all or --limit.",
		},
		{
			name:     "watched --all shows every row",
			key:      readKey,
			setup:    func(st *standin) { st.setWatched(manyWatched(45)) },
			args:     []string{"watched", "--all"},
			mark:     "Example Show",
			wantRows: 45,
		},
		{
			name:     "downloads --all shows every row",
			key:      readKey,
			setup:    func(st *standin) { st.setDownloadRows(manyDownloadRows(45)) },
			args:     []string{"downloads", "--all"},
			mark:     "Download ",
			wantRows: 45,
		},
		{
			name:     "api GET titles --all shows every row",
			key:      readKey,
			setup:    func(st *standin) { st.setTitleCount(45) },
			args:     []string{"api", "GET", "/api/v1/titles", "--all"},
			mark:     "Title ",
			wantRows: 45,
		},
		{
			name:     "api GET titles without flags shows 20 rows and names the flags",
			key:      readKey,
			setup:    func(st *standin) { st.setTitleCount(45) },
			args:     []string{"api", "GET", "/api/v1/titles"},
			mark:     "Title ",
			wantRows: 20,
			wantLine: "Showing 20 of 45. Use --all or --limit.",
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", tc.key)
			tc.setup(st)
			code, out, errOut := runCLI(t, "", tc.args...)
			if code != exitOK {
				t.Fatalf("code = %d, want %d, err %q", code, exitOK, errOut)
			}
			lines := cutLines(out)
			if tc.wantLine == "" {
				if len(lines) != 0 {
					t.Fatalf("count lines = %v, want none, out:\n%s", lines, out)
				}
			} else if len(lines) != 1 || lines[0] != tc.wantLine {
				t.Fatalf("count lines = %v, want exactly %q, out:\n%s", lines, tc.wantLine, out)
			}
			if tc.json {
				if !strings.Contains(out, `"events"`) {
					t.Fatalf("out = %q, want the JSON answer of the server", out)
				}
				if n := strings.Count(out, `"Summary": "Row`); n != tc.wantRows {
					t.Fatalf("JSON rows = %d, want %d, out:\n%s", n, tc.wantRows, out)
				}
				return
			}
			if n := strings.Count(out, tc.mark); n != tc.wantRows {
				t.Fatalf("rows shown = %d, want %d, out:\n%s", n, tc.wantRows, out)
			}
		})
	}
}

// TestLimitRefused proves that a command without a limit says so. A flag
// that is taken and then ignored lets a person believe a list is short.
func TestLimitRefused(t *testing.T) {
	st := newStandin(t)
	testEnv(t)
	addServer(t, st, "home", adminKey)
	for _, args := range [][]string{
		{"server", "list"},
		{"status"},
		{"routes", "titles"},
		{"route", "GET", "/api/v1/titles"},
		{"find", "example"},
		{"library"},
		{"title", "1"},
		{"add", "movie", "example"},
		{"ask", "movie", "tmdb:1"},
		{"asks", "approve", "1"},
		{"search-now", "1"},
		{"delete", "1"},
	} {
		t.Run(strings.Join(args, " "), func(t *testing.T) {
			code, out, errOut := runCLI(t, "", append(args, "--limit", "5")...)
			if code != exitUsage || !strings.Contains(errOut, "--limit is not used") {
				t.Fatalf("code = %d, out %q, err %q, want %d and a line that names --limit", code, out, errOut, exitUsage)
			}
		})
	}
}
