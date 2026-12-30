---
title: "Implementation Plan: Phase 8: up-next-own-marks"
description: "Read everything the signed-in person watched through the feature 1 reader before the watch history switch check in Up next, and prove the result with Go tests and structure checks."
trigger_phrases:
  - "up next own marks plan"
  - "up next own plays implementation"
  - "phase 8 up next own marks plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: up-next-own-marks

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite through `database.Store` and `database.Querier` |
| **Framework** | HolyArrs `mediaservers` and `library` backend modules |
| **Storage** | No direct read of play or watch tables. Everything watched comes from the feature 1 reader `ProfilePlays`. No table or migration change. |
| **Testing** | `go test`, `make test`, `go test -tags structure ./app/backend/tools/structurecheck` and the code skill checkers |

### Overview
`store_upnext.go` calls the feature 1 reader `ProfilePlays` for the signed-in person before it checks `WatchHistoryOn` and stops reading the watch tables itself. `routes_upnext.go` keeps the signed-in person from the session, stops returning an empty answer when own marks exist with history off and applies the Kid filter to every show in the answer. Go tests prove the next episode, counts, dates and filters, and two code skill references record the rule. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds), and `loc` and `title` nil.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls app/backend/internal/mediaservers/store_upnext.go app/backend/internal/mediaservers/routes_upnext.go` prints two paths.
- [ ] `ls app/backend/internal/mediaservers/store_plays.go app/backend/internal/mediaservers/plays_merge.go app/backend/internal/core/database/migrations/fork/*_user_plays.sql` prints three paths.
- [ ] `rg -n 'func WatchHistoryOn' app/backend/internal/mediaservers/store_watch.go` prints one line.
- [ ] `go test ./app/backend/internal/mediaservers/...` exits 0 after phase 002 and feature 1 phase 005.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `go test ./app/backend/internal/mediaservers/...` exits 0 and prints `ok` for the package.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] `make test` exits 0 within its 25 minute limit.
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One shared read before a switch check

### Key Components
- **`app/backend/internal/mediaservers/store_upnext.go`**: Owns the Up next read. It calls `ProfilePlays(ctx, q, userID, time.Time{}, time.Time{}, nil, nil)` from `plays_merge.go` with no time bounds (shared decision 69), keeps rows with `Kind` `show`, `Hidden` false, `TitleID` above 0 and `Season` above 0, keeps the latest `WatchedAt` per `(TitleID, Season, Episode)` and hands these watch keys to the existing `library` read helper for aired items, next episode and Slot state. It runs no SQL on the plays or watch tables. Display numbers come from the item numbers in `mediafiles` through the library helper, as `mediaservers` may not import `shows`.
- **`app/backend/internal/mediaservers/routes_upnext.go`**: Keeps the existing `GET /api/v1/my/up-next` handler. It takes the user id from `webserver.From(r.Context())`, calls the Up next read, filters titles with `accounts.KidMax(r)` and `h.AllowedTitleIDs` when the view is limited and writes the answer as JSON. It does not return early on `enabled: false`.
- **`app/backend/internal/library/upnext.go`**: Stays owned by `../002-up-next-backend/`. It selects aired Library episodes and main Slot state with `calendarState`. This phase calls it and does not add SQL to it unless 002 needs a merged watched set parameter that is not already there.
- **`app/backend/internal/mediaservers/store_upnext_test.go`**: Adds fixtures with the feature 1 tables and the existing `mineWorld` helpers from `watched_mine_test.go`.
- **`app/backend/internal/mediaservers/routes_upnext_test.go`**: Adds handler tests for the session person, Kids, history off and empty answers.
- **Code skill references**: `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` and `fork/sk-code--holyarrs/references/backend-modules-and-borders.md`.

### Data Flow
`GET /api/v1/my/up-next` enters `routes_upnext.go` with the signed-in person from the session. The handler calls the Up next read in `store_upnext.go`. The store calls `ProfilePlays`, keeps the show episodes of Library titles, reads `WatchHistoryOn` for the `enabled` field and the linked account and rows for `linked`, then asks the `library` helper for the next aired regular episode and main Slot state with display numbers from the item numbers in `mediafiles`. The route applies `KidMax` and `AllowedTitleIDs` to the shows and writes the answer. With history off the synced tables are empty and the own-mark rows still return.

### Data Contract

#### Tables Read and Not Defined Here

This phase defines no table, adds no column and runs no SQL on `user_plays`, `user_unwatched` or the watch tables. They belong to feature 1 and HolyArrs, and only `ProfilePlays` reads them. Fields used:

| `ProfilePlay` field | Use in this phase |
|---|---|
| `Kind` | Keep `show` |
| `TitleID` | Library show. 0 is skipped |
| `Season`, `Episode` | Raw numbers. Season 0 is skipped |
| `WatchedAt` | Watched date and `last_watched_at` |
| `Hidden` | True rows are skipped |

#### Route, Permission, Scope, Part Owner and Kid Rule

This phase adds no route and changes no permission, scope, part owner or answer field. It changes what the existing route returns.

| Item | Exact value |
|------|-------------|
| Route method and path | `GET /api/v1/my/up-next` registered in `mediaservers/routes.go` by `../002-up-next-backend/` |
| Handler | `routes_upnext.go`, signed-in person from `webserver.From(r.Context())`, never from query or body |
| Permission | `webserver.NeedSignedIn` in the new `accounts/scopes_upnext.go` `init()`, as `GET /api/v1/my/watched` at `scopes.go:112` |
| Scope | Read scope by the `ReadRoutes` entry in `accounts/scopes_upnext.go`, because a GET route missing there falls back to `ScopeAdmin` |
| Part owner | `Media` in the `core/parts/table_fork.go` `init()` route owners, beside `GET /api/v1/my/watched` at `table.go:525` |
| Owning module | `mediaservers` for the route and watch tables. `library` stays the owner of aired episode reads and Slot state. |
| Kid rule | `accounts.KidMax(r)` (`accounts/kid_max.go:14-24`) and `mediafiles.Handlers.AllowedTitleIDs` (`mediafiles/kid.go:365-380`) applied after the read, like `discover/calendar.go:113-129`. Kids see only allowed Library shows, including shows that come only from own marks. |
| Request fields | None. No body, no query parameter and no user id field. |
| Answer fields | `enabled` boolean, `linked` boolean, `days` number, `shows` array. Each show has `title_id` number, `tmdb_id` string optional, `ref` string optional, `name` string, `year` number or null, `poster` string, `next` object with `item_id` number, `season` number, `episode` number, `tmdb_season` number optional, `tmdb_episode` number optional, `name` string, `air_date` string, `state` string, `keep_up_to_date` boolean, `left` number, `watched` number, `total` number, `last_watched_at` string or null. `shows` is always an array, never null. |

`enabled` is `WatchHistoryOn` as `store_watch.go:26-28` defines it. With the switch off and own plays present, the answer has `enabled: false`, `linked: true` and rows in `shows`. `linked` is true when the person has a linked media server, Trakt or Simkl account or at least one play from the reader for a Library show. `days` is read by 005 and passed through unchanged.

#### Rules in the Store

1. Validate `userID` from the session. A zero id returns the empty answer with `enabled` from the switch and an empty `shows` array.
2. Call `ProfilePlays`. The reader applies the hidden rule, the 24 hour rule, the Kodi plays of the owner and the owner marks, also with the switch off (shared decision 45). This phase merges nothing.
3. Keep `show` rows with `Hidden` false, `TitleID` above 0 and `Season` above 0, and the latest `WatchedAt` per episode.
4. Feed those keys and dates into the 002 selection of the next aired regular episode, watched and left counts and `last_watched_at`. The show date is the latest play date on that show. A play without a date has a zero time: it counts as watched and is never the latest date (shared decision 123).
5. A show with no aired episode after the highest watched regular pair drops out, as 002 does. The library helper skips removed titles. Phase `../011-dropped-and-rewatched-shows/` then passes every play row, not only the latest per episode, so that a finished show returns while it is watched again (shared decision 107), and leaves dropped shows out (decision 106).
6. Set `linked` as 002 does, and also when step 3 kept any row.

#### Components and Messages

No Svelte component changes and no message file changes in this phase. The answer shape stays the one `../002-up-next-backend/` set, including `tmdb_id`, `ref`, `tmdb_season` and `tmdb_episode`, so the page and rows built in 003 to 007 need no new fields for this phase.

### Upstream Files Edited and Release-Move Conflicts

The only files edited in this phase are files created by our fork. `store_upnext.go`, `routes_upnext.go` and their tests come from `../002-up-next-backend/`. The two skill references live in `fork/sk-code--holyarrs/`. No file that exists in upstream 1.4.26 is edited.

On a move to a newer release, conflicts can still come from one place. If upstream adds a file named `store_upnext.go` or `routes_upnext.go`, keep the upstream file and move our file name or merge our function into the upstream route file, then keep the route registration in `routes.go` one line. A change to the watch tables is handled in feature 1's reader. Rebase our commit on top of the new release, keep the read-before-switch order, then run the test commands below and the structure check. Never return early on the switch before `ProfilePlays`. If feature 1 changes `ProfilePlays`, update the call in `store_upnext.go` in the same change and rerun both feature 1 and Up next tests.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the Up next files from 002 and the feature 1 tables, routes and reader exist. Implementation swaps the watch reads for `ProfilePlays`, the route Kid filter and the tests, and updates the two code skill references. Verification runs the own-mark tests, package tests, full `make test`, the structure check, the skill contract check and the citation checker.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces.

1. `go test ./app/backend/internal/mediaservers/...` exits 0 and covers REQ-001 to REQ-008 through `TestUpNextOwnPlayWithHistoryOn`, `TestUpNextOwnPlayWhenHistoryOff`, `TestUpNextHiddenRules`, `TestUpNextDedupeOwnAndSynced`, `TestUpNextOwnMarksKidAndRemoved`, `TestUpNextOwnPlayEpisodeOrder`, `TestUpNextOwnMarksPerPerson` and `TestUpNextOwnMarksLinkedFlag`.
2. `go test -tags structure ./app/backend/tools/structurecheck` exits 0. No new SQL joins `items` or `slots` in `mediaservers`.
3. `make test` exits 0 within 25 minutes.
4. `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.

Tests use the existing `mineWorld` and watch fixtures in `watched_mine_test.go` and add feature 1 rows directly in the test database. Each store test asserts the full answer shape, including the key and raw number fields, not just one field. Route tests use `httptest` and `webserver.From` context like `TestMyWatchedRouteIsTheCallersOwn` in `watched_mine_test.go:171`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `../002-up-next-backend/` for `store_upnext.go`, `routes_upnext.go`, the route registration, permission, scope, part owner and answer shape.
- `../005-split-days-setting/` for the saved `days` value returned in the answer.
- `../../006-f01-watched-history/002-fork-migration-series/` and `003-plays-and-hidden-tables/` for the fork series, `user_plays` and `user_unwatched`.
- `../../006-f01-watched-history/004-personal-plays-api/` and `005-synced-join-and-dedupe/` for the mark routes, `ProfilePlays`.
- `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` and `backend-modules-and-borders.md` for the skill updates.
- Go 1.27.5, SQLite through the existing store, and no new Go module, npm package or database change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: own marks do not appear with the switch off, an own mark advances the wrong episode, hidden or dedupe rules disagree with `GET /api/v1/my/watched`, or the Kid filter leaks an over-limit show. Revert the commits of this phase. This returns `store_upnext.go`, `routes_upnext.go`, their tests and the two skill references to the 002 watch table reads. No table, column, migration or route is added by this phase, so no data restore is needed. Rows in `user_plays` and `user_unwatched` stay untouched. If `../009-tick-moves-row/` already landed, revert that phase first so the Watch page does not expect own marks in Up next.
<!-- /ANCHOR:rollback -->

---
