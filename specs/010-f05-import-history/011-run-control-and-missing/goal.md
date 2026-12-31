---
title: "Goal: Stop, find back and missing titles"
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
    packet_pointer: "010-f05-import-history/011-run-control-and-missing"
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
# Goal: Stop, find back and missing titles

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A person can stop an import, find the latest run back and choose before the run whether missing titles are downloaded.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A queued run stops at once and never starts. A running job stops before its next batch of 100. Written rows stay until Undo. |
| D2 | A stopped run ends `done` if any row was written, else `failed`. Unfinished parts are `skipped` with `stopped`. No message is sent. |
| D3 | The list shows only the caller's runs, at most 10. Another person's run gives 404. |
| D4 | `Keep it as a list, download nothing yet` is selected by default. Only the second card sends `download_missing: true`. |
| D5 | `Stop` has no confirm sheet. |
| D6 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestImportControl)$' -count=1 -v | rg -c '^--- PASS: (TestImportControl) ' | rg -x 1 >/dev/null)` exits 0: own runs only, stop of queued and running runs, and file removal work.
- [ ] `rg -q 'my/import/runs/[^"]*/stop' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0: stop route is closed to plugins.
- [ ] `rg -q 'my/import/runs/[^ ]*/stop' fork/holyarrs-cli/route-places.txt && (cd fork/holyarrs-cli && go test ./... -count=1)` exits 0: CLI places new routes.
- [ ] `rg -q 'latestStep' app/frontend/src/lib/historyimport/historyimport.test.ts && (npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts)` exits 0: plain page address opens a step matching run state.
- [ ] `rg -q 'Import stopped' app/tests/import-history/import-history.spec.ts && (npm --prefix app/frontend run e2e -- --project=import-history)` exits 0: Stop, finding a run back and both Watchlist choices work in a browser.
- [ ] `rg -q 'settings/import-history' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: phone audit and design system pass.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' -count=1) && (go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: API contract and code structure are right.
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
| Stop, find back and missing titles | Pending | |
<!-- /ANCHOR:log -->
