---
title: "Implementation Plan: Phase 5: confirmed-import-job"
description: "Add three run routes and a background job that writes imported plays, Watchlist items, lists and ratings through owner functions and supports a safe Undo."
trigger_phrases:
  - "confirmed import job plan"
  - "import history job plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: confirmed-import-job

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite through `modernc.org/sqlite` |
| **Framework** | `net/http` ServeMux, `internal/core/jobs` queue, `internal/core/webserver` |
| **Storage** | `holyarrs.db`. Ledger tables owned by Phase 4. Owner rows in feature 1, 4 and 7 tables |
| **Testing** | Go `testing`, `httptest` fake Simkl and Trakt servers, structurecheck with `-tags structure` |

### Overview
Add three handlers to the Phase 2 `OutsideListHandlers` import routes and a `history_import` job. The job reads live Simkl or Trakt data in pages, normalizes it, and writes each selected part through new owner-package functions for plays and lists and the existing rating functions of feature 7, with the run id. Progress lives in `import_run_parts`, so a poll of the status route is enough to resume the view after leaving the page.

### Upstream Files Edited and Conflict Handling
This phase edits these upstream HolyArrs files. All other backend files are new in the fork or created by Phase 2.

| Upstream file | Change | Conflict handling on a move to a newer release |
|---------------|--------|-----------------------------------------------|
| `app/backend/cmd/holyarrs/main.go` | One line, `registerHistoryImport(q, ol)`, beside `ol.Register(q)`. The wiring stands in new `wire_history_import.go`, because `main.go` has 798 lines and the cap is 800 | Keep the one call beside the new `ol.Register(q)` block. Rerun `go test ./app/backend/cmd/holyarrs` and the structure check. |
| `app/backend/internal/accounts/plugin_scopes.json` | Add the three run routes to the closed list | Keep upstream closed rows and add the three route strings. Rerun `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins`. |
| `app/backend/cmd/holyarrs/openapi.json` | Generated route contract | Never hand-merge. Regenerate with `go generate ./app/backend/cmd/holyarrs`. Check the diff names only the expected routes. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Generated route snapshot | Regenerate with `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update`. |
| `docs/dev/api-routes.md` | Generated docs | Regenerate with `go run ./app/backend/tools/apidoc` from the repository root. |

`fork/repin.sh` aborts when both sides changed the same lines. If that happens, rebase by hand onto the new tag, resolve these files as above, then run `go test -tags structure ./app/backend/tools/structurecheck` and the Phase 5 test commands.
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/010-f05-import-history/004-import-run-ledger/tasks.md` passes and `store_import.go` exposes the run store functions.
- [ ] The `user_plays`, `user_lists`, `user_list_items` and `user_ratings` tables carry `import_run_id`, and `store_ratings.go` exports `ImportRatings` and `DeleteRatingsByImport` from `specs/012-f07-personal-ratings/002-ratings-table-store`. This phase adds the play and list import functions in new files in the packages that own those tables.
- [ ] `ls app/backend/internal/requests/routes_my_import.go` prints the path and `rg -n "my/simkl/preview" app/backend/internal/requests/routes_my_import.go` prints one line.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests -run 'TestImportJob|TestImportUndo')` prints `ok`.
- [ ] `(go test ./app/backend/internal/mediaservers -run TestImportPlays)` prints `ok`.
- [ ] `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok`.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok`.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] Docs updated (`spec/plan/tasks`).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered monolith with a queue job.

### Key Components
- **`OutsideListHandlers` in `requests/routes_my_import.go` and `requests/import_job.go`**: serves the run routes through its existing `MyImportRoutes` method from Phase 2 and gains handlers for start, status and undo. The existing struct in `requests/routes_outside_lists.go:21` is not renamed.
- **`ImportJob` in `requests/import_job.go`**: owns the job handler, source readers, normalization, batching and owner calls. It has fields `Store *database.Store`, `SimklAuth *metadata.SimklAuth`, `TraktAuth *metadata.TraktAuth`, `SimklBase string`, `TraktBase string`, `HTTP *http.Client`, and `Now func() time.Time`. The base and client fields let tests point at fake servers.
- **`cmd/holyarrs/import_run_owner.go`**: `ownsImportRun(ctx, userID, runID)` calls `requests.ImportRunForPerson` and answers false, without an error, for `ErrImportRunNotFound`. It is set as `OwnsImportRun func(ctx context.Context, userID, runID int64) (bool, error)` on `mediaservers.Handlers` (one line in `routes.go`), on `requests.RatingsHandlers` (in `ratings_wiring.go`) and on `requests.ListHandlers` (in `router.go`). `TestImportRunOwnership` sends an own id and the id of another person to the play, score and list item routes. The own id is saved, the other answers 400 and writes nothing.
- **`requests/import_register.go`**: defines `const KindHistoryImport = "history_import"` and `func (j *ImportJob) Register(q *jobs.Queue)`. `Register` calls `q.Handle(KindHistoryImport, j.handle)`.
- **`requests/store_import.go` (from Phase 4)**: owns SQL for `import_runs`, `import_run_parts`, `import_matches` and `import_missing`. Phase 5 adds store helpers for part updates and lookup, and `tellImportDone(ctx, store, userID)` which inserts one `messages` row with kind `history_import`, `ask_id` and `title_id` NULL and one of two texts. A `done` run says `Your history is in. Open Bring in your history to see what came across.` A `failed` run says `Your history could not be brought in. Open Bring in your history to see why.` A failed run must never say the history is in.
- **`core/jobs/pools_import.go`**: `init()` sets `kindPools["history_import"] = PoolIO`. A new file, so `pools.go` stays as it is.
- **`requests/import_preview.go` (from Phase 2)**: defines `ImportPreview`, `ImportPreviewCounts` and `ImportPartPreview`. Phase 5 adds the shared normalized Go type `ImportData` and `ImportPlayData` here for preview, the job and the later Sofa Time reader.
- **`mediaservers/store_plays_import.go`**: new file in the package that owns `user_plays`. It defines `ImportPlay`, `ImportPlays` and `DeletePlaysByImport` and all SQL for imported plays.
- **`requests/store_lists_import.go`**: new file in the package that owns `user_lists` and `user_list_items`. It defines `ImportTitleInput`, `ImportListInput`, `ImportWriteCounts`, `ImportWatchlistItems`, `ImportLists`, `DeleteWatchlistByImport` and `DeleteListsByImport` and all SQL for imported list rows.
- **`requests/store_ratings.go` (from feature 7)**: provides `ImportRatings`, `DeleteRatingsByImport`, `RatingDB` and `RatingImportRow`. This phase calls them as they are.
- **Owner adapters**: interfaces in `import_job.go` call the new play and list functions and the feature 7 rating functions. Tests can substitute fakes without SQL on another feature's table.

### Data Flow
`POST /api/v1/my/import/runs` checks the caller and source, inserts one `import_runs` row and one `import_run_parts` row for every part in the order `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`. The writers and the Undo of the last two come with phase 007, so this phase marks them `skipped`. Selected parts start `queued`, unselected parts start `skipped`. The handler enqueues a `history_import` job with params `{"run_id": <id>}`. The job loads the run, marks it `running`, resets the part counters (so a restarted job does not count twice), reads every chosen source, normalizes the items and writes each part total. A source read that fails marks that part `failed`. Then it writes the parts in order, in batches of 100 with the run id, and updates the counts after each batch. It saves the unwatched missing Watchlist titles, ends the run and writes the done message. `GET /api/v1/my/import/runs/{id}` reads the run and its part rows. `POST /api/v1/my/import/runs/{id}/undo` calls the delete-by-import functions for plays, lists and ratings for the run's user and marks the run `undone`. It deletes Watchlist and list items first, then deletes an imported list row only when it has no items left.

### Table Columns Used From Phase 4
Phase 4 owns the DDL in `migrations/fork/<next>_import_runs.sql`. Phase 5 reads and writes these columns and types. If Phase 4 names a column differently, Phase 4 wins and `store_import.go` hides the difference.

`import_runs`

| Column | Type | Notes |
|--------|------|-------|
| `id` | `INTEGER PRIMARY KEY` | Run id |
| `user_id` | `INTEGER NOT NULL` | Person who started the run |
| `source` | `TEXT NOT NULL` | `simkl`, `trakt` or `sofa_time` |
| `state` | `TEXT NOT NULL` | `queued`, `running`, `done`, `failed` or `undone` |
| `with_movies`, `with_episodes`, `with_watchlist` | `INTEGER NOT NULL DEFAULT 1` | SQLite boolean, 0 or 1 |
| `with_ratings`, `with_lists`, `with_favourites`, `with_dropped` | `INTEGER NOT NULL DEFAULT 0` | SQLite boolean, 0 or 1 |
| `download_missing` | `INTEGER NOT NULL DEFAULT 0` | Read by Phase 10 |
| `upload_path` | `TEXT NOT NULL DEFAULT ''` | Empty for Simkl and Trakt, used by Phase 7 |
| `upload_bytes` | `INTEGER NOT NULL DEFAULT 0` | Used by Phase 7 |
| `error` | `TEXT NOT NULL DEFAULT ''` | Run-level error |
| `created_at` | `TEXT NOT NULL` | UTC time in `database.TimeLayout` |
| `updated_at` | `TEXT NOT NULL` | UTC time in `database.TimeLayout` |
| `started_at` | `TEXT` | Nullable UTC time |
| `finished_at` | `TEXT` | Nullable UTC time |
| `undone_at` | `TEXT` | Nullable UTC time |
| `stopped_at` | `TEXT` | Nullable, set by Phase 11 |

`import_run_parts`

| Column | Type | Notes |
|--------|------|-------|
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` | Run id |
| `part` | `TEXT NOT NULL` | `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` or `dropped` |
| `state` | `TEXT NOT NULL` | `queued`, `running`, `done`, `failed` or `skipped` |
| `total` | `INTEGER NOT NULL DEFAULT 0` | Items read |
| `imported` | `INTEGER NOT NULL DEFAULT 0` | New owner rows |
| `skipped` | `INTEGER NOT NULL DEFAULT 0` | Existing or duplicate items |
| `unmatched` | `INTEGER NOT NULL DEFAULT 0` | Items without a TMDB key |
| `failed` | `INTEGER NOT NULL DEFAULT 0` | Items refused or unreadable |
| `undated` | `INTEGER NOT NULL DEFAULT 0` | Items written with no date |
| `error` | `TEXT NOT NULL DEFAULT ''` | Part error |
| `updated_at` | `TEXT NOT NULL` | UTC time in `database.TimeLayout` |
| primary key | `PRIMARY KEY (import_id, part)` | One row per part |

Phase 5 does not write `import_matches`. Phase 9 adds match rows. Phase 5 does not create or change the columns of `user_plays`, `user_lists`, `user_list_items` or `user_ratings`. Its new owner files write those tables, and it adds and calls the owner functions listed below.

### Shared Normalized Import Data
`requests/import_preview.go` defines the shared normalized Go type that preview, the import job and the Sofa Time reader use. It lives in package `requests`, beside the preview types from Phase 2.

- `ImportData` has fields `Plays []ImportPlayData`, `Watchlist []ImportTitleInput`, `Lists []ImportListInput`, `Ratings []ImportRatingData`, `Favourites []ImportTitleInput` in the order of the source rank and `Dropped []ImportDroppedData`, an `ImportTitleInput` with `DroppedAt`. Plays with kind `movie` form the movies part, the others the episodes part.
- `ImportPlayData` has fields `Kind`, `TMDBID`, `Ref`, `TVDBID`, `IMDBID`, `Name`, `Year`, `Season`, `Episode`, `PlayedAt` and `Plays`. A zero `PlayedAt` means date unknown. `Name` and `Year` are what Phase 9 looks up.
- `ImportRatingData` is a `RatingImportRow` plus `TVDBID`, `IMDBID`, `Name` and `Year`.
- `ImportTitleInput` and `ImportListInput` are defined in `requests/store_lists_import.go`, `RatingImportRow` in feature 7's `requests/store_ratings.go`. Rating `Score` is 1 to 10.
- `ImportData` holds plays, Watchlist titles, named lists and ratings with score 1 to 10. It names no table and performs no write.

### Owner Functions Added by This Phase and Used from Feature 7
Shared decisions section 6.4 gives the import and undo functions for plays and lists to this phase. They live in new files in the package that owns each table.

New file `mediaservers/store_plays_import.go` in package `mediaservers`, the owner of `user_plays`:
- `ImportPlay` has fields `Kind`, `TMDBID`, `Ref`, `Season`, `Episode`, `PlayedAt` and `Plays`. `TMDBID` and `Ref` are text as in `user_plays`. It lives in `mediaservers` so feature 1 never imports `requests`.
- `ImportPlays(ctx context.Context, store *database.Store, userID, importID int64, plays []ImportPlay) (ImportPlaysResult, error)` inserts new rows keyed by kind, TMDB id or ref, season and episode with `import_run_id` set to `importID`. `ImportPlaysResult` has `Imported`, `Skipped`, `Unmatched` and `Undated`, all counted in items and not in rows. A zero `PlayedAt` is stored as `watched_at = ''`. An item with `Plays` above 1 adds `Plays - 1` further rows with `''`. It sets `title_id` at insert through `resolvePlayTitle` of feature 1, in the same package. A key the person already has is skipped whole. Duplicate keys inside one call merge to the earliest known date and the highest play count. `resolvePlayTitle` runs once per title in a call, not once per episode. Items with neither TMDB id nor ref count as unmatched.
- `DeletePlaysByImport(ctx context.Context, tx *sql.Tx, userID, importID int64) (int64, error)` deletes only `user_plays` rows with that `import_run_id`.

New file `requests/store_lists_import.go` in package `requests`, the owner of `user_lists` and `user_list_items`:
- `ImportTitleInput` has fields `Kind`, `TMDBID`, `Ref`, `TVDBID`, `IMDBID`, `Name`, `Year` and `AddedAt time.Time`, the `listedAt` of the source, zero when it gives none. `ImportListInput` has fields `Name`, `Source` (`Sofa Time`, `Simkl` or `Trakt`) and `Items` of type `[]ImportTitleInput`. `ImportWriteCounts` has `Imported`, `Skipped` and `Unmatched` integer fields.
- `ImportWatchlistItems(ctx context.Context, store *database.Store, userID, importID int64, items []ImportTitleInput) (ImportWriteCounts, error)` adds items to the person's Watchlist with `import_run_id` set to `importID` and skips existing keys. It first calls `ensureWatchlist(ctx, store, userID)` of `009/list-crud-api`, which makes the Watchlist when the person has none (shared decision 49), and then writes its own rows in one `store.Write`, so the call never stands inside another write. It never tags the Watchlist itself. It sets `title_id` at insert with the match of `009/list-tables-store`: the same kind, and `tmdb_id` equal to the `tmdb` id in `source_ids`, or, with an empty `tmdb_id`, `ref` equal to `source:id`. A removed title never matches. It looks the title up with `mediafiles.OtherTitleWithID`, as `009/list-items-api` does. The triggers of feature 4 cover later title changes.
- `ImportLists(ctx context.Context, store *database.Store, userID, importID int64, lists []ImportListInput) (ImportWriteCounts, error)` creates lists named by the source with `user_lists.import_run_id` set to `importID` and adds their items with `user_list_items.import_run_id` and `title_id` set at insert. A list that an earlier import of the same source made (its `import_run_id` belongs to a run of this person with this source, and its name is the source name or `<name> (<Source>)`) is used again and only gets the items it lacks, tagged with this run (shared decision 133). Otherwise a list whose name the person has already is added beside it as `<name> (<Source>)`, cut with `cutListName` of `009/list-crud-api` so that the source still fits. Such a list is never merged and never skipped (shared decision 128). A list the person renamed is not recognised and is added again, which loses nothing. `ImportLists` and `ImportWatchlistItems` write `AddedAt` into `added_at`, or now when it is zero. Its counts count lists, not items.
- `DeleteWatchlistByImport(ctx context.Context, tx *sql.Tx, userID, importID int64) (int64, error)` deletes only Watchlist `user_list_items` rows with that `import_run_id`.
- `DeleteListsByImport(ctx context.Context, tx *sql.Tx, userID, importID int64) (int64, error)` deletes only `user_list_items` rows with that `import_run_id` first, then deletes `user_lists` rows with that `import_run_id` only when they have no items left. A list with any remaining item stays.

The rating functions of `specs/012-f07-personal-ratings/002-ratings-table-store` in `requests/store_ratings.go` are used as they are:
- `ImportRatings(ctx context.Context, q RatingDB, userID, importID int64, rows []RatingImportRow) (int, error)` validates and inserts only missing ratings with `user_ratings.import_run_id` set to `importID`.
- `DeleteRatingsByImport(ctx context.Context, q RatingDB, userID, importID int64) (int64, error)` deletes only rows for that person with that `import_run_id`.
- `RatingImportRow` has fields `Kind`, `TMDBID`, `Season`, `Score` and `Note`. `RatingDB` is the interface from feature 7 that accepts a pool or a transaction.

`import_job.go` maps normalized `ImportData` items into `[]mediaservers.ImportPlay`, `[]ImportTitleInput`, `[]ImportListInput` and `[]RatingImportRow`. A rating row needs a numeric TMDB id. Without one it counts as `unmatched`.

### Keys and Dates
1. A source TMDB id is the key.
2. Else look the TVDB or IMDb id up with `mediafiles.TitlesBySourceID`, which gives a Library title id. Read that title's `source_ids` and apply feature 1's owner copy rule: `tmdb` when it is numeric and differs from the `tvdb` and `tvmaze` id, else `ref` as `source:id` from the first of `tvmaze`, `tvdb`, `imdb`.
3. Else build `ref` from the source item's own ids in the same order, for example `tvdb:81189`. The link triggers of feature 1 connect it when the title is added.
4. An item with no id counts as `unmatched`. Phase 9 looks it up by name and year.

For Simkl and Trakt a watched item without a date takes the title's `last_watched_at`. Without that it is stored without a date and counts in `undated` (shared decision 123). For Sofa Time it stays without a date.

### Request to Feature 1
`user_plays.watched_at = ''` means date unknown. Feature 1 owns the table and its readers, so it has to handle this before this phase is built: `ProfilePlays` gives a zero `WatchedAt`, month and day reads leave the play out, it counts as watched, it is never the newest play, the history page says the date is unknown, Undo of an untick writes it back without a date (a `POST` with an empty `watched_at` means now, so it needs its own way), and an undated own play and a synced play of one item count once.

### Route Contract
Routes are added to the existing `MyImportRoutes(m *http.ServeMux)` method on `OutsideListHandlers` in `requests/routes_my_import.go`. The handler is `OutsideListHandlers` from Phase 2.

| Method and path | Permission | Scope | Part owner | Request | Answer |
|-----------------|------------|-------|------------|---------|--------|
| `POST /api/v1/my/import/runs` | `signed_in` | `write` | `Core` | JSON `{"source":"simkl","with_movies":true,"with_episodes":true,"with_ratings":false,"with_watchlist":true,"with_lists":false,"with_favourites":false,"with_dropped":false}` | 201 `ImportRunView` |
| `GET /api/v1/my/import/runs/{id}` | `signed_in` | `read` | `Core` | Path `id` integer | 200 `ImportRunView` |
| `POST /api/v1/my/import/runs/{id}/undo` | `signed_in` | `write` | `Core` | Empty body or `{}` | 200 `ImportRunView` |

Permission and scope registration goes in `accounts/scopes_import.go` in a package `init()` function. It sets `RoutePerms` for the three routes to `webserver.NeedSignedIn` and adds `GET /api/v1/my/import/runs/{id}` to `ReadRoutes`. POST routes get `ScopeWrite` from the method and signed-in permission. The three route strings go in the closed array of `accounts/plugin_scopes.json`. `core/parts/table_fork.go` adds the three routes to `routeOwners` with owner `Core` and sets `jobOwners["history_import"] = Core`.

### Kid and Account Rule
Each handler first calls `mayUseTrakt(r)` from `requests/routes_my_trakt.go`. If it returns false, the handler answers 403 with a plain message. This refuses a missing signed-in person, an account without `PermAsk`, a Kid (`Role == "member"` and non-empty `MaxRating`), a plugin request and a plugin page viewer. The job repeats the same rule from the stored person row through `accounts.ReadAsker`. The person must exist, have `State == "active"`, have role owner or `ask` in `perms`, and must not be a member with non-empty `MaxRating`. For Simkl and Trakt the job also checks `mediaservers.WatchHistoryOn(ctx, j.Store.Read())` before each part.

### Request and Answer Fields
`POST /api/v1/my/import/runs` request fields:
- `source` string, required, exactly `simkl` or `trakt` in this phase. Phase 7 adds `sofa_time` and `upload_token`.
- `with_movies` boolean. Selects watched movies.
- `with_episodes` boolean. Selects watched episodes.
- `with_watchlist` boolean. Selects the Watchlist part.
- `with_lists` boolean. Selects the lists part.
- `with_ratings` boolean. Selects the ratings part.
- `with_favourites` and `with_dropped` booleans. For `simkl` and `trakt` either one true is 400.

At least one switch must be true. The body is capped at 4 KiB. A source without the person's sign-in or without the owner client id returns 409 with a plain message. A false `mayUseTrakt` returns 403. Watch history off returns 409 for Simkl and Trakt. A missing queue returns 503. A person who already has a `queued` or `running` run gets 409 with the body `{"error":"An import is already running.","run_id":<id>}`, from `ImportRunActiveError` of `010/import-run-ledger`, so the page can open that run.

`ImportRunView` is the shared answer for all three routes. Field names and types:

| Field | Type | Notes |
|-------|------|-------|
| `id` | integer | Run id |
| `source` | string | `simkl`, `trakt` or later `sofa_time` |
| `state` | string | Run state |
| `with_movies`, `with_episodes` | boolean | Part choice |
| `with_watchlist` | boolean | Part choice |
| `with_lists` | boolean | Part choice |
| `with_ratings` | boolean | Part choice |
| `with_favourites`, `with_dropped` | boolean | Part choice |
| `parts` | array of `ImportPartView` | Always seven entries in the order movies, episodes, ratings, watchlist, lists, favourites, dropped |
| `counts` | object | `imported`, `skipped`, `unmatched`, `failed` integer totals, summed from the part rows when the run is read |
| `error` | string | Run-level error, empty when none |
| `created_at` | string | RFC 3339 UTC |
| `started_at` | string or null | RFC 3339 UTC |
| `finished_at` | string or null | RFC 3339 UTC |
| `undone_at` | string or null | RFC 3339 UTC |
| `download_missing` | boolean | Kept for Phase 10 |
| `stopped_at` | string or null | Set by Phase 11 |

`ImportPartView` fields are `part` string, `state` string, `total` integer, `imported` integer, `skipped` integer, `unmatched` integer, `failed` integer, `undated` integer and `error` string. Timestamps in the database are converted to RFC 3339 strings with `null` for empty values.

Error rules:
- `POST /runs`: 400 for bad JSON, unknown source, or no selected part. 403 for `mayUseTrakt` false. 409 when watch history is off, the source is not signed in, or the owner client id is missing. 503 when the queue is nil or enqueue fails. On enqueue failure the run is marked `failed` with the error.
- `GET /runs/{id}`: 400 for a non-positive or non-integer id. 403 for `mayUseTrakt` false. 404 when the run is absent or belongs to another person.
- `POST /runs/{id}/undo`: 400 for a bad id. 403 for `mayUseTrakt` false. 404 for another person's run. 409 when the run is `queued` or `running`. 200 when the run is already `undone` without calling owner delete functions again. 200 with the updated run after a successful first Undo. Owner delete errors return 500 and leave the run not `undone` so a retry is safe.

### Job Processing
`import_job.go` handles source reading in `readSimkl(ctx, run)` and `readTrakt(ctx, run)`. Page size is 100 items. Trakt pages add `page` and `limit=100` and stop on a short page, a repeated first key, or after 100 pages. Simkl keeps one read per kind with `extended=full`, so each item has its title and year. Simkl ratings and lists use the reads named in `010/preview-api`. A source read error marks the affected part `failed` and the other parts go on. Owner write errors count failed items.

A Trakt watched show without seasons gets one read of `/shows/{ref}/progress/watched?specials=true`, as `mediaservers/trakt_watch.go:130-160` does. A 404 skips the show. A 429 waits as `TraktAuth.Read` says and tries once more.

A Watchlist item with a TMDB id and no live Library title goes to `SaveImportMissing` only when it is not watched. The job asks `missingWatchlist` of `010/preview-api`, after the plays are written, with the stored plays and the source history. It reads that history for this check also when the movies or episodes part is off.

Undo order is ratings, Watchlist items, lists then plays. The list step deletes the run's personal list items first and then deletes a list row with the run's `import_run_id` only when it has no items left. Each call passes the run's `user_id` and `id`. All four run in one `store.Write` transaction, which the three delete functions of this phase take as `tx` and `DeleteRatingsByImport` as its `RatingDB`, so a hook that a later phase adds to a list delete runs in the same transaction. After all four succeed, store sets `state = 'undone'` and `undone_at = now`. The job's writes never call any Search, grab, add-to-Library or Request function. Tests guard that with a fake that fails the test if such a call happens. The job ends the run `done` when at least one part succeeded, including when another part failed, and `failed` when no part succeeded. The list and Watchlist deletes move the remaining rows up in the same transaction, so positions stay 1 to n (`009/list-items-api`).

### How a Run Ends
The handler leaves no run `queued` or `running` behind, because such a run blocks the next one.
- When `r.Stopping()` is true (`core/jobs/jobs.go:265`), the app is shutting down. It returns the error and leaves the run `running`. The queue runs it again at the next start.
- Any other error, a panic or a cancel from the Jobs page ends the run `failed` with a plain line in `error`, written with `context.WithoutCancel`. The returned error answers `Final() true`, so the queue does not retry a run the person already sees as failed.

### Message Files
No screen and no message key. Every line the server sends (route errors, part errors, run errors and the two done messages) goes into `messages/en/server-lines.json` with `node scripts/server-words.mjs`, or the i18n tests fail. The bell words for the `history_import` message come with `006-full-guided-page`. The page words and message keys belong to `specs/010-f05-import-history/006-full-guided-page`.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `control`: `POST /api/v1/my/import/runs`. Why: it runs an import, which the Control group names.
- `see`: `GET /api/v1/my/import/runs/{id}`. Why: it only reads.
- `delete`: `POST /api/v1/my/import/runs/{id}/undo`. Why: it takes imported rows away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/import/runs`, `POST /api/v1/my/import/runs/{id}/undo`. Add one line for each of these to the `overrides` map in that file.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the Phase 2 handlers and Phase 4 store exist and reads the owner function contracts. Implementation adds routes, handlers, job registration, source readers, owner calls and docs. Verification runs the focused tests, package tests, accounts scope test, command tests and structure check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Fake Simkl and Trakt HTTP servers return two pages of watched movies and episodes, a `plantowatch` list, a personal list and ratings. They also cover a show without seasons, an item without a date and an item without a TMDB id. Tests use a temporary SQLite store and call the handlers and job directly.

`import_preview_test.go` covers the shared `ImportData` type and the shared preview gate helper in addition to the Phase 2 preview cases.

Test cases in `import_job_test.go`:
- Start returns 201, a run row and one queued job. Missing switches return 400. Watch history off returns 409. Kid, restricted, plugin and page viewer return 403.
- Status returns the caller's run with seven parts in order. Another person gets 404.
- Job writes each part through a fake owner adapter with the run id. A second run skips existing rows.
- Fake source fails on page 2. Page 1 rows stay. Part state is `failed`. Run state is `done` when another part succeeds and `failed` when none does.
- Person disabled, `PermAsk` removed, Kid limit added or watch history turned off mid-run stops before the next write.
- Undo removes only rows with the run id. Pre-existing rows stay. Second Undo returns 200 without new deletes. Undo on a running run returns 409.
- No fake add, search, download or Request function is called.
- `title_id` is set at insert, the four key cases hold, the unwatched missing titles are saved once, a watched one is not, one message is written, and watch history off does not stop a `sofa_time` run.

Required commands:
- `(go test ./app/backend/internal/requests -run 'TestImportJob|TestImportUndo')` prints `ok`.
- `(go test ./app/backend/internal/mediaservers -run TestImportPlays)` prints `ok`.
- `(go test ./app/backend/internal/requests/...)` prints `ok`.
- `(go test ./app/backend/internal/accounts/...)` prints `ok`.
- `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok`.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok`.
- `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- `(go test ./app/backend/cmd/holyarrs -run TestEveryJobKindHasAPool)` prints `ok`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Go 1.27.5 and its standard library. Existing internal packages `core/database`, `core/jobs`, `core/webserver`, `accounts`, `metadata`, `mediafiles`, `mediaservers`, `requests`. No new Go package and no new frontend dependency.

Phase 5 depends on the folders and owner contracts named in `spec.md`. It also depends on `specs/010-f05-import-history/002-preview-api` for `OutsideListHandlers.MyImportRoutes` and on `specs/010-f05-import-history/004-import-run-ledger` for the tables and store. It adds the play and list import functions in new files in the packages that own those tables and uses the rating functions of `specs/012-f07-personal-ratings/002-ratings-table-store` as they are. `registerHistoryImport` takes the store and the `TraktAuth` and `SimklAuth` values from the `OutsideLists` it gets.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the job writes rows that Undo cannot remove, a permission check fails in tests, or a regression appears in the Requests routes after the route registration change.

Rollback: revert the single Phase 5 commit with `git revert <sha>`. Then check that the call in `main.go` and `wire_history_import.go` are gone, remove the three route entries from `accounts/scopes_import.go`, `accounts/plugin_scopes.json` and `core/parts/table_fork.go`, and regenerate `openapi.json`, the route snapshot and `docs/dev/api-routes.md` with the commands in Section 1. Because Undo is idempotent, any completed run can be undone before or after the revert by calling the owner delete-by-import functions with the run id. The ledger tables from Phase 4 stay and need no schema rollback. Rows in other features are not dropped by the revert.
<!-- /ANCHOR:rollback -->
---
