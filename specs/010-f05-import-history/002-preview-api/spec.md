---
title: "Feature Specification: Live preview API for Simkl and Trakt"
description: "HolyArrs has no way to preview a Simkl or Trakt watch history before an import. This phase adds two read-only preview routes that count watched movies, watched episodes, plantowatch titles and Library matches, and report the owner watch-history state."
trigger_phrases:
  - "import history preview api"
  - "simkl and trakt preview counts"
  - "phase 2 preview api"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: preview-api

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 11 |
| **Predecessor** | 001-research-import-history |
| **Successor** | 003-guided-preview-shell |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and the test commands in `phases.json` exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: Adds two read-only preview routes and their wiring only. It adds no table, no saved data, no import job and no screen.

**Dependencies**:
- `app/backend/internal/requests/routes_my_simkl.go` and `routes_my_trakt.go` hold the existing per-person sign-in and `mayUseTrakt`.
- `app/backend/internal/metadata/simkl_auth.go` and `trakt_auth.go` provide `Read` and sign-in status.
- `app/backend/internal/mediaservers/store_watch.go` provides `WatchHistoryOn`.
- `app/backend/internal/mediafiles/store_catalog_reads.go` provides `TitlesBySourceID`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` provides `mediaservers.MergeListPlays`.
- `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid` provides the watched count of a title in `lists_progress.go`.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- Create `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview` with live counts, Library matches, the account name and the list names.
- Register the route permission, read scope and `Core` part owner.
- Regenerate `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md`.
- Add tests with fake Simkl and Trakt servers.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person cannot see what a Simkl or Trakt history holds before an import, because no preview route exists. Existing `simkl_watch_state` and `trakt_watch_state` rows hold only Library-matched titles and are emptied when the owner turns watch history off, so they cannot power a preview.

### Purpose
Let a signed-in adult with ask rights read live counts of watched movies, watched episodes, ratings, Watchlist titles and lists for Simkl or Trakt, and see whether the owner keeps watch history on.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n "my/simkl/preview|my/trakt/preview" app/backend || true
ls app/backend/internal/requests/routes_my_import.go app/backend/internal/requests/import_preview.go app/backend/internal/requests/import_preview_test.go app/backend/internal/accounts/scopes_import.go app/backend/internal/core/parts/table_fork.go 2>&1 || true
ls: app/backend/internal/accounts/scopes_import.go: No such file or directory
ls: app/backend/internal/core/parts/table_fork.go: No such file or directory
ls: app/backend/internal/requests/import_preview_test.go: No such file or directory
ls: app/backend/internal/requests/import_preview.go: No such file or directory
ls: app/backend/internal/requests/routes_my_import.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview` in new `routes_my_import.go`, using live reads through `SimklAuth.Read` and `TraktAuth.Read`.
- Count watched movies, watched episodes, ratings, Watchlist titles and lists, with Library matches, in new `import_preview.go`, with a bounded read and no per-show progress loop. Report `allowed` plus one `parts` entry each for `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` and `dropped`. Simkl and Trakt answer `favourites` and `dropped` with `available:false` and zero counts.
- Count `parts.watchlist.missing` as the titles that have no live Library title and are not watched, with the helper `missingWatchlist` in `import_preview.go`. Watched is as feature 4 counts it: a movie after one play, a show when it has an aired episode outside specials and all of them are watched. Plays are the stored ones plus the watched history of the source.
- Read Simkl ratings from `GET /sync/ratings/{type}/1,2,3,4,5,6,7,8,9,10` and Simkl custom lists from `GET /lists/user/{userId}` and `GET /lists/{id}`, as Simkl's API documents say. An answer with `error: premium_only` marks `lists` unavailable.
- Read nothing from Simkl or Trakt while the owner keeps watch history off.
- Refuse Kids, restricted accounts without `PermAsk` and plugins with `403` through `mayUseTrakt`, and report `watch_history_on` from `mediaservers.WatchHistoryOn`.
- Register `NeedSignedIn`, read scope and `Core` part owner in a new `accounts/scopes_import.go` and a new `init()` in `core/parts/table_fork.go`, add both routes to the closed list in `accounts/plugin_scopes.json`, and register the routes in `cmd/holyarrs/router.go`.
- Regenerate `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md`, and add `import_preview_test.go`.

### Out of Scope
- Tables, migrations, saved preview rows or an import run ledger - later phase `../004-import-run-ledger/` adds the ledger.
- Starting an import, writing plays, Watchlist items, lists or ratings - later phase `../005-confirmed-import-job/` does that.
- Turning watch history on or changing the person's `Bring in what I watch elsewhere` flag - the preview writes nothing.
- A Sofa Time upload route - later phase `../007-sofa-time-reader/` adds it.
- The import page and message file - later phase `../003-guided-preview-shell/` adds them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/routes_my_import.go` | Create | Register the two preview routes on `OutsideListHandlers` and handle `mayUseTrakt`, missing client id, not signed in and source errors. |
| `app/backend/internal/requests/import_preview.go` | Create | Live Simkl and Trakt preview reads, count and part-entry types, item cap and Library matching through `TitlesBySourceID`. |
| `app/backend/internal/requests/import_preview_test.go` | Create | Fake Simkl and Trakt HTTP servers, counts, Library matches, watch history off and refused account tests. |
| `app/backend/internal/accounts/scopes_import.go` | Create | `init()` entries for `NeedSignedIn` in `RoutePerms` and the two GET routes in `ReadRoutes`. |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both preview routes to the closed list. |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `init()` entries for the two preview routes in `routeOwners` as `Core`. |
| `app/backend/cmd/holyarrs/router.go` | Modify | Call `lists.MyImportRoutes(m)` beside `lists.SimklRoutes(m)` and `lists.MyTraktRoutes(m)`. |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated with `go generate ./app/backend/cmd/holyarrs`. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated with `TestRouteTableUnchanged -update`. |
| `docs/dev/api-routes.md` | Modify | Regenerated with `go run ./app/backend/tools/apidoc`. |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuilt with `node scripts/server-words.mjs` for the new error lines. |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Add `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview` in `routes_my_import.go` with JSON answers and documented errors. | `(go test ./app/backend/internal/requests -run TestImportPreview)` passes both route subtests. |
| REQ-002 | Each preview handler calls `mayUseTrakt` and answers `403` for Kids, restricted accounts without `PermAsk` and plugins. | `go test ./app/backend/internal/requests -run TestImportPreview/blocked` passes and the handler text contains `mayUseTrakt` in both handlers. |
| REQ-003 | A signed-in adult with `PermAsk` gets live `watched_movies`, `watched_episodes`, `plantowatch`, `library_movies`, `library_shows` and `account` from `SimklAuth.Read` or `TraktAuth.Read`, with `allowed` true and a `parts` entry for `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` and `dropped`, each with `available`, `count` and `library_matches`. `watchlist` also has `shows`, `movies` and `missing`, which leaves out watched titles. `lists` also has `names`. | `go test ./app/backend/internal/requests -run TestImportPreview/counts` passes with fake Simkl and Trakt servers and checks the seven `parts` entries, the 8 shows and 12 movies split, the missing count and the list names. A watched movie and a fully watched show that are not in the Library are not counted as missing. |
| REQ-004 | The answer carries `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts` and `parts`. `watch_history_on` comes from `mediaservers.WatchHistoryOn`. While the owner switch is off the handler calls no source and answers zero counts. | `go test ./app/backend/internal/requests -run TestImportPreview/watch_history_off` returns `200` with `watch_history_on:false` and zero counts, and the fake server records no call. |
| REQ-005 | A missing owner client id answers `409`. A signed-out person, or a sign-in the source refuses (`ErrSimklSignedOut` and the Trakt twin), answers `200` with `allowed:true`, `signed_in:false` and zero counts. `allowed` says only whether this account may import, so it is never false in a `200`. A source read failure answers `502` with `Simkl could not be read. Try again in a moment.` or the same line with `Trakt`. | `go test ./app/backend/internal/requests -run TestImportPreview/errors` covers all three answers. |
| REQ-006 | Preview reads with a 10 second context per source call, never calls a per-show Trakt progress route, reads at most 100 pages of a paged answer and at most 50 lists. It stops matching after 2000 source titles. A cap or a lost read sets `partial:true`. | `go test ./app/backend/internal/requests -run TestImportPreview/bounded` checks the fake server call paths and `partial:true` for a list over the cap. |
| REQ-007 | Library matching uses `mediafiles.TitlesBySourceID` on `movie` and `show` kind and matches `tmdb`, `tvdb` or `imdb` ids without adding a Library title or a download. | `go test ./app/backend/internal/requests -run TestImportPreview/matches` counts a matched movie and show and leaves unmatched source titles uncounted. |
| REQ-008 | Both routes need `webserver.NeedSignedIn` through `accounts/scopes_import.go` `init()`, both GET routes are listed in `ReadRoutes` and both routes are listed in the closed list of `accounts/plugin_scopes.json`. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` passes. |
| REQ-009 | Both preview routes have part owner `Core` through `parts/table_fork.go` `init()`. | `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart')` passes. |
| REQ-010 | `router.go` registers both preview routes beside the Simkl and Trakt routes. `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` are regenerated. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | This phase adds no table, migration, job or row write. | `(rg -n 'import_runs|migrations/fork|CREATE TABLE' app/backend/internal/requests/routes_my_import.go app/backend/internal/requests/import_preview.go)` prints nothing and `(go test ./app/backend/internal/core/database/...)` passes. |
| REQ-012 | The route and API docs list both preview routes. | `rg -n 'my/simkl/preview' docs/dev/api-routes.md` and `rg -n 'my/trakt/preview' docs/dev/api-routes.md` each print one line. |
| REQ-013 | With `?account_only=true` a preview reads only the account name, so the first step can show who is signed in. | `go test ./app/backend/internal/requests -run TestImportPreview/account_only` returns `account` and records no history, rating or list call. |
| REQ-015 | The new `502` lines reach the app's languages: `server-lines.json` is rebuilt with `node scripts/server-words.mjs`. | `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0. |
| REQ-016 | The preview type has all seven parts, so the Sofa Time reader of phase 007 answers the same shape. For Simkl and Trakt, `favourites` and `dropped` are `available:false` with count 0 and no source call. | `go test ./app/backend/internal/requests -run TestImportPreview/counts` reads both entries for both sources. |
| REQ-014 | Simkl ratings are read and counted. Simkl lists are counted for a paid account and marked unavailable for a `premium_only` answer. | `go test ./app/backend/internal/requests -run TestImportPreview/simkl_ratings_lists` passes with a paid and a free fake account. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run TestImportPreview)` prints `ok` for the requests package.
- **SC-002**: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok` for the accounts package.
- **SC-003**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok` for the cmd package.
- **SC-004**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for the structurecheck package.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Existing Simkl and Trakt personal sign-in and `mayUseTrakt` (`routes_my_simkl.go`, `routes_my_trakt.go`). | Preview cannot read a source or refuse blocked accounts. | Reuse `SimklAuth.Read`, `TraktAuth.Read` and `mayUseTrakt`. Test with fake HTTP servers and a signed-in fixture. |
| Dependency | `mediaservers.WatchHistoryOn` (`store_watch.go:26`). | The owner switch state cannot be reported because the settings route is owner only. | Call the exported helper on the store read pool and cover the off state in `TestImportPreview`. |
| Risk | A very large source history holds the preview request open. | A slow request or proxy timeout. | Use a 10 second context, no pagination loop, no per-show progress call and a 2000 item matching cap with `partial:true`. |
| Risk | A blocked account reaches the preview route because the route only needs `NeedSignedIn`. | A Kid, restricted account or plugin reads another service. | Keep `mayUseTrakt` in each handler and test `403` for each blocked kind. |
| Risk | The frontend web build fails on a folder path with a space (`app/frontend/scripts/precompress.mjs` and `server-words`). | Later frontend checks fail for a path reason, not code. | Build and test from a clone path without spaces. This phase has no frontend build. |
| Risk | The full Go suite runs past Go's 10 minute default. | Slow or cut off test run. | Run `make test` with its 25 minute limit only when the full suite is needed. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Recorded choice: preview reads no source while the owner watch-history switch is off, because the concept page says that then nothing is read for anyone. It does not turn the switch on.
- Recorded choice: Simkl ratings come from the ratings route of Simkl's API documents. It was not tried against a real account, so a stand-in test copies the documented answer.
- Recorded choice: Simkl custom lists need a paid account. A `premium_only` answer marks `lists` unavailable.
- Recorded choice: preview reads at most 2000 source items for counts and Library matches and sets `partial:true` above that.
- Recorded choice: a missing owner client id returns `409` like `mySimklGate` and `myTraktGate`, and a signed-out person returns `200` with `allowed:true`, `signed_in:false` and zero counts.
- No question blocks this phase.
<!-- /ANCHOR:questions -->

---
