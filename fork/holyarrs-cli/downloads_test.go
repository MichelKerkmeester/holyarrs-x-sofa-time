package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// TestDownloads proves the downloads command lists the queue as a table,
// that pause and resume run at once, and that remove waits for the plan and
// the yes. A row the server refuses keeps its own text, and a row HolyArrs
// may not change sends nothing.
func TestDownloads(t *testing.T) {
	t.Run("downloads lists the queue as a table", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/downloads/view") != 1 {
			t.Fatal("the view was not read once")
		}
		for _, want := range []string{"ID", "Example Movie", "Downloading", "nas", "Speeds: down"} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		// The plain answer is a table, not the raw JSON of the server.
		if strings.Contains(out, `"downloads"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("downloads with an empty queue says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setDownloadRows(nil)
		code, out, _ := runCLI(t, "", "downloads")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Nothing is downloading.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("downloads --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"downloads"`) {
			t.Fatalf("out = %q, want the raw answer", out)
		}
	})
	t.Run("downloads pause runs at once", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "pause", "1")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Paused Example Movie.") {
			t.Fatalf("out = %q, want the paused text with the name", out)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
		if len(st.requestsTo("/api/v1/downloads/1/pause")) != 1 {
			t.Fatal("the pause call was not sent once")
		}
	})
	t.Run("downloads resume runs at once", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "resume", "1")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Resumed Example Movie.") {
			t.Fatalf("out = %q, want the resumed text", out)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("downloads pause an unknown id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "downloads", "pause", "999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such download") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("an unknown download was changed")
		}
	})
	t.Run("downloads pause a finished download shows the refusal", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "downloads", "pause", "3")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d", code, exitConflict)
		}
		if !strings.Contains(errOut, "this download is not active any more") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
		// The paused text never prints before the server agreed.
		if strings.Contains(out, "Paused") {
			t.Fatalf("out = %q, want no paused text", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("a finished download was changed")
		}
	})
	t.Run("downloads pause a locked row sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "downloads", "pause", "2")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d, out %q", code, exitConflict, out)
		}
		if !strings.Contains(errOut, "HolyArrs may not change this download.") {
			t.Fatalf("errOut = %q, want the refusal in words on the error output", errOut)
		}
		if strings.Contains(out, "HolyArrs may not change this download.") {
			t.Fatalf("out = %q, the refusal does not belong on the standard output", out)
		}
		if st.countPath("/api/v1/downloads/2/pause") != 0 {
			t.Fatal("the pause call was sent for a locked row")
		}
		if st.countChanges() != 0 {
			t.Fatal("a locked row was changed")
		}
	})
	t.Run("downloads pause all names the clients", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "pause", "all")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Paused all downloads.") {
			t.Fatalf("out = %q, want the paused all text", out)
		}
		if !strings.Contains(out, "nas") {
			t.Fatalf("out = %q, want the client name", out)
		}
		if len(st.requestsTo("/api/v1/downloads/pause-all")) != 1 {
			t.Fatal("the pause-all call was not sent once")
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("downloads remove prints a plan and sends no write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "remove", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "Plan:") {
			t.Fatalf("out = %q, want a plan", out)
		}
		if !strings.Contains(out, "Group: delete") {
			t.Fatalf("out = %q, want group delete", out)
		}
		if st.countPath("/api/v1/downloads/3/remove") != 0 {
			t.Fatal("the remove call was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("the download was removed before the yes")
		}
	})
	t.Run("downloads remove with the yes sends one write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "remove", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "downloads", "remove", "3", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Removed Old Example Movie.") {
			t.Fatalf("out = %q, want the removed text with the name", out)
		}
		if len(st.requestsTo("/api/v1/downloads/3/remove")) != 1 {
			t.Fatal("the remove call was not sent exactly once")
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("downloads remove with a changed option voids the plan", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "remove", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		// The yes run with another option is another call, so the plan
		// does not match it and nothing is sent.
		code, out, _ = runCLI(t, "", "downloads", "remove", "3", "--files", "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "The plan changed since it was shown.") {
			t.Fatalf("out = %q, want the changed plan text", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the download was removed with a void plan")
		}
	})
	t.Run("downloads remove a row without can_act sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "downloads", "remove", "5")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d, out %q", code, exitConflict, out)
		}
		if !strings.Contains(errOut, "HolyArrs may not change this download.") {
			t.Fatalf("errOut = %q, want the refusal in words on the error output", errOut)
		}
		if strings.Contains(out, "HolyArrs may not change this download.") {
			t.Fatalf("out = %q, the refusal does not belong on the standard output", out)
		}
		if st.countPath("/api/v1/downloads/5/remove") != 0 {
			t.Fatal("the remove call was sent for a row without can_act")
		}
		if st.countChanges() != 0 {
			t.Fatal("a row without can_act was changed")
		}
	})
	t.Run("downloads remove an unknown id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "downloads", "remove", "999")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "downloads", "remove", "999", "--yes", id)
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such download") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("an unknown download was removed")
		}
	})
	t.Run("downloads refuses an unknown flag", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "downloads", "pause", "1", "--files")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "Unknown flag") {
			t.Fatalf("errOut = %q, want the flag refusal", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused flag still changed something")
		}
	})
	t.Run("downloads pause refuses --limit", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The pause route has no limit parameter, so the flag is refused
		// with exit 2 and nothing is sent.
		code, _, errOut := runCLI(t, "", "downloads", "pause", "1", "--limit", "5")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "--limit is not used") {
			t.Fatalf("errOut = %q, want the flag refusal", errOut)
		}
		if st.countPath("/api/v1/downloads/1/pause") != 0 {
			t.Fatal("the pause call was sent with a refused flag")
		}
	})
	t.Run("downloads list refuses --limit", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "downloads", "--limit", "2")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "--limit") {
			t.Fatalf("errOut = %q, want the flag named", errOut)
		}
		if len(st.requestsTo("/api/v1/downloads/view")) != 0 {
			t.Fatal("a refused flag still sent the view read")
		}
	})
	t.Run("downloads pause names the missing right on a 403", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		// writerKey may write but has no manage_library right.
		addServer(t, st, "home", writerKey)
		code, _, errOut := runCLI(t, "", "downloads", "pause", "1")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "your account may not do this; ask the owner") {
			t.Fatalf("errOut = %q, want the server words", errOut)
		}
		if !strings.Contains(errOut, "manage_library") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused call still changed something")
		}
	})
	t.Run("downloads shows an empty id for a Downloader row", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// A row straight from the Downloader has no HolyArrs id. The server
		// sends id 0 for it (routes_downloads.go:95).
		rows := append(defaultDownloadRows(), map[string]any{
			"id": int64(0), "client_item": true, "name": "client-row",
			"title": "Client Row", "label": "Downloading", "phase": "downloading",
			"size": int64(4000000000), "downloader": "nas", "can_act": false, "client_locked": true,
		})
		st.setDownloadRows(rows)
		code, out, _ := runCLI(t, "", "downloads")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		found := false
		for _, line := range strings.Split(out, "\n") {
			if !strings.Contains(line, "client-row") {
				continue
			}
			found = true
			fields := strings.Fields(line)
			if len(fields) > 0 && fields[0] == "0" {
				t.Fatalf("line = %q, a Downloader row shows the id 0", line)
			}
		}
		if !found {
			t.Fatalf("out = %q, want the Downloader row", out)
		}
	})
	t.Run("downloads pause 0 refuses before a call", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "downloads", "pause", "0")
		if code == exitOK {
			t.Fatalf("code = %d, want a refusal, out %q", code, out)
		}
		if !strings.Contains(errOut, "0") {
			t.Fatalf("errOut = %q, want the id named", errOut)
		}
		if len(st.requestsTo("/api/v1/downloads/view")) != 0 {
			t.Fatal("the view read was sent before the refusal")
		}
		if st.countPath("/api/v1/downloads/0/pause") != 0 {
			t.Fatal("the pause call was sent for id 0")
		}
		if st.countChanges() != 0 {
			t.Fatal("id 0 was changed")
		}
	})
	t.Run("downloads remove 0 refuses before a call", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "downloads", "remove", "0")
		if code == exitOK {
			t.Fatalf("code = %d, want a refusal, out %q", code, out)
		}
		if !strings.Contains(errOut, "0") {
			t.Fatalf("errOut = %q, want the id named", errOut)
		}
		if strings.Contains(out, "Plan:") {
			t.Fatalf("out = %q, a plan was printed for id 0", out)
		}
		if len(st.requestsTo("/api/v1/downloads/view")) != 0 {
			t.Fatal("the view read was sent before the refusal")
		}
		if st.countPath("/api/v1/downloads/0/remove") != 0 {
			t.Fatal("the remove call was sent for id 0")
		}
		if st.countChanges() != 0 {
			t.Fatal("id 0 was changed")
		}
	})
	t.Run("downloads pause a locked row with --json prints one error object", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "downloads", "pause", "2", "--json")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d", code, exitConflict)
		}
		var m map[string]any
		if err := json.Unmarshal([]byte(errOut), &m); err != nil {
			t.Fatalf("errOut = %q, want one JSON object: %s", errOut, err)
		}
		if m["exit"] != float64(exitConflict) {
			t.Fatalf("errOut = %q, want the exit code in the object", errOut)
		}
		if !strings.Contains(m["error"].(string), "HolyArrs may not change this download.") {
			t.Fatalf("errOut = %q, want the refusal in the object", errOut)
		}
	})
	t.Run("bytesText reads like the HolyArrs pages", func(t *testing.T) {
		// The values come from app/frontend/src/lib/core/format.test.ts.
		cases := []struct {
			n    int64
			want string
		}{
			{0, "0 B"},
			{512, "512 B"},
			{1536, "1.5 KB"},
			{1500000000, "1.4 GB"},
			{5 * 1024 * 1024 * 1024, "5.0 GB"},
			{300 * 1024 * 1024, "300 MB"},
		}
		for _, c := range cases {
			if got := bytesText(c.n); got != c.want {
				t.Errorf("bytesText(%d) = %q, want %q", c.n, got, c.want)
			}
		}
	})
}
