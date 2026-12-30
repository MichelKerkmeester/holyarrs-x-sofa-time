---
title: "Feature Specification: Phase 5: confirmed-import-job"
description: "Run a confirmed watch history import in the background with per-part progress and safe Undo."
trigger_phrases:
  - "confirmed import job"
  - "phase 5 confirmed import job"
  - "import history background job"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: confirmed-import-job

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 11 |
| **Predecessor** | 004-import-run-ledger |
| **Successor** | 006-full-guided-page |
| **Handoff Criteria** | Every Verify line in `specs/010-f05-import-history/005-confirmed-import-job/tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase adds the three run routes, the `history_import` background job, per-part progress, writes through owner functions, the message when a run is done, and Undo. It adds no screen, no match chooser, no name lookup, no stop route, no run list, no download, no Sofa Time upload, and no table.

**Dependencies**:
- `specs/010-f05-import-history/002-preview-api` for `OutsideListHandlers`, its `MyImportRoutes` method, route file, permission file, part owner file, and preview source readers.
- `specs/010-f05-import-history/004-import-run-ledger` for the `import_runs`, `import_run_parts`, `import_matches` and `import_missing` tables and their store functions.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables` for the `user_plays` table and its `import_run_id` column. This phase adds `ImportPlay`, `ImportPlays` and `DeletePlaysByImport` in a new file in `mediaservers`, the package that owns the table.
- `specs/006-f01-watched-history/004-personal-plays-api`, `specs/009-f04-watchlist-and-lists/004-list-items-api` and `specs/012-f07-personal-ratings/003-ratings-api` for the `OwnsImportRun` field of their handlers, which this phase sets.
- `specs/009-f04-watchlist-and-lists/002-list-tables-store` for the `user_lists` and `user_list_items` tables and their columns.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api` for `ensureWatchlist`.
- `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid` for the watched count of a title in `lists_progress.go`, and `specs/006-f01-watched-history/005-synced-join-and-dedupe` for `mediaservers.MergeListPlays`. This phase adds `ImportTitleInput`, `ImportListInput`, `ImportWriteCounts`, `ImportWatchlistItems`, `ImportLists`, `DeleteWatchlistByImport` and `DeleteListsByImport` in a new file in `requests`, the package that owns the tables.
- `specs/012-f07-personal-ratings/002-ratings-table-store` for `user_ratings` and the exported `ImportRatings` and `DeleteRatingsByImport` functions, their `RatingDB` and `RatingImportRow` types and their `import_run_id` column. This phase uses those functions as they are.

**Deliverables**:
- Route methods `POST /api/v1/my/import/runs`, `GET /api/v1/my/import/runs/{id}` and `POST /api/v1/my/import/runs/{id}/undo`.
- A `history_import` job that writes the first five of seven parts in order and records progress in `import_run_parts`, with a job pool row.
- The unwatched Watchlist titles that are not on the server, saved in `import_missing`.
- A message to the person when the run is done.
- Owner-function calls tagged with the run id and an idempotent Undo.
- Regenerated OpenAPI, route table, and API route docs.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no import route, import job or run ledger for watch history. A person can read a live preview after Phase 2, but cannot save the result or undo it. The existing `imports` table in `0002_domain.sql` records file imports, not watch history runs.

### Purpose
A confirmed Simkl or Trakt import runs in the background with per-part progress, writes movie and episode plays, ratings, Watchlist items and lists through owner functions (favourites and dropped titles come with phase 007), and Undo removes only the rows that run added.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/requests/import_job.go app/backend/internal/requests/import_register.go
ls: app/backend/internal/requests/import_job.go: No such file or directory
ls: app/backend/internal/requests/import_register.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `POST /api/v1/my/import/runs`, `GET /api/v1/my/import/runs/{id}` and `POST /api/v1/my/import/runs/{id}/undo` on the handler from Phase 2.
- Add the `history_import` job through `import_register.go` and register it from new `cmd/holyarrs/wire_history_import.go`, with one call in `main.go` beside `ol.Register(q)`.
- Define the shared normalized Go type `ImportData` in `requests/import_preview.go` with plays, Watchlist titles, named lists and ratings with score 1 to 10, each item with its source name and year, for preview, the job and the later Sofa Time reader.
- Run the selected parts in the order movies, episodes, ratings, Watchlist, lists. Read all chosen sources first and set each part total, then write in batches and save counts per part.
- Set `title_id` on every play and list item at the moment it is saved.
- Key a title without a TMDB id the way feature 1 does, with `ref`.
- Read per-show progress from Trakt for a watched show that comes without seasons.
- Read Simkl ratings and Simkl custom lists through the reads of `010/preview-api`.
- Save one `import_missing` row for each Watchlist title that has a TMDB id, no live Library title and is not watched. Watched is decided by `missingWatchlist` of `010/preview-api`. A watched title still goes into the Watchlist.
- Write the message `history_import` to the person when the run ends.
- Give the job kind `history_import` a pool in new `core/jobs/pools_import.go`.
- Re-check the person, the Kid rule and `PermAsk` before each part and each batch. The owner watch history switch is checked for Simkl and Trakt only, never for a file.
- Undo only rows tagged with the run id through delete-by-import functions that this phase adds in the owner packages for plays and lists, and through the rating functions of feature 7. Undo deletes list and Watchlist items first and a list only when it has no items left. Rows left on a list move up so positions stay 1 to n, as `009/list-items-api` does after a delete. Calling Undo twice returns success.
- Start no download, search, add-to-Library or Request from any route or from the job.
- Set the check `OwnsImportRun func(ctx context.Context, userID, runID int64) (bool, error)` for plays (`mediaservers.Handlers`, feature 1), scores (`requests.RatingsHandlers`, set in `cmd/holyarrs/ratings_wiring.go`) and list items (`requests.ListHandlers`). It answers true when `requests.ImportRunForPerson` finds the run for that person, and false for `ErrImportRunNotFound`. Until then every id is refused.

### Out of Scope
- Stop, the list of runs and the download choice on the check step - added by `specs/010-f05-import-history/011-run-control-and-missing`.
- Sending missing titles to download or request - owned by `specs/010-f05-import-history/010-optional-download`.
- Looking up a title by name and year - owned by `specs/010-f05-import-history/009-match-chooser`. Until then such an item counts as `unmatched`.
- Screens and polling UI - owned by `specs/010-f05-import-history/006-full-guided-page`.
- Sofa Time upload and parse - owned by `specs/010-f05-import-history/007-sofa-time-reader`.
- Match chooser routes and rows - owned by `specs/010-f05-import-history/009-match-chooser`.
- Creating the ledger tables or store functions - owned by `specs/010-f05-import-history/004-import-run-ledger`.
- Creating or altering the `user_plays`, `user_lists`, `user_list_items` or `user_ratings` tables. Their owners add `import_run_id`, and this phase adds the play and list import functions in new files in those owner packages.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/import_job.go` | Create | Route handlers on `OutsideListHandlers`, run view types, job handler and source readers |
| `app/backend/internal/requests/import_job_test.go` | Create | Fake source, paging, partial failure, permission loss and Undo tests |
| `app/backend/internal/requests/import_register.go` | Create | `KindHistoryImport` constant and `Register` on the queue |
| `app/backend/internal/requests/routes_my_import.go` | Modify | Register the three run routes on the `OutsideListHandlers.MyImportRoutes` method from Phase 2 |
| `app/backend/internal/requests/store_import.go` | Modify | Add run start, part update and Undo helpers used by the job |
| `app/backend/internal/requests/import_preview.go` | Modify | Define the shared normalized `ImportData` and `ImportPlayData` types and share gate helpers with preview |
| `app/backend/internal/requests/import_preview_test.go` | Modify | Keep preview gate tests aligned with the run gate |
| `app/backend/internal/mediaservers/store_plays_import.go` | Create | `ImportPlay`, `ImportPlays` and `DeletePlaysByImport` in the play table owner package |
| `app/backend/internal/mediaservers/store_plays_import_test.go` | Create | Tests for play import, duplicate skip, unmatched count and delete by run |
| `app/backend/internal/requests/store_lists_import.go` | Create | `ImportTitleInput`, `ImportListInput`, `ImportWriteCounts`, `ImportWatchlistItems`, `ImportLists`, `DeleteWatchlistByImport` and `DeleteListsByImport` in the list table owner package |
| `app/backend/internal/requests/store_lists_import_test.go` | Create | Tests for Watchlist and list import, provenance and delete by run |
| `app/backend/internal/core/jobs/pools_import.go` | Create | `init()` that sets `kindPools["history_import"] = PoolIO` |
| `app/backend/internal/accounts/scopes_import.go` | Modify | Add `NeedSignedIn` for the three routes and read scope for the GET |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three run routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add `Core` route owners and `jobOwners["history_import"]` |
| `app/backend/cmd/holyarrs/wire_history_import.go` | Create | `registerHistoryImport(q, ol)` builds `ImportJob` and calls `Register(q)` |
| `app/backend/cmd/holyarrs/import_run_owner.go` | Create | `ownsImportRun`, the one check of the run owner |
| `app/backend/cmd/holyarrs/import_run_owner_test.go` | Create | `TestImportRunOwnership` for plays, scores and list items |
| `app/backend/cmd/holyarrs/routes.go` | Modify | One line that sets `OwnsImportRun` on the play handlers |
| `app/backend/cmd/holyarrs/ratings_wiring.go` | Modify | Set `OwnsImportRun` on the rating handlers |
| `app/backend/cmd/holyarrs/router.go` | Modify | Set `OwnsImportRun` on the list handlers |
| `app/backend/cmd/holyarrs/main.go` | Modify | One call of `registerHistoryImport` beside `ol.Register(q)`. The file has 798 lines and the cap is 800 |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate with `go generate ./app/backend/cmd/holyarrs` |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate with `go run ./app/backend/tools/apidoc` |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuild with `node scripts/server-words.mjs` |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `POST /api/v1/my/import/runs` validates `source`, at least one part switch, the signed-in person, `mayUseTrakt`, the owner watch history switch for Simkl and Trakt, and the source sign-in. It creates a queued run and enqueues one job. | A valid Simkl or Trakt request returns 201 with the run JSON. Bad body returns 400. Kid, restricted, plugin or no `PermAsk` returns 403. Watch history off returns 409. Not signed in to the source returns 409. The queue gets one `history_import` job with `run_id`. |
| REQ-002 | `GET /api/v1/my/import/runs/{id}` returns the caller's own run with state, switches, per-part counts and timestamps. It never returns another person's run. | A request for the owner's run returns 200 with all seven part rows in order. A request for a missing id or another person's id returns 404. |
| REQ-003 | The job writes each selected part in the order movies, episodes, ratings, Watchlist, lists through the play and list functions this phase adds in the owner packages and the rating functions of feature 7. Every written row is tagged with the run's `import_run_id`. Existing rows are skipped and never overwritten. | On a fake Simkl or Trakt history, new rows appear once, a second run skips them without duplicates, and no call reaches add, search, download or Request code. |
| REQ-004 | The job re-checks that the person exists, is active, is not a Kid, still has `PermAsk` and is not a plugin before each part and each batch of owner writes. For Simkl and Trakt it also checks the owner watch history switch. | A deleted or disabled person, lost `PermAsk`, new Kid limit or watch history turned off stops the job before the next write. The run ends `failed` with a plain error when no part succeeded, or `done` with the failed part error when an earlier part succeeded. Undo can still remove rows already written. |
| REQ-005 | `POST /api/v1/my/import/runs/{id}/undo` deletes only rows tagged with that run id through the delete-by-import functions this phase adds for plays and lists and the rating function of feature 7, then marks the run `undone`. It deletes Watchlist and list items first and a list only when it has no items left. A second call returns 200 with the same `undone` run and deletes nothing again. It refuses a queued or running run with 409. | Undo on a finished run removes its plays, list items, empty imported lists and ratings. Rows that existed before the run and imported lists that still have items stay. A second Undo returns 200 and leaves counts unchanged. Undo on a running run returns 409. |
| REQ-006 | Every run route uses route permission `signed_in`, scope `write` for POST, scope `read` for GET, and part owner `Core`. The job kind `history_import` has part owner `Core`. Each handler calls `mayUseTrakt(r)` and returns 403 when false. All three routes are in the closed list of `accounts/plugin_scopes.json`. | `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` passes. `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart'` passes. A Kid, restricted account, plugin or page viewer gets 403 from all three routes. |
| REQ-010 | `ImportPlays` and `ImportWatchlistItems` and `ImportLists` set `title_id` at insert for a title that is in the Library. | A test imports a movie, an episode and a Watchlist title that are already in the Library and reads a `title_id` on each new row. |
| REQ-011 | A source item with a TMDB id uses it. Without one, a Library title found by TVDB or IMDb id gives the key by feature 1's rule. Without a Library title it is kept with `ref`. An item with no id at all counts as `unmatched`. | `TestImportJob/keys` checks all four cases, among them a show with only a TVDB id that is stored as `ref` `tvdb:<id>`. |
| REQ-012 | For Simkl and Trakt a watched item without a date takes the title's last watched date. Without that it is stored with `watched_at = ''`, which means date unknown, and counts in `undated` (shared decision 123). No date is made up. A Sofa Time item follows REQ-022. | `TestImportJob/no_date` checks both cases. |
| REQ-022 | `ImportPlays` writes a zero `PlayedAt` as `watched_at = ''`, which means date unknown, and counts it in `undated`. A play item with `Plays` of N adds one row with its date and N minus 1 rows without one, only when the person has no own play of that key. Simkl and Trakt pass `Plays` 1. | `(go test ./app/backend/internal/mediaservers -run TestImportPlays)` covers an undated item, `Plays: 4` and a second run that adds nothing. The `undated` subtest also reads the month route and `ProfilePlays`. |
| REQ-023 | A run has seven parts. `with_favourites` or `with_dropped` on a Simkl or Trakt start answers 400. Their part rows are `skipped`. `ImportData` has fields for both, so phase 007 adds no second shape. | `TestImportJob/seven_parts` checks the 400, the seven rows and the run view. |
| REQ-019 | A person with a `queued` or `running` run cannot start another. The answer is 409 with `error` and `run_id`. | `TestImportJob/one_at_a_time` sends two starts at once and gets one 201 and one 409 with the id of the first. |
| REQ-020 | No run stays `queued` or `running` after its job ended. A panic, a store error or a cancel ends it `failed`. An app stop leaves it to run again. | `TestImportJob/ends` covers a panic in an owner fake, a cancelled job and an app stop. |
| REQ-021 | The new lines are in `server-lines.json`. | `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0. |
| REQ-013 | A Trakt watched show without seasons is read from `/shows/{ref}/progress/watched?specials=true`, as `trakt_watch.go` does, with a wait and one retry on 429. | `TestImportJob/trakt_progress` imports the episodes of such a show. |
| REQ-014 | Simkl ratings and Simkl custom lists are imported. A `premium_only` answer leaves the lists part `skipped` with that reason. | `TestImportJob/simkl_ratings_lists` passes for a paid and a free fake account. |
| REQ-015 | The kind `history_import` has its own pool row. | `(go test ./app/backend/cmd/holyarrs -run TestEveryJobKindHasAPool)` prints `ok`. |
| REQ-018 | `OwnsImportRun` is set for plays, scores and list items. An Undo that sends the id of an own run works. An id of another person's run answers 400 and writes nothing. | `(go test ./app/backend/cmd/holyarrs -run TestImportRunOwnership)` prints `ok` and covers `POST /api/v1/my/plays`, `PUT` of a score and `POST /api/v1/my/lists/{id}/items`, each with an own id and with the id of another person. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-016 | When a run ends `done` or `failed` the job writes one row in `messages` for the person with kind `history_import`. The text of a `failed` run says it could not be brought in. | `TestImportJob/message` reads one unread message for the person and none for another person. |
| REQ-017 | Each Watchlist title with a TMDB id, no live Library title and not watched is saved once in `import_missing`. | `TestImportJob/missing` imports 20 titles of which 13 are in the Library and the other 7 are unwatched, and lists 7 rows. With one of the 7 watched by the same run it lists 6. |
| REQ-007 | A source or owner failure in one part records `failed` and an error on that part without losing rows completed in earlier batches or earlier parts. The run ends `done` when at least one part succeeded and `failed` when none did. The page works out a partly done run from the part states. | A fake server that fails on page 2 of plays leaves page 1 rows in place, sets plays `failed`, continues to Watchlist, and ends the run `done` with the part error text. A run where every part fails ends `failed`. |
| REQ-008 | OpenAPI, the route snapshot and API route docs match the new routes, and the structure check passes. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0. `TestOpenAPIGenerated` passes. `docs/dev/api-routes.md` lists the three routes with `signed_in` auth. |
| REQ-009 | `requests/import_preview.go` defines the shared normalized Go type `ImportData` with plays, Watchlist titles, named lists and ratings with score 1 to 10, with source name and year, used by preview, the job and later the Sofa Time reader. | `(rg -n 'type ImportData struct' app/backend/internal/requests/import_preview.go)` prints one line and `(go test ./app/backend/internal/requests -run TestImportPreview)` prints `ok`. |
| REQ-024 | A list that an earlier import of the same source made is recognised and only gets what is missing (shared decision 133). Recognised means: a list of the person whose `import_run_id` belongs to a run of that person with the same source, and whose name is the source name or `<name> (<Source>)`. Any other list with that name stays untouched and the import adds `<name> (<Source>)` beside it, never merged and never skipped (shared decision 128). `listedAt` of the source becomes `added_at` of a list or Watchlist item. New items carry the id of this run, so Undo removes only them. | `(go test ./app/backend/internal/requests -run TestImportListNames)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run 'TestImportJob|TestImportUndo')` and `(go test ./app/backend/internal/mediaservers -run TestImportPlays)` print `ok`, and the tests cover start, status, paging, partial failure, permission loss, idempotent Undo, no download and the play owner functions.
- **SC-002**: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` and `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` print `ok` and the route snapshot includes the three routes with part `core`.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` with no new ownership or layer errors.
- **SC-004**: A fake Simkl or Trakt run writes rows only through owner functions, and Undo called twice returns 200 both times while leaving pre-existing rows intact.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Ledger tables and store functions from `specs/010-f05-import-history/004-import-run-ledger` | Phase cannot compile or persist progress | Block the phase until that child passes its Verify lines. Code only uses the store API, never SQL on ledger tables. |
| Dependency | Owner functions from `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `specs/009-f04-watchlist-and-lists/002-list-tables-store`, `003-list-crud-api` and `005-list-progress-and-kid` of the same feature, `specs/006-f01-watched-history/005-synced-join-and-dedupe` and `specs/012-f07-personal-ratings/002-ratings-table-store` | Plays, lists or ratings part cannot write | Record the required function behavior in `plan.md`, define small interfaces in `import_job.go`, and add contract tests. Do not add SQL in `requests` for another feature's table. |
| Risk | A large history is slow or exceeds a source response cap | Part stalls or fails | Read by source kind, page Trakt with `page` and `limit`, cap pages at 100, keep Simkl per-kind reads, and fail only that part with a clear error. |
| Risk | Permission or account changes while the job runs | Rows written for a person who may no longer import | Re-check the person row and rules before each part and batch. End the run with a plain error. Keep Undo safe. |
| Risk | A cross-feature owner function changes its signature | Phase tests fail during integration | Keep the owner calls behind interfaces in `import_job.go` and add compile-time contract tests in `import_job_test.go`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Run states are fixed as `queued`, `running`, `done`, `failed` and `undone`. Part states are `queued`, `running`, `done`, `failed` and `skipped`. Decision: use the state lists of Phase 4 without change. An unselected part is `skipped`, and the page works out a partly done run from the part states.
- Recorded choice: Simkl ratings are read from `/sync/ratings/{type}/1,2,3,4,5,6,7,8,9,10`, taken from Simkl's API documents. It was not tried against a real account. A stand-in test copies the documented answer.
- Recorded choice: `plantowatch` goes to the Watchlist. Simkl custom lists go to lists, for paid accounts only. The other statuses are watch states, not personal lists.
- A title can be both watched and on the source Watchlist. Decision: import the Watchlist as the source has it and do not run the leave-the-Watchlist rule inside the import. Later normal marks still apply that rule.
- Recorded choice: watch history off blocks a Simkl or Trakt start with 409, never a file. Rows already imported stay in the owner tables.
- Recorded choice: seven parts. Shared decision 52 makes episodes and movies separate, and shared decision 114 adds favourites and dropped shows. This phase writes the first five.
- Recorded choice: from Simkl and Trakt, one row per title and episode with the last watched date. Earlier rewatches at those sources are not imported. Sofa Time gives a play count, and its earlier plays are kept without a date.
<!-- /ANCHOR:questions -->
---
