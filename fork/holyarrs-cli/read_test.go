package main

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestStatus(t *testing.T) {
	t.Run("shows who the key is with health for an admin", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{
			"Server: home", "Name: Root Example", "Role: admin",
			"Rights: signed_in, self, manage_library", "Kid limit: none",
			"Version: 1.4.26", "Health: ok", "API version: 5.15",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out misses %q:\n%s", want, out)
			}
		}
		if st.countPath("/api/v1/health") != 1 {
			t.Fatal("health was not read")
		}
		if st.countPath("/api/v1/health/checks") != 1 {
			t.Fatal("health checks were not read")
		}
	})
	t.Run("says why health is missing without manage_library", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{"Name: Ada Example", "Role: member", "Kid limit: PG-13"} {
			if !strings.Contains(out, want) {
				t.Errorf("out misses %q:\n%s", want, out)
			}
		}
		if !strings.Contains(out, "Health is missing: this key's person has no manage_library right.") {
			t.Fatalf("no reason for missing health:\n%s", out)
		}
		if st.countPath("/api/v1/health") != 0 {
			t.Fatal("health was called although the right is missing")
		}
	})
	t.Run("a refused key ends with exit 3", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		code, _, _ := runCLI(t, wrongKey+"\n", "server", "add", "home", st.url(), "--key-file", keyFile)
		if code != exitKeyRefused {
			t.Fatalf("add with a wrong key: code %d", code)
		}
		// Save the server by hand with the wrong key, then ask status.
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: st.url(), Key: keyFile},
		}}
		if err := os.MkdirAll(filepath.Dir(keyFile), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte(wrongKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "status")
		if code != exitKeyRefused {
			t.Fatalf("code = %d, want %d", code, exitKeyRefused)
		}
		if !strings.Contains(errOut, "The server did not accept the key.") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("json output hides the token field", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "status", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(out), &m); err != nil {
			t.Fatalf("out is not JSON: %q", out)
		}
		if m["name"] != "Root Example" {
			t.Fatalf("json = %v", m)
		}
		if strings.Contains(out, "standin-token-123") {
			t.Fatal("the token field was printed")
		}
		if strings.Contains(out, adminKey) {
			t.Fatal("the key was printed")
		}
	})
	t.Run("no server ends with the add hint", func(t *testing.T) {
		testEnv(t)
		code, _, errOut := runCLI(t, "", "status")
		if code != exitUsage {
			t.Fatalf("code = %d", code)
		}
		if !strings.Contains(errOut, "No server is set up.") {
			t.Fatalf("error = %q", errOut)
		}
	})
}

func TestRoutes(t *testing.T) {
	t.Run("lists routes as a table with a page limit", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "routes")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Method") || !strings.Contains(out, "Path") || !strings.Contains(out, "Summary") {
			t.Fatalf("no head row:\n%s", out)
		}
		if !strings.Contains(out, "GET") || !strings.Contains(out, "/api/v1/auth/me") {
			t.Fatalf("routes missing:\n%s", out)
		}
		if !strings.Contains(out, "Showing 20 of ") {
			t.Fatalf("no page line:\n%s", out)
		}
	})
	t.Run("words filter the routes", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "routes", "calendar")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		if !strings.Contains(out, "/api/v1/calendar.ics") {
			t.Fatalf("calendar route missing:\n%s", out)
		}
		if strings.Contains(out, "/api/v1/titles") {
			t.Fatalf("unrelated routes shown:\n%s", out)
		}
		code, out, _ = runCLI(t, "", "routes", "api", "titles")
		if code != 0 || !strings.Contains(out, "/api/v1/titles") {
			t.Fatalf("two words: code %d, out %q", code, out)
		}
	})
	t.Run("no match says nothing found", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "routes", "zzz-no-such-word")
		if code != 0 {
			t.Fatalf("code = %d", code)
		}
		if strings.TrimSpace(out) != "Nothing found." {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("route describes one operation", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "route", "GET", "/api/v1/titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{
			"Method: GET", "Path: /api/v1/titles", "Summary: List titles",
			"Description: Every visible title.", "Permission: signed_in",
			"Scope: read", "Part: library", "Parameters:", "brief (query)",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out misses %q:\n%s", want, out)
			}
		}
	})
	t.Run("route shows body fields of a write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "route", "POST", "/api/v1/titles")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		if !strings.Contains(out, "Body fields: kind, name") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("a real path matches its pattern and literals win", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "route", "GET", "/api/v1/titles/42")
		if code != 0 || !strings.Contains(out, "Path: /api/v1/titles/{id}") {
			t.Fatalf("pattern match: code %d, out %q", code, out)
		}
		code, out, _ = runCLI(t, "", "route", "GET", "/api/v1/titles/special")
		if code != 0 || !strings.Contains(out, "Path: /api/v1/titles/special") {
			t.Fatalf("literal match: code %d, out %q", code, out)
		}
	})
	t.Run("an unknown route reads the list once more and ends with exit 5", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		before := st.countPath("/api/v1/openapi.json")
		code, _, errOut := runCLI(t, "", "route", "GET", "/api/v1/nope")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "This server has no such route. Try: holyarrs-cli routes <words>") {
			t.Fatalf("error = %q", errOut)
		}
		if got := st.countPath("/api/v1/openapi.json"); got != before+2 {
			t.Fatalf("route list fetched %d times, want %d", got-before, 2)
		}
	})
	t.Run("the cache serves a fresh list and --refresh reads again", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		first := st.countPath("/api/v1/openapi.json")
		if first != 1 {
			t.Fatalf("first routes fetched %d times", first)
		}
		runCLI(t, "", "routes")
		if got := st.countPath("/api/v1/openapi.json"); got != 1 {
			t.Fatalf("cached routes fetched again: %d", got)
		}
		runCLI(t, "", "routes", "--refresh")
		if got := st.countPath("/api/v1/openapi.json"); got != 2 {
			t.Fatalf("--refresh did not read again: %d", got)
		}
	})
	t.Run("routes falls back to the last good copy, api does not", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		// Age the cache past one hour and break the route list.
		cache := cachePath(dir, "home")
		old := time.Now().Add(-2 * time.Hour)
		if err := os.Chtimes(cache, old, old); err != nil {
			t.Fatal(err)
		}
		st.failOpenAPI = true
		code, out, errOut := runCLI(t, "", "routes", "titles")
		if code != 0 {
			t.Fatalf("routes with a stale cache: code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "/api/v1/titles") {
			t.Fatalf("stale cache not used:\n%s", out)
		}
		code, _, _ = runCLI(t, "", "api", "GET", "/api/v1/titles")
		if code == 0 {
			t.Fatal("api used the stale cache")
		}
	})
	t.Run("json output lists the routes", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "routes", "calendar", "--json")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		var list []map[string]any
		if err := json.Unmarshal([]byte(out), &list); err != nil {
			t.Fatalf("out is not JSON: %q", out)
		}
		// The stand-in route list holds the calendar page route beside the
		// feed, like the real server does, so the word calendar matches both.
		paths := map[string]bool{}
		for _, r := range list {
			if p, ok := r["path"].(string); ok {
				paths[p] = true
			}
		}
		if len(list) != 2 || !paths["/api/v1/calendar"] || !paths["/api/v1/calendar.ics"] {
			t.Fatalf("json = %v", list)
		}
	})
	t.Run("a broken route list falls back to the old copy with a note", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		cache := cachePath(dir, "home")
		old := time.Now().Add(-2 * time.Hour)
		if err := os.Chtimes(cache, old, old); err != nil {
			t.Fatal(err)
		}
		st.failOpenAPI = true
		code, out, errOut := runCLI(t, "", "routes", "titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "/api/v1/titles") {
			t.Fatalf("stale cache not used:\n%s", out)
		}
		if !strings.Contains(errOut, "old copy") {
			t.Fatalf("no note about the old copy on standard error: %q", errOut)
		}
	})
	t.Run("an unreachable server falls back to the old copy with a note", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		cache := cachePath(dir, "home")
		old := time.Now().Add(-2 * time.Hour)
		if err := os.Chtimes(cache, old, old); err != nil {
			t.Fatal(err)
		}
		st.srv.Close()
		code, out, errOut := runCLI(t, "", "routes", "titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "/api/v1/titles") {
			t.Fatalf("stale cache not used:\n%s", out)
		}
		if !strings.Contains(errOut, "old copy") {
			t.Fatalf("no note about the old copy on standard error: %q", errOut)
		}
	})
	t.Run("a refused key ends with exit 3 and no fallback", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		cache := cachePath(dir, "home")
		old := time.Now().Add(-2 * time.Hour)
		if err := os.Chtimes(cache, old, old); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte(wrongKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "routes")
		if code != exitKeyRefused {
			t.Fatalf("routes: code = %d, want %d (err %q)", code, exitKeyRefused, errOut)
		}
		if !strings.Contains(errOut, "The server did not accept the key.") {
			t.Fatalf("error = %q", errOut)
		}
		code, _, errOut = runCLI(t, "", "route", "GET", "/api/v1/titles")
		if code != exitKeyRefused {
			t.Fatalf("route: code = %d, want %d (err %q)", code, exitKeyRefused, errOut)
		}
	})
	t.Run("a key without the read scope ends with exit 4 and no fallback", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		runCLI(t, "", "routes")
		cache := cachePath(dir, "home")
		old := time.Now().Add(-2 * time.Hour)
		if err := os.Chtimes(cache, old, old); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte(calOnlyKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "routes")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d (err %q)", code, exitNoRight, errOut)
		}
	})
}

func TestApiGet(t *testing.T) {
	t.Run("get lists titles as a table", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Title 1") {
			t.Fatalf("no titles:\n%s", out)
		}
		if !strings.Contains(out, "Showing 20 of 25.") {
			t.Fatalf("no page line:\n%s", out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || reqs[0].Key != readKey || reqs[0].Method != "GET" {
			t.Fatalf("requests: %+v", reqs)
		}
	})
	t.Run("query pairs reach the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/titles", "-q", "brief=1")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "brief=1") {
			t.Fatalf("requests: %+v", reqs)
		}
		// The brief shape carries slots, which the full list does not.
		if !strings.Contains(out, "slots") {
			t.Fatalf("brief was not applied:\n%s", out)
		}
	})
	t.Run("a real path matches its pattern", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/titles/42")
		if code != 0 || !strings.Contains(out, "Title 42") {
			t.Fatalf("code %d, out %q", code, out)
		}
	})
	t.Run("head sends no body", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "HEAD", "/api/v1/titles")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || reqs[0].Method != "HEAD" {
			t.Fatalf("requests: %+v", reqs)
		}
	})
	t.Run("a write of a free group is sent and the server judges the key", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		// POST /api/v1/titles is in the add group, so the program sends it
		// at once. The server refuses the read-only key and the program
		// shows that refusal. Nothing changed.
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "this API key's scope does not cover this route") {
			t.Fatalf("error = %q", errOut)
		}
		if st.countPath("/api/v1/titles") != 1 {
			t.Fatal("the write was not sent")
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused write changed something")
		}
		// A method the route list does not name for the path sends
		// nothing and ends with exit 5.
		for _, method := range []string{"PUT", "DELETE", "PATCH"} {
			code, _, errOut = runCLI(t, "", "api", method, "/api/v1/titles")
			if code != exitNotFound {
				t.Errorf("method %s: code = %d", method, code)
			}
			if !strings.Contains(errOut, "This server has no such route.") {
				t.Errorf("method %s: error = %q", method, errOut)
			}
		}
		if st.countPath("/api/v1/titles") != 1 {
			t.Fatal("a request went out for a method the route list does not name")
		}
	})
	t.Run("a read runs at once and the server judges the key", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// Phase 002 refused this read because its scope is not read.
		// Phase 003 sends every read at once and lets the server judge
		// the key, so the admin key reads the people list.
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/admin/people")
		if code != 0 {
			t.Fatalf("code = %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "someone") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/admin/people") != 1 {
			t.Fatal("the read was not sent")
		}
	})
	t.Run("an unknown path reads the list once more and ends with exit 5", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		before := st.countPath("/api/v1/openapi.json")
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/nope")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "This server has no such route.") {
			t.Fatalf("error = %q", errOut)
		}
		if got := st.countPath("/api/v1/openapi.json"); got != before+2 {
			t.Fatalf("route list fetched %d times, want 2", got-before)
		}
	})
	t.Run("a refused key ends with exit 3", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := filepath.Join(dir, "keys", "home")
		if err := os.MkdirAll(filepath.Dir(keyFile), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(keyFile, []byte(wrongKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		cfg := &config{Default: "home", Servers: map[string]serverEntry{
			"home": {URL: st.url(), Key: keyFile},
		}}
		if err := saveConfig(dir, cfg); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles")
		if code != exitKeyRefused {
			t.Fatalf("code = %d, want %d", code, exitKeyRefused)
		}
		if !strings.Contains(errOut, "The server did not accept the key.") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("a scope the key lacks ends with exit 4 and the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		// The read scope covers the feed scopes on the real server, so
		// the route here is one whose admin scope a read key truly
		// lacks. The program sends the read and shows the refusal.
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/admin/people")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "this API key's scope does not cover this route") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("a calendar key reads the feed", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		// A calendar-only key cannot pass the who am I check of server
		// add, so the key file is swapped after the add.
		keyFile := addServer(t, st, "home", readKey)
		if err := os.WriteFile(keyFile, []byte(calKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/calendar.ics")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "BEGIN:VCALENDAR") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("too many tries ends with exit 7 and the wait", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/limited")
		if code != exitTooMany {
			t.Fatalf("code = %d, want %d", code, exitTooMany)
		}
		if !strings.Contains(errOut, "Too many tries. Wait 30 seconds.") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("a conflict ends with exit 6 and the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/conflict")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d", code, exitConflict)
		}
		if !strings.Contains(errOut, "this part is off") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("a slow server ends with exit 8 at the time limit", func(t *testing.T) {
		st := newStandin(t)
		st.slowDelay = 3 * time.Second
		testEnv(t)
		addServer(t, st, "home", readKey)
		start := time.Now()
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/slow", "--timeout", "1")
		if code != exitUnreachable {
			t.Fatalf("code = %d, want %d", code, exitUnreachable)
		}
		if !strings.Contains(errOut, "Cannot reach") {
			t.Fatalf("error = %q", errOut)
		}
		if time.Since(start) > 10*time.Second {
			t.Fatal("the call did not give up at the time limit")
		}
	})
	t.Run("a huge answer ends with a clear error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/huge")
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(errOut, "too large") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("broken JSON prints as text, and --json refuses it", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/broken")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		if !strings.Contains(out, "broken") {
			t.Fatalf("out = %q", out)
		}
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/broken", "--json")
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(errOut, "did not answer with JSON") {
			t.Fatalf("error = %q", errOut)
		}
	})
	t.Run("a binary answer needs --out", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/image")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "binary") {
			t.Fatalf("error = %q", errOut)
		}
		out := filepath.Join(dir, "image.png")
		code, _, errOut = runCLI(t, "", "api", "GET", "/api/v1/image", "--out", out)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		st2, err := os.Stat(out)
		if err != nil {
			t.Fatal(err)
		}
		if st2.Mode().Perm() != 0o600 {
			t.Fatalf("mode = %o", st2.Mode().Perm())
		}
		if st2.Size() != 12 {
			t.Fatalf("size = %d", st2.Size())
		}
	})
	t.Run("json output prints the answer", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--json")
		if code != 0 {
			t.Fatalf("code %d", code)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(out), &m); err != nil {
			t.Fatalf("out is not JSON: %q", out)
		}
		if m["name"] != "Title 42" {
			t.Fatalf("json = %v", m)
		}
	})
	t.Run("an out file is written through a new file and a rename", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		out := filepath.Join(dir, "answer.json")
		// A hard link shows whether the write replaces the file or
		// changes it in place.
		if err := os.WriteFile(out, []byte("old content\n"), 0o644); err != nil {
			t.Fatal(err)
		}
		link := filepath.Join(dir, "link.json")
		if err := os.Link(out, link); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--out", out)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if got := readFile(t, link); got != "old content\n" {
			t.Fatalf("the write changed the old file in place: %q", got)
		}
		st2, err := os.Stat(out)
		if err != nil {
			t.Fatal(err)
		}
		if st2.Mode().Perm() != 0o600 {
			t.Fatalf("mode = %o, want 600", st2.Mode().Perm())
		}
	})
	t.Run("head prints the status and the answer headers", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "HEAD", "/api/v1/head-check")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{"Status: 200", "Content-Type: application/json", "Content-Length:", "Last-Modified:", "ETag:"} {
			if !strings.Contains(out, want) {
				t.Errorf("out misses %q:\n%s", want, out)
			}
		}
	})
	t.Run("head with json prints the status and the headers as JSON", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "HEAD", "/api/v1/head-check", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(out), &m); err != nil {
			t.Fatalf("out is not JSON: %q", out)
		}
		if m["status"] != float64(200) {
			t.Errorf("status = %v", m["status"])
		}
		if m["content_type"] != "application/json" {
			t.Errorf("content_type = %v", m["content_type"])
		}
		for _, f := range []string{"content_length", "last_modified", "etag"} {
			if m[f] == nil || m[f] == "" {
				t.Errorf("field %s is missing: %v", f, m)
			}
		}
	})
	t.Run("a big integer keeps its exact value", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/bignum", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "9007199254740993") {
			t.Fatalf("the integer changed:\n%s", out)
		}
		code, out, errOut = runCLI(t, "", "api", "GET", "/api/v1/bignums")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "9007199254740993") {
			t.Fatalf("the table cell changed:\n%s", out)
		}
	})
	t.Run("json output keeps html characters unescaped", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/bignum", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "a < b & c > d") {
			t.Fatalf("html characters were escaped:\n%s", out)
		}
	})
	t.Run("plain text output loses control characters", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/ctrl-text")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.ContainsAny(out, "\x1b\x07\r") {
			t.Fatalf("control characters in the output: %q", out)
		}
		if !strings.Contains(out, "hello") || !strings.Contains(out, "[31mworld") {
			t.Fatalf("text was lost:\n%s", out)
		}
		if !strings.Contains(out, "second\tline") {
			t.Fatalf("newline and tab did not stay: %q", out)
		}
	})
	t.Run("table cells lose all control characters", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/ctrl-table")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out, "\x1b") {
			t.Fatalf("control character in the table: %q", out)
		}
		if strings.Contains(out, "a\nb") {
			t.Fatalf("a cell broke the table: %q", out)
		}
		if !strings.Contains(out, "abcd") {
			t.Fatalf("cell text was lost:\n%s", out)
		}
	})
	t.Run("error text loses control characters", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/ctrl-error")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if strings.Contains(errOut, "\x1b") {
			t.Fatalf("control character in the error: %q", errOut)
		}
		if !strings.Contains(errOut, "bad") {
			t.Fatalf("error = %q", errOut)
		}
	})
}

func TestNoSecretsShown(t *testing.T) {
	// secretValues are the values the stand-in hands out that must never
	// appear in any output.
	secretValues := []string{"tok-123", "pw-123", "hak_abc999", "k-123", "s-123"}

	t.Run("no output holds a secret field value or a key text", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		check := func(what, out string) {
			t.Helper()
			for _, v := range secretValues {
				if strings.Contains(out, v) {
					t.Errorf("%s holds %q:\n%s", what, v, out)
				}
			}
			if strings.Contains(out, readKey) {
				t.Errorf("%s holds the key:\n%s", what, out)
			}
		}
		// The plain answer, the JSON answer and the file answer.
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/secret-things")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		check("table output", out+errOut)
		if !strings.Contains(out, "(hidden)") {
			t.Errorf("nothing was hidden:\n%s", out)
		}
		if !strings.Contains(out, "visible-name") {
			t.Errorf("visible fields went missing:\n%s", out)
		}
		code, out, errOut = runCLI(t, "", "api", "GET", "/api/v1/secret-things", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		check("json output", out+errOut)
		if !strings.Contains(out, "(hidden)") {
			t.Errorf("nothing was hidden:\n%s", out)
		}
		outFile := filepath.Join(dir, "answer.json")
		code, _, errOut = runCLI(t, "", "api", "GET", "/api/v1/secret-things", "--out", outFile)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		check("file answer", readFile(t, outFile)+errOut)
		st2, err := os.Stat(outFile)
		if err != nil {
			t.Fatal(err)
		}
		if st2.Mode().Perm() != 0o600 {
			t.Errorf("answer file mode = %o", st2.Mode().Perm())
		}
		// The key file keeps the key, and nothing else does.
		if strings.TrimSpace(readFile(t, keyFile)) != readKey {
			t.Error("the key file lost the key")
		}
		check("servers.json", readFile(t, filepath.Join(dir, "servers.json")))
		cache := cachePath(dir, "home")
		if _, err := os.Stat(cache); err == nil {
			check("route cache", readFile(t, cache))
		}
	})
	t.Run("a key text in the route list is hidden in output and cache", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "routes", "secret")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out, "hak_abc999") {
			t.Fatalf("the route list echoed a key text:\n%s", out)
		}
		if !strings.Contains(out, "(hidden)") {
			t.Fatalf("nothing was hidden:\n%s", out)
		}
		code, out, errOut = runCLI(t, "", "route", "GET", "/api/v1/dummy/secret")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out, "hak_abc999") {
			t.Fatalf("route echoed a key text:\n%s", out)
		}
		cache := cachePath(dir, "home")
		if strings.Contains(readFile(t, cache), "hak_abc999") {
			t.Fatal("the cache file holds a key text")
		}
	})
	t.Run("an error text that echoes the key is scrubbed", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/echo-error")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if strings.Contains(errOut, readKey) {
			t.Fatalf("the key was printed: %q", errOut)
		}
		if !strings.Contains(errOut, "(hidden)") {
			t.Fatalf("nothing was hidden: %q", errOut)
		}
	})
	t.Run("the calendar feed hides the key in its own address", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		keyFile := addServer(t, st, "home", readKey)
		if err := os.WriteFile(keyFile, []byte(calKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/calendar.ics")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out, calKey) {
			t.Fatalf("the feed key was printed:\n%s", out)
		}
		if !strings.Contains(out, "(hidden)") {
			t.Fatalf("nothing was hidden:\n%s", out)
		}
		outFile := filepath.Join(dir, "cal.ics")
		code, _, errOut = runCLI(t, "", "api", "GET", "/api/v1/calendar.ics", "--out", outFile)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(readFile(t, outFile), calKey) {
			t.Fatal("the feed file holds the key")
		}
	})
	t.Run("status output holds no key material", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "status")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out+errOut, adminKey) || strings.Contains(out+errOut, "standin-token-123") {
			t.Fatalf("status leaked:\n%s%s", out, errOut)
		}
		code, out, errOut = runCLI(t, "", "status", "--json")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out+errOut, adminKey) || strings.Contains(out+errOut, "standin-token-123") {
			t.Fatalf("status json leaked:\n%s%s", out, errOut)
		}
	})
	t.Run("an error answer without an error field hides secret fields", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/err-secret")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if strings.Contains(errOut, "tok-999") {
			t.Fatalf("the token value was printed: %q", errOut)
		}
		if !strings.Contains(errOut, "(hidden)") {
			t.Fatalf("nothing was hidden: %q", errOut)
		}
		code, _, errOut = runCLI(t, "", "api", "GET", "/api/v1/err-secret", "--json")
		if code != exitNoRight {
			t.Fatalf("json: code = %d, want %d", code, exitNoRight)
		}
		if strings.Contains(errOut, "tok-999") {
			t.Fatalf("the token value was printed as JSON: %q", errOut)
		}
	})
	t.Run("an out file hides secret fields in a JSON body with a text type", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		out := filepath.Join(dir, "answer.txt")
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/text-json", "--out", out)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		b := readFile(t, out)
		if strings.Contains(b, "tok-999") {
			t.Fatalf("the token value was saved: %q", b)
		}
		if !strings.Contains(b, "(hidden)") {
			t.Fatalf("nothing was hidden: %q", b)
		}
	})
}

// TestTextStartingWithANumber keeps a text that only starts like JSON whole.
func TestTextStartingWithANumber(t *testing.T) {
	for _, body := range []string{"2026,Dune\n2027,Dune 3\n", "{\"a\":1}\n{\"a\":2}\n"} {
		resp := &response{status: 200, header: http.Header{"Content-Type": {"text/plain"}}, body: []byte(body)}
		out, cerr := hiddenAnswer(resp)
		if cerr != nil || string(out) != body {
			t.Errorf("text %q was saved as %q (%v)", body, out, cerr)
		}
	}
}
