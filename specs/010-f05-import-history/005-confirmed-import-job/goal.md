---
title: "Goal: Confirmed import job and Undo"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "010-f05-import-history/005-confirmed-import-job"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Confirmed import job and Undo

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A person can confirm a Simkl or Trakt import that runs in the background with progress per part and can be undone.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Parts run in the order movies, episodes, ratings, Watchlist, lists. A failed part keeps earlier rows and does not stop the next one. |
| D2 | The person, the Kid rule and `PermAsk` are checked again before each part and each batch. |
| D3 | Undo refuses a queued or running run with 409 and deletes a list only when it has no items left (shared decision 6.3). |
| D4 | A list whose name exists is added beside it with the source in brackets, except a list of an earlier import of the same source, which only gets what is missing (shared decisions 128 and 133). |
| D5 | `OwnsImportRun` accepts only the person's own run for plays, scores and list items (shared decision 77). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestImportJob|TestImportUndo|TestImportListNames)$' -count=1 -v | rg -c '^--- PASS: (TestImportJob|TestImportUndo|TestImportListNames) ' | rg -x 3 >/dev/null)` exits 0: job writes and reports, no run stays open, and Undo removes only rows of one run.
- [ ] `set -o pipefail; (go test ./app/backend/internal/mediaservers -run '^(TestImportPlays)$' -count=1 -v | rg -c '^--- PASS: (TestImportPlays) ' | rg -x 1 >/dev/null)` exits 0: plays are written once and undated plays get no made-up date.
- [ ] `set -o pipefail; (go test ./app/backend/cmd/holyarrs -run '^(TestImportRunOwnership)$' -count=1 -v | rg -c '^--- PASS: (TestImportRunOwnership) ' | rg -x 1 >/dev/null)` exits 0: run id of another person is refused.
- [ ] `rg -q 'my/import/runs' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0: run routes are closed to plugins.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryJobKindHasAPool' -count=1)` exits 0: API contract is current and job kind history_import has a pool.
- [ ] `rg -q 'my/import/runs' fork/holyarrs-cli/route-places.txt && (cd fork/holyarrs-cli && go test ./... -count=1)` exits 0: CLI places new routes.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structure check passes, including line cap of main.go.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG
<!-- FILL: Record each step with its command output. Keep this table current. GOOD: T001 Done. `ls logs/archive | wc -l` printed 3. WEAK: Progress is good. -->

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Confirmed import job and Undo | Pending | |
<!-- /ANCHOR:log -->
