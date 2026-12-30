---
title: "Goal: Live preview API for Simkl and Trakt"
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
    packet_pointer: "010-f05-import-history/002-preview-api"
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
# Goal: Live preview API for Simkl and Trakt

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A signed-in adult with ask rights can read live counts and Library matches of a Simkl or Trakt history before anything is saved.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | While watch history is off, the preview calls no source and answers 200 with `watch_history_on:false` and zero counts. |
| D2 | The answer has seven `parts` entries. For Simkl and Trakt, `favourites` and `dropped` are `available:false` with count 0. |
| D3 | Reads are bounded: at most 100 pages, 50 lists and 2000 matched titles, no per-show progress call. A cap or a lost read sets `partial:true`. |
| D4 | `allowed` is never false in a 200. A blocked account gets 403, a missing owner client id 409 and a source failure 502. |
| D5 | The preview adds no table, row, job, Library title or download (shared decision 6.5 gives the answer its one definition). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestImportPreview)$' -count=1 -v | rg -c '^\s*--- PASS: TestImportPreview(/(blocked|counts|watch_history_off|bounded))? ' | rg -x 5 >/dev/null)` exits 0: Kid and restricted refusal, preview counts, silence while watch history is off and bounded reads work.
- [ ] `rg -q 'my/trakt/preview' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0: preview routes are closed to plugins and carry a read scope.
- [ ] `! rg -q 'import_runs|CREATE TABLE|INSERT INTO' app/backend/internal/requests/import_preview.go app/backend/internal/requests/routes_my_import.go && test -f app/backend/internal/requests/import_preview.go` exits 0: preview code writes no data.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' -count=1)` exits 0: API contract is current and no route lacks a part.
- [ ] `rg -q 'my/simkl/preview' fork/holyarrs-cli/route-places.txt && (cd fork/holyarrs-cli && go test ./... -count=1)` exits 0: CLI places new routes.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structure check passes.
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
| Live preview API for Simkl and Trakt | Pending | |
<!-- /ANCHOR:log -->
