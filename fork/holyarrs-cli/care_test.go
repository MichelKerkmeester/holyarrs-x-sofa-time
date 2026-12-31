package main

import (
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"
)

// planIDPattern finds the plan id a run printed, in the plan text and in
// the reveal plan text.
var planIDPattern = regexp.MustCompile(`[Aa]dd --yes ([0-9a-f]{64})`)

// planIDOf reads the plan id from the output of a run that printed a plan.
func planIDOf(t *testing.T, out string) string {
	t.Helper()
	m := planIDPattern.FindStringSubmatch(out)
	if m == nil {
		t.Fatalf("no plan id in output:\n%s", out)
	}
	return m[1]
}

// writeBodyFile writes a body file for --body-file and returns its path.
func writeBodyFile(t *testing.T, text string) string {
	t.Helper()
	path := filepath.Join(t.TempDir(), "body.json")
	if err := os.WriteFile(path, []byte(text), 0o600); err != nil {
		t.Fatal(err)
	}
	return path
}

// TestPlanSendsNoChange proves this: a risky write, and a write in a
// module the release list does not know, sends nothing that changes
// anything before its own yes. It prints the plan and ends with exit 10.
// A write of a free group runs at once.
func TestPlanSendsNoChange(t *testing.T) {
	t.Run("a delete write prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Plan: DELETE /api/v1/hidden/1 on home. Group: delete. Nothing is changed yet.") {
			t.Fatalf("out = %q", out)
		}
		planIDOf(t, out)
		if st.countPath("/api/v1/hidden/1") != 0 {
			t.Fatal("the delete was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("a settings write prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"{title}"}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: settings.") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/settings/naming") != 0 {
			t.Fatal("the settings write was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("an approve write prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/asks/3/approve")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: approve.") {
			t.Fatalf("out = %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("a plugins write prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/plugin-pages/wiki/home/open")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: plugins.") {
			t.Fatalf("out = %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("an admin write prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", controlKey)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/app/restart")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: admin.") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/app/restart") != 0 {
			t.Fatal("the restart was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("a write in an unknown module prints a plan and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The path rules would call this add, but the module admin is
		// not in the release list, so the program takes the stricter
		// answer and says the group is unknown.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/admin/people")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: unknown.") {
			t.Fatalf("out = %q", out)
		}
		id := planIDOf(t, out)
		if st.countPath("/api/v1/admin/people") != 0 {
			t.Fatal("the write was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
		// The yes of that plan runs the write.
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/admin/people", "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countChanges() != 1 {
			t.Fatal("the yes did not run the write exactly once")
		}
	})
	t.Run("a write with a preview sends only the preview", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The delete route has a preview: the same call with apply
		// false. The plan shows it, and the preview changes nothing
		// even when the body asked for apply true.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Preview:") {
			t.Fatalf("no preview in out = %q", out)
		}
		reqs := st.requestsTo("/api/v1/titles/9/delete")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want only the preview", len(reqs))
		}
		if !strings.Contains(reqs[0].Body, `"apply":false`) {
			t.Fatalf("preview body = %q", reqs[0].Body)
		}
		if st.countChanges() != 0 {
			t.Fatal("the preview changed something")
		}
	})
	t.Run("writes of the free groups run at once", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// add, control and see writes run at once.
		for _, args := range [][]string{
			{"api", "POST", "/api/v1/titles", "--body", `{"name":"New"}`},
			{"api", "POST", "/api/v1/downloads/4/pause"},
			{"api", "POST", "/api/v1/hidden"},
			{"api", "POST", "/api/v1/collections/2/remove/preview"},
		} {
			code, _, errOut := runCLI(t, "", args...)
			if code != 0 {
				t.Errorf("%v: code %d, err %q", args, code, errOut)
			}
		}
		// Three of the four changed something. The collection preview
		// changes nothing by construction.
		if st.countChanges() != 3 {
			t.Fatalf("changes = %d, want 3", st.countChanges())
		}
	})
}

// TestGroupFromPatternAndPath proves that the group of a call comes from
// the pattern of the matched route and from the real path, and that the
// stricter of the two wins. An id can never lower the care.
func TestGroupFromPatternAndPath(t *testing.T) {
	t.Run("an id that looks like /search cannot lower the care", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The pattern /api/v1/schedules/{id} is in the settings group.
		// The real path ends with /search, which the path rules alone
		// would read as control. The stricter answer wins.
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/schedules/search", "--body", `{"every":"day"}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: settings.") {
			t.Fatalf("out = %q", out)
		}
		if st.countPath("/api/v1/schedules/search") != 0 {
			t.Fatal("the write was sent before the yes")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
		// The yes of that plan runs the write once.
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "api", "PUT", "/api/v1/schedules/search", "--body", `{"every":"day"}`, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countChanges() != 1 {
			t.Fatal("the yes did not run the write exactly once")
		}
	})
	t.Run("a plain id asks too", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/schedules/backup", "--body", `{"every":"day"}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: settings.") {
			t.Fatalf("out = %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
	t.Run("route shows the stricter of pattern and path", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The pattern /api/v1/titles/{id}/rescan reads as control. The real
		// path holds the delete word remove, which reads as delete. The
		// shown care must be what the gate does.
		code, out, errOut := runCLI(t, "", "route", "POST", "/api/v1/titles/remove/rescan")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Group: delete") {
			t.Fatalf("out = %q", out)
		}
		if !strings.Contains(out, "Care: plan and yes") {
			t.Fatalf("out = %q", out)
		}
	})
	t.Run("the gate and route agree on a free pattern with a strict path", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/remove/rescan")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Group: delete.") {
			t.Fatalf("out = %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
	})
}

// TestPlanID proves this: a plan id is a hash of server, method, path,
// query, body and preview. It works once, for 10 minutes, and only for the
// same request. A changed body, preview or server voids it.
func TestPlanID(t *testing.T) {
	t.Run("the same request gives the same id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out1, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		_, out2, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		id1, id2 := planIDOf(t, out1), planIDOf(t, out2)
		if id1 != id2 {
			t.Fatalf("ids differ: %s vs %s", id1, id2)
		}
	})
	t.Run("a different body gives a different id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out1, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`)
		_, out2, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"b"}`)
		if planIDOf(t, out1) == planIDOf(t, out2) {
			t.Fatal("a changed body kept the same plan id")
		}
	})
	t.Run("a different query gives a different id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out1, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		_, out2, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "-q", "force=1")
		if planIDOf(t, out1) == planIDOf(t, out2) {
			t.Fatal("a changed query kept the same plan id")
		}
	})
	t.Run("another server gives a different id", func(t *testing.T) {
		st1 := newStandin(t)
		st2 := newStandin(t)
		testEnv(t)
		addServer(t, st1, "home", adminKey)
		addServer(t, st2, "other", adminKey)
		_, out1, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		_, out2, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--server", "other")
		if planIDOf(t, out1) == planIDOf(t, out2) {
			t.Fatal("another server kept the same plan id")
		}
	})
	t.Run("the id works once", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countChanges() != 1 {
			t.Fatal("the yes did not run the write exactly once")
		}
		// The same id a second time is unknown, and sends nothing.
		code, out2, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "That plan is unknown, used or older than 10 minutes.") {
			t.Fatalf("out = %q", out2)
		}
		if st.countChanges() != 1 {
			t.Fatal("a used id ran the write again")
		}
	})
	t.Run("the id expires after ten minutes", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		realNow := planNow
		t.Cleanup(func() { planNow = realNow })
		base := time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC)
		planNow = func() time.Time { return base }
		_, out, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		id := planIDOf(t, out)
		planNow = func() time.Time { return base.Add(11 * time.Minute) }
		code, out2, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "That plan is unknown, used or older than 10 minutes.") {
			t.Fatalf("out = %q", out2)
		}
		if st.countChanges() != 0 {
			t.Fatal("an expired id ran the write")
		}
	})
	t.Run("a changed body voids the id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`)
		id := planIDOf(t, out)
		code, out2, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"b"}`, "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "The plan changed since it was shown. Read the new one.") {
			t.Fatalf("out = %q", out2)
		}
		newID := planIDOf(t, out2)
		if newID == id {
			t.Fatal("the changed body kept the same plan id")
		}
		if st.countPath("/api/v1/settings/naming") != 0 {
			t.Fatal("the changed write was sent")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed")
		}
		// The new plan works for the new body.
		code, _, errOut := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"b"}`, "--yes", newID)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countChanges() != 1 {
			t.Fatal("the new plan did not run the write")
		}
	})
	t.Run("a changed preview voids the id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
		id := planIDOf(t, out)
		// The preview answer changes before the yes.
		st.setPreviewRev(1)
		code, out2, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "The plan changed since it was shown. Read the new one.") {
			t.Fatalf("out = %q", out2)
		}
		if planIDOf(t, out2) == id {
			t.Fatal("the changed preview kept the same plan id")
		}
		if st.countChanges() != 0 {
			t.Fatal("the write ran although the preview changed")
		}
		// Only previews went out, never the applying write.
		for _, r := range st.requestsTo("/api/v1/titles/9/delete") {
			if !strings.Contains(r.Body, `"apply":false`) {
				t.Fatalf("an applying write went out: %q", r.Body)
			}
		}
	})
	t.Run("another server voids the id", func(t *testing.T) {
		st1 := newStandin(t)
		st2 := newStandin(t)
		testEnv(t)
		addServer(t, st1, "home", adminKey)
		addServer(t, st2, "other", adminKey)
		_, out, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1")
		id := planIDOf(t, out)
		code, out2, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--server", "other", "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "The plan changed since it was shown. Read the new one.") {
			t.Fatalf("out = %q", out2)
		}
		if st1.countChanges() != 0 || st2.countChanges() != 0 {
			t.Fatal("a write ran on one of the servers")
		}
		if st2.countPath("/api/v1/hidden/1") != 0 {
			t.Fatal("the write was sent to the other server")
		}
	})
	t.Run("a wrong id is refused", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, id := range []string{"abc", strings.Repeat("a", 64)} {
			code, out, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--yes", id)
			if code != exitYesNeeded {
				t.Errorf("id %q: code = %d", id, code)
			}
			if !strings.Contains(out, "That plan is unknown, used or older than 10 minutes.") {
				t.Errorf("id %q: out = %q", id, out)
			}
		}
		if st.countChanges() != 0 {
			t.Fatal("a wrong id ran a write")
		}
	})
}

// TestDryRun proves this: --dry-run shows method, path, group, scope and
// body, shows the server preview where one exists, and sends no change for
// any group.
func TestDryRun(t *testing.T) {
	t.Run("a risky write shows the call and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{
			"Dry run: DELETE /api/v1/hidden/1 on home.",
			"Group: delete. Scope: admin.",
			"Dry run: nothing was sent that changes anything.",
		} {
			if !strings.Contains(out, want) {
				t.Fatalf("missing %q in out = %q", want, out)
			}
		}
		if st.countPath("/api/v1/hidden/1") != 0 {
			t.Fatal("the delete was sent in a dry run")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed in a dry run")
		}
	})
	t.Run("a free write shows the body and sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", `{"name":"New"}`, "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		for _, want := range []string{
			"Group: add. Scope: write.",
			`Body: {"name":"New"}`,
		} {
			if !strings.Contains(out, want) {
				t.Fatalf("missing %q in out = %q", want, out)
			}
		}
		if st.countPath("/api/v1/titles") != 0 {
			t.Fatal("the write was sent in a dry run")
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed in a dry run")
		}
	})
	t.Run("a preview is shown where one exists", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Preview:") {
			t.Fatalf("no preview in out = %q", out)
		}
		// Only the preview went out, with apply forced to false.
		reqs := st.requestsTo("/api/v1/titles/9/delete")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Body, `"apply":false`) {
			t.Fatalf("requests = %+v", reqs)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed in a dry run")
		}
	})
	t.Run("a secret body field shows as hidden", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		bodyFile := writeBodyFile(t, `{"pattern":"x","key":"hak_dryrunsecret"}`)
		code, out, errOut := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body-file", bodyFile, "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "(hidden)") {
			t.Fatalf("no hidden field in out = %q", out)
		}
		if strings.Contains(out, "hak_dryrunsecret") {
			t.Fatalf("the secret stood in the dry run output: %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed in a dry run")
		}
	})
	t.Run("dry run and yes do not go together", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "--dry-run", "--yes", strings.Repeat("a", 64))
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "Flag --dry-run and --yes do not go together.") {
			t.Fatalf("err = %q", errOut)
		}
	})
}

// TestSecretBody proves this: a body with a non-empty password, current,
// new, key, token, secret, apikey or api_key field is refused in --body and
// taken from --body-file. Plans show these fields as (hidden).
func TestSecretBody(t *testing.T) {
	t.Run("a secret field in --body is refused", func(t *testing.T) {
		for _, field := range []string{"password", "current", "new", "key", "token", "secret", "apikey", "api_key"} {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", adminKey)
			before := st.countRequests()
			body := `{"name":"x","` + field + `":"hak_bodysecret"}`
			code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", body)
			if code != exitUsage {
				t.Errorf("field %s: code = %d, want %d", field, code, exitUsage)
			}
			if !strings.Contains(errOut, "Put secrets in a file: --body-file <file> or --body-file -") {
				t.Errorf("field %s: err = %q", field, errOut)
			}
			if st.countRequests() != before {
				t.Errorf("field %s: a request went out", field)
			}
		}
	})
	t.Run("an empty secret field is allowed", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, body := range []string{`{"name":"x","token":""}`, `{"name":"x","token":null}`} {
			code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", body)
			if code != 0 {
				t.Errorf("body %s: code %d, err %q", body, code, errOut)
			}
		}
		if st.countChanges() != 2 {
			t.Fatalf("changes = %d, want 2", st.countChanges())
		}
	})
	t.Run("a secret field comes from a body file", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		bodyFile := writeBodyFile(t, `{"name":"x","token":"hak_filesecret"}`)
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body-file", bodyFile)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Body, "hak_filesecret") {
			t.Fatalf("the file body was not sent: %+v", reqs)
		}
	})
	t.Run("a secret field comes from standard input", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, `{"name":"x","token":"hak_stdinsecret"}`, "api", "POST", "/api/v1/titles", "--body-file", "-")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		reqs := st.requestsTo("/api/v1/titles")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Body, "hak_stdinsecret") {
			t.Fatalf("the stdin body was not sent: %+v", reqs)
		}
	})
	t.Run("a plan shows secret fields as hidden", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		bodyFile := writeBodyFile(t, `{"pattern":"x","key":"hak_plansecret"}`)
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body-file", bodyFile)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "(hidden)") {
			t.Fatalf("no hidden field in the plan: %q", out)
		}
		if strings.Contains(out, "hak_plansecret") {
			t.Fatalf("the secret stood in the plan: %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed before the yes")
		}
		// The yes runs the write with the file body.
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body-file", bodyFile, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countChanges() != 1 {
			t.Fatal("the yes did not run the write")
		}
	})
}

// TestConfirm proves this: after the yes, a 202 answer with a confirm id
// is followed by the same call with {"confirm": "<id>"}.
func TestConfirm(t *testing.T) {
	t.Run("the second call carries the confirm id", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", controlKey)
		// The restart is in the admin group, so it waits for the yes.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/app/restart")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		if st.countPath("/api/v1/app/restart") != 0 {
			t.Fatal("the restart was sent before the yes")
		}
		// With the yes the server answers 202 with a confirm id, and
		// the program sends the same call again with that id.
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/app/restart", "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "restarted") {
			t.Fatalf("out = %q", out)
		}
		reqs := st.requestsTo("/api/v1/app/restart")
		if len(reqs) != 2 {
			t.Fatalf("requests = %d, want 2", len(reqs))
		}
		if reqs[0].Method != "POST" || reqs[1].Method != "POST" {
			t.Fatalf("methods = %q, %q", reqs[0].Method, reqs[1].Method)
		}
		if strings.Contains(reqs[0].Body, "confirm") {
			t.Fatalf("the first call already carried a confirm id: %q", reqs[0].Body)
		}
		if !strings.Contains(reqs[1].Body, `"confirm":"confirm-1"`) {
			t.Fatalf("second body = %q", reqs[1].Body)
		}
		if st.countChanges() != 1 {
			t.Fatal("the restart did not happen exactly once")
		}
	})
}

// TestReadsRunAtOnce proves this: every GET and HEAD runs at once in
// every group, also settings and admin, with secret fields hidden. A GET
// with --reveal-to in a risky group, or on an unknown route, still needs
// the plan and the yes.
func TestReadsRunAtOnce(t *testing.T) {
	t.Run("reads run at once in every group", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		cases := []struct {
			method, path, want string
		}{
			{"GET", "/api/v1/settings/naming", "pattern"},     // settings group
			{"GET", "/api/v1/app/about", "1.4.26"},            // admin group
			{"GET", "/api/v1/plugin-pages", "Nothing found."}, // plugins group, an empty list
			{"GET", "/api/v1/hidden", "Nothing found."},       // see group, an empty list
			{"HEAD", "/api/v1/app/about", "Status: 200"},      // HEAD in the admin group
		}
		for _, c := range cases {
			code, out, errOut := runCLI(t, "", "api", c.method, c.path)
			if code != 0 {
				t.Errorf("%s %s: code %d, err %q", c.method, c.path, code, errOut)
				continue
			}
			if c.want != "" && !strings.Contains(out, c.want) {
				t.Errorf("%s %s: missing %q in out = %q", c.method, c.path, c.want, out)
			}
		}
		if st.countChanges() != 0 {
			t.Fatal("a read changed something")
		}
	})
	t.Run("secret fields in a read answer are hidden", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/settings/naming")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "(hidden)") {
			t.Fatalf("no hidden field in out = %q", out)
		}
		if strings.Contains(out, "settings-token-123") {
			t.Fatalf("the token stood in the answer: %q", out)
		}
	})
	t.Run("a reveal in a risky group needs the plan and the yes", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", adminKey)
		reveal := filepath.Join(dir, "reveal.json")
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/settings/naming", "--reveal-to", reveal)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Plan: this writes the secrets of /api/v1/settings/naming to "+reveal+", in group settings.") {
			t.Fatalf("out = %q", out)
		}
		if _, err := os.Stat(reveal); !os.IsNotExist(err) {
			t.Fatal("the reveal file exists before the yes")
		}
		if st.countPath("/api/v1/settings/naming") != 0 {
			t.Fatal("the read was sent before the yes")
		}
		// The yes runs the read and writes the full answer, secrets
		// included, to the new file.
		id := planIDOf(t, out)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/settings/naming", "--reveal-to", reveal, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "The full answer is in "+reveal+".") {
			t.Fatalf("out = %q", out)
		}
		info, err := os.Stat(reveal)
		if err != nil {
			t.Fatal(err)
		}
		if info.Mode().Perm() != 0o600 {
			t.Fatalf("mode = %o, want 600", info.Mode().Perm())
		}
		if !strings.Contains(readFile(t, reveal), "settings-token-123") {
			t.Fatal("the reveal file does not hold the full answer")
		}
	})
	t.Run("a reveal in a free group runs at once", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		reveal := filepath.Join(dir, "reveal.json")
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--reveal-to", reveal)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if st.countPath("/api/v1/titles/42") != 1 {
			t.Fatal("the read did not run at once")
		}
		if _, err := os.Stat(reveal); err != nil {
			t.Fatal("the reveal file was not written")
		}
	})
	t.Run("a reveal on an unknown route needs the yes", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		// The module paged is not in the release list, so the program
		// does not know the route and takes the stricter answer.
		reveal := filepath.Join(dir, "reveal.json")
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/paged", "--reveal-to", reveal)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "in group unknown.") {
			t.Fatalf("out = %q", out)
		}
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/paged", "--reveal-to", reveal, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if _, err := os.Stat(reveal); err != nil {
			t.Fatal("the reveal file was not written after the yes")
		}
	})
}

// TestUploadAndReveal proves this: --upload sends the file with
// --content-type, a 413 shows the server text, and --reveal-to writes the
// full answer to a new file with mode 0600.
func TestUploadAndReveal(t *testing.T) {
	t.Run("an upload waits for the yes and sends the file", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The avatar route is in the settings group, so the upload
		// waits for the yes like any risky write.
		pic := filepath.Join(t.TempDir(), "pic.png")
		if err := os.WriteFile(pic, []byte("PNG-BYTES-1234"), 0o600); err != nil {
			t.Fatal(err)
		}
		args := []string{"api", "PUT", "/api/v1/account/avatar", "--upload", pic, "--content-type", "image/png"}
		code, out, _ := runCLI(t, "", args...)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		if st.countPath("/api/v1/account/avatar") != 0 {
			t.Fatal("the upload was sent before the yes")
		}
		code, out, errOut := runCLI(t, "", append(args, "--yes", id)...)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "avatar") {
			t.Fatalf("out = %q", out)
		}
		reqs := st.requestsTo("/api/v1/account/avatar")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		if reqs[0].ContentType != "image/png" {
			t.Fatalf("content type = %q", reqs[0].ContentType)
		}
		if reqs[0].Body != "PNG-BYTES-1234" {
			t.Fatalf("body = %q", reqs[0].Body)
		}
		if st.countChanges() != 1 {
			t.Fatal("the upload did not happen exactly once")
		}
	})
	t.Run("a 413 shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setUploadMax(4)
		pic := filepath.Join(t.TempDir(), "big.png")
		if err := os.WriteFile(pic, []byte("0123456789"), 0o600); err != nil {
			t.Fatal(err)
		}
		args := []string{"api", "PUT", "/api/v1/account/avatar", "--upload", pic, "--content-type", "image/png"}
		_, out, _ := runCLI(t, "", args...)
		id := planIDOf(t, out)
		code, _, errOut := runCLI(t, "", append(args, "--yes", id)...)
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(errOut, "that picture is over 5 MB") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("the refused upload changed something")
		}
	})
	t.Run("a reveal writes the full answer to a new file", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		// The answer holds secrets. The module of the route is not in
		// the release list, so the reveal waits for the yes.
		reveal := filepath.Join(dir, "full.json")
		code, out, _ := runCLI(t, "", "api", "GET", "/api/v1/secret-things", "--reveal-to", reveal)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/secret-things", "--reveal-to", reveal, "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if strings.Contains(out, "tok-123") {
			t.Fatalf("the secret stood in the output: %q", out)
		}
		info, err := os.Stat(reveal)
		if err != nil {
			t.Fatal(err)
		}
		if info.Mode().Perm() != 0o600 {
			t.Fatalf("mode = %o, want 600", info.Mode().Perm())
		}
		full := readFile(t, reveal)
		for _, want := range []string{"tok-123", "pw-123", "hak_abc999", "visible-name"} {
			if !strings.Contains(full, want) {
				t.Fatalf("the reveal file misses %q", want)
			}
		}
	})
	t.Run("an existing reveal file is refused", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		reveal := filepath.Join(dir, "keep.json")
		if err := os.WriteFile(reveal, []byte("keep me"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--reveal-to", reveal)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "exists. --reveal-to writes a new file.") {
			t.Fatalf("err = %q", errOut)
		}
		if readFile(t, reveal) != "keep me" {
			t.Fatal("the existing file was overwritten")
		}
	})
}

// TestPathReadAlike proves that a path is refused before anything is sent
// when this program and the server could read it differently, and that a
// needed escape keeps working. The server decodes percent escapes before it
// routes and never sees what stands behind #.
func TestPathReadAlike(t *testing.T) {
	t.Run("decodePath refuses what reads differently", func(t *testing.T) {
		for _, raw := range []string{
			"/api/v1/titles/1#frag",     // a fragment the server never sees
			"/api/v1/titles/1?x=1#frag", // the same behind the query
			`/api/v1/titles\1`,          // a backslash
			"/api/v1/titles/1\t2",       // a control character
			"/api/v1//titles",           // an empty segment
			"/api/v1/titles/",           // an empty segment at the end
			"/api/v1/./titles",          // a dot segment
			"/api/v1/../titles",         // a dot dot segment
			"/api/v1/titles/%31",        // an escape that writes 1
			"/api/v1/titles/%64elete",   // an escape that writes d
			"/api/v1/titles%2F1",        // an escape that decodes to /
			"/api/v1/titles%2f1",        // the same in small hex
			"/api/v1/titles/%",          // an escape that is not complete
			"/api/v1/titles/%2",         // an escape that is not complete
			"/api/v1/titles/%zz",        // an escape that is not hex
			"/api/v1/titles/%23",        // an escape that decodes to #
			"/api/v1/titles/%5C",        // an escape that decodes to a backslash
			"/api/v1/titles/%09",        // an escape that decodes to a control character
			"api/v1/titles",             // no leading /
		} {
			if _, cerr := decodePath(raw); cerr == nil {
				t.Errorf("decodePath(%q) = no error, want a refusal", raw)
			} else if cerr.code != exitUsage {
				t.Errorf("decodePath(%q) code = %d, want %d", raw, cerr.code, exitUsage)
			}
		}
	})
	t.Run("decodePath decodes what is needed", func(t *testing.T) {
		for _, c := range []struct{ raw, want string }{
			{"/api/v1/titles/42", "/api/v1/titles/42"},
			{"/", "/"},
			{"/api/v1/titles/Example%20Title", "/api/v1/titles/Example Title"},
			{"/api/v1/titles/100%25", "/api/v1/titles/100%"},
			{"/api/v1/titles/Caf%C3%A9", "/api/v1/titles/Caf\u00e9"},
			{"/api/v1/titles/Example%20Title?x=1", "/api/v1/titles/Example Title"},
		} {
			got, cerr := decodePath(c.raw)
			if cerr != nil {
				t.Errorf("decodePath(%q) error = %q", c.raw, cerr.msg)
				continue
			}
			if got != c.want {
				t.Errorf("decodePath(%q) = %q, want %q", c.raw, got, c.want)
			}
		}
	})
	t.Run("a refused path sends nothing at all", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		for _, args := range [][]string{
			{"api", "GET", "/api/v1/titles/1#frag"},
			{"api", "GET", "/api/v1//titles"},
			{"api", "PUT", "/api/v1/schedules/%73earch", "--body", `{"every":"day"}`},
			{"api", "POST", "/api/v1/titles%2F9/delete", "--body", `{"apply":true}`},
			{"route", "GET", "/api/v1/titles/1#frag"},
		} {
			before := st.countRequests()
			code, _, errOut := runCLI(t, "", args...)
			if code != exitUsage {
				t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
			}
			if errOut == "" {
				t.Errorf("%v: no error text", args)
			}
			if st.countRequests() != before {
				t.Errorf("%v: a request went out although the path was refused", args)
			}
		}
		if st.countChanges() != 0 {
			t.Fatal("a refused path changed something")
		}
	})
	t.Run("a needed escape reaches the server decoded", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/Example%20Title")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Example Title") {
			t.Fatalf("out = %q", out)
		}
		// The stand-in records the path the way the server reads it.
		if st.countPath("/api/v1/titles/Example Title") != 1 {
			t.Fatalf("requests = %+v", st.requestsTo("/api/v1/titles/Example Title"))
		}
	})
}

// TestConfirmNeedsYes proves that the program never answers a confirm
// question of the server by itself. Only a call that came with a matching
// --yes may answer it. Without a yes the server text prints, a plan is
// stored and shown, and the run ends with exit 10. A later --yes with that
// id answers the question, also on a route the groups call free.
func TestConfirmNeedsYes(t *testing.T) {
	t.Run("a free write that asks is not answered without a yes", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		// The cancel route sits in the control group, which the care
		// table calls free, so the write would run at once.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/downloads/4/cancel")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "To cancel the download, send the same request again") {
			t.Fatalf("the server text is missing in out = %q", out)
		}
		if !strings.Contains(out, "Group: control.") {
			t.Fatalf("out = %q", out)
		}
		id := planIDOf(t, out)
		// Only the question went out, never the answer.
		reqs := st.requestsTo("/api/v1/downloads/4/cancel")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want only the question", len(reqs))
		}
		if strings.Contains(reqs[0].Body, "confirm") {
			t.Fatalf("the first call already carried a confirm id: %q", reqs[0].Body)
		}
		if st.countChanges() != 0 {
			t.Fatal("the cancel ran without a yes")
		}
		// The yes of that plan answers the question and runs the write once.
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/downloads/4/cancel", "--yes", id)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "cancelled") {
			t.Fatalf("out = %q", out)
		}
		if st.countChanges() != 1 {
			t.Fatal("the yes did not run the cancel exactly once")
		}
		reqs = st.requestsTo("/api/v1/downloads/4/cancel")
		if len(reqs) != 3 {
			t.Fatalf("requests = %d, want the question, then question and answer", len(reqs))
		}
		if !strings.Contains(reqs[2].Body, `"confirm":"confirm-2"`) {
			t.Fatalf("answer body = %q", reqs[2].Body)
		}
	})
	t.Run("a risky write that asks still waits for the yes first", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", controlKey)
		// The restart is in the admin group. Without a yes nothing goes
		// out at all, so there is no question yet.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/app/restart")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if strings.Contains(out, "send the same request again") {
			t.Fatalf("a question was answered or shown before the yes: %q", out)
		}
		if st.countPath("/api/v1/app/restart") != 0 {
			t.Fatal("the restart was sent before the yes")
		}
	})
}

// TestConfirmKeepsBody proves that the answer to a confirm question never
// drops the body of the call. A body that is not a JSON object cannot carry
// the confirm id, so the run ends with exit 1 and a clear text, and no
// second call is sent.
func TestConfirmKeepsBody(t *testing.T) {
	t.Run("a body of null is not dropped", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", controlKey)
		// The real server answers 202 to a body of null, because null
		// unmarshals into its confirm struct without an error.
		code, out, _ := runCLI(t, "", "api", "POST", "/api/v1/app/restart", "--body", "null")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		id := planIDOf(t, out)
		before := st.countPath("/api/v1/app/restart")
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/app/restart", "--body", "null", "--yes", id)
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(errOut, "not a JSON object") {
			t.Fatalf("err = %q", errOut)
		}
		// Only the question went out. The second call was never sent.
		if got := st.countPath("/api/v1/app/restart"); got != before+1 {
			t.Fatalf("requests = %d, want only the question", got-before)
		}
		if st.countChanges() != 0 {
			t.Fatal("the restart ran although the body could not carry the confirm id")
		}
	})
}

// TestWithConfirmBody checks the body of the confirm answer directly. The
// signature of withConfirm changed in the repair round, so this test could
// not compile against the code before it.
func TestWithConfirmBody(t *testing.T) {
	for _, body := range []string{"null", "[1]", `"text"`, "123", "true", "{"} {
		if _, err := withConfirm([]byte(body), "confirm-1"); err == nil {
			t.Errorf("withConfirm(%q) = no error, want a refusal", body)
		}
	}
	for _, c := range []struct {
		body string
		want string
	}{
		{"", `{"confirm":"confirm-1"}`},
		{"  ", `{"confirm":"confirm-1"}`},
		{`{"a":1}`, `{"a":1,"confirm":"confirm-1"}`},
	} {
		b, err := withConfirm([]byte(c.body), "confirm-1")
		if err != nil {
			t.Errorf("withConfirm(%q) error = %q", c.body, err)
			continue
		}
		if strings.TrimSpace(string(b)) != c.want {
			t.Errorf("withConfirm(%q) = %s, want %s", c.body, b, c.want)
		}
	}
}

// TestAllNeverRepeatsWrite proves that --all is refused for every method but
// GET, before anything is sent. Paging sends the method of the call again for
// every page, so a write would run once per page. This program never sends a
// write twice.
func TestAllNeverRepeatsWrite(t *testing.T) {
	st := newStandin(t)
	testEnv(t)
	addServer(t, st, "home", adminKey)
	for _, args := range [][]string{
		{"api", "POST", "/api/v1/titles", "--body", `{"name":"New"}`, "--all"},
		{"api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`, "--all"},
		{"api", "DELETE", "/api/v1/hidden/1", "--all"},
		{"api", "PATCH", "/api/v1/titles", "--all"},
		{"api", "HEAD", "/api/v1/app/about", "--all"},
	} {
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", args...)
		if code != exitUsage {
			t.Errorf("%v: code = %d, want %d", args, code, exitUsage)
		}
		if !strings.Contains(errOut, "--all works with GET only") {
			t.Errorf("%v: err = %q", args, errOut)
		}
		if st.countRequests() != before {
			t.Errorf("%v: a request went out although --all was refused", args)
		}
	}
	if st.countChanges() != 0 {
		t.Fatal("a refused --all changed something")
	}
}

// TestPlanShowsWholeCall proves that the plan and the dry run show everything
// the person agrees to: the query with secret values hidden, the content type
// when it is not JSON, and the files of --reveal-to and --out, also for a
// write.
func TestPlanShowsWholeCall(t *testing.T) {
	t.Run("the plan shows the query with secrets hidden", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1?media=1&token=hak_abc999")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Query: media=1&token=(hidden)") {
			t.Fatalf("the query is missing in out = %q", out)
		}
		if strings.Contains(out, "hak_abc999") {
			t.Fatalf("the key text stood in the plan: %q", out)
		}
	})
	t.Run("the dry run shows the query", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "DELETE", "/api/v1/hidden/1", "-q", "media=1", "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "Query: media=1") {
			t.Fatalf("the query is missing in out = %q", out)
		}
	})
	t.Run("the plan shows a content type that is not JSON", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		pic := filepath.Join(t.TempDir(), "pic.png")
		if err := os.WriteFile(pic, []byte("PNG-BYTES-1234"), 0o600); err != nil {
			t.Fatal(err)
		}
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/account/avatar", "--upload", pic, "--content-type", "image/png")
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "Content-Type: image/png") {
			t.Fatalf("the content type is missing in out = %q", out)
		}
	})
	t.Run("a JSON body shows no content type line", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if strings.Contains(out, "Content-Type:") {
			t.Fatalf("a JSON body showed a content type line: %q", out)
		}
	})
	t.Run("the plan of a write shows the out file", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", adminKey)
		out := filepath.Join(dir, "result.json")
		code, stdout, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`, "--out", out)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(stdout, "The answer goes to "+out+".") {
			t.Fatalf("the out file is missing in out = %q", stdout)
		}
	})
	t.Run("the plan of a write shows the reveal file", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", adminKey)
		reveal := filepath.Join(dir, "rev.json")
		code, out, _ := runCLI(t, "", "api", "PUT", "/api/v1/settings/naming", "--body", `{"pattern":"a"}`, "--reveal-to", reveal)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out, "The full answer goes to "+reveal+" with secrets shown.") {
			t.Fatalf("the reveal file is missing in out = %q", out)
		}
	})
}

// TestOutputCheckedBeforeSend proves that the reveal file and the out folder
// are checked before anything is sent. A write never runs only to lose its
// answer, and a read is never sent for a file that will be refused.
func TestOutputCheckedBeforeSend(t *testing.T) {
	t.Run("an existing reveal file is refused before the read is sent", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		reveal := filepath.Join(dir, "keep.json")
		if err := os.WriteFile(reveal, []byte("keep me"), 0o600); err != nil {
			t.Fatal(err)
		}
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--reveal-to", reveal)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "exists. --reveal-to writes a new file.") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countRequests() != before {
			t.Fatal("the read was sent although the reveal file exists")
		}
		if readFile(t, reveal) != "keep me" {
			t.Fatal("the existing file was overwritten")
		}
	})
	t.Run("a reveal file in a missing folder is refused before the read", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", readKey)
		reveal := filepath.Join(dir, "no-such-folder", "rev.json")
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/42", "--reveal-to", reveal)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "folder of") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countRequests() != before {
			t.Fatal("the read was sent although the reveal folder cannot be written")
		}
	})
	t.Run("an out file in a missing folder is refused before the write", func(t *testing.T) {
		st := newStandin(t)
		dir := testEnv(t)
		addServer(t, st, "home", adminKey)
		// The titles route is in the add group, so the write would run at
		// once and its answer would be lost.
		out := filepath.Join(dir, "no-such-folder", "result.json")
		before := st.countRequests()
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", `{"name":"New"}`, "--out", out)
		if code != exitUsage {
			t.Fatalf("code = %d, want %d", code, exitUsage)
		}
		if !strings.Contains(errOut, "folder of") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countRequests() != before {
			t.Fatal("the write was sent although the out folder cannot be written")
		}
		if st.countChanges() != 0 {
			t.Fatal("the write ran although its answer would be lost")
		}
	})
}

// TestPlanClaimedOnce proves that a plan counts once, also when two runs
// start at the same time. The claim is one step that only one run can win,
// and the run that loses it sends nothing.
func TestPlanClaimedOnce(t *testing.T) {
	st := newStandin(t)
	testEnv(t)
	addServer(t, st, "home", adminKey)
	// The preview answer is held back, so two runs that start together
	// really overlap inside the gate.
	st.setPreviewDelay(200 * time.Millisecond)
	_, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
	id := planIDOf(t, out)
	stdinPath := filepath.Join(t.TempDir(), "stdin")
	if err := os.WriteFile(stdinPath, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	in, err := os.Open(stdinPath)
	if err != nil {
		t.Fatal(err)
	}
	defer in.Close()
	codes := make([]int, 2)
	start := make(chan struct{})
	var wg sync.WaitGroup
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			<-start
			var outBuf, errBuf bytes.Buffer
			codes[i] = run([]string{"api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id}, in, &outBuf, &errBuf)
		}(i)
	}
	close(start)
	wg.Wait()
	won := 0
	for _, code := range codes {
		switch code {
		case 0:
			won++
		case exitYesNeeded:
		default:
			t.Errorf("code = %d, want 0 or %d", code, exitYesNeeded)
		}
	}
	if won != 1 {
		t.Fatalf("runs that ran the write = %d, want exactly 1", won)
	}
	if st.countChanges() != 1 {
		t.Fatalf("changes = %d, want 1", st.countChanges())
	}
	applying := 0
	for _, r := range st.requestsTo("/api/v1/titles/9/delete") {
		if strings.Contains(r.Body, `"apply":true`) {
			applying++
		}
	}
	if applying != 1 {
		t.Fatalf("applying writes = %d, want 1", applying)
	}
}

// TestClaimPlanFails proves that a run whose claim fails sends nothing. The
// claimPlan seam exists since the repair round, so this test could not
// compile against the code before it.
func TestClaimPlanFails(t *testing.T) {
	t.Run("a claim that fails sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
		id := planIDOf(t, out)
		real := claimPlan
		t.Cleanup(func() { claimPlan = real })
		claimPlan = func(dir, id string) error { return errors.New("disk went away") }
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id)
		if code != exitFail {
			t.Fatalf("code = %d, want %d", code, exitFail)
		}
		if !strings.Contains(errOut, "Cannot claim the plan") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("the write ran although the claim failed")
		}
		for _, r := range st.requestsTo("/api/v1/titles/9/delete") {
			if strings.Contains(r.Body, `"apply":true`) {
				t.Fatalf("an applying write went out: %q", r.Body)
			}
		}
	})
	t.Run("a claim that finds no file sends nothing", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		_, out, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`)
		id := planIDOf(t, out)
		real := claimPlan
		t.Cleanup(func() { claimPlan = real })
		claimPlan = func(dir, id string) error { return os.ErrNotExist }
		code, out2, _ := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"apply":true}`, "--yes", id)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d", code, exitYesNeeded)
		}
		if !strings.Contains(out2, "That plan is unknown, used or older than 10 minutes.") {
			t.Fatalf("out = %q", out2)
		}
		if st.countChanges() != 0 {
			t.Fatal("the write ran although the claim found no file")
		}
	})
	t.Run("the real claim has one winner", func(t *testing.T) {
		dir := t.TempDir()
		id := strings.Repeat("a", 64)
		if err := savePlan(dir, id, planRecord{Hash: id, Expires: time.Now().Add(time.Minute)}); err != nil {
			t.Fatal(err)
		}
		errs := make([]error, 8)
		var wg sync.WaitGroup
		for i := 0; i < 8; i++ {
			wg.Add(1)
			go func(i int) {
				defer wg.Done()
				errs[i] = claimPlan(dir, id)
			}(i)
		}
		wg.Wait()
		won := 0
		for _, err := range errs {
			if err == nil {
				won++
			} else if !errors.Is(err, os.ErrNotExist) {
				t.Errorf("err = %v, want nil or not-exist", err)
			}
		}
		if won != 1 {
			t.Fatalf("winners = %d, want exactly 1", won)
		}
	})
}

// TestMovePreviewReadsJob proves that the preview of a move is the result of
// the job the preview answer queues, not the 202 answer itself. The real
// route answers 202 with a new job id on every call, so the answer itself can
// never be the preview: the id would change the plan hash on every run. The
// job answer also carries the id and the times, so only its result is the
// preview.
func TestMovePreviewReadsJob(t *testing.T) {
	moveBody := `{"library_folder_id":2,"apply":true}`
	t.Run("the dry run shows the job result and no job id", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/move", "--body", moveBody, "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "from_folder") {
			t.Fatalf("the job result is missing in out = %q", out)
		}
		if strings.Contains(out, "job_id") || strings.Contains(out, `"Id"`) {
			t.Fatalf("a job id stood in the preview: %q", out)
		}
		if st.countChanges() != 0 {
			t.Fatal("the dry run changed something")
		}
		reqs := st.requestsTo("/api/v1/titles/9/move")
		if len(reqs) != 1 || !strings.Contains(reqs[0].Body, `"apply":false`) {
			t.Fatalf("requests = %+v", reqs)
		}
		polls := st.requestsTo("/api/v1/jobs/1")
		if len(polls) == 0 {
			t.Fatal("the preview job was never read")
		}
		for _, r := range polls {
			if r.Method != "GET" {
				t.Fatalf("a poll was not a GET: %+v", r)
			}
		}
	})
	t.Run("two previews of the same move come out equal", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		args := []string{"api", "POST", "/api/v1/titles/9/move", "--body", moveBody, "--dry-run"}
		code, out1, errOut := runCLI(t, "", args...)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		code, out2, errOut := runCLI(t, "", args...)
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		if out1 != out2 {
			t.Fatalf("two previews differ:\n%s\n---\n%s", out1, out2)
		}
	})
	t.Run("a failed preview job says so and shows no preview", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobEnd("failed", 1)
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/move", "--body", moveBody, "--dry-run")
		if code != exitFail {
			t.Fatalf("code = %d, want %d, err %q", code, exitFail, errOut)
		}
		if !strings.Contains(errOut, "failed") || !strings.Contains(errOut, "No plan was made") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed")
		}
	})
	// The last two subtests use the preview wait limit and the job reader,
	// which the repair added. They could not compile before it.
	t.Run("a preview job that never ends says so", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		st.setJobStuck(true)
		real := previewJobLimit
		t.Cleanup(func() { previewJobLimit = real })
		previewJobLimit = 50 * time.Millisecond
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/move", "--body", moveBody, "--dry-run")
		if code != exitJobRunning {
			t.Fatalf("code = %d, want %d, err %q", code, exitJobRunning, errOut)
		}
		if !strings.Contains(errOut, "still runs") || !strings.Contains(errOut, "No plan was made") {
			t.Fatalf("err = %q", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed")
		}
	})
	t.Run("a done job without a result makes no preview", func(t *testing.T) {
		fastPolls(t)
		st := newStandin(t)
		st.setJobEnd("done", 1)
		c, cerr := newClient(st.url(), adminKey, 5*time.Second)
		if cerr != nil {
			t.Fatal(cerr)
		}
		id, _ := st.newJob()
		// No result was set, so the job ends done with a null result, like
		// the real jobs record answers.
		_, cerr = previewJobResult(c, id, time.Now().Add(5*time.Second))
		if cerr == nil || cerr.code != exitFail {
			t.Fatalf("cerr = %v, want exit %d", cerr, exitFail)
		}
		if !strings.Contains(cerr.Error(), "without a result") {
			t.Fatalf("err = %q", cerr.Error())
		}
	})
}

// TestNotFoundShowsServerText proves that a 404 of a route that stands in the
// route list shows the text of the server. On the real server such a 404 is a
// missing title or a wrong id, and the server answers it with a JSON error. A
// 404 without a JSON error keeps the no such route message, because that is
// what the server mux answers for a path it does not hold.
func TestNotFoundShowsServerText(t *testing.T) {
	t.Run("a missing title shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/titles/999")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "no such Title") {
			t.Fatalf("err = %q", errOut)
		}
		if strings.Contains(errOut, "This server has no such route") {
			t.Fatalf("the route message hid the server text: %q", errOut)
		}
	})
	t.Run("a wrong id on a write shows the server text", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/999/delete", "--body", `{"apply":true}`)
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "not found") {
			t.Fatalf("err = %q", errOut)
		}
		if strings.Contains(errOut, "This server has no such route") {
			t.Fatalf("the route message hid the server text: %q", errOut)
		}
		if st.countChanges() != 0 {
			t.Fatal("something changed")
		}
	})
	t.Run("a plain 404 keeps the no such route message", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", readKey)
		// The route list names this path, but the stand-in holds no handler
		// for it. Its mux answers a plain 404, like the real server mux does
		// for a path it does not hold.
		code, _, errOut := runCLI(t, "", "api", "GET", "/api/v1/dummy/secret")
		if code != exitNotFound {
			t.Fatalf("code = %d, want %d", code, exitNotFound)
		}
		if !strings.Contains(errOut, "This server has no such route.") {
			t.Fatalf("err = %q", errOut)
		}
	})
}

// TestApplyAndConfirmSpellings proves that the bodies the program builds
// carry one spelling of apply and of confirm. The real server reads these
// names without looking at capitals, so a second spelling next to the one
// the program sets could win on the server. The stand-in reads them the same
// way, so these tests also pin that reading.
func TestApplyAndConfirmSpellings(t *testing.T) {
	t.Run("withApplyFalse leaves one apply spelling", func(t *testing.T) {
		out := withApplyFalse([]byte(`{"Apply":true,"APPLY":true,"aPpLy":true,"apply":true,"other":1}`))
		var m map[string]any
		if decodeJSON(out, &m) != nil {
			t.Fatalf("out = %s", out)
		}
		n := 0
		for k, v := range m {
			if strings.EqualFold(k, "apply") {
				n++
				if b, ok := v.(bool); !ok || b {
					t.Fatalf("key %q reads %v, want false", k, v)
				}
			}
		}
		if n != 1 {
			t.Fatalf("apply spellings = %d, want exactly 1, out = %s", n, out)
		}
		if _, ok := m["other"]; !ok {
			t.Fatalf("the other field was lost: %s", out)
		}
	})
	t.Run("withConfirm leaves one confirm spelling", func(t *testing.T) {
		out, err := withConfirm([]byte(`{"Confirm":"stale","CONFIRM":"stale","other":1}`), "new-id")
		if err != nil {
			t.Fatal(err)
		}
		var m map[string]any
		if decodeJSON(out, &m) != nil {
			t.Fatalf("out = %s", out)
		}
		n := 0
		for k, v := range m {
			if strings.EqualFold(k, "confirm") {
				n++
				if s, ok := v.(string); !ok || s != "new-id" {
					t.Fatalf("key %q reads %v, want new-id", k, v)
				}
			}
		}
		if n != 1 {
			t.Fatalf("confirm spellings = %d, want exactly 1, out = %s", n, out)
		}
	})
	t.Run("the preview body carries one apply spelling", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"Apply":true,"APPLY":true}`, "--dry-run")
		if code != 0 {
			t.Fatalf("code %d, err %q", code, errOut)
		}
		reqs := st.requestsTo("/api/v1/titles/9/delete")
		if len(reqs) != 1 {
			t.Fatalf("requests = %d, want 1", len(reqs))
		}
		var m map[string]any
		if decodeJSON([]byte(reqs[0].Body), &m) != nil {
			t.Fatalf("body = %q", reqs[0].Body)
		}
		n := 0
		for k, v := range m {
			if strings.EqualFold(k, "apply") {
				n++
				if b, ok := v.(bool); !ok || b {
					t.Fatalf("key %q reads %v, want false", k, v)
				}
			}
		}
		if n != 1 {
			t.Fatalf("apply spellings in the preview body = %d, want 1, body = %s", n, reqs[0].Body)
		}
		if st.countChanges() != 0 {
			t.Fatal("the dry run changed something")
		}
	})
	t.Run("the confirm answer carries one confirm spelling", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", controlKey)
		// The stale spelling holds an empty text, so the first call still
		// asks, like the real server reads it.
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/app/restart", "--body", `{"Confirm":""}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, err %q", code, exitYesNeeded, errOut)
		}
		id := planIDOf(t, out)
		code, out, errOut = runCLI(t, "", "api", "POST", "/api/v1/app/restart", "--body", `{"Confirm":""}`, "--yes", id)
		if code != 0 {
			t.Fatalf("code = %d, err %q", code, errOut)
		}
		if !strings.Contains(out, "restarted") {
			t.Fatalf("out = %q", out)
		}
		reqs := st.requestsTo("/api/v1/app/restart")
		if len(reqs) != 2 {
			t.Fatalf("requests = %d, want 2", len(reqs))
		}
		var m map[string]any
		if decodeJSON([]byte(reqs[1].Body), &m) != nil {
			t.Fatalf("body = %q", reqs[1].Body)
		}
		n := 0
		for k, v := range m {
			if strings.EqualFold(k, "confirm") {
				n++
				if s, ok := v.(string); !ok || s == "" {
					t.Fatalf("key %q reads %v, want the new id", k, v)
				}
			}
		}
		if n != 1 {
			t.Fatalf("confirm spellings in the answer body = %d, want 1, body = %s", n, reqs[1].Body)
		}
	})
	t.Run("a write with an odd apply spelling applies like the real server", func(t *testing.T) {
		st := newStandin(t)
		testEnv(t)
		addServer(t, st, "home", adminKey)
		code, out, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"Apply":true}`)
		if code != exitYesNeeded {
			t.Fatalf("code = %d, want %d, err %q", code, exitYesNeeded, errOut)
		}
		id := planIDOf(t, out)
		code, _, errOut = runCLI(t, "", "api", "POST", "/api/v1/titles/9/delete", "--body", `{"Apply":true}`, "--yes", id)
		if code != 0 {
			t.Fatalf("code = %d, err %q", code, errOut)
		}
		// The real server reads Apply without looking at capitals, so the
		// write applies. The stand-in must read it the same way.
		if st.countChanges() != 1 {
			t.Fatalf("changes = %d, want 1", st.countChanges())
		}
	})
}

// TestNestedSecretBody proves that --body refuses a secret field at any
// depth, not only at the top. A nested password or token reads the same in a
// shell history as a top-level one. The words current, new and key stay a
// top-level check, because they name ordinary fields in nested objects.
func TestNestedSecretBody(t *testing.T) {
	t.Run("a nested secret field is refused", func(t *testing.T) {
		bodies := []string{
			`{"nested":{"token":"x"}}`,
			`{"nested":{"password":"pw"}}`,
			`{"outer":{"inner":{"secret":"s"}}}`,
			`{"nested":{"api_key":"k"}}`,
			`{"nested":{"apikey":"k"}}`,
			`[{"password":"pw"}]`,
			`{"list":[{"token":"x"}]}`,
		}
		for _, body := range bodies {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", adminKey)
			before := st.countRequests()
			code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", body)
			if code != exitUsage {
				t.Errorf("body %s: code = %d, want %d", body, code, exitUsage)
			}
			if !strings.Contains(errOut, "Put secrets in a file: --body-file <file> or --body-file -") {
				t.Errorf("body %s: err = %q", body, errOut)
			}
			if st.countRequests() != before {
				t.Errorf("body %s: a request went out", body)
			}
		}
	})
	t.Run("the top-level words stay allowed when nested", func(t *testing.T) {
		bodies := []string{
			`{"nested":{"key":"k"}}`,
			`{"nested":{"current":"c"}}`,
			`{"nested":{"new":"n"}}`,
			`{"nested":{"token":""}}`,
			`{"nested":{"password":null}}`,
		}
		for _, body := range bodies {
			st := newStandin(t)
			testEnv(t)
			addServer(t, st, "home", adminKey)
			code, _, errOut := runCLI(t, "", "api", "POST", "/api/v1/titles", "--body", body)
			if code != 0 {
				t.Errorf("body %s: code %d, err %q", body, code, errOut)
			}
			if st.countChanges() != 1 {
				t.Errorf("body %s: changes = %d, want 1", body, st.countChanges())
			}
		}
	})
}
