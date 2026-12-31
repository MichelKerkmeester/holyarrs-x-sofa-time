package main

import (
	"strings"
	"testing"
)

// TestJobsAndHealth proves the jobs and health commands. Jobs lists the
// records of GET /api/v1/jobs as a table, lists the running and waiting jobs
// of GET /api/v1/jobs/active, and prints one whole record of
// GET /api/v1/jobs/{id}. Health lists the checks of GET /api/v1/health/checks
// and the disk space of GET /api/v1/health/disks, and health run posts to
// POST /api/v1/health/checks/run only after the plan and the yes, because its
// group is settings. A 403 names the right that is missing.
func TestJobsAndHealth(t *testing.T) {
	t.Run("jobs lists the records as a table", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/jobs") != 1 {
			t.Fatal("the jobs list was not read once")
		}
		for _, want := range []string{
			"ID", "Kind", "State", "Progress", "When", "Asked by", "Note",
			"standin search", "failed", "20%", "the stand-in search failed",
			"standin rescan", "running", "50%", "Half way",
			"standin import", "done", "100%", "system",
			"user 2",
			"2026-01-03 10:05", "2026-01-02 17:04", "2026-01-01 12:30",
			"Run jobs <id> to see one whole record.",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		// The plain answer is a table, not the raw JSON of the server.
		if strings.Contains(out, `"jobs"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
		if strings.Contains(out, "Each row also holds") {
			t.Errorf("out = %q, want no sentence about fields the table does not show", out)
		}
	})
	t.Run("jobs with an empty list says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobRows(nil)
		code, out, _ := runCLI(t, "", "jobs")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No jobs yet.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("jobs --active lists the running and waiting jobs", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs", "--active")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/jobs/active") != 1 {
			t.Fatal("the active list was not read once")
		}
		for _, want := range []string{
			"Standin rescan", "running", "50%", "Half way", "a person",
			"2026-01-02 17:00", "2026-01-02 17:04",
			"Standin import", "queued", "the clock", "2026-01-03 11:00",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if strings.Contains(out, `"jobs"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("jobs --active with an empty list says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setActiveRows(nil)
		code, out, _ := runCLI(t, "", "jobs", "--active")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No jobs are running or waiting.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("jobs <id> prints the whole record", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs", "902")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/jobs/902") != 1 {
			t.Fatal("the one job was not read once")
		}
		for _, want := range []string{
			"Job 902.",
			"Kind: standin rescan",
			"State: running",
			"Progress: 50%",
			"Priority: now",
			"Attempt: 1 of 3",
			"Note: Half way",
			"Run after: 2026-01-02 17:00",
			"Started: 2026-01-02 17:04",
			"Created: 2026-01-02 17:00",
			"Updated: 2026-01-02 17:04",
			"Asked by: user 2",
			`Subject: {"id":101,"type":"title"}`,
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
	})
	t.Run("jobs <id> prints the error of a failed job", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs", "903")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{
			"Job 903.",
			"State: failed",
			"Error: standin: the stand-in search failed",
			`Params: {"term":"example"}`,
			"Attempt: 2 of 3",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
	})
	t.Run("jobs <id> with an unknown id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "jobs", "999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such job") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
	t.Run("jobs <id> with an id that is not a number shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "jobs", "abc")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		// pathID refuses a id that is not a number with these words
		// (library/routes_organise.go:447).
		if !strings.Contains(errOut, "not found") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
	t.Run("jobs --active with an id is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "jobs", "--active", "902")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "--active takes no id.") {
			t.Fatalf("errOut = %q, want the refusal", errOut)
		}
		if st.countPath("/api/v1/jobs/active") != 0 {
			t.Fatal("a refused call still read the active list")
		}
	})
	t.Run("jobs with a bad flag is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "jobs", "--nope")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "Unknown flag --nope.") {
			t.Fatalf("errOut = %q, want the refusal", errOut)
		}
	})
	t.Run("jobs --limit limits the list and is refused on the active list", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs", "--limit", "1")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/jobs")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "limit=1") {
			t.Fatalf("requests = %+v, want one with limit=1", reqs)
		}
		if !strings.Contains(out, "standin search") {
			t.Errorf("out = %q, want the first row", out)
		}
		if strings.Contains(out, "standin rescan") {
			t.Errorf("out = %q, want the limit to hold back the second row", out)
		}
		code, _, errOut := runCLI(t, "", "jobs", "--active", "--limit", "1")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "This command has no limit parameter.") {
			t.Fatalf("errOut = %q, want the refusal", errOut)
		}
		code, _, errOut = runCLI(t, "", "jobs", "902", "--limit", "1")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "This command has no limit parameter.") {
			t.Fatalf("errOut = %q, want the refusal", errOut)
		}
	})
	t.Run("jobs names the missing right on a 403", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		// writerKey may write but has no manage_library right.
		addServer(t, st, "home", writerKey)
		code, _, errOut := runCLI(t, "", "jobs")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "your account may not do this; ask the owner") {
			t.Fatalf("errOut = %q, want the server words", errOut)
		}
		if !strings.Contains(errOut, "This route needs the manage_library right and the read scope.") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
	})
	t.Run("jobs --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "jobs", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"jobs"`) || !strings.Contains(out, `"State": "running"`) {
			t.Fatalf("out = %q, want the server answer unchanged", out)
		}
	})
	t.Run("health lists the checks as a table", func(t *testing.T) {
		fixZone(t, 2*60*60)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/health/checks") != 1 {
			t.Fatal("the checks were not read once")
		}
		for _, want := range []string{
			// The Message column is dropped here because every default
			// check has an empty message. The warning test below shows it.
			// The Kind column shows the catalogue words of health.json,
			// while the Check column keeps the key of the row.
			"Check", "Kind", "State", "Subject", "Since", "Checked",
			"downloader:1", "nas", "disk_space", "/library/movies", "backups",
			"Downloader", "Free space", "Backups",
			"ok", "2026-01-01 10:00", "2026-01-02 17:04",
			"All health checks are fine.",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if strings.Contains(out, "Each row also holds") {
			t.Errorf("out = %q, want no sentence about fields the table does not show", out)
		}
		if strings.Contains(out, `"checks"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("health with a warning names the worst state", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setCheckRows([]map[string]any{
			{"id": int64(1), "key": "disk_space", "kind": "disk_space", "subject": "/library/movies",
				"state": "warning", "message": "The disk is nearly full.",
				"since": "2026-01-01T08:00:00Z", "checked_at": "2026-01-02T15:04:05Z", "confirmed": "ok"},
		})
		code, out, _ := runCLI(t, "", "health")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"warning", "The disk is nearly full.", "Worst state: warning."} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if strings.Contains(out, "All health checks are fine.") {
			t.Errorf("out = %q, want no healthy words beside a warning", out)
		}
	})
	t.Run("health with no checks says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setCheckRows(nil)
		code, out, _ := runCLI(t, "", "health")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No health checks are stored.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
		if strings.Contains(out, "All health checks are fine.") {
			t.Errorf("out = %q, want no healthy words without checks", out)
		}
	})
	t.Run("health names the Downloaders whose background reads fail", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The sync list holds ClientHealth rows (downloads/routes_client.go:32).
		st.setSyncRows([]map[string]any{
			{"id": int64(1), "name": "nas", "health": "degraded", "stale": true, "seen_at": "2026-01-02T15:00:00Z"},
		})
		code, out, _ := runCLI(t, "", "health")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Downloader nas: background reads degraded.") {
			t.Fatalf("out = %q, want the trouble named", out)
		}
	})
	t.Run("health --disks lists the disk space", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health", "--disks")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/health/disks") != 1 {
			t.Fatal("the disks were not read once")
		}
		// The Shows row answers -1 bytes, which is what the server sends
		// when it cannot read the size of a folder. The darwin stub of
		// app/backend/internal/importer/freespace_other.go answers -1 for
		// every folder. The Movies row has real sizes and shows them.
		for _, want := range []string{
			"Disk", "Path", "Kind", "Free", "Total", "Full on",
			"Movies", "/library/movies", "movie", "466 GB", "931 GB", "2027-03-04",
			"Shows", "/library/shows", "show", "unknown",
		} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if strings.Contains(out, `"disks"`) {
			t.Errorf("out = %q, want no raw JSON", out)
		}
	})
	t.Run("health --disks with an empty list says so in words", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setDiskRows(nil)
		code, out, _ := runCLI(t, "", "health", "--disks")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "No disks are listed.") {
			t.Fatalf("out = %q, want the empty words", out)
		}
	})
	t.Run("health run prints a plan and sends no write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health", "run")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "Plan:") {
			t.Fatalf("out = %q, want a plan", out)
		}
		if !strings.Contains(out, "Group: settings") {
			t.Fatalf("out = %q, want group settings", out)
		}
		if st.countPath("/api/v1/health/checks/run") != 0 {
			t.Fatal("the run call was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("the checks ran before the yes")
		}
	})
	t.Run("health run with the yes sends one write", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health", "run")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "health", "run", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"Ran the health checks.", "All health checks are fine.", "downloader:1"} {
			if !strings.Contains(out, want) {
				t.Errorf("out = %q, want %q in it", out, want)
			}
		}
		if len(st.requestsTo("/api/v1/health/checks/run")) != 1 {
			t.Fatal("the run call was not sent exactly once")
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("health run with the yes and --json keeps the answer unchanged", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health", "run")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "health", "run", "--yes", id, "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"checks"`) {
			t.Fatalf("out = %q, want the server answer", out)
		}
		if strings.Contains(out, "Ran the health checks.") {
			t.Errorf("out = %q, want no extra text beside the JSON", out)
		}
	})
	t.Run("health run with a key without the right names it after the yes", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", writerKey)
		code, out, _ := runCLI(t, "", "health", "run")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "health", "run", "--yes", id)
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "your account may not do this; ask the owner") {
			t.Fatalf("errOut = %q, want the server words", errOut)
		}
		if !strings.Contains(errOut, "This route needs the manage_library right and the write scope.") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused call still ran the checks")
		}
	})
	t.Run("health names the missing right on a 403", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", writerKey)
		code, _, errOut := runCLI(t, "", "health")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "your account may not do this; ask the owner") {
			t.Fatalf("errOut = %q, want the server words", errOut)
		}
		if !strings.Contains(errOut, "This route needs the manage_library right and the read scope.") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
		code, _, errOut = runCLI(t, "", "health", "--disks")
		if code != exitNoRight {
			t.Fatalf("code = %d, want %d", code, exitNoRight)
		}
		if !strings.Contains(errOut, "This route needs the manage_library right and the read scope.") {
			t.Fatalf("errOut = %q, want the missing right named", errOut)
		}
	})
	t.Run("health with a bad call is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"health", "--disks", "run"},
			{"health", "nope"},
			{"health", "run", "extra"},
			{"health", "--nope"},
			{"health", "--limit", "1"},
			{"health", "--disks", "--limit", "1"},
		} {
			code, _, errOut := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d, err %q", args, code, exitUsage, errOut)
			}
		}
		if st.countPath("/api/v1/health/checks") != 0 || st.countPath("/api/v1/health/disks") != 0 || st.countPath("/api/v1/health/checks/run") != 0 {
			t.Fatal("a refused call still read or wrote")
		}
	})
	t.Run("health --json keeps the answer of the server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "health", "--json")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, `"checks"`) || !strings.Contains(out, `"worst": "ok"`) {
			t.Fatalf("out = %q, want the server answer unchanged", out)
		}
	})
}
