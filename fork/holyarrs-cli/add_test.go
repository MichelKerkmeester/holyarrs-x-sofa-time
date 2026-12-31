package main

import (
	"strings"
	"testing"
)

// TestAdd proves the add command sends the chosen id and never guesses from
// a name. An id posts to the add route at once. A name looks the title up,
// lists the choices with their ids, sends no write and ends with exit 2.
func TestAdd(t *testing.T) {
	t.Run("add movie with an id posts the id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "tmdb:10378")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 {
			t.Fatalf("requests to /api/v1/titles = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "tmdb:10378") {
			t.Fatalf("body = %q, want the id tmdb:10378", reqs[0].Body)
		}
		if reqs[0].Method != "POST" {
			t.Fatalf("method = %s, want POST", reqs[0].Method)
		}
	})
	t.Run("add movie with a name lists choices and sends no write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "Example Movie")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d, out %q", code, exitUsage, out)
		}
		// The choices print with their ids.
		if !strings.Contains(out, "tmdb:10378") {
			t.Fatalf("out = %q, want the id tmdb:10378 in the choices", out)
		}
		if !strings.Contains(out, "More than one match") {
			t.Fatalf("out = %q, want the choices heading", out)
		}
		// The lookup was read, but no write was sent.
		if st.countPath("/api/v1/titles/lookup") != 1 {
			t.Fatal("the lookup was not read once")
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("a write was sent for a name")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed for a name")
		}
	})
	t.Run("add movie with a name that finds nothing sends no write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "none")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d, out %q", code, exitUsage, out)
		}
		if !strings.Contains(out, "Nothing found") {
			t.Fatalf("out = %q, want the no-match text", out)
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("a write was sent for a name that found nothing")
		}
	})
	t.Run("add show with an id posts to the shows route", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "show", "tmdb:1399")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/shows")
		if len(reqs) != 1 {
			t.Fatalf("requests to /api/v1/shows = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "tmdb:1399") {
			t.Fatalf("body = %q, want the id tmdb:1399", reqs[0].Body)
		}
	})
	t.Run("add artist with an id posts to the artists route", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "artist", "mbid:5b11f4ce-a62d-471e-81fc-a69a8278c7da")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/artists")
		if len(reqs) != 1 {
			t.Fatalf("requests to /api/v1/artists = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "mbid:5b11f4ce-a62d-471e-81fc-a69a8278c7da") {
			t.Fatalf("body = %q, want the mbid", reqs[0].Body)
		}
	})
	t.Run("add movie with flags sends only the fields set", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "tmdb:10378", "--folder", "3", "--search")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		body := reqs[0].Body
		if !strings.Contains(body, "tmdb:10378") {
			t.Fatalf("body = %q, want the id", body)
		}
		if !strings.Contains(body, "library_folder_id") {
			t.Fatalf("body = %q, want library_folder_id", body)
		}
		if !strings.Contains(body, "search_on_add") {
			t.Fatalf("body = %q, want search_on_add", body)
		}
		// A field the person did not set stays out of the body.
		if strings.Contains(body, "pick_rules_id") {
			t.Fatalf("body = %q, pick_rules_id was not set", body)
		}
		if strings.Contains(body, "keep_up_to_date") {
			t.Fatalf("body = %q, keep_up_to_date was not set", body)
		}
	})
	t.Run("add with a bad kind is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "add", "book", "tmdb:1")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	t.Run("add with no target is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "add", "movie")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	// Repair: a name with a colon is a name, not an id. Only a prefix the
	// route of the kind takes makes an id.
	t.Run("add movie with a name that has a colon looks it up", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "Mission: Impossible")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d, out %q", code, exitUsage, out)
		}
		// The name was looked up, not posted as an id.
		if st.countPath("/api/v1/titles/lookup") != 1 {
			t.Fatal("the name was not looked up")
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("a write was sent for a name with a colon")
		}
	})
	t.Run("add movie with a tvdb id looks it up as a name", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// A movie route takes tmdb and imdb only. A tvdb id names a show.
		code, _, _ := runCLI(t, "", "add", "movie", "tvdb:12345")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("a write was sent for a tvdb id on a movie")
		}
	})
	// Repair: a flag the kind does not take is refused with exit 2.
	t.Run("add movie with --seasons is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "add", "movie", "tmdb:10378", "--seasons", "all")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "takes no --seasons") {
			t.Fatalf("errOut = %q, want the refusal text", errOut)
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("a write was sent for a refused flag")
		}
	})
	t.Run("add artist with --search is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "add", "artist", "mbid:5b11f4ce-a62d-471e-81fc-a69a8278c7da", "--search")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "takes no --search") {
			t.Fatalf("errOut = %q, want the refusal text", errOut)
		}
	})
	t.Run("add show with --seasons sends it", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "add", "show", "tmdb:1399", "--seasons", "all", "--new-seasons", "none")
		if code != exitOK {
			t.Fatalf("code = %d, want %d", code, exitOK)
		}
		reqs := st.requestsTo("/api/v1/shows")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "seasons") {
			t.Fatalf("body = %q, want seasons", reqs[0].Body)
		}
	})
	t.Run("add show with a bad --seasons value is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "add", "show", "tmdb:1399", "--seasons", "bogus")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "all, future, latest, pilot or none") {
			t.Fatalf("errOut = %q, want the value list", errOut)
		}
	})
	t.Run("add show with a bad --new-seasons value is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "add", "show", "tmdb:1399", "--new-seasons", "bogus")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "all or none") {
			t.Fatalf("errOut = %q, want the value list", errOut)
		}
	})
	// Repair: the add answer prints the short text, not raw JSON.
	t.Run("add movie with an id prints the added text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "tmdb:10378")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Added") || !strings.Contains(out, "title 26") {
			t.Fatalf("out = %q, want the added text with the title id", out)
		}
	})
	// Repair: add by name with --json prints choices and in_library.
	t.Run("add movie by name with --json prints choices", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "movie", "Example Movie", "--json")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d, out %q", code, exitUsage, out)
		}
		if !strings.Contains(out, "choices") || !strings.Contains(out, "in_library") {
			t.Fatalf("out = %q, want choices and in_library", out)
		}
		if !strings.Contains(out, "tmdb:10378") {
			t.Fatalf("out = %q, want the id in choices", out)
		}
	})
	// Repair: one match says "Found one match. Run:".
	t.Run("add show by name with one match says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "add", "show", "Example Show")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d, out %q", code, exitUsage, out)
		}
		if !strings.Contains(out, "Found one match. Run:") {
			t.Fatalf("out = %q, want the one-match text", out)
		}
	})
}

// TestAsk proves the ask command posts kind, id and seasons to the asks
// route. The answer says joined or already asked when the server says so. A
// 429 shows retry_at.
func TestAsk(t *testing.T) {
	t.Run("ask movie posts kind and id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "ask", "movie", "tmdb:10378")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/asks")
		if len(reqs) != 1 {
			t.Fatalf("requests to /api/v1/asks = %d, want 1", len(reqs))
		}
		body := reqs[0].Body
		if !strings.Contains(body, "tmdb:10378") {
			t.Fatalf("body = %q, want the id", body)
		}
		if !strings.Contains(body, "movie") {
			t.Fatalf("body = %q, want the kind", body)
		}
	})
	t.Run("ask show with seasons posts them", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "ask", "show", "tmdb:1399", "--seasons", "1,2")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/asks")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		body := reqs[0].Body
		if !strings.Contains(body, "seasons") {
			t.Fatalf("body = %q, want seasons", body)
		}
		if !strings.Contains(body, "show") {
			t.Fatalf("body = %q, want the kind show", body)
		}
	})
	t.Run("ask with a name instead of an id is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "ask", "movie", "Example Movie")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if st.countPath("/api/v1/asks") != 0 {
			t.Fatal("a write was sent for a name")
		}
	})
	t.Run("ask that the server answers joined says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "ask", "movie", "tmdb:joined")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Someone asked for this already") {
			t.Fatalf("out = %q, want the joined text", out)
		}
	})
	t.Run("ask that hits the weekly limit shows retry_at", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "ask", "movie", "tmdb:429")
		if code != exitTooMany {
			t.Fatalf("code = %d, want %d", code, exitTooMany)
		}
		if !strings.Contains(errOut, "weekly limit") || !strings.Contains(errOut, "2026-01-01") {
			t.Fatalf("errOut = %q, want the retry text with retry_at", errOut)
		}
	})
	t.Run("ask with a bad kind is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "ask", "book", "tmdb:1")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	// Repair: ask movie --seasons is refused, like the real route refuses
	// seasons for a movie ask.
	t.Run("ask movie with --seasons is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "ask", "movie", "tmdb:10378", "--seasons", "1,2")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "takes no --seasons") {
			t.Fatalf("errOut = %q, want the refusal text", errOut)
		}
		if st.countPath("/api/v1/asks") != 0 {
			t.Fatal("a write was sent for a refused flag")
		}
	})
	// Repair: a name with a colon is refused for ask too.
	t.Run("ask movie with a name that has a colon is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "ask", "movie", "Mission: Impossible")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "needs an id, not a name") {
			t.Fatalf("errOut = %q, want the name refusal", errOut)
		}
		if st.countPath("/api/v1/asks") != 0 {
			t.Fatal("a write was sent for a name")
		}
	})
	// Repair: the ask answer prints the short text.
	t.Run("ask movie prints the asked text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "ask", "movie", "tmdb:10378")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Asked for") {
			t.Fatalf("out = %q, want the asked text", out)
		}
	})
}
