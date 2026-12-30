---
title: "Tasks: Phase 7: sofa-time-reader"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "sofa time reader tasks"
  - "sofa time export upload tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: sofa-time-reader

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository. Rollback for every task: `git restore <the files of the task>`, or delete a file the task created.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Read the format note and write the made-up export builder with its property list writer, invented titles and every trap of the note (`app/backend/internal/requests/sofa_time_fixture_test.go`). Verify: `rg -n 'func (buildSofaExport|largeSofaExport)' app/backend/internal/requests/sofa_time_fixture_test.go` prints two lines.
- [ ] T002 Confirm the shared preview and run source code exist (`app/backend/internal/requests/import_job.go`). Verify: `rg -c 'my/import/runs' app/backend/internal/requests/routes_my_import.go` prints at least `3`.
- [ ] T003 Confirm the upload columns, the two new switches and the favourites ledger exist from Phase 4 (`app/backend/internal/requests/store_import.go`). Verify: `rg -n 'upload_path|with_favourites|with_dropped|import_run_favourites' app/backend/internal/requests/store_import.go` prints at least four lines.
- [ ] T020 B Confirm feature 1 reads an empty `watched_at` as date unknown (`app/backend/internal/mediaservers`). Verify: `(go test ./app/backend/internal/mediaservers -run TestImportPlays/undated)` prints `ok`.
- [ ] T021 B Confirm the favourite functions and the dropped functions exist (`app/backend/internal/mediafiles/store_favourites.go`). Verify: `rg -n 'func (FavouriteOf|AddFavourite|RemoveFavourite)' app/backend/internal/mediafiles/store_favourites.go` prints three lines and `rg -n 'func (AddDroppedTx|DeleteDroppedRunTx)' app/backend/internal/mediaservers/store_dropped.go` prints two lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T022 Create the ZIP reader with all limits and name checks, and its tests (`app/backend/internal/requests/sofa_time_zip.go`, `sofa_time_zip_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTimeZip)` prints `ok`.
- [ ] T023 Create the property list reader and its hostile input tests (`app/backend/internal/requests/sofa_time_plist.go`, `sofa_time_zip_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTimeZip/plist)` prints `ok`.
- [ ] T004 Create `sofa_time.go` with the constants, token helpers, streaming file write with mode 0600, field reading, merge rules, notes, file removal and stale sweep (`app/backend/internal/requests/sofa_time.go`). Verify: `(go test ./app/backend/internal/requests -run '^$')` prints `ok`.
- [ ] T005 Test counts, dates, plays, numbers as titles, missing fields, scores, season 0, lists, broken files and unknown files and fields (`app/backend/internal/requests/sofa_time_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTime)` prints `ok`.
- [ ] T006 Add the upload route and handler: check `mayUseTrakt` before reading, cap the body, write, read, build the preview, clean on failure (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n 'my/import/sofa-time|uploadSofaTime|MaxBytesReader' app/backend/internal/requests/routes_my_import.go` prints at least three lines.
- [ ] T007 Add `previewFromImportData` with seven parts, Library matches and no row written (`app/backend/internal/requests/import_preview.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestSofaTime/counts|TestImportPreview')` prints `ok`.
- [ ] T008 Add `CreateSofaTimeRun`, `ClearImportUpload` and `ActiveUploadPaths` (`app/backend/internal/requests/store_import.go`). Verify: `rg -n 'func (CreateSofaTimeRun|ClearImportUpload|ActiveUploadPaths)' app/backend/internal/requests/store_import.go` prints three lines.
- [ ] T009 Accept `source: "sofa_time"` and `upload_token`, read the file as the job source, match once per title, remove the file on any final state (`app/backend/internal/requests/import_job.go`, `sofa_time.go`). Verify: `rg -n 'sofa_time|upload_token|readSofaTime|ClearImportUpload' app/backend/internal/requests/import_job.go` prints at least four lines.
- [ ] T024 Write the favourites and dropped parts and their Undo (`app/backend/internal/requests/import_extras.go`, `import_extras_test.go`, `import_job.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportExtras)` prints `ok`.
- [ ] T010 Add the upload route permission, the closed list row and the `Core` route owner (`app/backend/internal/accounts/scopes_import.go`, `plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok`.
- [ ] T017 Add `requests.SofaTimeUploadPath` to `ownLimit` and test a 2 MiB body (`app/backend/cmd/holyarrs/httpguard.go`, `httpguard_import_test.go`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestSofaTimeBodyLimit)` prints `ok`.
- [ ] T011 Test preview writes nothing, confirm and job, file cleanup after failures, Undo twice, stale sweep, watch history off, Kid and plugin refusal and no download (`app/backend/internal/requests/sofa_time_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTime)` prints `ok`.
- [ ] T026 Add the large import test with 50,000 episodes, a second write during the run, and Undo (`app/backend/internal/requests/sofa_time_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTimeLarge)` prints `ok`.
- [ ] T012 Regenerate OpenAPI, the route snapshot and API route docs (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update && go generate ./app/backend/cmd/holyarrs && go run ./app/backend/tools/apidoc && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` prints `ok`.
- [ ] T018 Keep the file when the app stops, end a run with a missing file as `failed`, and rebuild the server lines (`app/backend/internal/requests/sofa_time_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestSofaTime/restart)` prints `ok` and `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T019 Give the route its AI key group as `plan.md` says (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T027 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/import/sofa-time' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the Sofa Time and extras tests after all edits (`app/backend/internal/requests/sofa_time_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestSofaTime|TestSofaTimeZip|TestSofaTimeLarge|TestImportExtras')` prints `ok`.
- [ ] T014 Run the full Requests package tests (`app/backend/internal/requests`). Verify: `(go test ./app/backend/internal/requests/...)` prints `ok`.
- [ ] T015 Run the plugin, route and structure checks (`app/backend/tools/structurecheck`). Verify: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T016 Verify the upload route in the route docs (`docs/dev/api-routes.md`). Verify: `rg -n 'POST.*api/v1/my/import/sofa-time' docs/dev/api-routes.md` prints one line.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] A made-up export with all seven parts previews, imports, undoes and leaves no temp file.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Format**: See `specs/010-f05-import-history/context/sofa-time-format.md`
<!-- /ANCHOR:cross-refs -->
---
