---
title: "Feature Specification: Phase 2: month-read-api"
description: "A signed-in person needs their own month of plays, daily totals, the titles of one day and a monthly summary in their own time zone. HolyArrs 1.4.26 has no personal month route and only the owner and admins can read playback totals."
trigger_phrases:
  - "personal month read api"
  - "get my month api"
  - "month grid data endpoint"
  - "phase 2 month read api"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: month-read-api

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
| **Phase** | 2 of 7 |
| **Predecessor** | 001-research-activity-and-wrapped |
| **Successor** | 003-your-month-screen |
| **Handoff Criteria** | `GET /api/v1/my/month` is registered and returns the signed-in person's month in the requested time zone with daily buckets and summary, and `GET /api/v1/my/month/day` returns what that person watched on one day of it. Every Verify line in `tasks.md` passes and the route snapshots are regenerated. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Viewing activity and Wrapped specification.

**Scope Boundary**: Add the read-only personal month and day routes, their store logic, its registrations and its generated snapshots. Do not add a table, a screen, an image export or a profile display.

**Dependencies**:
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate`: the groundwork every first phase of a feature waits for (shared decision 78).
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays`, the one reader of everything a person watched (shared decision 45). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` as the month start minus 24 hours, `to` as the month end plus 24 hours, and the requested zone as `loc`, and `title` as nil.
- `specs/005-holyarrs-cli/`, which is built first (shared decision 117).
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for the title lookup `h.ProfileTitle(ctx, kind, tmdbID)`, which gives name, poster, backdrop, rating and running minutes of a title outside the Library.

**Deliverables**:
- New `routes_month.go`, `store_month.go`, `month_day.go`, `month_viewings.go` and their tests in `mediaservers`.
- For each of the two routes: one registration, one permission entry, one read-scope entry, one part owner entry, one closed plugin entry, one AI key group and a place in the CLI of topic 005. One lookup wiring line in `cmd/holyarrs/routes.go`.
- Regenerated `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
No personal month read exists in HolyArrs 1.4.26. Playback totals in `mediaservers/store_playback.go` are grouped in UTC and served only to the owner and admins through `mediaservers/routes_playback.go`. A signed-in person, a Kid or a member cannot fetch their own month with local day buckets and a Wrapped summary.

### Purpose
Return one person's own month of plays, daily buckets and summary from `GET /api/v1/my/month`, and the titles of one day from `GET /api/v1/my/month/day`, in the requested time zone, with Kid filtering and no request parameter for another person.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/mediaservers/routes_month.go app/backend/internal/mediaservers/store_month.go app/backend/internal/mediaservers/routes_month_test.go 2>&1
ls: app/backend/internal/mediaservers/routes_month_test.go: No such file or directory
ls: app/backend/internal/mediaservers/routes_month.go: No such file or directory
ls: app/backend/internal/mediaservers/store_month.go: No such file or directory
$ rg -n '"GET /api/v1/my/month"' app/backend/internal/accounts/scopes.go app/backend/internal/accounts/scope_routes.go app/backend/internal/core/parts/table.go || echo 'no match'
no match
$ rg -n 'my/month' app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md | wc -l | tr -d ' '
0
$ rg -n 'my/month|MonthGrid|DayPlays|readDay' app/backend app/frontend/src | wc -l | tr -d ' '
0
$ rg -n 'func EpisodesOfTitle' app/backend/internal/mediafiles
app/backend/internal/mediafiles/store_catalog_reads.go:406:func EpisodesOfTitle(ctx context.Context, q database.Lister, titleID int64) ([]Item, error) {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/month?month=YYYY-MM&tz=IANA`.
- Add `GET /api/v1/my/month/day?date=YYYY-MM-DD&tz=IANA`: the titles and episodes of one day, from the same list of plays as the month, so the day total equals the number on that day of the month (shared decision 108).
- Take own and synced plays from `ProfilePlays`, with the month bounds and the time zone, which also gives imported plays, titles outside the Library, the owner's Kodi plays and applies hidden rows.
- Read exact days from `plex_playbacks` for the linked accounts on servers with playback monitoring on. A viewing counts only when at least 80 percent was played (shared decision 61).
- Return days, totals and a summary with about hours, most watched show with its poster and backdrop, busiest day and top genre.
- Estimate running time from the Library, else from TMDB (shared decision 7).
- Filter by the caller's `accounts.KidMax(r)` view.

### Out of Scope
- New tables and migrations: phase 006 owns the only table of this topic.
- Screens, the day sheet included: phases 003 and 004.
- Listing plays without a date. They stand on no day. Watched history of feature 1 is their place. Past months, the year and earlier-month totals: phase 007.
- Another person's month: the route takes the person from the session only. What others may see is the profile route of feature 8.
- Changes to Feature 1 files and to the owner playback page.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/routes_month.go` | Create | Both routes, request checks and the lookup field `MonthGenres` |
| `app/backend/internal/mediaservers/month_day.go` | Create | `readDay`: the plays of one day grouped by title |
| `app/backend/internal/mediaservers/month_day_test.go` | Create | Day route tests |
| `app/backend/internal/mediaservers/store_month.go` | Create | `monthPlays`: reader plays, playback rows, doubles and filter. `readMonths`: buckets and summary. `readMonth` picks one month |
| `app/backend/internal/mediaservers/month_viewings.go` | Create | Pure rules that turn playback rows into viewings and drop doubles |
| `app/backend/internal/mediaservers/month_viewings_test.go` | Create | Tests of the 80 percent, chain and double rules |
| `app/backend/internal/mediaservers/routes_month_test.go` | Create | Route, time zone, Kid, summary and empty tests |
| `app/backend/internal/mediaservers/routes.go` | Modify | Call `h.monthRoutes(m)` before the vault guard |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Set `MonthGenres` from the metadata provider |
| `app/backend/internal/accounts/scopes_month.go` | Create | `init()` with the permission and `ReadRoutes` entry |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `init()` with part owner `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both routes to `closed` |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate and describe the route |
| `docs/dev/api-routes.md` | Modify | Regenerate |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/holyarrs-cli/month_test.go` | Create | Both routes through `api` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/month` takes `month=YYYY-MM` and optional `tz=IANA` (absent or empty means `UTC`), answers 400 for a missing or bad month or zone (also `tz=Local`), answers an empty month for a future one, and takes the person from the session only. | `(go test ./app/backend/internal/mediaservers -run TestMonthRequest)` passes, with a `user_id` query value that changes nothing. |
| REQ-002 | The answer has the fields in `plan.md`. Days are local to `tz`, sorted, and only days with a play. An empty month has `days: []`, zero totals, a null top show and busiest day and an empty top genre. | `-run 'TestMonthShape\|TestMonthTimeZone\|TestMonthEmpty'` passes, with 23:30 UTC on the next local day and 23 and 25 hour days. |
| REQ-003 | Own and synced plays come from `ProfilePlays` without hidden rows. Rewatches, imported plays, titles outside the Library and removed titles all count. | `-run 'TestMonthSummary\|TestMonthDeletedTitle\|TestMonthRewatches'` passes. |
| REQ-004 | Both routes have permission `webserver.NeedSignedIn`, read scope, part owner `Media` and a closed plugin entry, in new files. `scopes.go`, `scope_routes.go` and `core/parts/table.go` stay unchanged. | The accounts tests, `TestEveryRouteMappedOrClosedForPlugins`, `TestOpenAPIGenerated\|TestNoHiddenRoutes\|TestNoBannedWords`, `go test ./app/backend/internal/core/parts` and the structure check pass. |
| REQ-005 | An age limit (`view.Max`, a Kid) drops every play whose rating is unknown or above the limit. A hidden part drops only the plays of its kinds. Both hold in and outside the Library, also for playback rows. `view.Limited()` never means Kid. | `-run TestMonthKid` passes. |
| REQ-008 | With monitoring on, exact viewings from `plex_playbacks` stand next to the reader's plays. Without monitoring only the reader's last watched dates stand, and `exact_days` is false. One play in both counts once. | `-run 'TestMonthExactDays\|TestMonthFallback\|TestMonthPlexPlays\|TestMonthDedupe'` passes. |
| REQ-009 | A playback viewing counts only when at least 80 percent was played. Rows of one account and item that make one viewing count once. | `-run TestMonthViewings` passes: a 10 second start counts 0, a film finished the next day counts 1, a finished film restarted in full counts 2, an imported Tautulli row without duration uses the running time. |
| REQ-014 | `GET /api/v1/my/month/day` takes `date=YYYY-MM-DD` and optional `tz` as the month route does. A missing or impossible date (`2026-02-30`), a year out of range or a bad zone answers 400. A day without plays and a day to come answer `total: 0` and `titles: []`. The person comes from the session only. | `-run TestMonthDayRequest` passes, with a `user_id` query value that changes nothing. |
| REQ-015 | For every day of a month, `total` of the day route equals `plays` of that date in the month answer for the same zone, also with doubles, rewatches, playback viewings and plays at 23:30 UTC. A play without a date is on no day. | `-run 'TestMonthDayMatchesMonth|TestMonthDayTimeZone|TestMonthDayUndated'` passes. |
| REQ-016 | The day route drops the same plays for an age limit and for a hidden part as the month route. No dropped title, name or picture is in the answer, and `total` does not count it. | `-run TestMonthDayKid` passes, inside and outside the Library. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-017 | The day answer groups by title, orders titles and items by watch time, gives display numbers and names for Library episodes, and holds at most 100 titles and 50 items per title. `total`, `plays`, `more_titles` and `more_items` keep the true numbers. | `-run 'TestMonthDayShape|TestMonthDayMany'` passes with 120 titles and 60 episodes of one show. |
| REQ-018 | Both routes have a place in `fork/holyarrs-cli/route-places.txt`, with the reference and a test and no new short command (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -l 'my/month' fork/sk-cli--holyarrs` prints at least one file, and the route place check of topic 005 passes. |
| REQ-006 | Running time comes from the matched Library episode, else the Library title, else the TMDB lookup, else 0. Every total is marked estimated. `about_hours` is rounded from `watch_ms`. | `-run 'TestMonthWatchTime\|TestMonthAboutHours'` passes, with a title outside the Library. |
| REQ-007 | The read copies no SQL over `user_plays` or `user_unwatched`. | `rg -n 'user_plays\|user_unwatched' app/backend/internal/mediaservers/store_month.go` exits 1. |
| REQ-010 | The most watched show groups by `title_id`, else by the show key, else by the stored playback title before ` · `. | `-run TestMonthTopShow` passes with two episodes from playback and one own play of one show giving 3. |
| REQ-011 | The summary carries the show poster and backdrop and the top genre of the month. | `-run TestMonthGenreAndArt` passes for a Library title and for a title outside it. |
| REQ-012 | One function, `readMonths`, turns the person's sources into months. A play without a date, own or synced, counts in no month. | `-run TestMonthReadMonths` passes: two months from one read, each equal to its own route answer, and an undated synced row in neither. |
| REQ-013 | A slow or failing metadata provider never fails or hangs the request. | `-run TestMonthSlowLookup` passes with a lookup that blocks: the answer arrives with empty names and no minutes for those titles. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/...)` exits 0.
- **SC-002**: The structure check passes and `route-table.txt` lists `GET /api/v1/my/month auth=signed_in scope=read assurance=false part=media` and the same for `/api/v1/my/month/day`.
- **SC-003**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords')` exits 0.
- **SC-004**: The phase adds no migration file.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Risk | A day lists other plays than its tile counts | High | One function, `monthPlays`, feeds both. `TestMonthDayMatchesMonth` compares every day |
| Risk | An import puts thousands of episodes on one day | Medium | Caps of 100 titles and 50 items, with the true numbers beside them |
| Dependency | `ProfilePlays` from `006/synced-join-and-dedupe` | Without it there is nothing to read | Block the build on that phase. `ProfilePlay.Own` marks own entries (shared decision 88). |
| Dependency | `h.ProfileTitle` from `013/own-profile-first-cut` | Titles outside the Library have no name, rating or running time | Block the build on that phase. A failed lookup gives no name and no minutes and never fails the request. |
| Risk | A playback row and a reader play describe one viewing | High | The double rule in `plan.md`, tested with own wins and exact wins over last watched |
| Risk | A skip to the end counts as watched | Low | `position_ms` is all the server tells. Recorded here. |
| Risk | A limited view leaks an over-limit title | High | Filter before any count. Under an age limit an unknown rating fails. |
| Risk | A newer release changes the route maps | Medium | One-line edits, regenerate the snapshots |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- A route of its own for one day, or the titles in the month answer? Decision: its own route. The month answer also feeds the year and the stored months, and a month of titles is large.
- Clock times in the day view? Decision: the route gives `watched_at`, the screen shows none. Imported and hand-set dates often carry no real time.
- What about plays without a date? Decision: they are on no day, as Feature 1 and the Sofa Time reader say. The day view says so (phase 003).
- Which reader? Decision: `ProfilePlays`, per shared decision 45. Only the exact days of shared decision 33 are added here, from `plex_playbacks`. That is the only join this topic does itself.
- Is `plex_playbacks` read while watch history is off? Decision: yes. Playback monitoring is its own switch, and shared decision 33 names monitoring only.
- When is a playback row watched? Decision: the rules under Playback viewings in `plan.md`. An imported row has no duration, so the running time of the title stands in. With no length at all it does not count.
- Where does the genre of a title outside the Library come from? Decision: a lookup `MonthGenres(ctx, kind, tmdbID)` of this phase, so the lookup of feature 8 stays as it is.
- `user_plays` has no `watch_ms`. Decision: estimate, per shared decision 7. `plex_playbacks.watch_ms` is used for the 80 percent rule only, never for hours.
<!-- /ANCHOR:questions -->

---
