package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// fastPolls shortens the waits between job polls, so a wait test does not
// sleep through the real delays of 1, 2 and 5 seconds.
func fastPolls(t *testing.T) {
	t.Helper()
	old := pollDelays
	pollDelays = []time.Duration{time.Millisecond, time.Millisecond, time.Millisecond}
	t.Cleanup(func() { pollDelays = old })
}

// TestWait proves this: --wait reads GET /api/v1/jobs/{id} for each id of
// job_id or job_ids until done, failed or cancelled. A failed job ends with
// exit 1, the time limit with exit 9, and a 403 on the job with the queued
// text and exit 0.
func TestWait(t *testing.T) {
	t.Run("a done job ends with exit 0", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/7/rescan", "--wait")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Job 1 done.") {
			t.Fatalf("out = %q", out)
		}
		// The job moved from queued to done in two polls.
		if st.countPath("/api/v1/jobs/1") != 2 {
			t.Fatalf("job polls = %d, want 2", st.countPath("/api/v1/jobs/1"))
		}
	})
	t.Run("a failed job ends with exit 1 and the error text", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobEnd("failed", 2)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/7/rescan", "--wait")
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(out, "Job 1 failed: the stand-in job failed") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("a cancelled job ends with exit 0", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobEnd("cancelled", 2)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/7/rescan", "--wait")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Job 1 cancelled.") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("a job the key may not read ends with the queued text and exit 0", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		keyFile := addServer(t, st, "home", adminKey)
		// Warm the route list cache with the admin key, then swap in a
		// key that holds the write scope without the read scope, like
		// the calendar test does. It can queue a job but not read it.
		if code, _, errOut := runCLI(t, "", "routes"); code != 0 {
			t.Fatalf("routes: code %d, err %q", code, errOut)
		}
		if err := os.WriteFile(keyFile, []byte(writeOnlyKey+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/7/rescan", "--wait")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Queued job 1. Your account may not read jobs.") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("the time limit ends with exit 9 and the check command", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobStuck(true)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/7/rescan", "--wait", "--timeout", "1")
		if code != exitJobRunning {
			t.Fatalf("code = %d, want %d", code, exitJobRunning)
		}
		want := "Job 1 still runs after 1 second. Check it with: holyarrs-cli api GET /api/v1/jobs/1"
		if !strings.Contains(out, want) {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("without --wait the queued jobs are named", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/search/feed-check")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Queued job 1.") || !strings.Contains(out, "Queued job 2.") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/jobs/1") != 0 {
			t.Fatal("a job was polled without --wait")
		}
	})
	t.Run("--wait follows every id of job_ids", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/search/feed-check", "--wait")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Job 1 done.") || !strings.Contains(out, "Job 2 done.") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/jobs/1") != 2 || st.countPath("/api/v1/jobs/2") != 2 {
			t.Fatalf("polls = %d and %d, want 2 each",
				st.countPath("/api/v1/jobs/1"), st.countPath("/api/v1/jobs/2"))
		}
	})
}

// TestPaging proves this: --limit sets the limit of a route that has
// one. --all pages with offset while the answer has total, stops at 10000
// rows and says so. A route without paging says so and prints what came.
func TestPaging(t *testing.T) {
	t.Run("--limit sets the limit query of a route that has one", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/paged", "--limit", "5")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		reqs := st.requestsTo("/api/v1/paged")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "limit=5") {
			t.Fatalf("requests = %+v", reqs)
		}
		// The server cut the list, so the program says so.
		if !strings.Contains(out, "Showing 5 of 25. Use --all or --limit.") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("--limit on a route without a limit parameter says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles", "--limit", "5")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "This route has no limit parameter. --limit is not used.") {
			t.Fatalf("out = %q", out)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || strings.Contains(reqs[0].Query, "limit=") {
			t.Fatalf("requests = %+v", reqs)
		}
	})
	t.Run("--all pages with offset until the list is whole", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/paged", "--all")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		// Three pages of 10, 10 and 5 rows make the 25 of the total.
		if st.countPath("/api/v1/paged") != 3 {
			t.Fatalf("pages = %d, want 3", st.countPath("/api/v1/paged"))
		}
		if !strings.Contains(out, "Item 25") {
			t.Fatalf("the last row is missing: %q", out)
		}
		if strings.Contains(out, "Showing") || strings.Contains(out, "Stopped at") {
			t.Fatalf("a cut note stood although the list is whole: %q", out)
		}
	})
	t.Run("--all stops at 10000 rows and says so", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		st.setPagedTotal(10005)
		out := filepath.Join(t.TempDir(), "all.json")
		code, stdout, errOut := runCLI(t, "", "api", "GET", "/api/v1/paged", "--all", "--limit", "500", "--out", out)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(stdout, "Stopped at 10000 rows.") {
			t.Fatalf("out = %q", stdout)
		}
		// Twenty pages of 500 rows reach the cap. Paging to the end
		// would take 21 pages.
		if st.countPath("/api/v1/paged") != 20 {
			t.Fatalf("pages = %d, want 20", st.countPath("/api/v1/paged"))
		}
		all := readFile(t, out)
		if !strings.Contains(all, "Item 10000") {
			t.Fatal("the 10000th row is missing")
		}
		if strings.Contains(all, "Item 10001") {
			t.Fatal("the cap did not hold")
		}
	})
	t.Run("a route without paging says so and prints what came", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles", "--all")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "This answer has no paging. Showing what came.") {
			t.Fatalf("out = %q", out)
		}
		if !strings.Contains(out, "Title 1") {
			t.Fatalf("the answer was not printed: %q", out)
		}
		if st.countPath("/api/v1/titles") != 1 {
			t.Fatal("extra pages were asked for a route without paging")
		}
	})
}
