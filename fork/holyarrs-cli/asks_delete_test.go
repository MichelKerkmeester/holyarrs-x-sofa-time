package main

import (
	"strings"
	"testing"
)

// TestAsks proves the asks command lists requests, and that approve and
// turn-down wait for the yes. A decide command prints a plan and ends with
// exit 10. Nothing is decided before the yes.
func TestAsks(t *testing.T) {
	t.Run("asks lists the requests", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/asks") != 1 {
			t.Fatal("the asks list was not read once")
		}
	})
	t.Run("asks with state sends the state filter", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "--state", "asked")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/asks")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Query, "state=asked") {
			t.Fatalf("query = %q, want state=asked", reqs[0].Query)
		}
	})
	t.Run("asks approve prints a plan and decides nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "approve", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "Plan:") {
			t.Fatalf("out = %q, want a plan", out)
		}
		if !strings.Contains(out, "Group: approve") {
			t.Fatalf("out = %q, want group approve", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the ask was decided before the yes")
		}
	})
	t.Run("asks approve with the yes decides the request", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "approve", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "asks", "approve", "3", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("asks turn-down prints a plan and decides nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "turn-down", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "Group: approve") {
			t.Fatalf("out = %q, want group approve", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the ask was decided before the yes")
		}
	})
	t.Run("asks turn-down with the yes decides the request", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "turn-down", "3", "--note", "not this one")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "asks", "turn-down", "3", "--note", "not this one", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
	t.Run("asks approve with a changed note voids the plan", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "turn-down", "3", "--note", "first")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		// The same command with a different note makes a new plan.
		code, out, _ = runCLI(t, "", "asks", "turn-down", "3", "--note", "second", "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "plan changed") {
			t.Fatalf("out = %q, want the changed-plan text", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the ask was decided with a changed plan")
		}
	})
	t.Run("asks approve with no id is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "asks", "approve")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	// Repair: asks prints a table, not raw JSON.
	t.Run("asks prints a table with the server fields", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		for _, want := range []string{"ID", "Name", "Kind", "Seasons", "State", "Asked by", "When"} {
			if !strings.Contains(out, want) {
				t.Fatalf("out = %q, want the column %q", out, want)
			}
		}
		if strings.Contains(out, `"asks"`) {
			t.Fatalf("out = %q, raw JSON was printed", out)
		}
	})
	// Repair: approve prints the short text after the yes.
	t.Run("asks approve with the yes prints the approved text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "approve", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "asks", "approve", "3", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Approved request 3") {
			t.Fatalf("out = %q, want the approved text", out)
		}
	})
	// Repair: turn-down prints the short text after the yes.
	t.Run("asks turn-down with the yes prints the turned down text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "asks", "turn-down", "3")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "asks", "turn-down", "3", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Turned down request 3") {
			t.Fatalf("out = %q, want the turned down text", out)
		}
	})
}

// TestSearchNow proves the search-now command posts to the search route of
// the title. The route is group control, so the gate runs it at once.
func TestSearchNow(t *testing.T) {
	t.Run("search-now posts to the search route", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "search-now", "5")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countPath("/api/v1/titles/5/search") != 1 {
			t.Fatal("the search was not sent once")
		}
	})
	t.Run("search-now with a season sends it in the body", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "search-now", "5", "--season", "2")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		reqs := st.requestsTo("/api/v1/titles/5/search")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "season") {
			t.Fatalf("body = %q, want season", reqs[0].Body)
		}
	})
	t.Run("search-now with a wrong id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "search-now", "999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such Title") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
	t.Run("search-now with no id is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "search-now")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	// Repair: search-now prints the short text with the title name.
	t.Run("search-now prints the searching text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "search-now", "5")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Searching for") {
			t.Fatalf("out = %q, want the searching text", out)
		}
	})
	// Repair: --wait waits for the job of the answer.
	t.Run("search-now with --wait waits for the job", func(t *testing.T) {
		st := newStandin(t)
		st.setJobEnd("done", 1)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "search-now", "5", "--wait", "--timeout", "30")
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "done") {
			t.Fatalf("out = %q, want the job done text", out)
		}
		// The job was polled.
		if st.countPath("/api/v1/jobs/1") == 0 {
			t.Fatal("the job was not polled")
		}
	})
	// Repair: the no-indexer refusal keeps the server text.
	t.Run("search-now with no indexer shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "search-now", "8")
		if code != exitConflict {
			t.Fatalf("code = %d, want %d", code, exitConflict)
		}
		if !strings.Contains(errOut, "No Indexer to search") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
}

// TestDelete proves no title is deleted before the yes. The delete command
// reads the server plan with apply false, prints it and ends with exit 10.
// Only the same command with --yes sends apply true.
func TestDelete(t *testing.T) {
	t.Run("delete prints the plan and sends no apply true", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "Plan:") {
			t.Fatalf("out = %q, want a plan", out)
		}
		if !strings.Contains(out, "Group: delete") {
			t.Fatalf("out = %q, want group delete", out)
		}
		// The preview went out with apply false. No apply true was sent.
		reqs := st.requestsTo("/api/v1/titles/5/delete")
		if len(reqs) != 1 {
			t.Fatalf("requests to the delete route = %d, want 1 (the preview)", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, `"apply":false`) {
			t.Fatalf("preview body = %q, want apply false", reqs[0].Body)
		}
		if st.countChanges() != 0 {
			t.Fatal("the title was deleted before the yes")
		}
	})
	t.Run("delete with the yes sends apply true", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "delete", "5", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
		// The yes re-reads the preview to check the plan, then sends the
		// apply. Three requests in all: preview, preview check, apply.
		reqs := st.requestsTo("/api/v1/titles/5/delete")
		if len(reqs) != 3 {
			t.Fatalf("requests = %d, want 3 (preview, preview check, apply)", len(reqs))
		}
		if !strings.Contains(reqs[2].Body, `"apply":true`) {
			t.Fatalf("apply body = %q, want apply true", reqs[2].Body)
		}
	})
	t.Run("delete with flags sends them in the body", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5", "--files", "--never-add")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		reqs := st.requestsTo("/api/v1/titles/5/delete")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		body := reqs[0].Body
		if !strings.Contains(body, "delete_files") {
			t.Fatalf("body = %q, want delete_files", body)
		}
		if !strings.Contains(body, "never_add") {
			t.Fatalf("body = %q, want never_add", body)
		}
	})
	t.Run("delete with a season sends it in the body", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5", "--season", "2")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		reqs := st.requestsTo("/api/v1/titles/5/delete")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, "season") {
			t.Fatalf("body = %q, want season", reqs[0].Body)
		}
	})
	t.Run("delete with a changed option voids the plan", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		// The same command with --files makes a new plan.
		code, out, _ = runCLI(t, "", "delete", "5", "--files", "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "plan changed") {
			t.Fatalf("out = %q, want the changed-plan text", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the title was deleted with a changed plan")
		}
	})
	t.Run("delete with a wrong id shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "delete", "999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "not found") {
			t.Fatalf("errOut = %q, want the server text", errOut)
		}
	})
	t.Run("delete with no id is a usage error", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, _ := runCLI(t, "", "delete")
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
	})
	// Repair: the delete plan prints the plan sentence above the plan id.
	t.Run("delete prints the plan sentence above the plan id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, out %q", code, exitYesNeeded, out)
		}
		if !strings.Contains(out, "This would delete") {
			t.Fatalf("out = %q, want the plan sentence", out)
		}
		if !strings.Contains(out, "holding folder") {
			t.Fatalf("out = %q, want the holding folder text", out)
		}
		// The sentence stands above the plan id.
		sentenceIdx := strings.Index(out, "This would delete")
		planIdx := strings.Index(out, "Plan:")
		if sentenceIdx > planIdx {
			t.Fatalf("out = %q, the sentence is not above the plan", out)
		}
	})
	// Repair: the delete answer prints the short text.
	t.Run("delete with the yes prints the deleted text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "delete", "5")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, _ = runCLI(t, "", "delete", "5", "--yes", id)
		if code != exitOK {
			t.Fatalf("code = %d, want %d, out %q", code, exitOK, out)
		}
		if !strings.Contains(out, "Deleted") {
			t.Fatalf("out = %q, want the deleted text", out)
		}
	})
}
