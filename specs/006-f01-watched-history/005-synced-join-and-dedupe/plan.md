---
title: "Implementation Plan: Synced join and dedupe"
description: "Merge own plays with Plex, Jellyfin, Emby, Silo, Kodi, Trakt and Simkl plays through one helper, extend the watched answers, keep own plays visible when watch history is off, and add person-scoped hidden checks plus three fork indexes."
trigger_phrases:
  - "synced join and dedupe plan"
  - "personal plays merge plan"
  - "phase 5 watched history plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Synced join and dedupe

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` ServeMux and SQLite |
| **Framework** | HolyArrs backend packages `mediaservers`, `accounts`, `mediafiles`, `metadata` and `core/database` |
| **Storage** | `holyarrs.db` with `user_plays` and `user_unwatched` from phase 3, plus the existing synced watch tables |
| **Testing** | `go test` package tests and `go test -tags structure ./app/backend/tools/structurecheck` |

### Overview
Add one merge helper in `plays_merge.go` that reads own plays, hidden rows and synced rows for one signed-in person, applies the join rules, and returns merged plays for the title state route and the watched counts. Move personal reads ahead of the `WatchHistoryOn` early returns in `watched_mine.go` and `store_watched_when.go`, add person-scoped `playedSinceBy`, and add three fork indexes on the synced watch tables. Prove the work with the `mediaservers` and `database` Go tests.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/backend/internal/mediaservers/store_plays.go && test -f app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`
- [ ] `ls app/backend/internal/core/database/migrations/fork` lists the fork series from phases 2 and 3

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` prints `ok` for both packages and exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Handler and store with one merge helper

### Key Components
- **`plays_merge.go`**: New file with the join rules. It exports `MergeListPlays(ctx context.Context, q database.Lister, userID int64, keys []PlayKey) (map[PlayKey]MergedTitle, error)` for other packages such as `requests`. `keys` are title keys with `Kind`, `TMDBID` and `Ref` (`Season` and `Episode` are zero). Exported `MergedTitle` holds `InLibrary bool`, `TitleID int64` and `Episodes []MergedEpisode`. Exported `MergedEpisode` holds the `PlayKey`, display and raw numbers, `WatchedAt time.Time`, `Source`, `Own`, `Synced`, `Hidden` and `PlayID int64`. It batches the same join, hidden, dedupe and display rules and works when watch history is off. The file also exports `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` for topics 008, 012, 013, 014 and 015, with exported `ProfilePlay` fields `Kind`, `TMDBID`, `Ref`, `Season`, `Episode`, `WatchedAt time.Time`, `Own bool`, `Imported bool` (true when `import_run_id` is not NULL), `Hidden bool` and `TitleID int64`. `title` is an optional title key (`Kind`, `TMDBID`, `Ref`): with it the reader reads only that title, so that a title page reads one title, and nil reads all. `Own` is true when the play was made in HolyArrs. `Season` and `Episode` are source numbers, not display numbers. `TitleID` is 0 for a title outside the Library or removed. A nil `loc` means UTC and never crashes (`shared-decisions.md` section 7 item 88). `from` and `to` bound `WatchedAt`, `from` included and `to` not, and a zero value is no bound. Own plays are read 24 hours past each bound, so dedupe works at the edges. With a bound set, a synced row without a date is left out. `WatchedAt` is returned in `loc`, UTC when nil. `ProfilePlays` is the one reader of everything a person watched: it takes no keys, collects the keys from `user_plays` and from the synced rows of the person (also rows whose title is `removed`, keyed from `titles.source_ids`), adds the Kodi rows for the owner and applies the same hidden and dedupe rules. It also exports `mergeTitlePlays(ctx, q, userID, kind, key)` for one internal title, `mergeMonthPlays(ctx, q, userID, from, to, kind)` for phase 7, `mergeCounts` for `WatchedBy`, `mergeLatest` for `WatchedWhen`, and the shared types `monthEntry`, `MergedTitle`, `MergedEpisode` and `mergedTitle`/`mergedEpisode` helpers. `monthEntry` has exported fields `ID`, `Kind`, `TMDBID`, `Ref`, `TitleID`, `Name`, `Year`, `Season`, `Episode`, `DisplaySeason`, `DisplayEpisode`, `EpisodeName`, `WatchedAt`, `Source`, `Own`, `Synced`, `Rewatch` and `ReleaseDate`, so phase 7 and feature 9 use one type. It also holds the mediaservers-local `displayNumbers(it mediafiles.Item)` helper. It does not own tables or SQL writes. `ProfilePlays` returns one row for each play that is left after the merge, never one row per title or key: a rewatch is a second row and its users count rows as plays (shared decision 98). `TestPlayMerge` has a case with two own plays of one movie more than 24 hours apart that returns two rows. `ProfilePlay` also has `Replayed bool` (shared decision 124): true when a synced row folded into the entry, from `watch_state` or `trakt_watch_state`, has `plays` of 2 or more. Own rows alone and Simkl rows leave it false. `008/dropped-and-rewatched-shows` reads it.
- **`store_plays.go`**: Owns the person-scoped reads `titleOwnPlays(ctx, q, userID, kind, key)`, `monthOwnPlays(ctx, q, userID, from, to, kind)` and `hiddenBeforeFor(ctx, q, userID, titleID, season, episode)` for phase 5 and 7. It reads and writes only `user_plays` and `user_unwatched`, whose columns and checks are owned by `../003-plays-and-hidden-tables/`. Phase 7 reuses `monthOwnPlays` and does not define it again.
- **`store_watched_local.go`**: Adds `playedSinceBy(ctx, q, userID, titleID, season, episode, at)` for personal hidden rows. It checks the person's linked server accounts from `accountsOf`, plus the Kodi account of every Kodi server for the owner, then `trakt_watch_state.user_id` and `simkl_watch_state.user_id`. Existing `playedSince` stays for owner `watched_local` marks and Kodi push.
- **`watched_mine.go`**: `WatchedBy` loads own plays before `WatchHistoryOn` and adds own counts for Library titles even when the switch is off. It no longer reads `watched_local`. It filters synced rows by the person's accounts and by `titles.state != 'removed'`, applies hidden rows and dedupe, and keeps the `MyWatched` JSON shape.
- **`store_watched_when.go`**: `WatchedWhen` loads own plays before the off switch, no longer reads `watched_local` and merges their latest dates with synced dates. The second answer still says whether a server account, Trakt or Simkl is linked.
- **`routes_plays.go`**: `GET /api/v1/my/watched/{kind}/{key}` calls `mergeTitlePlays` and writes the merged answer from phase 4 with the fields in the tables below. The other phase 4 handlers keep their contracts.
- **`routes_watched_local.go`**: After `setLocalWatched`, `putWatched` writes the same change to the owner's personal rows, keyed like the copy rule of phase 3 (a title with no usable key is skipped). `watched: true` adds a play at `last_played`, unless an own play of the key is already within 24 hours of it, because clients repeat this call. `watched: false` deletes the own plays of the key and saves a hidden row at the same time. No screen in this release calls the route (`rg -n '/watched' app/frontend/src` finds no `PUT`), so there is no Undo to offer.
- **`watch_history.go`**: Adds a short comment at `ReadWatchHistory` and `readWatchFirst` that the off switch guards synced reads only and never hides or deletes `user_plays`. The guards stay in place.
- **`<next>_watch_indexes.sql`**: New fork migration with three `CREATE INDEX IF NOT EXISTS` statements.

### Data Flow
The handler takes `userID` from `webserver.From(r.Context())`. `mergeTitlePlays` reads own rows through `titleOwnPlays`, reads one hidden row through `hiddenBeforeFor`, then reads synced rows for the person's `accountsOf` server accounts (plus the Kodi account of each Kodi server for the owner) and `trakt_watch_state.user_id` and `simkl_watch_state.user_id`. Synced tables hold `kind` `movie` or `episode` (migrations 0112, 0151 and 0195 check it). The readers turn `episode` into `show` on the way out and `show` into `episode` in the `WHERE`. Synced rows join through `title_id`. The history readers also join rows of a `removed` title through its `source_ids` key and report `title_id` 0. The helper hides synced rows with `hidden_before >= last_watched_at`, collapses synced rows of one key to the newest row with a fixed source tie break, and folds a synced row into the nearest own play of the same key within 24 hours. Own plays stay and are never hidden. The result maps stored TMDB or source numbers to display numbers with the local `displayNumbers` helper before JSON is written. The helper reads `mediafiles.Item.Numbers.AltSeason`, `AltEpisode`, `Season` and `Episode`. Specials and `outside_order` items keep raw numbers, otherwise alternate numbers win when present and positive. `mediaservers` never imports `shows`.

### Tables and Migration

No table is defined here. `user_plays` and `user_unwatched` belong to `../003-plays-and-hidden-tables/`. This phase adds indexes only, in its own fork series file.

| Index name | Table | Columns and type | Rule |
|---|---|---|---|
| `fork_watch_state_account_at` | `watch_state` | `(media_server_id, account_key, last_watched_at)` normal index | `CREATE INDEX IF NOT EXISTS` |
| `fork_trakt_watch_state_user_at` | `trakt_watch_state` | `(user_id, last_watched_at)` normal index | `CREATE INDEX IF NOT EXISTS` |
| `fork_simkl_watch_state_user_at` | `simkl_watch_state` | `(user_id, last_watched_at)` normal index | `CREATE INDEX IF NOT EXISTS` |

### Routes, Permissions and Fields

No route is added. The phase 4 routes keep their methods and paths.

| Method and path | Permission | Scope | Part owner | Assurance | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/my/watched` | `webserver.NeedSignedIn` | `read` | `parts.Media` | `false` | Filter synced titles to the caller's `metadata.View`. Own plays count only for allowed Library titles and never expose another person. |
| `GET /api/v1/my/watched/{kind}/{key}` | `webserver.NeedSignedIn` | `read` | `parts.Media` | `false` | A Library title outside the caller's view answers 404. A Kid sees no own or synced row of a non-Library title. |
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own person only. A Kid cannot mark a non-Library title or a Library title outside the view. |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own row only. A row the caller cannot see answers 404. |
| `PUT /api/v1/my/unwatched` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own hidden row only. A Kid cannot hide a non-Library title or a Library title outside the view. |

Request fields for `GET /api/v1/my/watched/{kind}/{key}`:

| Field | Location | Type | Rule |
|---|---|---|---|
| `kind` | path | string | `movie` or `show`, anything else answers 400 |
| `key` | path | string | TMDB id or URL-encoded `ref` such as `tvmaze:82` |
| `user_id` | query or body | absent | Never read. The person comes from the session only |

Answer fields for `GET /api/v1/my/watched/{kind}/{key}`:

| Field | Type | Rule |
|---|---|---|
| `kind` | string | `movie` or `show` |
| `key` | string | Echo of the requested key |
| `in_library` | bool | True when an active Library title matches the key |
| `title_id` | int64 | Library title id, `0` when not in the Library |
| `episodes` | array | One merged row per episode or movie key |
| `episodes[].season` | int | Display season in the show's chosen order |
| `episodes[].episode` | int | Display episode in the chosen order. Movie is `0` and `0` |
| `episodes[].tmdb_season` | int, omitted | TMDB or source season when it differs from the display season |
| `episodes[].tmdb_episode` | int, omitted | TMDB or source episode when it differs from the display episode |
| `episodes[].watched` | bool | True when an own or visible synced play counts |
| `episodes[].hidden` | bool | True when a hidden row suppresses a synced play and no play shows |
| `episodes[].last_watched_at` | string, omitted | UTC in `database.TimeLayout`, `""` when unknown |
| `episodes[].source` | string | `own`, `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt` or `simkl` |
| `episodes[].synced` | bool | True when a synced play is counted in this row, also when own wins |
| `episodes[].play_id` | int64, omitted | Latest own play id for this key, omitted when no own play exists |
| `episodes[].plays` | array, omitted | Every own play of this key, newest first, each `{id, watched_at, import_run_id}`, with `import_run_id` omitted when NULL. Undo uses it to bring back each date and origin |
| `episodes[].hidden_before` | string, omitted | The saved hidden time of this key, so an Undo can put it back |

Answer fields for `GET /api/v1/my/watched` stay as in 1.4.26: `enabled` bool, `linked` bool, `movies` int64 array and `shows` map of title id to map of season to count. Own plays now feed `movies` and `shows`. `enabled` stays false when the switch is off and `linked` still reports linked server, Trakt or Simkl history only.

### Other Contracts

| Area | Value |
|---|---|
| Components | None. No Svelte component or screen changes. |
| Message files | None. No file under `app/frontend/src/lib/core/i18n/messages/` changes. |
| Design system | None. This is a backend-only phase and adds no screen or shared UI rule. |
| Code skill | Update `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` only when the join or person-scoped query rule changes a shared rule. |
| New packages | None. |

### Dedupe and Hidden Rules

- An own play and a synced play of one key count once when the absolute gap of `watched_at` and `last_watched_at` is 24 hours or less. The own row wins and keeps its id, date and source. Feature 9 uses the same own-wins rule for exact-day `plex_playbacks` rows in `014/month-read-api`, as `shared-decisions.md` section 6 item 33 says.
- A synced row is hidden when a `user_unwatched` row of that person and key has `hidden_before >= last_watched_at`. A synced row with `last_watched_at` after `hidden_before` shows again. A synced row with NULL date is hidden only when `hidden_before` is set.
- An own play is never hidden by `user_unwatched`.
- Synced rows join `user_plays`, `user_unwatched` and each other through `title_id` plus season and episode. A removed title keeps its own and synced plays with `title_id` 0, and `GET /api/v1/my/watched` counts none of its synced rows.
- Synced rows of one key collapse to the newest row. A tie picks the first source in `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt`, `simkl` order.
- Episode keys in `user_plays` are TMDB or source numbers. Display numbers come from `mediafiles.Item.Numbers` in a mediaservers-local helper in `plays_merge.go`, never from `shows`: when `AltSeason` and `AltEpisode` are present and positive and differ, display uses them and raw numbers fill `TMDBSeason` and `TMDBEpisode`. An `outside_order` item and a special keep their raw numbers.

### Upstream Files Edited and Release-Move Conflicts

Upstream files from HolyArrs 1.4.26 that this phase edits:
- `app/backend/internal/mediaservers/watched_mine.go`
- `app/backend/internal/mediaservers/watched_mine_test.go`
- `app/backend/internal/mediaservers/store_watched_local.go`
- `app/backend/internal/mediaservers/store_watched_when.go`
- `app/backend/internal/mediaservers/watch_history.go`
- `app/backend/internal/mediaservers/routes_watched_local.go`

`plays_merge.go`, `plays_merge_test.go`, `<next>_watch_indexes.sql`, `store_plays.go` and `routes_plays.go` are fork files from phases 3 and 4, so upstream does not carry them and they do not conflict.

On a move to a newer release, `fork/repin.sh` replays our commits and aborts with the shared-file list when HolyArrs changed the same lines (`fork/repin.sh:42-46`). Solve a conflict by reopening the new upstream copy of each named file and reapplying the small hook: the own-play read before the off early return, the merge call in the handler, the `playedSinceBy` call, the personal row write in `routes_watched_local.go` and the short comment in `watch_history.go`. Keep the merge logic in `plays_merge.go` and the fork index file in the fork series. Fork numbers do not collide with main migration numbers. Run the two test commands again and refresh snapshots only if upstream changed the route table.
### Plays Without a Date

A play without a date has a zero `WatchedAt`. It comes from `user_plays.watched_at = ''`, or from a synced row whose `last_watched_at` is NULL.

- It counts as watched in every answer: title state, `WatchedBy`, `MergeListPlays` and an unbounded `ProfilePlays`.
- It is never the newest play. `last_watched_at` and `WatchedWhen` take dated plays only, and `last_watched_at` is omitted when there is none. `episodes[].plays` lists it last with `watched_at` `""`.
- With `from` or `to` set, `ProfilePlays` leaves it out, own or synced.
- One undated own play and one synced play of a key count once. This holds only when no dated own play is within 24 hours of the synced row. The row keeps the own id, `Own` and `source` `own`, and shows the synced date. Nothing is written. Each synced row takes at most one undated play, the oldest id first.
- In `mergeMonthPlays` a synced row of the month that takes an undated own play comes out with that play's `id` and `own: true`. The function reads the undated own plays of the month's synced keys in one query.
- `user_unwatched` never hides an own play, with or without a date.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 3 and 4 files exist and the fork series holds `*_user_plays.sql`. The index migration takes the first free fork number at build time, named `<next>_watch_indexes.sql`. Implementation adds the index migration, the merge helper, the person-scoped store helpers, the early-return hooks and the route answer, then adds tests. Verification runs the package tests, the database tests, vet and the structure check.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository with the command shown.

| Command | Expected output |
|---|---|
| `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` | `ok` for both packages and exit 0 |
| `(go test ./app/backend/internal/mediaservers -run 'TestPlayMerge|TestMyWatchedTitle|TestWatchedBy|TestWatchedWhen' -count=1)` | `ok` for `mediaservers` and exit 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | `ok` for `structurecheck` and exit 0 |
| `(go vet ./app/backend/internal/mediaservers/...)` | No output and exit 0 |

The tests use the existing `newWorld`, `mineWorld`, `watchTitles`, `watchOn` and `seen` helpers in `app/backend/internal/mediaservers`. New tables come from the fork migration series, so the package test database applies every fork migration file before the tests.

The new tests cover own plus synced dedupe at 24 hours and past it, hidden synced rows, a later synced play that shows again, an own play that is never hidden, a second person's later play, Trakt and Simkl rows, a removed title, watch history off with own plays, the exact title answer fields, an `AltSeason` and `AltEpisode` remap, an outside-order episode, a Kid caller above their limit, Kodi plays for the owner only, an owner mark that no longer overrides a removed or newer own play, and `ProfilePlays` for a synced-only show, a title outside the Library, both bounds, a zone, a nil zone, one title key, `Own`, and `TitleID` 0 for a removed title.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

The Go 1.27.5 toolchain and the existing SQLite driver in `app/backend`. No new package is added. The phase depends on `../003-plays-and-hidden-tables/` for both tables and their store, on `../004-personal-plays-api/` for the route file and scope file, and on `specs/001-holyarrs-code-skill/` only for the conditional backend rule pointer.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a merge shows a duplicate play, hides another person's synced play, drops an own play when watch history is off, or fails the two package test commands. Revert the phase commit or commits with `git revert <commit>`.

The code changes in `plays_merge.go`, the route hook and the store helpers revert with the commit. The fork index migration named `*_watch_indexes.sql` is additive and only creates indexes. If the database already applied it, the indexes can stay without harm or be dropped with `DROP INDEX IF EXISTS` in a new fork migration. `user_plays` and `user_unwatched` belong to phase 3 and are not dropped by this rollback. No route, screen or message file changes, so no UI rollback is needed.
<!-- /ANCHOR:rollback -->

---
