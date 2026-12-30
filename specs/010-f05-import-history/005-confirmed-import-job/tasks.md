---
title: "Tasks: Phase 5: confirmed-import-job"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "confirmed import job tasks"
  - "import history job tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: confirmed-import-job

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked P may run beside other tasks. A task marked B waits on a named dependency. When `spec.md` declares a Watch Set, a completed task also names the commit and digest used for verification.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the Phase 4 ledger store and the Phase 2 gate file exist (`app/backend/internal/requests/store_import.go`). Verify: `test -f app/backend/internal/requests/store_import.go && test -f app/backend/internal/accounts/scopes_import.go && echo ready` prints `ready`.
- [ ] T002 Confirm the Phase 2 preview routes are registered in `routes_my_import.go` (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -c "my/(simkl|trakt)/preview" app/backend/internal/requests/routes_my_import.go` prints `2`.
- [ ] T003 Confirm the owner tables carry `import_run_id` and the feature 7 rating functions exist, and record the new play and list owner function contracts for the job (`app/backend/internal/requests/store_ratings.go`). Verify: `rg -n "ImportRatings|DeleteRatingsByImport" app/backend/internal/requests/store_ratings.go` prints two lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the Phase 5 store helpers for creating a queued run with part rows, updating a part, loading a run with parts, marking a run running or done or failed, and marking a run undone (`app/backend/internal/requests/store_import.go`). Verify: `rg -n "func .*ImportRun|func .*ImportPart" app/backend/internal/requests/store_import.go` prints at least four lines.
- [ ] T005 Add the three route registrations to `OutsideListHandlers.MyImportRoutes` in `routes_my_import.go` for `POST /api/v1/my/import/runs`, `GET /api/v1/my/import/runs/{id}` and `POST /api/v1/my/import/runs/{id}/undo` (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n "my/import/runs" app/backend/internal/requests/routes_my_import.go` prints three lines.
- [ ] T006 Add `KindHistoryImport` and `func (j *ImportJob) Register(q *jobs.Queue)` to a new registration file (`app/backend/internal/requests/import_register.go`). Verify: `rg -n "KindHistoryImport = \"history_import\"|q.Handle\\(KindHistoryImport" app/backend/internal/requests/import_register.go` prints two lines.
- [ ] T007 Add the route handlers on `OutsideListHandlers`, request validation, `mayUseTrakt` gate, watch history check, run ownership check, `ImportRunView` and `ImportPartView` types, the job handler with seven part rows in the fixed order movies, episodes, ratings, watchlist, lists, favourites, dropped (the last two written by phase 007), undated plays and play counts, totals set before writing, `title_id` at insert, the key and date rules, the Trakt progress read, the missing titles, the unwatched rule for missing titles through `missingWatchlist`, batch size 100, person and switch re-checks, and the two source readers that call the owner functions with the run id. Add `ImportPlay`, `ImportPlays` and `DeletePlaysByImport` in new `mediaservers/store_plays_import.go` and `ImportTitleInput`, `ImportListInput`, `ImportWriteCounts`, `ImportWatchlistItems`, `ImportLists`, `DeleteWatchlistByImport` and `DeleteListsByImport` in new `requests/store_lists_import.go` (`app/backend/internal/requests/import_job.go`, `app/backend/internal/mediaservers/store_plays_import.go`, `app/backend/internal/requests/store_lists_import.go`). Verify: `go test ./app/backend/internal/requests -run '^$'` prints `ok`.
- [ ] T008 Define the shared normalized `ImportData` and `ImportPlayData` types and share the preview gate helper in `import_preview.go` so preview, the job and the Sofa Time reader use the same normalized shape and the same Kid, sign-in and watch history checks (`app/backend/internal/requests/import_preview.go`). Verify: `rg -n 'type ImportData struct|type ImportPlayData struct' app/backend/internal/requests/import_preview.go` prints two lines and `go test ./app/backend/internal/requests -run TestImportPreview` prints `ok`.
- [ ] T009 Add route permissions `NeedSignedIn` and the GET entry in `ReadRoutes` for the three routes and add the three routes to the closed list in `accounts/plugin_scopes.json` (`app/backend/internal/accounts/scopes_import.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n "my/import/runs" app/backend/internal/accounts/scopes_import.go` prints four lines and `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` prints `ok`.
- [ ] T010 Add the three route owners as `Core` and `jobOwners["history_import"] = Core` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n "my/import/runs|history_import" app/backend/internal/core/parts/table_fork.go` prints four lines.
- [ ] T011 Build `requests.ImportJob` in `registerHistoryImport(q, ol)` in a new wiring file, call `Register(q)` there, and add the one call beside `ol.Register(q)` in `main.go`, which may not pass 800 lines (`app/backend/cmd/holyarrs/wire_history_import.go`, `app/backend/cmd/holyarrs/main.go`). Verify: `rg -n "ImportJob|registerHistoryImport" app/backend/cmd/holyarrs` prints at least three lines and `wc -l app/backend/cmd/holyarrs/main.go` prints at most 800.
- [ ] T019 Create `pools_import.go` with the `history_import` pool row (`app/backend/internal/core/jobs/pools_import.go`). Verify: `go test ./app/backend/cmd/holyarrs -run TestEveryJobKindHasAPool` prints `ok`.
- [ ] T020 Add `tellImportDone`, which writes the done message (`app/backend/internal/requests/store_import.go`). Verify: `rg -n 'history_import' app/backend/internal/requests/store_import.go` prints at least one line.
- [ ] T021 Add `ownsImportRun` and set `OwnsImportRun` for plays, scores and list items (`app/backend/cmd/holyarrs/import_run_owner.go`, `routes.go`, `ratings_wiring.go`, `router.go`). Verify: `rg -n 'OwnsImportRun' app/backend/cmd/holyarrs` prints at least three lines.
- [ ] T022 Test that an Undo with the id of an own run works and with the id of another person answers 400, on the play, score and list item routes (`app/backend/cmd/holyarrs/import_run_owner_test.go`). Verify: `go test ./app/backend/cmd/holyarrs -run TestImportRunOwnership` prints `ok`.
- [ ] T012 Add tests for start, status, gates, fake Simkl and Trakt paging, owner writes with run id, skip existing rows, partial failure, permission loss mid-run, idempotent Undo, running-run refusal, `title_id` at insert, the key and date rules, the Trakt progress read, Simkl ratings and lists, the missing titles without the watched ones, the done message and the no-download invariant, and add owner function tests in new `mediaservers/store_plays_import_test.go` and `requests/store_lists_import_test.go` (`app/backend/internal/requests/import_job_test.go`, `app/backend/internal/mediaservers/store_plays_import_test.go`, `app/backend/internal/requests/store_lists_import_test.go`). Verify: `go test ./app/backend/internal/requests -run 'TestImportJob|TestImportUndo'` prints `ok` and `go test ./app/backend/internal/mediaservers -run TestImportPlays` prints `ok`.
- [ ] T013 Keep preview tests aligned with the shared gate helper and the `ImportData` item types (`app/backend/internal/requests/import_preview_test.go`). Verify: `go test ./app/backend/internal/requests -run TestImportPreview` prints `ok`.
- [ ] T014 Regenerate OpenAPI, the route snapshot and API route docs after the route edit (`app/backend/cmd/holyarrs/openapi.json`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update && go generate ./app/backend/cmd/holyarrs && go run ./app/backend/tools/apidoc && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` prints `ok`.
- [ ] T023 Add the one-run-at-a-time 409 and the end rules of a run, with tests for two starts at once, a panic, a cancelled job and an app stop (`app/backend/internal/requests/import_job.go`). Verify: `go test ./app/backend/internal/requests -run 'TestImportJob/(one_at_a_time|ends|message)'` prints `ok`.
- [ ] T024 Rebuild the server lines (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T025 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T026 Test undated plays, `Plays: 4`, the 400 for favourites and dropped on a live source and the seven part rows (`app/backend/internal/mediaservers/store_plays_import_test.go`, `app/backend/internal/requests/import_job_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestImportPlays && go test ./app/backend/internal/requests -run TestImportJob/seven_parts)` prints `ok`. Rollback: `git restore` the two files.
- [ ] T027 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/import/runs' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T028 Name an imported list beside an existing one with its source, fill a list of an earlier import of the same source with only what is missing, and take `AddedAt` into `added_at` (`app/backend/internal/requests/store_lists_import.go`, `store_lists_import_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportListNames)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the focused job and Undo tests (`app/backend/internal/requests/import_job_test.go`). Verify: `go test ./app/backend/internal/requests -run 'TestImportJob|TestImportUndo'` prints `ok`.
- [ ] T016 Run the full Requests and mediaservers package tests (`app/backend/internal/requests/import_job_test.go`). Verify: `go test ./app/backend/internal/requests/... && go test ./app/backend/internal/mediaservers -run TestImportPlays` prints `ok` for every package.
- [ ] T017 Run the accounts, plugin-closed and command route checks (`app/backend/internal/accounts/scopes_import.go`). Verify: `go test ./app/backend/internal/accounts/... && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart'` prints `ok`.
- [ ] T018 Run the structure check (`app/backend/tools/structurecheck`). Verify: `go test -tags structure ./app/backend/tools/structurecheck` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The focused job tests, package tests, command route checks and structure check all print `ok`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->
---
