---
title: "Feature Specification: Phase 8: up-next-own-marks"
description: "Up next today reads only synced plays from linked media servers, Trakt and Simkl. Own marks and hidden marks from feature 1 do not change the next episode, watched counts or last watch date, and the switch hides everything. This phase reads everything the person watched through the one reader of feature 1, so own marks count in every case."
trigger_phrases:
  - "up next own marks"
  - "phase 8 up next own marks"
  - "up next own plays"
  - "up next hidden plays"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: up-next-own-marks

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
| **Phase** | 8 of 11 |
| **Predecessor** | 007-download-ask-and-panel |
| **Successor** | 009-tick-moves-row |
| **Handoff Criteria** | `GET /api/v1/my/up-next` reads feature 1 own plays and hidden plays before the watch history switch check, own marks set next episode, watched count and last watch date with the switch on or off, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Up next specification.

**Scope Boundary**: Change the Up next store and route to read the person's watched episodes through the reader `ProfilePlays` of `../../006-f01-watched-history/005-synced-join-and-dedupe/` instead of the watch tables, before the watch history switch check. Add Go tests and update two code skill references. No new table, column, migration, route, screen, component or message file. Feature 1 tables and routes stay as feature 1 defines them.

**Dependencies**:
- `../002-up-next-backend/` for `GET /api/v1/my/up-next`, `store_upnext.go` and `routes_upnext.go`
- `../../006-f01-watched-history/002-fork-migration-series/` for `migrations/fork/` and `fork_schema_migrations`
- `../../006-f01-watched-history/003-plays-and-hidden-tables/` for `user_plays` and `user_unwatched`
- `../../006-f01-watched-history/004-personal-plays-api/` for `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}` and the hidden route
- `../../006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays` and `ProfilePlay`, the one reader of everything a person watched, with the join, hidden, 24 hour and Kodi rules (shared decision 45) The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds), and `loc` and `title` nil.
- `../005-split-days-setting/` for the saved `days` value in the answer

**Deliverables**:
- `store_upnext.go` calls `ProfilePlays` for the signed-in person before `WatchHistoryOn` is checked. It keeps show episodes with a Library title and merges nothing itself. The reads of `watch_state`, `trakt_watch_state`, `simkl_watch_state` and `watched_local` from phase 002 go away
- `routes_upnext.go` keeps the signed-in person from the session and applies `KidMax` and `AllowedTitleIDs` to every returned show, including shows that come only from own marks
- Go tests for history on and off, hidden rows, 24 hour dedupe, last watch date, next episode, episode order, Kid filter, removed titles and per-person isolation
- Updates to `backend-store-sql-and-transactions.md` and `backend-modules-and-borders.md` in the code skill
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`WatchedBy` returns at once when `WatchHistoryOn` is false (`app/backend/internal/mediaservers/watched_mine.go:30-34`). `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` and leaves personal marks alone (`app/backend/internal/mediaservers/store_watch.go:32-71`). If Up next copies that early return, a person's own plays and hidden plays from feature 1 stop counting toward the next episode, watched and left counts and `last_watched_at` when Read watch history is off. That breaks the feature 1 rule that personal reads happen before the `WatchHistoryOn` early return and own plays stay readable when the switch is off (`specs/context/holyarrs/concept/feature-01.md:57`, `specs/006-f01-watched-history/001-research-watched-history/research/research.md:69`, `specs/006-f01-watched-history/001-research-watched-history/research/research.md:93`).

### Purpose
Make Up next read feature 1 own plays and hidden plays for the signed-in person before the watch history switch check, so own marks always shape the next episode, watched count and last watch date.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls app/backend/internal/mediaservers/store_upnext.go app/backend/internal/mediaservers/routes_upnext.go 2>&1
rg -n "user_plays|user_unwatched" app/backend/internal/mediaservers app/backend/internal/library | wc -l
sed -n '30,34p' app/backend/internal/mediaservers/watched_mine.go
ls: app/backend/internal/mediaservers/routes_upnext.go: No such file or directory
ls: app/backend/internal/mediaservers/store_upnext.go: No such file or directory
       0
func WatchedBy(ctx context.Context, q watchReader, userID int64) (MyWatched, error) {
	out := MyWatched{Enabled: WatchHistoryOn(ctx, q), Movies: []int64{}, Shows: map[int64]map[int]int{}}
	if !out.Enabled || userID == 0 {
		return out, nil
	}
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Call `ProfilePlays(ctx, q, userID, time.Time{}, time.Time{}, nil, nil)` in `store_upnext.go` before the `WatchHistoryOn` check. Up next gives no time bounds and groups nothing by day.
- Keep the rows with `Kind` `show`, `Hidden` false, `TitleID` above 0 and `Season` above 0. Per `(TitleID, Season, Episode)` keep the latest `WatchedAt`.
- Remove the direct reads of the watch tables and `watched_local` that phase 002 added. The reader owns the hidden rule, the 24 hour rule, the Kodi plays of the owner and the owner marks.
- Compute next aired episode, watched and left counts and `last_watched_at` from those rows, also when Read watch history is off.
- Keep Kid filtering and removed-title filtering over every show.
- Add Go tests in `store_upnext_test.go` and `routes_upnext_test.go` and update two code skill references.

### Out of Scope
- Table, column or migration changes for `user_plays` or `user_unwatched` - owned by `../../006-f01-watched-history/003-plays-and-hidden-tables/`
- `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}` and hidden route changes - owned by `../../006-f01-watched-history/004-personal-plays-api/`
- New Up next routes, permission, scope, part owner or answer fields beyond the 002 answer - fixed by `../002-up-next-backend/`
- Watch page tick, row move and Undo toast - owned by `../009-tick-moves-row/`
- Changes to watched clean-up, `GET /api/v1/my/watched` or match relinking - owned by feature 1
- Tables that `specs/context/decisions/shared-decisions.md` gives to other features - not defined here

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/store_upnext.go` | Modify | Read watched episodes through `ProfilePlays` and drop the watch table reads |
| `app/backend/internal/mediaservers/store_upnext_test.go` | Modify | Cover own marks on and off, hidden rows, dedupe, dates, counts, episode order and removed titles |
| `app/backend/internal/mediaservers/routes_upnext.go` | Modify | Keep the session person, skip the empty early return when own marks exist and filter all shows for Kids |
| `app/backend/internal/mediaservers/routes_upnext_test.go` | Modify | Cover route Kid filter, history off with own marks and per-person answers |
| `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Modify | Record that personal plays are read before the watch history switch check |
| `fork/sk-code--holyarrs/references/backend-modules-and-borders.md` | Modify | Record that Up next reads own plays in `mediaservers` and still gets aired items from `library` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | With Read watch history on, an own play for a Library show advances the next episode, raises watched by one, lowers left by the same amount and sets `last_watched_at` to the own play date. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayWithHistoryOn -count=1` exits 0 and prints an `ok` line. |
| REQ-002 | With Read watch history off, own plays still produce rows in `shows`, with next episode, watched, left and `last_watched_at` from own plays only, `enabled` false and synced history ignored. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayWhenHistoryOff -count=1` exits 0 and prints an `ok` line. |
| REQ-003 | A `user_unwatched` row hides a synced play for the same title and episode when `hidden_before >= watched_at`, a later synced play shows again and an own play is never hidden. | `go test ./app/backend/internal/mediaservers -run TestUpNextHiddenRules -count=1` exits 0 and prints an `ok` line. |
| REQ-004 | An own play and a synced play for the same episode within 24 hours count once with the own play date, and beyond 24 hours the later date is kept, with no duplicate watched count. | `go test ./app/backend/internal/mediaservers -run TestUpNextDedupeOwnAndSynced -count=1` exits 0 and prints an `ok` line. |
| REQ-005 | Kid filtering applies to shows that come from own marks: `accounts.KidMax` and `mediafiles.Handlers.AllowedTitleIDs` hide over-limit titles, and titles with `state = 'removed'` stay out. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksKidAndRemoved -count=1` exits 0 and prints an `ok` line. |
| REQ-006 | An own play on a show with `episode_group_id` matches the raw TMDB season and episode stored in `user_plays` and picks the following raw episode, while display numbers use the alt order when present. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayEpisodeOrder -count=1` exits 0 and prints an `ok` line. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Own and hidden rows are read only for the signed-in person from the session. Person A rows never change person B's answer and no user id field is accepted from the request. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksPerPerson -count=1` exits 0 and prints an `ok` line. |
| REQ-008 | Each show row carries its latest date across all merged plays, `linked` is true when the person has a linked account or an own play for a Library show, and a person with neither gets `enabled` true, `linked` false and an empty `shows` array. | `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksLinkedFlag -count=1` exits 0 and prints an `ok` line. |
| REQ-009 | This phase adds no table, column, migration or route. It reads the plays through feature 1 `ProfilePlays`, runs no SQL on `user_plays`, `user_unwatched` or the watch tables and keeps `GET /api/v1/my/up-next` as registered by 002. | `rg -n 'CREATE TABLE (user_plays|user_unwatched)' app/backend/internal/core/database/migrations/fork/*_user_plays.sql` prints two lines and `rg -n 'GET /api/v1/my/up-next' app/backend/internal/mediaservers/routes.go` prints one line. |
| REQ-010 | The two code skill references name the read-before-switch rule and the module border between `mediaservers` and `library` for Up next. | `rg -n 'WatchHistoryOn|before the switch' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` prints at least one line and `rg -n 'upnext|Up next' fork/sk-code--holyarrs/references/backend-modules-and-borders.md` prints at least one line. |
| REQ-012 | A play without a date counts for watched and left and never sets `last_watched_at` or moves a show in a date order (shared decision 123). | `(go test ./app/backend/internal/mediaservers -run TestUpNextUndated -count=1)` passes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/mediaservers/...` exits 0 with the eight own-mark tests from REQ-001 to REQ-008 passing.
- **SC-002**: With Read watch history off, a person with one own play gets `enabled: false`, `linked: true`, one show row with the following episode as `next`, watched raised by one and `last_watched_at` equal to the own play date.
- **SC-003**: `go test -tags structure ./app/backend/tools/structurecheck` exits 0 and no new SQL join to `items` or `slots` appears in `mediaservers`.
- **SC-004**: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and the citation checker exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-up-next-backend/` Up next store, route and answer shape | Up next has no route or store to change | Wait for 002. Keep this phase to the merge and switch order inside `store_upnext.go` and the route handler. |
| Dependency | `../../006-f01-watched-history/003-plays-and-hidden-tables/`, `004-personal-plays-api/` and `005-synced-join-and-dedupe/` for `user_plays`, `user_unwatched` and `ProfilePlays` | Own marks cannot be read without the tables and the reader | Wait for the feature 1 phases. Call `ProfilePlays`. Do not add a second read of the plays. |
| Risk | Up next merge disagrees with feature 1 `GET /api/v1/my/watched` merge | Two answers for one person's watched state | Use `ProfilePlays`, which applies the same rules, and keep the 24 hour and hidden tests here. |
| Risk | Route returns early on `enabled: false` before own plays are read | Own marks vanish when Read watch history is off | Call `ProfilePlays` before `WatchHistoryOn` in the store and add `TestUpNextOwnPlayWhenHistoryOff` in both store and route tests. |
| Risk | Own marks bypass Kid filtering or bring back removed titles | A Kid sees over-limit shows or a removed show returns | Apply `KidMax` and `AllowedTitleIDs` after the merge and filter `titles.state != 'removed'`. Test both cases. |
| Risk | Own plays use raw TMDB numbers while displays may use alt order | A tick lands on the wrong episode for an episode-group show | Match raw `season` and `episode`, display alt numbers only when present, and test with an episode-group fixture. |
| Risk | SQL joins `items` or `slots` in `mediaservers` | `TestTableOwnership` or module border checks fail | Keep aired episode selection and Slot state in the `library` helper and pass plain keys across the border. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `linked` be true for a person with own plays when Read watch history is off? Decision: yes, `linked` reports own marks or linked accounts while `enabled` stays false. Up next shows the rows it gets, and the empty screen comes only when there are no rows.
- Does a second play of an episode bring a finished show back? Decision: not in this phase, which keeps the latest date per episode. Phase `../011-dropped-and-rewatched-shows/` does.
- Do own specials in season 0 advance the next episode? Decision: no. Follow the 002 rule that specials stay outside the watched and total counts and never choose the next episode.
- Do plays for titles outside the Library appear in Up next? Decision: no. Up next lists Library shows only, so rows with `TitleID` 0 are skipped.
- What about a show that left the Library? Decision: the reader gives it `TitleID` 0 and the library helper skips removed titles, so it is out.
- Does this phase change the watch history switch? Decision: no. `SetWatchHistory(false)` still deletes synced tables only and leaves `user_plays` and `user_unwatched` intact.
<!-- /ANCHOR:questions -->

---
