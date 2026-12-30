---
title: "Tasks: Phase 11: run-control-and-missing"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "run control and missing tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: run-control-and-missing

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the clone root.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T023 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0.
- [ ] T001 Confirm the stop column and the store functions exist (`app/backend/internal/requests/store_import.go`). Verify: `rg -n "func (StopImportRun|ImportRunsForPerson)" app/backend/internal/requests/store_import.go` prints two lines.
- [ ] T002 Confirm the three page components exist (`app/frontend/src/lib/historyimport/RunProgress.svelte`). Verify: `ls app/frontend/src/lib/historyimport/{PreviewStep,RunProgress,DoneUndo}.svelte` lists three files.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the list and stop handlers and register them (`app/backend/internal/requests/import_control.go`, `app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n "my/import/runs" app/backend/internal/requests/routes_my_import.go` prints six lines.
- [ ] T004 Add `EndQueuedImportRun` and limit `StopImportRun` to queued and running runs (`app/backend/internal/requests/store_import.go`). Verify: `rg -n "func EndQueuedImportRun" app/backend/internal/requests/store_import.go` prints one line.
- [ ] T005 Check for a stop after each read and before each batch (`app/backend/internal/requests/import_job.go`). Verify: `rg -n "stopped" app/backend/internal/requests/import_job.go` prints at least two lines.
- [ ] T006 Register permissions, read scope, closed list and part owners (`app/backend/internal/accounts/scopes_import.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `go test ./app/backend/internal/accounts ./app/backend/internal/core/parts` prints `ok`.
- [ ] T007 Write the backend tests (`app/backend/internal/requests/import_control_test.go`). Verify: `go test ./app/backend/internal/requests -run TestImportControl` prints `ok`.
- [ ] T008 Regenerate the contract, snapshot and route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`). Verify: `go generate ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update && go run ./app/backend/tools/apidoc && rg -n "import/runs/.*/stop" docs/dev/api-routes.md` prints one line.
- [ ] T009 Add `listRuns`, `stopRun`, `latestStep` and `download_missing`, with unit tests (`app/frontend/src/lib/historyimport/historyimport.ts`, `app/frontend/src/lib/historyimport/index.ts`, `app/frontend/src/lib/historyimport/historyimport.test.ts`). Verify: `npm --prefix app/frontend run test` exits 0.
- [ ] T010 Add the `Stop` button, the stopped state and the words (`app/frontend/src/lib/historyimport/RunProgress.svelte`, `app/frontend/src/lib/historyimport/DoneUndo.svelte`, `app/frontend/src/lib/core/i18n/messages/en/historyimport.json`). Verify: `rg -n "historyimport.run.stop|historyimport.done.stopped" app/frontend/src/lib/historyimport` prints at least two lines.
- [ ] T011 Add the block `Your watchlist` and the changed shield line (`app/frontend/src/lib/historyimport/PreviewStep.svelte`). Verify: `rg -n "historyimport.watchlist" app/frontend/src/lib/historyimport/PreviewStep.svelte` prints at least five lines.
- [ ] T012 Open the latest run and wire Stop (`app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `rg -n "latestStep|stopRun" app/frontend/src/routes/settings/import-history/+page.svelte` prints at least two lines.
- [ ] T013 Add the browser tests (`app/tests/import-history/import-history.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=import-history` exits 0.
- [ ] T021 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T014 Update page docs, pictures and the code skill (`design-system/pages/settings/import-history/README.md`, `design-system/pages/settings/import-history/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T018 Start a job only for a queued or running run, remove the file of a stopped queued run, add the asked and failed lines and their tests (`app/backend/internal/requests/import_control_test.go`, `app/tests/import-history/import-history.spec.ts`). Verify: `(go test ./app/backend/internal/requests -run TestImportControl)` and `(npm --prefix app/frontend run e2e -- --project=import-history)` exit 0.
- [ ] T019 Rebuild the server lines (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T020 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T022 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/import/runs/\{id\}/stop' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the Go checks (`app/backend/`). Verify: `go test ./app/backend/internal/requests/... && go test ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck` prints `ok`.
- [ ] T016 Run the web checks from a clone path without spaces (`app/frontend`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T017 Compare the four pictures with the running page on desktop and phone (`design-system/pages/settings/import-history/screenshots/`). Verify: `ls design-system/pages/settings/import-history/screenshots` lists the new pictures.
- [ ] T024 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] A stopped run keeps its rows, the plain address shows the latest run and only the second card downloads.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->
---
