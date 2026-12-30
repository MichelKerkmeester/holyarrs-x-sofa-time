---
title: "Feature Specification: Synced join and dedupe"
description: "Join personal plays with Plex, Jellyfin, Emby, Silo, Kodi, Trakt and Simkl plays by one set of rules, and keep personal marks readable when Read watch history is off."
trigger_phrases:
  - "synced join and dedupe"
  - "personal plays merge"
  - "watch history off own plays"
  - "phase 5 watched history"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Synced join and dedupe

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
| **Phase** | 5 of 10 |
| **Predecessor** | 004-personal-plays-api |
| **Successor** | 006-episode-tick |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` exits 0, and the merge answer fields match the names in `plan.md`. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Watched history specification.

**Scope Boundary**: Join own plays with synced plays by one rule set, extend the existing `/api/v1/my/watched` answers, export one reader of everything a person watched, move the owner's `watched_local` marks behind the personal tables, add person-scoped checks, and add optional fork indexes on the three synced watch tables. No new table, route, screen or message key.

**Dependencies**:
- `../003-plays-and-hidden-tables/` for `user_plays`, `user_unwatched` and their store helpers.
- `../004-personal-plays-api/` for `routes_plays.go`, `scopes_plays.go` and the minimal personal routes.
- `../001-research-watched-history/research/research.md` for the join rules and the phase cut.
- `specs/context/decisions/shared-decisions.md` for table ownership and route rules.

**Deliverables**:
- New `plays_merge.go` and `plays_merge_test.go`.
- Person-scoped merge in `watched_mine.go`, `store_watched_when.go`, `store_watched_local.go`, `store_plays.go` and `routes_plays.go`.
- New fork migration `<next>_watch_indexes.sql` at the first free fork number with three `IF NOT EXISTS` indexes.
- Shared `monthEntry` type, `monthOwnPlays` and `mergeMonthPlays(ctx, q, userID, from, to, kind)` for phase 7, the exported `MergeListPlays(ctx, q, userID, keys)` read for given titles, and the exported `ProfilePlays(ctx, q, userID, from, to, loc, title)` read of every watched title.
- Updated `routes_plays_test.go` for the new title answer and `routes_watched_local.go` so an owner mark also writes the personal tables.
- Updated tests in `watched_mine_test.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Today `WatchedBy` returns before reading anything when Read watch history is off (`app/backend/internal/mediaservers/watched_mine.go:31-34`). It reads only synced rows for linked accounts and returns counts per season, while `playedSince` checks every account on every server (`store_watched_local.go:73-77`). The phase 4 route `GET /api/v1/my/watched/{kind}/{key}` reads own plays alone, so an own mark and a server play of the same episode look like two plays or a missing play.

### Purpose
Merge own plays with server, Trakt and Simkl plays by one rule set, keep personal marks readable when watch history is off, and keep every joined key on its TMDB episode.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n "if !out.Enabled|eachTraktWatchedBy|eachSimklWatchedBy" app/backend/internal/mediaservers/watched_mine.go | head -3 && ls app/backend/internal/mediaservers/plays_merge.go 2>&1
32:	if !out.Enabled || userID == 0 {
47:	if err := eachTraktWatchedBy(ctx, q, userID, func(title int64, season, episode int) {
54:	if err := eachSimklWatchedBy(ctx, q, userID, func(title int64, season, episode int) {
ls: app/backend/internal/mediaservers/plays_merge.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create `plays_merge.go` with the join rules: synced rows join through `title_id`, hidden synced rows stay hidden up to `hidden_before`, a later synced play shows again, own plays are never hidden, and own plus synced plays of one key within 24 hours count once with the own play winning.
- Own the shared `monthEntry` type, `monthOwnPlays(ctx, q, userID, from, to, kind)` and `mergeMonthPlays(ctx, q, userID, from, to, kind)` once in phase 5, so phase 7 reuses them without defining them again.
- Export `MergeListPlays(ctx context.Context, q database.Lister, userID int64, keys []PlayKey) (map[PlayKey]MergedTitle, error)` with exported `MergedTitle` and `MergedEpisode` types in `plays_merge.go`, so `requests` can merge a viewer's plays for many list title keys in one call.
- Export `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` as the one reader of everything a person watched (`shared-decisions.md` section 7 item 45). It needs no title keys. It lists own and synced plays, with hidden rows applied, for titles in and out of the Library, with the Kodi plays for the owner. Topics 008, 012, 013, 014 and 015 use it and merge nothing themselves. `ProfilePlay` has exported fields `Kind`, `TMDBID`, `Ref`, `TitleID`, `Season`, `Episode`, `Own bool`, `WatchedAt time.Time`, `Imported bool` (true when `import_run_id` is not NULL) and `Hidden bool` (the key has only a hidden synced play and does not count). It works when watch history is off. `from` and `to` are bounds on `WatchedAt`, `from` included and `to` not. A zero value is no bound. With a bound set, a synced row without a date is left out. `WatchedAt` comes back in the zone `loc`, UTC when `loc` is nil (`shared-decisions.md` section 7 item 69). `title` is an optional title key (`Kind`, `TMDBID`, `Ref`): with it the reader reads only that title, so that a title page reads one title, and nil reads all. `Own` is true when the play was made in HolyArrs. `Season` and `Episode` are source numbers, not display numbers. `TitleID` is 0 for a title outside the Library or removed. A nil `loc` means UTC and never crashes (`shared-decisions.md` section 7 item 88).
- For the owner, add `watchAccount{server, kodiAccount}` for every Kodi server to the title, batch, month, full and `playedSinceBy` reads, because Kodi has no linked account (`watched_mine.go:60-77`).
- Stop reading `watched_local` in `WatchedBy` and `WatchedWhen`. Phase 3 copied those marks. `PUT /api/v1/titles/{id}/watched` also writes the same change to `user_plays` or `user_unwatched` of the owner, and `watched_local` stays for the Kodi push.
- Return every own play of an episode or movie in the title answer, with its `import_run_id`, so an Undo can bring each one back with its date and origin.
- Map display numbers inside `mediaservers` from `mediafiles.Item.Numbers`: `AltSeason`, `AltEpisode`, `Season` and `Episode`. The same rule as the show episode order: specials and outside-order items keep raw numbers, otherwise use the alternate numbers when present. `mediaservers` never imports `shows`.
- Read a person's own plays before the `WatchHistoryOn` early return in `WatchedBy`, `WatchedWhen` and the title state route.
- Return merged per-episode rows from `GET /api/v1/my/watched/{kind}/{key}` with date, source, hidden state, own play id and display numbers.
- Add person-scoped `playedSinceBy` so another person's server play does not clear a hidden row.
- Filter synced reads by the person's linked accounts, Trakt user and Simkl user in SQL, and add three optional fork indexes on the synced watch tables.
- Add tests for the join rules, hidden rows, dedupe, watch history off, removed titles and episode order mapping.

### Out of Scope
- New tables or columns - owned by `../003-plays-and-hidden-tables/`.
- New HTTP routes - `../004-personal-plays-api/` owns the minimal routes and `../007-dates-and-month-api/` adds date edit and month read.
- The episode tick UI - owned by `../006-episode-tick/`.
- Marks outside the Library and ref key hardening - owned by `../010-marks-outside-library/`.
- Watched clean-up counting own plays - research line 140 keeps clean-up unchanged and synced-only.
- Direct reads of `plex_playbacks` exact-day rows - feature 9 phase `014/month-read-api` reads them and applies this phase's 24 hour own-wins rule, as `shared-decisions.md` section 6 item 33 says.
- The `watched_local` table and the Kodi push - both stay. Only the read into watched answers moves to the personal tables.
- Design system and code skill files - no screen or shared UI rule changes here. The backend rule pointer is conditional in `tasks.md`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/plays_merge.go` | Create | Merge rules, local display mapping, shared types and exported batch and month reads |
| `app/backend/internal/mediaservers/plays_merge_test.go` | Create | Tests for join, hidden, dedupe, sources and episode order |
| `app/backend/internal/mediaservers/watched_mine.go` | Modify | Read own plays before the early return and merge counts |
| `app/backend/internal/mediaservers/watched_mine_test.go` | Modify | Tests for own plays when off, route answer and removed titles |
| `app/backend/internal/mediaservers/store_watched_local.go` | Modify | Add person-scoped `playedSinceBy`, keep `playedSince` for owner marks |
| `app/backend/internal/mediaservers/store_watched_when.go` | Modify | Include own plays before the `WatchHistoryOn` early return |
| `app/backend/internal/mediaservers/watch_history.go` | Modify | Document that the early returns guard synced reads only |
| `app/backend/internal/mediaservers/routes_plays.go` | Modify | Return merged per-episode rows from the title state route |
| `app/backend/internal/mediaservers/routes_plays_test.go` | Modify | Phase 4 tests follow the new title answer |
| `app/backend/internal/mediaservers/routes_watched_local.go` | Modify | An owner mark also writes the personal tables |
| `app/backend/internal/mediaservers/store_plays.go` | Modify | Add person-scoped own play, month range `monthOwnPlays` and hidden row lookups |
| `app/backend/internal/core/database/migrations/fork/<next>_watch_indexes.sql` | Create | Three `IF NOT EXISTS` indexes on the synced watch tables |
| `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Modify only when a shared rule changes | Record the person-scoped join rule in the code skill |
| `fork/holyarrs-cli/cmd_marks.go` | Modify | Command line part of this phase |
| `fork/holyarrs-cli/marks_test.go` | Modify | Command line part of this phase |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Command line part of this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | An own play and a synced play of one key within 24 hours count once. The own play wins and keeps its date and source. | `(go test ./app/backend/internal/mediaservers -run TestPlayMerge -count=1)` exits 0 and covers a gap of 24 hours and a gap past 24 hours. |
| REQ-002 | A synced row is hidden when a `user_unwatched` row exists for that key with `hidden_before` at or after the synced watched time. A later synced play shows again. An own play is never hidden. | `TestPlayMerge` exits 0 and covers hidden, later play and own play cases. |
| REQ-003 | `playedSinceBy` checks only one person's linked server accounts and that person's Trakt and Simkl rows. Another person's later play does not clear a hidden row. | `TestPlayMerge` exits 0 and includes a second person with a later play. |
| REQ-004 | `WatchedBy`, `WatchedWhen` and `GET /api/v1/my/watched/{kind}/{key}` read own plays before the `WatchHistoryOn` early return. With watch history off, own plays stay visible. | `(go test ./app/backend/internal/mediaservers -run 'TestWatchedBy|TestWatchedWhen' -count=1)` exits 0 and covers the off switch. |
| REQ-005 | `GET /api/v1/my/watched` keeps fields `enabled`, `linked`, `movies` and `shows`. Own plays of Library titles count in `movies` and `shows`, hidden synced rows do not count, and removed titles (`titles.state = 'removed'`) count no synced rows in these counts. The history readers keep them, marked as not in the Library. For the owner, Kodi plays count. | `TestWatchedBy` exits 0 and checks counts with own plays and a removed title. |
| REQ-006 | `GET /api/v1/my/watched/{kind}/{key}` returns the fields named in `plan.md` with merged date, source, hidden state, own play id, each own play with its `import_run_id`, and display numbers. | `(go test ./app/backend/internal/mediaservers -run TestMyWatchedTitle -count=1)` exits 0 and checks each field. |
| REQ-007 | Episode keys stay in TMDB or source numbers. A mediaservers-local helper in `plays_merge.go` maps display numbers from `mediafiles.Item.Numbers`: `AltSeason` and `AltEpisode` when present and positive, otherwise raw `Season` and `Episode`. An `outside_order` item and specials keep their raw numbers. The code imports `mediafiles` and never imports `shows`. | `TestPlayMerge` exits 0 and covers an `AltSeason` and `AltEpisode` remap and an outside-order episode, and `rg -n 'internal/shows' app/backend/internal/mediaservers/plays_merge.go` prints no line. |
| REQ-008 | Synced reads filter by `(media_server_id, account_key)`, `trakt_watch_state.user_id` and `simkl_watch_state.user_id` in SQL. The fork migration adds three `IF NOT EXISTS` indexes. | `(go test ./app/backend/internal/core/database/...)` exits 0 and `rg -c 'CREATE INDEX IF NOT EXISTS' app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql` prints `3`. |
| REQ-009 | Every read and write still uses only the signed-in person from the session and filters Library titles for Kids through `metadata.View.Allows`. A Kid cannot mark a non-Library title, as built in phase 4. | `go test ./app/backend/internal/mediaservers/...` exits 0 and includes a Kid view refusal test. |
| REQ-022 | The command line program and its skill know the changed answers or rules of this phase (shared decisions 117, 122 and 136). | `bash fork/holyarrs-cli/check-release.sh` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | `watch_history.go` keeps the two `WatchHistoryOn` early returns and documents that they guard synced reads only. Watched clean-up stays synced-only and empty when off. | `rg -n 'user_plays' app/backend/internal/mediaservers/watch_history.go` prints one line and `(go test ./app/backend/internal/mediaservers -run TestWatchedCleanup -count=1)` exits 0. |
| REQ-011 | No new table, route, message key or screen is defined by this phase. | `git diff --name-only` lists only the files in the scope table of this phase and `plan.md`. |
| REQ-012 | When the join rule changes a shared backend rule, the same change updates `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` in the same commit. | The sync task in `tasks.md` names the file and `rg -n 'user_plays' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` prints one line after the edit. |
| REQ-013 | `plays_merge.go` exports `MergeListPlays(ctx, q, userID, keys)` with `PlayKey` keys and exported `MergedTitle` and `MergedEpisode` results for a viewer's many title keys, applying the same join, hidden, dedupe and display rules and working when watch history is off. | `rg -n 'func MergeListPlays|type MergedTitle|type MergedEpisode' app/backend/internal/mediaservers/plays_merge.go` prints three lines and `TestPlayMerge` covers a two-title batch. |
| REQ-014 | Phase 5 defines `monthEntry`, `monthOwnPlays(ctx, q, userID, from, to, kind)` and `mergeMonthPlays(ctx, q, userID, from, to, kind)` once in this package, with no UTC month string argument. Phase 7 reuses them and adds no second type or lookup. | `rg -c 'type monthEntry' app/backend/internal/mediaservers/plays_merge.go` prints `1` and `rg -n 'func monthOwnPlays|func mergeMonthPlays' app/backend/internal/mediaservers/store_plays.go app/backend/internal/mediaservers/plays_merge.go` prints two lines. |
| REQ-015 | `plays_merge.go` exports `ProfilePlays(ctx, q, userID, from, to, loc, title)` and exported `ProfilePlay` for topics 008, 012, 013, 014 and 015, with an optional title key, `Own bool`, source numbers in `Season` and `Episode`, `TitleID` 0 for a title outside the Library or removed, `Imported bool` true when the row has `import_run_id` and `Hidden bool` for hidden state. It lists every watched title without input keys, own and synced, in and out of the Library, and returns one row for each play that is left after the merge, so a rewatch is a second row (shared decision 98). The reader works when watch history is off. | `rg -n 'func ProfilePlays|type ProfilePlay|Imported bool' app/backend/internal/mediaservers/plays_merge.go` prints three lines and `TestPlayMerge` covers two own plays of one movie more than 24 hours apart that give two rows, an imported play, an own play, a synced-only show nobody marked, a title outside the Library, a removed title, both bounds, a zone, a nil zone, one title key and `Own`. |
| REQ-016 | The owner sees Kodi plays in the title answer, the batch, month and full reads and in the hidden check. | `TestPlayMergeKodiOwner` exits 0 and shows a Kodi play for the owner and none for a second person. |
| REQ-017 | `WatchedBy` and `WatchedWhen` no longer read `watched_local`. A removed play does not come back through an old owner mark, and an old unwatched mark does not delete a newer own play. A call of `PUT /api/v1/titles/{id}/watched` changes the personal tables too. | `TestOwnerMarkFollowsPersonalRows` exits 0 and covers both cases and the owner route. |
| REQ-018 | `watch_state`, `trakt_watch_state` and `simkl_watch_state` name an episode `kind = 'episode'`, while the plays keys say `show`. Every reader of this phase maps `episode` to `show` in its answer and filters a `show` request on `episode`. | `TestPlayMerge` reads synced episode rows through the title, month and full reads with `kind` `show` and gets them back as `show`. |
| REQ-019 | The owner route can be sent twice with the same body and leaves one play. | `TestOwnerMarkFollowsPersonalRows` sends the same `watched: true` body twice and finds one own play. |
| REQ-020 | A play without a date counts as watched, is never the newest play, is left out of a bounded `ProfilePlays` and counts once with one synced play of its key, as `plan.md` says under "Plays Without a Date". | `(go test ./app/backend/internal/mediaservers -run TestPlayMergeUndated -count=1)` passes: one undated own play alone, three undated and one dated play with a synced row (four rows), and one undated own play with a synced row (one row with the synced date). |
| REQ-021 | `ProfilePlay` has `Replayed bool`, true when a synced row folded into the entry has `plays` of 2 or more, and false for own rows alone and for Simkl rows. | `(go test ./app/backend/internal/mediaservers -run TestPlayMerge -count=1)` passes with one case per source. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` exits 0.
- **SC-002**: `(go test ./app/backend/internal/mediaservers -run 'TestPlayMerge|TestMyWatchedTitle|TestWatchedBy|TestWatchedWhen' -count=1)` exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: With Read watch history off, an own play still shows in `GET /api/v1/my/watched` and `GET /api/v1/my/watched/{kind}/{key}`, and a second person sees none of it.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../003-plays-and-hidden-tables/` and `../004-personal-plays-api/` | High | Read the store and route helpers they ship before editing. Keep new logic in `plays_merge.go` and call the existing helpers by name. |
| Risk | Large `watch_state`, `trakt_watch_state` or `simkl_watch_state` tables slow a person's read | Med | Filter by account or user prefix and date range in SQL and add the three `IF NOT EXISTS` indexes in the next free fork file `*_watch_indexes.sql`. |
| Risk | Episode order differs between TMDB and the show's chosen order | High | Store TMDB or source numbers, map display numbers through `mediafiles.Item.Numbers` in a local helper in `plays_merge.go`, never import `shows`, and test `AltSeason`, `AltEpisode` and `outside_order`. |
| Risk | A newer HolyArrs release edits `watched_mine.go`, `store_watched_when.go` or `store_watched_local.go` | Med | Keep merge logic in the new `plays_merge.go` and make each upstream edit a small hook. Follow `fork/repin.sh` guidance on conflict. |
| Risk | Two synced sources report one play and show twice | Low | Collapse synced rows of one key to the newest row, then a fixed source order: `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt`, `simkl`. |
| Risk | Web build fails on a folder path with a space | Low | This phase runs Go only. Run any later web check from a clone on a path without spaces per review note 001. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Two synced sources for one key: decision is the newest `last_watched_at` wins, with source order `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt`, `simkl` as tie break.
- Synced row with NULL `last_watched_at`: decision is it counts as watched with a zero date in title state and is left out of the dated month list in phase 7.
- Dedupe boundary: decision is an absolute time gap of 24 hours or less counts once. Exactly 24 hours counts once.
- Title that left the Library: decision is own and synced plays stay readable with `title_id` 0, joined by the key from `titles.source_ids`, as `shared-decisions.md` section 7 items 45 and 56 say. The Library counts of `GET /api/v1/my/watched` leave out its synced rows.
- An own play and several own rewatch rows within 24 hours: decision is own rows stay separate. A synced row joins only the closest own row within 24 hours.
<!-- /ANCHOR:questions -->

---
