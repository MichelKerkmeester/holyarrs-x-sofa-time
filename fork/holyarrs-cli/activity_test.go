package main

import (
	"strings"
	"testing"
	"time"
	"unicode/utf8"
)

// fixZone swaps the zone the server times print in for a fixed one, so a
// test reads the same text on every machine.
func fixZone(t *testing.T, offsetSeconds int) {
	t.Helper()
	old := localZone
	localZone = time.FixedZone("TEST", offsetSeconds)
	t.Cleanup(func() { localZone = old })
}

// TestCalendar proves the calendar command lists the dates of the answer as
// a table, with the air time of a timed row in the local zone and the air
// day of any other row, and that it refuses a bad range before it calls.
func TestCalendar(t *testing.T) {
	t.Run("calendar lists the dates as a table", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "calendar", "--from", "2026-01-01", "--to", "2026-01-31")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/calendar")
		if len(reqs) != 1 {
			t.Fatalf("requests = %+v, want one", reqs)
		}
		if !strings.Contains(reqs[0].Query, "from=2026-01-01") || !strings.Contains(reqs[0].Query, "to=2026-01-31") {
			t.Fatalf("query = %q, want from and to", reqs[0].Query)
		}
		for _, want := range []string{
			"Airs between 2026-01-01 and 2026-01-31.",
			"Example Show",
			"S01E02 The Example",
			"Example Movie (2026)",
			"Example Album",
			"Ada Example",
			"In cinemas",
			"Album release",
			"Missing",
			"You follow 2 titles.",
			"3 people use this server.",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		// The timed episode shows its air time in the fixed zone, two hours
		// ahead of UTC. The cinema date keeps its air day, because a date
		// that is not timed stands at midnight UTC of that day.
		if !strings.Contains(out, "2026-01-02 17:04") {
			t.Errorf("out = %q, want the local air time", out)
		}
		if !strings.Contains(out, "2026-01-03") {
			t.Errorf("out = %q, want the air day", out)
		}
		if strings.Contains(out, `"dates"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("calendar shows the catalogue words of a kind and a state", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The words come from the English message catalogue of HolyArrs
		// (discover.json, the kindWord map of calendar.ts). A code it does
		// not name keeps its underscores as spaces.
		st.setCalendarDates([]map[string]any{
			{"title_id": int64(201), "name": "Example Movie", "year": 2026, "kind": "digital",
				"date": "2026-01-03T00:00:00Z", "timed": false, "air_day": "2026-01-03", "state": "not_out_yet"},
			{"title_id": int64(202), "name": "Another Movie", "year": 2026, "kind": "physical",
				"date": "2026-01-04T00:00:00Z", "timed": false, "air_day": "2026-01-04", "state": "wanted"},
			{"title_id": int64(203), "name": "Example Show", "kind": "episode",
				"date": "2026-01-05T00:00:00Z", "timed": false, "air_day": "2026-01-05", "state": "needs_a_decision"},
		})
		code, out, _ := runCLI(t, "", "calendar", "--from", "2026-01-01", "--to", "2026-01-31")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"Movie release", "Not out yet", "needs a decision", "wanted"} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		for _, raw := range []string{"digital", "physical", "not_out_yet", "needs_a_decision"} {
			if strings.Contains(out, raw) {
				t.Errorf("out = %q, want no code %q in it", out, raw)
			}
		}
	})
	t.Run("calendar with no dates says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setCalendarDates(nil)
		code, out, _ := runCLI(t, "", "calendar", "--from", "2026-01-01", "--to", "2026-01-31")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Nothing airs between 2026-01-01 and 2026-01-31.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("calendar --days sets the to date", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "calendar", "--from", "2026-01-02", "--days", "7")
		if code != exitOK {
			t.Fatalf("code = %d, want %d", code, exitOK)
		}
		reqs := st.requestsTo("/api/v1/calendar")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "to=2026-01-09") {
			t.Fatalf("requests = %+v, want to=2026-01-09", reqs)
		}
	})
	t.Run("calendar --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "calendar", "--from", "2026-01-01", "--to", "2026-01-31", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"dates"`) {
			t.Fatalf("out = %q, want the raw answer", out)
		}
	})
	t.Run("calendar refuses a bad range before it calls", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"calendar", "--from", "2026-13-01"},
			{"calendar", "--from", "2026-01-10", "--to", "2026-01-02"},
			{"calendar", "--from", "2026-01-01", "--days", "0"},
			{"calendar", "--from", "2026-01-01", "--days", "7", "--to", "2026-01-09"},
			{"calendar", "--from", "2026-01-01", "--to", "2027-06-01"},
			{"calendar", "--bogus"},
			{"calendar", "--limit", "5"},
			{"calendar", "extra"},
		} {
			code, _, _ := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
			}
		}
		if st.countPath("/api/v1/calendar") != 0 {
			t.Fatal("a refused call still reached the server")
		}
	})
}

// TestHistory proves the history command lists the events of the answer as
// a table with the local time, sends its filters, resolves a title name to
// an id without guessing, and pages with --all.
func TestHistory(t *testing.T) {
	t.Run("history lists the events as a table", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/events") != 1 {
			t.Fatal("the events route was not read once")
		}
		for _, want := range []string{
			"2026-01-02 17:04", // the local time of the first event
			"import done",
			"download sent",
			"Imported Example Movie",
			"Example Movie",
			"S01E02",
			"Ada Example",
			"Wren Example",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if strings.Contains(out, `"events"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("history with no events says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setEvents(nil)
		code, out, _ := runCLI(t, "", "history")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No history entries match.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("history shows the catalogue words of a kind", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The words come from the English message catalogue of HolyArrs
		// (downloads.json, the SYSTEM_LINE map of history-panel.ts). A kind
		// it does not name keeps its code with the underscores as spaces.
		st.setEvents([]map[string]any{
			{"ID": int64(51), "At": "2026-01-02T15:04:05Z", "Kind": "api_key_created", "Summary": "A key was made"},
			{"ID": int64(52), "At": "2026-01-02T15:05:05Z", "Kind": "signed_in", "Summary": "Someone signed in"},
			{"ID": int64(53), "At": "2026-01-02T15:06:05Z", "Kind": "download_downloading", "Summary": "A download moves"},
		})
		code, out, _ := runCLI(t, "", "history")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"Key made", "Signed in", "download downloading"} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		for _, raw := range []string{"api_key_created", "signed_in", "download_downloading"} {
			if strings.Contains(out, raw) {
				t.Errorf("out = %q, want no code %q in it", out, raw)
			}
		}
	})
	t.Run("history --kind names a kind that may not exist", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The server takes any kind and answers no list of known ones
		// (shows/history_events.go:193), so the command says the kind may
		// not exist instead of only saying that nothing matches.
		code, out, _ := runCLI(t, "", "history", "--kind", "grabbed")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `The kind "grabbed" may not exist.`) {
			t.Fatalf("out = %q, want the kind named as one that may not exist", out)
		}
		if !strings.Contains(out, "No history entries match.") {
			t.Fatalf("out = %q, want the empty words too", out)
		}
	})
	t.Run("history keeps every line short", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// A long summary made lines of more than 200 characters. The table
		// gives way on its longest columns and marks every cut. History has
		// no id column, so no id is cut.
		st.setEvents([]map[string]any{
			{"ID": int64(61), "At": "2026-01-02T15:04:05Z", "Kind": "import_done",
				"Summary":    strings.Repeat("a very long summary text ", 12),
				"title_name": "Example Movie", "actor_name": "Ada Example"},
			{"ID": int64(62), "At": "2026-01-03T15:04:05Z", "Kind": "asked",
				"Summary":     "Asked for Another Example",
				"title_name":  strings.Repeat("Title ", 30),
				"actor_name":  strings.Repeat("Actor ", 30),
				"asked_names": []any{strings.Repeat("Wren ", 30)}},
		})
		code, out, _ := runCLI(t, "", "history")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, line := range strings.Split(out, "\n") {
			if n := utf8.RuneCountInString(line); n > 200 {
				t.Errorf("line of %d characters: %q", n, line)
			}
		}
		if !strings.Contains(out, "...") {
			t.Errorf("out = %q, want a marked cut", out)
		}
		if !strings.Contains(out, "2026-01-02 17:04") {
			t.Errorf("out = %q, want the When column whole", out)
		}
	})
	t.Run("history --title with an id passes it through", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--title", "101")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/events")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "title=101") {
			t.Fatalf("requests = %+v, want title=101", reqs)
		}
		if !strings.Contains(out, "Imported Example Movie") {
			t.Fatalf("out = %q, want the event of title 101", out)
		}
	})
	t.Run("history --title with a name resolves one match", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "history", "--title", "Title 25")
		if code != exitOK {
			t.Fatalf("code = %d, want %d", code, exitOK)
		}
		lookups := st.requestsTo("/api/v1/titles")
		if len(lookups) != 1 || !strings.Contains(lookups[0].Query, "q=Title+25") || !strings.Contains(lookups[0].Query, "brief=1") {
			t.Fatalf("lookups = %+v, want one brief lookup with q", lookups)
		}
		reqs := st.requestsTo("/api/v1/events")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "title=25") {
			t.Fatalf("requests = %+v, want title=25", reqs)
		}
	})
	t.Run("history --title with no match says so and calls nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--title", "No Such Title")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(out, "Nothing found for No Such Title.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
		if st.countPath("/api/v1/events") != 0 {
			t.Fatal("the events route was called without a title id")
		}
	})
	t.Run("history --title with several matches lists choices", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--title", "Title 1")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(out, "More than one match.") {
			t.Fatalf("out = %q, want the choices words", out)
		}
		if !strings.Contains(out, "Title 10") {
			t.Fatalf("out = %q, want the choices listed", out)
		}
		if st.countPath("/api/v1/events") != 0 {
			t.Fatal("the events route was called with a guessed title")
		}
	})
	t.Run("history --kind sends the kind filter", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--kind", "import_done")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/events")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "kind=import_done") {
			t.Fatalf("requests = %+v, want kind=import_done", reqs)
		}
		if !strings.Contains(out, "import done") || strings.Contains(out, "download sent") {
			t.Fatalf("out = %q, want only the import event", out)
		}
	})
	t.Run("history --from and --to send the range", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--from", "2026-01-03", "--to", "2026-01-03")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/events")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "from=2026-01-03") || !strings.Contains(reqs[0].Query, "to=2026-01-03") {
			t.Fatalf("requests = %+v, want the range", reqs)
		}
		// A to given as a day is included, so the event of that day shows.
		if !strings.Contains(out, "download sent") || strings.Contains(out, "import done") {
			t.Fatalf("out = %q, want only the event of the day", out)
		}
	})
	t.Run("history --limit shows the cut note", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--limit", "2")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Showing 2 of 3. Use --all or --limit.") {
			t.Fatalf("out = %q, want the cut note", out)
		}
	})
	t.Run("history --all pages the whole list", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--limit", "2", "--all")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Asked for Another Example") {
			t.Fatalf("out = %q, want the last event too", out)
		}
		if st.countPath("/api/v1/events") != 2 {
			t.Fatalf("events calls = %d, want 2 pages", st.countPath("/api/v1/events"))
		}
	})
	t.Run("history --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "history", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"events"`) {
			t.Fatalf("out = %q, want the raw answer", out)
		}
	})
	t.Run("history refuses a bad date and a bad flag", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"history", "--from", "yesterday"},
			{"history", "--to", "32-01-01"},
			{"history", "--bogus"},
			{"history", "extra"},
		} {
			code, _, _ := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
			}
		}
		if st.countPath("/api/v1/events") != 0 {
			t.Fatal("a refused call still reached the server")
		}
	})
	t.Run("history names the missing right on a 403", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		// writerKey may read but has no manage_library right.
		addServer(t, st, "home", writerKey)
		code, _, errOut := runCLI(t, "", "history")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "your account may not do this; ask the owner") {
			t.Fatalf("errOut = %q, want the server words", errOut)
		}
		if !strings.Contains(errOut, "manage_library") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
	})
}

// TestWatched proves the watched command lists the watched movies and the
// episode counts per season with their title names, and says in words when
// watch history is off or no account is linked.
func TestWatched(t *testing.T) {
	t.Run("watched lists movies and seasons with names", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "watched")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/my/watched") != 1 {
			t.Fatal("the watched route was not read once")
		}
		for _, want := range []string{"Title 1", "Title 2", "Example Show", "Another Show"} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		// The names come from one brief ids read of all four ids.
		lookups := st.requestsTo("/api/v1/titles")
		if len(lookups) != 1 {
			t.Fatalf("lookups = %+v, want one", lookups)
		}
		if !strings.Contains(lookups[0].Query, "brief=1") || !strings.Contains(lookups[0].Query, "ids=1%2C2%2C201%2C202") {
			t.Fatalf("query = %q, want the four ids with brief=1", lookups[0].Query)
		}
		if strings.Contains(out, `"movies"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("watched with history off says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setWatched(map[string]any{"enabled": false, "linked": false, "movies": []any{}, "shows": map[string]any{}})
		code, out, _ := runCLI(t, "", "watched")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Watch history is off on this server.") {
			t.Fatalf("out = %q, want the off words", out)
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("names were read for a disabled history")
		}
	})
	t.Run("watched with no linked account says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setWatched(map[string]any{"enabled": true, "linked": false, "movies": []any{}, "shows": map[string]any{}})
		code, out, _ := runCLI(t, "", "watched")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No Plex, Jellyfin or Emby account is linked to you.") {
			t.Fatalf("out = %q, want the unlinked words", out)
		}
	})
	t.Run("watched with nothing watched says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setWatched(map[string]any{"enabled": true, "linked": true, "movies": []any{}, "shows": map[string]any{}})
		code, out, _ := runCLI(t, "", "watched")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Nothing is marked as watched.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("watched --json holds both answers", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "watched", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"watched"`) || !strings.Contains(out, `"titles"`) {
			t.Fatalf("out = %q, want both answers", out)
		}
	})
	t.Run("watched refuses an argument and --limit", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"watched", "extra"},
			{"watched", "--limit", "5"},
			{"watched", "--bogus"},
		} {
			code, _, _ := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
			}
		}
		if st.countPath("/api/v1/my/watched") != 0 {
			t.Fatal("a refused call still reached the server")
		}
	})
}

// TestMessages proves the messages command lists the messages unread first,
// names the counts beside the list, and that messages read runs at once and
// marks everything read.
func TestMessages(t *testing.T) {
	t.Run("messages lists the rows unread first", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "messages")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/messages") != 1 {
			t.Fatal("the messages route was not read once")
		}
		for _, want := range []string{
			"turned down",
			"is ready",
			"was approved",
			"2026-01-02 17:04", // the local time of the oldest row
			"not yet",
			"Unread: 1.",
			"Requests waiting: 2.",
			"Reports open: 1.",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		// The unread row comes first, though the server sends it last.
		unreadAt := strings.Index(out, "turned down")
		readyAt := strings.Index(out, "is ready")
		approvedAt := strings.Index(out, "was approved")
		if unreadAt < 0 || readyAt < 0 || approvedAt < 0 || !(unreadAt < readyAt && readyAt < approvedAt) {
			t.Errorf("out = %q, want unread first, then the server order", out)
		}
		if strings.Contains(out, `"messages"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("messages with none says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setMessages(nil)
		code, out, _ := runCLI(t, "", "messages")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No messages.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("messages --limit sends the limit", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "messages", "--limit", "2")
		if code != exitOK {
			t.Fatalf("code = %d, want %d", code, exitOK)
		}
		reqs := st.requestsTo("/api/v1/messages")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "limit=2") {
			t.Fatalf("requests = %+v, want limit=2", reqs)
		}
	})
	t.Run("messages --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "messages", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"messages"`) {
			t.Fatalf("out = %q, want the raw answer", out)
		}
	})
	t.Run("messages read runs at once", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "messages", "read")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Marked all messages read.") {
			t.Fatalf("out = %q, want the marked text", out)
		}
		reqs := st.requestsTo("/api/v1/messages/read")
		if len(reqs) != 1 {
			t.Fatalf("requests = %+v, want one read call", reqs)
		}
		if reqs[0].Body != "" {
			t.Fatalf("body = %q, want no body", reqs[0].Body)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("messages read --json prints the status", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "messages", "read", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"status": 204`) {
			t.Fatalf("out = %q, want the 204 status", out)
		}
	})
	t.Run("messages refuses a bad action and extra args", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"messages", "bogus"},
			{"messages", "read", "extra"},
			{"messages", "read", "--limit", "5"},
			{"messages", "--bogus"},
		} {
			code, _, _ := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
			}
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused call still changed something")
		}
	})
}
