---
title: "Implementation Plan: Play dates and month history API"
description: "Add date edit and month read routes plus a season batch add, extend the store and merge helpers, register permissions and part owner rows, and regenerate OpenAPI, route snapshot and API route docs."
trigger_phrases:
  - "play dates and month api plan"
  - "change play date plan"
  - "phase 7 watched history plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Play dates and month history API

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` ServeMux and SQLite |
| **Framework** | HolyArrs backend packages `mediaservers`, `accounts`, `core/parts` and `core/database` |
| **Storage** | `holyarrs.db` with `user_plays` and `user_unwatched` from phase 3 and indexes from phase 5 |
| **Testing** | `go test` package tests, OpenAPI test, structure check and apidoc test |

### Overview
Add `PUT /api/v1/my/plays/{id}` and `GET /api/v1/my/plays`, extend `POST /api/v1/my/plays` with an optional date and a season list, and extend `plays_merge.go` for a month read. Register both routes in `scopes_plays.go`, `core/parts/table_fork.go` and `accounts/plugin_scopes.json`, then regenerate `openapi.json`, the route table snapshot and `docs/dev/api-routes.md`. The month read is the phase 5 `mergeMonthPlays` over a half-open UTC range. Prove the work with the mediaservers tests, the OpenAPI and hidden route tests, the structure check and the apidoc test.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/backend/internal/mediaservers/routes_plays.go && test -f app/backend/internal/mediaservers/plays_merge.go && echo ok` prints `ok`
- [ ] `ls app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql >/dev/null && rg -q 'fork_watch_state_account_at' app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql && echo ok` prints `ok`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/mediaservers/...)` prints `ok` and exits 0
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok` and exits 0
- [ ] `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok` and exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0
- [ ] `(go test ./app/backend/tools/apidoc/...)` prints `ok` and exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Route handler and store with a shared merge helper

### Key Components
- **`routes_plays.go`**: Adds `parsePlayTime(raw string, now time.Time) (time.Time, error)` with the 5 minute future rule. Adds the `PUT /api/v1/my/plays/{id}` handler and the `GET /api/v1/my/plays` handler, and extends the `POST /api/v1/my/plays` handler to accept `watched_at` and the `episodes` list beside the phase 4 single `season` and `episode` fields. It keeps the phase 4 201 answer fields `ids`, `title_id` and `watched_at`, with one id per row. The route registration function from phase 4 gains both new routes, so `routes.go` does not change.
- **`store_plays.go`**: Adds `updateOwnPlay(ctx, s, userID, playID, at)` and `addOwnPlays(ctx, s, userID, rows)` in one transaction. It reuses the phase 5 lookups `titleOwnPlays`, `monthOwnPlays` and `hiddenBeforeFor` as the single read path for the merge and defines no second `monthOwnPlays`.
- **`plays_merge.go`**: Reuses the phase 5 `monthEntry` type, `monthOwnPlays` lookup and `mergeMonthPlays(ctx, q, userID, from, to, kind)` and extends the month branch with the entry fields in the table below. It adds no exported read: the route calls `mergeMonthPlays` over the half-open UTC range. It reuses the phase 5 hidden rule, 24 hour dedupe, source collapse and local display mapping. Synced rows need a title row and a non-NULL `last_watched_at`, and a removed title reports `title_id` 0. No second `monthEntry` type or `monthOwnPlays` is declared. This file does not read `plex_playbacks`. Feature 9 phase `014/month-read-api` reads exact-day rows under `shared-decisions.md` section 6 item 33 and uses the same join rule.
- **`accounts/scopes_plays.go`**: `init()` adds `RoutePerms["PUT /api/v1/my/plays/{id}"] = webserver.NeedSignedIn`, `RoutePerms["GET /api/v1/my/plays"] = webserver.NeedSignedIn` and `ReadRoutes["GET /api/v1/my/plays"] = true`. Write scope for the PUT comes from `RouteScope` on the method. No entry goes in `RouteScopes`.
- **`core/parts/table_fork.go`**: Extends the phase 4 `init()` file with `"PUT /api/v1/my/plays/{id}": Media` and `"GET /api/v1/my/plays": Media` in `routeOwners`, so `core/parts/table.go` stays at 800 lines.
- **`accounts/plugin_scopes.json`**: Adds both routes to `closed` beside the four phase 4 play routes.
- **Generated files**: `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md` are rewritten by the repo tools, then hand described where the tool leaves a summary empty.

### Data Flow
The handler reads `userID` from `webserver.From(r.Context())`. `PUT` loads the own row by id and user, validates the date, writes `watched_at` with `database.FormatTime` and returns the stored time. `POST` validates the date and either single `season` and `episode` or every item of `episodes`, then writes all own rows in one transaction and returns `ids` in request order, `title_id` and `watched_at`. Without `watched_at` each item of `episodes` follows the two minute guard of `006/personal-plays-api` in the same transaction (shared decision 89): an item with a play adds nothing, and `ids` carries the id that exists. So an Undo of a second equal post also removes the plays of the first. `GET` parses `YYYY-MM` in the zone `tz` into the UTC range `[from, next)`, calls `mergeMonthPlays(ctx, q, userID, from, to, kind)`, which loads own plays from `from` minus 24 hours to `to` and synced rows in `[from, to)` for the person's accounts, Trakt user and Simkl user, applies hidden, dedupe and collapse rules in its month branch, filters by the caller's `metadata.View`, maps display numbers with the local `mediafiles.Item.Numbers` helper, sorts and writes the entries. No table is written by the GET.

### Tables and Existing Columns

This phase defines no table and no migration. The exact table definitions belong to `../003-plays-and-hidden-tables/`. The columns this phase reads or writes are the phase 3 columns:

| Table | Columns used | Owner |
|---|---|---|
| `user_plays` | `id`, `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode`, `title_id`, `watched_at` | `../003-plays-and-hidden-tables/` |
| `user_unwatched` | `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode`, `title_id`, `hidden_before` | `../003-plays-and-hidden-tables/` |
| `watch_state` | `media_server_id`, `account_key`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | HolyArrs 1.4.26 main schema |
| `trakt_watch_state` | `user_id`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | HolyArrs 1.4.26 main schema |
| `simkl_watch_state` | `user_id`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | HolyArrs 1.4.26 main schema |

`user_plays` has no `watch_ms` column. Month entries carry no `watch_ms` field. Hours are worked out from Library runtime by feature 9 and marked as an estimate, as `shared-decisions.md` section 6 item 7 says.

### Routes, Permissions and Fields

| Method and path | Permission | Scope | Part owner | Assurance | Kid rule |
|---|---|---|---|---|---|
| `PUT /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own row only. A Library title outside the caller's `metadata.View` answers 404. A Kid cannot change a non-Library row. |
| `GET /api/v1/my/plays` | `webserver.NeedSignedIn` | `read` | `parts.Media` | `false` | Own person only. Each entry of a Library title is checked with `metadata.View.Allows(kind, rating)`. A Kid sees no non-Library entry (phase 4 access rule). |
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Extended from phase 4. A Kid cannot add a non-Library play or a Library title outside the view. |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Unchanged from phase 4. |
| `PUT /api/v1/my/unwatched` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Unchanged from phase 4. |

`PUT /api/v1/my/plays/{id}` request and answer:

| Field | Location | Type | Rule |
|---|---|---|---|
| `id` | path | int64 | Own play id, bad id answers 400, missing or another person's id answers 404 |
| `watched_at` | body | string | Required RFC 3339 time. Stored in UTC `database.TimeLayout`. More than 5 minutes ahead of server now answers 400 |
| `id` | answer | int64 | The updated play id |
| `watched_at` | answer | string | Stored UTC time in `database.TimeLayout` |

`POST /api/v1/my/plays` request and answer, extended from phase 4:

| Field | Location | Type | Rule |
|---|---|---|---|
| `kind` | body | string | `movie` or `show` |
| `tmdb_id` | body | string | Key when it is a TMDB title. One of `tmdb_id` and `ref` must be set |
| `ref` | body | string | Key such as `tvmaze:82` when there is no TMDB id |
| `season` | body | int, optional | Phase 4 single play. Movie must be 0. Show must be 0 or more. Send with `episode` and without `episodes` |
| `episode` | body | int, optional | Phase 4 single play. Movie must be 0. Show must be 1 or more. Send with `season` and without `episodes` |
| `episodes` | body | array, optional | Show: non-empty list of `{ season: int, episode: int }` with `season >= 0`, `episode > 0`, no duplicate key. Send alone, not with `season` and `episode`. Movie: omitted or empty |
| `watched_at` | body | string, optional | Empty or omitted means now. RFC 3339 otherwise with the 5 minute future rule |
| `import_run_id` | body | int64, optional | As in phase 4: only a run of the signed-in person, else 400. It counts for every row of the request |
| `ids` | answer | int64 array | One created play id per row in request order, one id for a single play or movie |
| `title_id` | answer | int64 or null | Linked non-removed Library title id for every row |
| `watched_at` | answer | string | Stored UTC time in `database.TimeLayout` for every row |

The request has no `title_id` field. The title is resolved from `tmdb_id` or `ref`.

`GET /api/v1/my/plays` request and answer:

| Field | Location | Type | Rule |
|---|---|---|---|
| `month` | query | string | Required `YYYY-MM` in the zone `tz`, missing or malformed answers 400 |
| `tz` | query | string, optional | IANA zone name of the viewer, empty means `UTC`, unknown answers 400 |
| `kind` | query | string, optional | `movie`, `show` or empty for both, anything else answers 400 |
| `month` | answer | string | Echo of the requested month |
| `kind` | answer | string | Echo of the requested kind or empty |
| `entries` | answer | array | Sorted by `watched_at` descending, then own `id` descending, synced-only uses id `0` |

Each `entries` item:

| Field | Type | Rule |
|---|---|---|
| `id` | int64, omitted | Own play id. Omitted for a synced-only entry |
| `kind` | string | `movie` or `show` |
| `tmdb_id` | string | TMDB id or empty |
| `ref` | string | `ref` key or empty |
| `title_id` | int64 | Active Library title id or `0` |
| `name` | string | Title name when known, else empty |
| `year` | int | Title year or `0` |
| `season` | int | Stored TMDB or source season, `0` for a movie |
| `episode` | int | Stored TMDB or source episode, `0` for a movie |
| `display_season` | int | Display season in the chosen order |
| `display_episode` | int | Display episode in the chosen order |
| `episode_name` | string, omitted | Episode name when known |
| `watched_at` | string | UTC in `database.TimeLayout` |
| `source` | string | `own`, `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt` or `simkl` |
| `own` | bool | True when the entry holds an own play |
| `synced` | bool | True when a synced play is counted in the entry, also when own wins |
| `rewatch` | bool | True when an earlier own play of the key exists, or the synced row's `plays` count is above 1 |
| `import_run_id` | int64, omitted | Set on an own entry that came from an import |
| `release_date` | string, omitted | `YYYY-MM-DD` release or air date when the date sheet can offer it |

### Other Contracts

| Area | Value |
|---|---|
| Components | None. No Svelte component or screen changes. |
| Message files | None. No file under `app/frontend/src/lib/core/i18n/messages/` changes. |
| Design system | None. This phase adds no screen or shared UI rule. |
| Code skill | Update `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` only when the shared date rule or scope choice changes. |
| New packages | None. |

### Validation and Month Rules

- `parsePlayTime` trims nothing and accepts RFC 3339 with offset. It converts to UTC and rejects `t.After(now.Add(5 * time.Minute))` with 400. The error text is `watched_at must be an RFC 3339 time, not in the future`, matching `putWatched` in `routes_watched_local.go:35-37`.
- `PUT` rejects an empty `watched_at`. `POST` treats empty or omitted as now.
- `POST` accepts either single `season` and `episode` or a non-empty `episodes` list, never both. It rejects an empty episode list, a non-positive episode, a negative season, a duplicate episode key and more than 200 episodes in one request.
- A movie row has season `0` and episode `0`.
- `kind=show` selects `kind = 'episode'` in the three synced tables, which never say `show` (phase 5).
- `rewatch` needs plays from before the month. One query over the keys of the month's entries finds the oldest own play of each key. No query per entry.
- `name`, `year` and the rating for the access rule come from one query over the `title_id` values and removed titles of the month, not one per entry.
- Month `YYYY-MM` parses with `time.ParseInLocation("2006-01", month, loc)`, where `loc` comes from `time.LoadLocation(tz)`. A `tz` of `Local` is refused with 400, because Go reads it as the zone of the server. It uses `[from, from.AddDate(0, 1, 0))` turned to UTC. The half-open range matches the fixed-width `database.TimeLayout` text order.
- The month branch of `mergeMonthPlays(ctx, q, userID, from, to, kind)` loads own plays through `monthOwnPlays` from `from - 24h` to `to`. An own play before `from` only acts as a dedupe partner and is not returned. The route parses `month` to `from` and `to`.
- A synced row needs a non-NULL `last_watched_at` inside `[from, to)` and a title row. A removed title keeps its own and synced entries with `title_id` `0`, keyed from `titles.source_ids`. The owner also gets Kodi rows.
- `plex_playbacks` is not read here. Feature 9 phase `014/month-read-api` reads exact-day play rows for the person's linked accounts when playback monitoring is on, uses the last watched date when monitoring is off, and applies this phase's 24 hour own-wins dedupe rule, as `shared-decisions.md` section 6 item 33 says.
- Hidden synced rows are left out. A synced row is hidden when `hidden_before >= last_watched_at`.
- Own and synced rows of one key within 24 hours count once with own winning. A synced row joins the closest own row when several own rows exist. Own rewatch rows stay separate. Display numbers use the phase 5 local `mediafiles.Item.Numbers` helper, not `shows.EpisodeView`.
- Synced rows of one key collapse to the newest row with source order `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt`, `simkl` as tie break.
- Access filter: every entry goes through `playAllowed` of phase 4. A Library title needs `view.Allows(kind, rating)`. An entry with `title_id` `0` is dropped for a Kid (`view.Max != ""`) and for a hidden kind (`view.Hides(kind)`), never just because `view.Limited()` is true. On writes, the same check answers 404.

### Generated Files and Commands

| File | Command or edit |
|---|---|
| `cmd/holyarrs/openapi.json` | Run `(go generate ./app/backend/cmd/holyarrs)`, then fill the summaries, request bodies and answers for the two new routes and the POST extension |
| `tools/structurecheck/testdata/route-table.txt` | Run `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)` |
| `docs/dev/api-routes.md` | Run `(go run ./app/backend/tools/apidoc)` |

Expected route table lines:

```text
GET /api/v1/my/plays auth=signed_in scope=read assurance=false part=media
PUT /api/v1/my/plays/{id} auth=signed_in scope=write assurance=false part=media
```

### Upstream Files Edited and Release-Move Conflicts

Upstream HolyArrs 1.4.26 files edited by this phase:
- `app/backend/internal/accounts/plugin_scopes.json`
- `app/backend/cmd/holyarrs/openapi.json`
- `app/backend/tools/structurecheck/testdata/route-table.txt`
- `docs/dev/api-routes.md`

`routes_plays.go`, `routes_plays_test.go`, `store_plays.go`, `store_plays_test.go`, `plays_merge.go`, `plays_merge_test.go`, `accounts/scopes_plays.go` and `core/parts/table_fork.go` are fork files from phases 3, 4 and 5, so upstream does not carry them. `core/parts/table.go` stays at its 800-line cap and is not edited.

On a move to a newer release, `fork/repin.sh` aborts with the conflicting shared files when HolyArrs changed the same lines (`fork/repin.sh:42-46`). Reopen the new upstream copy of `plugin_scopes.json` and reapply the two closed-list rows. Keep the two `routeOwners` rows in the fork file `core/parts/table_fork.go`. For the three generated files, take either side and rerun the three commands above so the generated text matches the merged code. If upstream added a route with one of our paths, keep the single handler from our `routes_plays.go`, check its permission and scope against `accounts.RoutePerms`, and update the OpenAPI description by hand. Rerun the mediaservers tests, the OpenAPI and hidden route tests, the structure check and the apidoc test before finishing the rebase.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `add`: `PUT /api/v1/my/plays/{id}`. Why: marking, rating or list work, which must never fall into Settings.
- `see`: `GET /api/v1/my/plays`. Why: it only reads.

The path rules of `ai/mcpkeys/groups.go` would give another group for `PUT /api/v1/my/plays/{id}`. Add one line for each of these to the `overrides` map in that file.
### Oldest Date

`parsePlayTime` also refuses a time before `1899-12-31T00:00:00Z`. The client floor is 1 January 1900 (`EARLIEST_PLAY_DAY` of phase 8). The error text of `POST` and `PUT` is `watched_at must be an RFC 3339 time from 1900 on, not in the future`. Build the client copy of server lines again with `node app/frontend/scripts/server-words.mjs`. `hidden_before` has no floor, because an Undo writes 1970 there. Import functions do not call `parsePlayTime`.

### Plays Without a Date

- `PUT` takes either `watched_at` or `date_unknown: true`. Neither or both answer 400. The answer gives `watched_at` `""` for the second.
- `GET /api/v1/my/plays?month=none` answers the plays without a date: own rows with `watched_at = ''`, and no synced row. `month` in the answer is `none`. `tz` is not used. `kind` and the access rule hold as for a month.
- Entries of `month=none` sort by `name` without case, then `season`, `episode` and `id`. `watched_at` is `""`.
- A dated month never holds such a play, except where a synced row of that month takes it (phase 5).
- Every answer of the route has `undated`, an integer: the number of entries `month=none` would give with the same `kind`. An undated play that a synced row took is not counted and not listed there.
- `rewatch` is true when another play of the key sorts before the row by `watched_at`, then `id`. A play without a date sorts before every dated one.

### HolyArrs CLI

Both routes work through the general `api` command, because people use them rarely from a terminal. The reference names `date_unknown` on the writes and `month=none` with its `undated` count. `GET` is read at once, and `PUT` follows the group that `route-groups.txt` gives it. The routes need their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. `005/route-places-check` defines the file and `005/fork-feature-commands` the recipe.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 4 and 5 files exist and the new routes are absent from the route table. Implementation extends the store, merge helper and routes, then adds permissions, part owner rows and tests. It regenerates the OpenAPI, route table and API route docs. Verification runs the package tests, the OpenAPI tests, the structure check, the apidoc test and vet.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository with the command shown.

| Command | Expected output |
|---|---|
| `(go test ./app/backend/internal/mediaservers/...)` | `ok` for `mediaservers` and exit 0 |
| `(go test ./app/backend/internal/mediaservers -run 'TestUpdatePlayDate|TestAddSeasonPlays|TestMonthPlays|TestMergeMonth' -count=1)` | `ok` for `mediaservers` and exit 0 |
| `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` | `ok` for the command package and exit 0 |
| `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` | `ok` for `accounts` and exit 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | `ok` for `structurecheck` and exit 0 |
| `(go test ./app/backend/tools/apidoc/...)` | `ok` for `apidoc` and exit 0 |
| `(go vet ./app/backend/internal/mediaservers/... ./app/backend/cmd/holyarrs)` | No output and exit 0 |

Tests use `newWorld`, `mineWorld`, `watchTitles`, `watchOn` and `seen` in the `mediaservers` test package. Route tests call the registered play route function with a signed-in caller in the request context. New cases cover RFC 3339 with offset, missing and malformed date, a time 5 minutes ahead and 6 minutes ahead, a single play using `season` and `episode`, a whole season with one transaction, answer `ids`, `title_id` and `watched_at`, a duplicate key, an empty list, both single and list sent at once, a month range through `mergeMonthPlays`, an own play 12 hours before the month start, a hidden synced row, a later synced play, a rewatch, a display number remap, a removed title, a month edge in a zone west and east of UTC, a `rewatch` entry, a second person and a Kid with a named age limit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

The Go 1.27.5 toolchain, the existing SQLite driver and the repo tools `apidoc` and `structurecheck`. No new package is added. The phase depends on `../003-plays-and-hidden-tables/` for both tables, on `../004-personal-plays-api/` for the route and scope files, on `../005-synced-join-and-dedupe/` for the merge helper and fork indexes, and on `specs/001-holyarrs-code-skill/` only for the conditional backend rule pointer.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a date edit loses the stored date, the season add leaves a partial season, the month read shows another person's or a hidden synced play, a Kid sees a disallowed title, or OpenAPI and structure checks fail. Revert the phase commit or commits with `git revert <commit>`.

All code changes revert with the commit. This phase adds no table and no migration, so there is no schema rollback and no data row to restore. If a bad date was saved through a test or a quick check, fix it with the phase 4 delete route or a direct `watched_at` update. The generated `openapi.json`, route-table snapshot and `api-routes.md` revert with that commit, and a code skill edit reverts with the same commit. Phase 6 still works after rollback because its tick routes come from phase 4 and 5.
<!-- /ANCHOR:rollback -->

---
