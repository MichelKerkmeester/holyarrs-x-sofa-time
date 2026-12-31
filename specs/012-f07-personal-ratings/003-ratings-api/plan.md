---
title: "Implementation Plan: Own ratings API"
description: "Add four signed-in-only rating routes over the user_ratings store, with validation, Kid title filtering, Media part ownership, read and write scopes, closed plugin entries and regenerated API snapshots."
trigger_phrases:
  - "own ratings API plan"
  - "my ratings routes plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: ratings-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` Go 1.22 patterns, `database/sql`, `modernc.org/sqlite` |
| **Framework** | Go standard library, `internal/requests`, `internal/accounts`, `internal/core/parts` and `cmd/holyarrs` |
| **Storage** | Reads and writes `user_ratings` through the phase 002 store functions |
| **Testing** | Go `testing`, `httptest`, structure check with `-tags structure`, `apidoc` test |

### Overview
Add `requests/ratings.go` for JSON types, validation and Kid view checks, and `requests/routes_ratings.go` for four signed-in routes. Wire the handlers and callbacks from new `cmd/holyarrs/ratings_wiring.go` and one line in `router.go`. Add permissions and scopes in new `accounts/scopes_ratings.go`, route owners in a new `init()` in `core/parts/table_fork.go`, closed plugin entries, and regenerate OpenAPI, route table and API docs. Prove the work with handler, scope, plugin, part, OpenAPI and structure tests.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/cmd/holyarrs/router.go`: add one registration line beside `FollowHandlers` at line 153, such as `a.ratingsHandlers().Routes(m)`.
- `app/backend/internal/accounts/plugin_scopes.json`: add the four routes to the `closed` array near the other `/api/v1/my/` entries.
- `app/backend/cmd/holyarrs/openapi.json`: regenerate, then add summaries and responses for the four operations. Never hand-merge generated permission, scope and part fields.
- `app/backend/tools/structurecheck/testdata/route-table.txt`: regenerate with the snapshot update test.
- `docs/dev/api-routes.md`: regenerate with `go run ./app/backend/tools/apidoc`.

New files are `requests/ratings.go`, `requests/routes_ratings.go`, `requests/routes_ratings_test.go`, `cmd/holyarrs/ratings_wiring.go` and `accounts/scopes_ratings.go`. `core/parts/table_fork.go` is extended. Do not edit `accounts/scopes.go`, which is 800 lines, or `accounts/scope_routes.go`. On a move to a newer release, `fork/repin.sh` stops on a conflict in `router.go` or `plugin_scopes.json`. Reapply the one router line beside the current `FollowHandlers` line and re-add the four closed entries. Then rerun `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` and regenerate `openapi.json`, `route-table.txt` and `api-routes.md` from the new code. Recheck that upstream has no `user_ratings` table or `/my/ratings` route before keeping the new files.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` prints `ok` for each package from phase 002.
- [ ] `(test ! -e app/backend/internal/requests/routes_ratings.go && echo absent)` prints `absent`.
- [ ] `(wc -l < app/backend/internal/accounts/scopes.go)` prints `800`.
- [ ] Problem statement clear and scope documented.
- [ ] Success criteria measurable.
- [ ] Dependencies identified.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` prints `ok` for each package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck && go test ./app/backend/tools/apidoc)` prints `ok` for both packages.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Go monolith with module handlers, callback wiring and separate permission and part tables.

### Key Components
- **`requests/ratings.go`**: Defines the `Rating` JSON shape, `ratingInput`, `ratingKey` validation, `ratingViewAllows` for Kids, and error to status mapping. Contains no SQL.
- **`requests/routes_ratings.go`**: Defines `RatingsHandlers` and its four route methods. Reads and writes through phase 002 store functions. Contains no SQL.
- **`cmd/holyarrs/ratings_wiring.go`**: Builds `RatingsHandlers` with `Store`, `Person`, `KidMax` and `KidAllowed` callbacks.
- **`core/parts/table_fork.go`**: Adds the four route owners as `Media` in `init()`.
- **`accounts/scopes_ratings.go`**: Adds `NeedSignedIn` to `RoutePerms` for all four routes and adds the two GET routes to `ReadRoutes` in `init()`.
- **`accounts/plugin_scopes.json`**: Adds all four routes to `closed`.
- **Snapshots and docs**: `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`.

### Handler Shape

`RatingsHandlers` fields:
- `Store *database.Store`
- `Person func(r *http.Request) Person`
- `KidMax func(r *http.Request) metadata.View`
- `KidAllowed func(ctx context.Context, v metadata.View, refs []mediafiles.RatingRef, n int) []bool`
- `OwnsImportRun func(ctx context.Context, userID, runID int64) (bool, error)`, unset in this phase. Feature 5 sets it in `cmd/holyarrs/ratings_wiring.go` when it adds `import_runs` (requested from `010/confirmed-import-job`).

`Routes(m *http.ServeMux)` registers:
- `m.HandleFunc("GET /api/v1/my/ratings", h.listRatings)`
- `m.HandleFunc("GET /api/v1/my/ratings/{kind}/{tmdb_id}", h.getTitleRatings)`
- `m.HandleFunc("PUT /api/v1/my/ratings/{kind}/{tmdb_id}", h.putTitleRating)`
- `m.HandleFunc("DELETE /api/v1/my/ratings/{kind}/{tmdb_id}", h.deleteTitleRating)`

`ratings_wiring.go` builds:
- `Store: a.s.Store`
- `Person: a.person`
- `KidMax: a.kidMax`
- `KidAllowed: a.kidAllowed`

`router.go` adds `a.ratingsHandlers().Routes(m)` beside `a.requests` registration. `requests` stays layer 10 and imports no `discover` package. Season totals and other higher-layer data arrive later as callbacks from package main. This phase exports no score reader. Feature 10 reads scores without notes through `requests.RatingsForProfile` from phase `002-ratings-table-store`.

### Data Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None added. Reads and writes `user_ratings` from phase `002-ratings-table-store`. Does not define any table from `specs/context/decisions/shared-decisions.md`. |
| Table columns and types | None changed. Uses `user_id` INTEGER, `kind` TEXT, `tmdb_id` TEXT, `season` INTEGER, `score` INTEGER, `note` TEXT, `import_run_id` INTEGER NULL with no default and no foreign key, `created_at` TEXT and `updated_at` TEXT. |
| Route methods | `GET /api/v1/my/ratings` returns own history. `GET /api/v1/my/ratings/{kind}/{tmdb_id}` returns own rows for one title. `PUT /api/v1/my/ratings/{kind}/{tmdb_id}` saves or replaces one row. `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}` deletes one row. |
| Request and answer fields | `GET` history answer: `{"ratings":[...]}`. `GET` title answer: `{"ratings":[...]}`. `PUT` request: `{"season":0,"score":8,"note":"","import_run_id":3}` where `import_run_id` is optional and only an Undo sends it, `season` is optional and defaults to 0, `score` is required integer 1 to 10, and `note` is optional string up to 280 characters and defaults to empty. `PUT` answer: `{"rating":Rating}`. `DELETE` query: `?season=0` where `season` is optional and defaults to 0. `DELETE` answer: `{"deleted":true}`. `Rating` fields: `kind` string, `tmdb_id` string, `season` integer, `score` integer, `note` string, `import_run_id` integer (only when the row has one), `created_at` string and `updated_at` string. Empty lists answer `[]`. |
| Permission | `webserver.NeedSignedIn` for all four routes, set in `accounts/scopes_ratings.go`. Signed-out callers are refused by the gate. |
| Scope | `read` for the two GET routes through `ReadRoutes`. `write` for PUT and DELETE through the default method rule. No `RouteScopes` override. |
| Part owner | `Media` for all four routes in `core/parts/table_fork.go`. No route in `table_my.go`. |
| Kid rule | `ratingViewAllows(r, refs)` returns `h.KidAllowed(r.Context(), h.KidMax(r), refs, 0)`. It passes everything for a view without limits, refuses hidden parts, and for an age limit looks up at most 24 ratings per answer that no cache holds, inside the person's minute budget. A title without a rating is refused. Title routes answer 404 with `"not found"` for a refused title. `GET` history asks once for all rows and drops the refused ones. Notes follow the same 280-character rule for Kids and are never shared. A Kid's DELETE on an unresolvable or hidden title answers 404 and leaves the row. |
| Component names | None. No UI component is added or changed in this phase. |
| Message files | None. No message file is added or changed in this phase. |

### Route Details

`GET /api/v1/my/ratings`:
- Reads the signed-in person id from `Person(r).UserID`. A zero id returns 401 `"sign in first"`.
- Calls `listRatings(ctx, h.Store.Read(), userID)`.
- Calls `ratingViewAllows` once with one `mediafiles.RatingRef` per row and drops the refused rows.
- Writes 200 `{"ratings":[...]}` and never null.

`GET /api/v1/my/ratings/{kind}/{tmdb_id}`:
- Validates `kind` is `movie` or `show` and `tmdb_id` passes `tmdbIDOK`. Invalid input returns 400.
- For a limited view, checks the title with `ratingViewAllows`. Refused or unknown title returns 404.
- Calls `titleRatings(ctx, h.Store.Read(), userID, kind, tmdbID)` and writes 200 `{"ratings":[...]}`.

`PUT /api/v1/my/ratings/{kind}/{tmdb_id}`:
- Validates path `kind` and `tmdb_id`, decodes the JSON body with `webserver.Decode` and trims white space from both ends of `note` before the length check.
- Defaults nil `season` to 0, requires `score`, defaults nil `note` to `""`, and validates all fields. Invalid input returns 400 with a plain message.
- For a limited view, checks the title. Refused or unknown title returns 404 before any write.
- When the body has `import_run_id`, it must be 1 or higher and `OwnsImportRun(ctx, userID, runID)` must answer true. A false answer or an unset field returns 400 and writes nothing. An error from the check returns 500.
- Calls `saveRating(ctx, h.Store, userID, kind, tmdbID, in, time.Now())`, which validates again, upserts, sets `import_run_id` to the checked id or NULL and returns the row. Writes 200 `{"rating":Rating}`. Two saves of one key from two tabs both succeed and the last one wins.

`DELETE /api/v1/my/ratings/{kind}/{tmdb_id}`:
- Validates path `kind` and `tmdb_id`. Reads `season` from the query, defaults missing to 0, rejects negative or nonnumeric values with 400, and rejects a movie with nonzero season.
- For a limited view, checks the title. Refused or unknown title returns 404 and leaves any row in place.
- Calls `deleteRating(ctx, h.Store, userID, kind, tmdbID, season)` and writes 200 `{"deleted":true}` whether or not a row matched.

Validation errors use 400 and plain messages:
- `kind must be movie or show`.
- `tmdb_id must be a TMDB number`.
- `season must be zero or higher`.
- `a movie has no seasons later than 0`.
- `score must be a whole number from 1 to 10`.
- `note is at most 280 characters`.
- `import_run_id is not one of your imports`.

### Route, Permission, Scope and Part Tables

| Route | Method | Permission | Scope | Part owner | Plugin | Kid rule |
|---|---|---|---|---|---|---|
| `/api/v1/my/ratings` | GET | `NeedSignedIn` | `read` | `Media` | closed | Filter rows by `KidMax` and `KidAllowed` |
| `/api/v1/my/ratings/{kind}/{tmdb_id}` | GET | `NeedSignedIn` | `read` | `Media` | closed | 404 when hidden or unknown |
| `/api/v1/my/ratings/{kind}/{tmdb_id}` | PUT | `NeedSignedIn` | `write` | `Media` | closed | 404 when hidden or unknown |
| `/api/v1/my/ratings/{kind}/{tmdb_id}` | DELETE | `NeedSignedIn` | `write` | `Media` | closed | 404 when hidden or unknown and keep row |

`scopes_ratings.go` uses the same `init()` pattern as `scope_routes.go:336-373`:
- Loop over the four route strings and set `RoutePerms[r] = webserver.NeedSignedIn`.
- Loop over the two GET route strings and set `ReadRoutes[r] = true`.

`plugin_scopes.json` adds these exact strings to `closed`:
- `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}`
- `GET /api/v1/my/ratings`
- `GET /api/v1/my/ratings/{kind}/{tmdb_id}`
- `PUT /api/v1/my/ratings/{kind}/{tmdb_id}`

### Test File and Generated Files

`routes_ratings_test.go` builds a mux with `RatingsHandlers` and injects `person`, `kidMax` and `kidAllowed` fakes over a temporary `database.Open` store. Tests cover:
- `TestRatingHistoryAndOwnRows`: two people, same title, newest-first order, season order, empty arrays, person isolation.
- `TestRatingSaveAndDelete`: defaults, upsert, note and score replacement, import clearing, delete one season, idempotent delete, other seasons remain.
- `TestRatingValidationErrors`: bad kind, bad TMDB id, negative season, movie season 1, missing score, score 0 and 11, note 281 characters, and malformed JSON through `webserver.Decode`.
- `TestRatingKidFiltering`: list filter, hidden title 404 for GET, PUT and DELETE, unknown rating hidden, DELETE leaves hidden row, note accepted for Kid, and the history asks `KidAllowed` once for all rows.
- `TestRatingImportRun`: an own run is kept and given in the answers, another person's run, a value of 0 and an unset check answer 400 and write nothing, and a save without the id clears it.
- `TestRatingNeedsSignedIn`: handler refuses zero person id and gate permission test covers unsigned calls.

`openapi.json` needs summaries and 200, 400 and 404 responses where they apply. Suggested summaries:
- `List own ratings`
- `Read own ratings for a title`
- `Save own rating for a title`
- `Delete own rating for a title`

Generated commands from the repository root:
- `go generate ./app/backend/cmd/holyarrs`
- `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update`
- `go run ./app/backend/tools/apidoc`

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/ratings`, `GET /api/v1/my/ratings/{kind}/{tmdb_id}`. Why: it only reads.
- `add`: `PUT /api/v1/my/ratings/{kind}/{tmdb_id}`. Why: marking, rating or list work, which must never fall into Settings.
- `delete`: `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}`. Why: it takes something away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `PUT /api/v1/my/ratings/{kind}/{tmdb_id}`. Add one line for each of these to the `overrides` map in that file.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks phase 002 output and the absent route files. Implementation adds the handlers, tests, wiring, part owners, scopes, plugin entries and generated documents. Verification runs requests, accounts, cmd, parts, snapshot and structure tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root:
- `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` must print `ok` for each package.
- `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope')` must print `ok`.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission')` must print `ok`.
- `(go test ./app/backend/internal/requests -run 'TestRating' -v)` must print `PASS` for every named rating test.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(go test ./app/backend/tools/apidoc)` must print `ok`.

The handler tests use `httptest.NewRecorder` and `httptest.NewRequest` with a caller in `webserver.ContextWith` for an owner, a second member and a Kid. The `KidAllowed` fake answers from a fixed list so no TMDB network call runs. The route permission, scope, plugin and part tests read the real maps and route packages.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `user_ratings`, `listRatings`, `titleRatings`, `saveRating` and `deleteRating`.
- `specs/006-f01-watched-history/002-fork-migration-series/` for the fork migration series applied by `database.Open`.
- `specs/context/decisions/shared-decisions.md` sections 2, 3 and 4 for route rules, permissions and Kid rules.
- Existing `mediafiles.KidAllowed` through the `kidAllowed` wrapper in `cmd/holyarrs/mediafiles_wiring.go`.
- Existing `accounts.KidMax` through `a.kidMax` in `cmd/holyarrs/mediafiles_wiring.go`.
- `tools/apidoc` and the structure check update flag for generated documents.
- No new Go module or npm package. No message files change in this phase.
- `specs/006-f01-watched-history/002-fork-migration-series/` comes first: it makes `core/parts/table_fork.go`, which this phase extends.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a route answers the wrong status, a Kid sees or changes a hidden title, a person reads another person's row, or the permission, scope, plugin or OpenAPI tests fail. Revert the phase commit. Generated files return to their prior snapshots in the same revert. The `user_ratings` table and rows from phase 002 stay intact, so no data migration or backup restore is needed. Restart HolyArrs so the old route table and permissions load.
<!-- /ANCHOR:rollback -->

---
