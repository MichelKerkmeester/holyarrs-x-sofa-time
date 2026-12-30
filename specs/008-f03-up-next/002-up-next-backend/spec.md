---
title: "Feature Specification: Up next backend"
description: "HolyArrs knows what each person watched, but its watched answer has only counts per season and no next episode. Signed-in people need one read route that returns their shows in progress, the next aired episode, progress, last watch date and server state."
trigger_phrases:
  - "up next backend"
  - "get my up-next route"
  - "phase 2 up next backend"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: up-next-backend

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
| **Phase** | 2 of 11 |
| **Predecessor** | 001-research-up-next |
| **Successor** | 003-watch-page-list-view |
| **Handoff Criteria** | `GET /api/v1/my/up-next` passes its library, store, handler, permission and Kid tests and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Up next specification.

**Scope Boundary**: Add one signed-in read route, `GET /api/v1/my/up-next`, with its store read, library next-episode helper, Kid filter, permission, scope, part owner, generated docs and code skill pointers. Define no table, add no migration and build no page.

**Dependencies**:
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` come first (shared decision 78), and so does `005/fork-feature-commands` (shared decision 117). Every later phase of this topic reaches them through this phase.
- `specs/008-f03-up-next/001-research-up-next/research/research.md` for the checked behavior and phase plan.
- Existing HolyArrs 1.4.26 tables `watch_state`, `trakt_watch_state`, `simkl_watch_state`, `watched_local`, `titles`, `items`, `slots`, `versions`, `files`.
- `specs/001-holyarrs-code-skill/` for the code skill folder and references this phase points to.
- Later phase `specs/008-f03-up-next/008-up-next-own-marks/` depends on `specs/006-f01-watched-history/`. This phase ships without own marks and leaves the watch read in one store file for that phase to extend.

**Deliverables**:
- `GET /api/v1/my/up-next` with permission `NeedSignedIn`, scope `read` and part owner `Media`.
- `library/upnext.go` helper for next aired episode, counts, poster link and main Slot state.
- `mediaservers/store_upnext.go` per-person read from linked media server accounts, Trakt, Simkl and owner Kodi and local marks.
- Handler tests for watch history off, linked false, no next episode, counts, episode groups, Kid filter and removed titles.
- Regenerated `openapi.json`, route table, JSON keys snapshot and API routes doc, plus updated code skill pointers.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 serves `GET /api/v1/my/watched`, which returns only movie ids and watched episode counts by show and season (`app/backend/internal/mediaservers/watched_mine.go:15-25`). It carries no next episode, no last watch date and no server state for that episode. No other route or page computes the next unwatched episode for a person.

### Purpose
Give a signed-in person one read route that lists their shows in progress with the next aired episode, watched and left counts, last watch date and main Slot state.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "my/up-next|UpNext|upnext" app/backend app/frontend/src || echo "no matches"
no matches
$ rg -n "GET /api/v1/my/watched" app/backend/internal/mediaservers/routes.go app/backend/internal/accounts/scopes.go app/backend/internal/core/parts/table.go app/backend/tools/structurecheck/testdata/route-table.txt
app/backend/tools/structurecheck/testdata/route-table.txt:244:GET /api/v1/my/watched auth=signed_in scope=read assurance=false part=media
app/backend/internal/accounts/scopes.go:112:	"GET /api/v1/my/watched":                            webserver.NeedSignedIn,
app/backend/internal/mediaservers/routes.go:68:	m.HandleFunc("GET /api/v1/my/watched", h.myWatched)
app/backend/internal/core/parts/table.go:525:	"GET /api/v1/my/watched":                         Media,
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/up-next` in a new `mediaservers/routes_upnext.go` handler, registered beside `GET /api/v1/my/watched` at `app/backend/internal/mediaservers/routes.go:68`.
- Read the person's watch rows from `watch_state` through linked accounts, `trakt_watch_state`, `simkl_watch_state`, and for the owner Kodi rows and `watched_local` marks, with the same rules as `WatchedBy` at `app/backend/internal/mediaservers/watched_mine.go:30-115`.
- Add `library/upnext.go` to read aired regular episodes, main Slot state through `calendarState` and season data in one batched query set. Keep SQL on `items`, `slots`, `versions`, `files` and `titles` inside `library`, not `mediaservers`. Include show `tmdb_id` and `ref` from `titles.source_ids`, and raw `tmdb_season` and `tmdb_episode` from `items.numbers`, in the answer.
- Filter shows for Kid accounts with `KidMax` and `AllowedTitleIDs` as `discover/calendar.go:113-129` does.
- Register permission `webserver.NeedSignedIn` and read scope in a new `accounts/scopes_upnext.go` init, part owner `Media` in a new init of `core/parts/table_fork.go`, add the route to the closed list in `accounts/plugin_scopes.json`, wire the two Kid functions in `cmd/holyarrs/routes.go`, and regenerate `openapi.json`, the route table, JSON keys snapshot and `docs/dev/api-routes.md`.
- Update the code skill references and recipes for routes, permissions, Kid checks and structure tests.

### Out of Scope
- Any table or migration. Feature 1 owns `migrations/fork/` and the own-plays and hidden-plays tables in `specs/006-f01-watched-history/`.
- Marking plays or writing `watched_local`. The route is read-only. Tick and mark routes belong to feature 1 and phase `specs/008-f03-up-next/009-tick-moves-row/`.
- Reading own plays before the watch history switch check. Phase `specs/008-f03-up-next/008-up-next-own-marks/` adds that.
- Split days setting routes `GET/PUT /api/v1/settings/up-next`. Phase `specs/008-f03-up-next/005-split-days-setting/` adds those. This phase answers the default `days: 30`.
- Frontend page, rows, cards, messages, navigation and tests. Phases `specs/008-f03-up-next/003-watch-page-list-view/` and `specs/008-f03-up-next/004-poster-grid-view/` own those.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/library/upnext.go` | Create | Next aired episode, counts, poster link and main Slot state helper. |
| `app/backend/internal/library/upnext_test.go` | Create | Helper tests for next episode, counts, episode groups and batching. |
| `app/backend/internal/mediaservers/store_upnext.go` | Create | Per-person watch rows and answer assembly. |
| `app/backend/internal/mediaservers/store_upnext_test.go` | Create | Store tests for watch history off, linked state, dedupe and owner marks. |
| `app/backend/internal/mediaservers/routes_upnext.go` | Create | `GET /api/v1/my/up-next` handler and Kid filter. |
| `app/backend/internal/mediaservers/routes_upnext_test.go` | Create | Handler tests for answer fields, empty states and Kid rules. |
| `app/backend/internal/mediaservers/routes.go` | Modify | Add `KidMax` and `AllowedTitleIDs` fields and register the route. |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Wire `a.kidMax` and `a.allowedTitleIDs` onto the media handlers. |
| `app/backend/internal/accounts/scopes_upnext.go` | Create | Add `NeedSignedIn` permission and `ReadRoutes` entry for the route in `init()`. |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add `GET /api/v1/my/up-next` to the closed list. |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `006/fork-migration-series` made the file. Give the route part owner `Media` in `init()`. |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate from the registered route and permission. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot. |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerate the JSON keys snapshot and review the diff. |
| `docs/dev/api-routes.md` | Modify | Regenerate with `go run ./app/backend/tools/apidoc`. |
| `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Modify | Record the new route, permission, scope and part owner example. |
| `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md` | Modify | Record the next-route tests and regenerated snapshots. |
| `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` | Modify | Add the read route example with permission, scope and part. |
| `fork/sk-code--holyarrs/recipes/add-a-kid-check.md` | Modify | Add the Kid filter wiring example for `KidMax` and `AllowedTitleIDs`. |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/holyarrs-cli/cmd_upnext.go` | Create | `upnext` |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Row marked as a fork route |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/standin_test.go` | Modify | A server with and without the route |
| `fork/holyarrs-cli/upnext_test.go` | Create | `TestUpNext` |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/sk-cli--holyarrs/commands/holyarrs/upnext.md` | Create | `/holyarrs:upnext` |
| `fork/sk-cli--holyarrs/feature-catalog/mine/watched-and-up-next.md` | Modify | Add Up next to the entry |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Expose `GET /api/v1/my/up-next` to signed-in people with permission `webserver.NeedSignedIn`, scope `read` and part owner `Media`, beside the existing `my/watched` route. Keep the permission, scope and part rows in new `accounts/scopes_upnext.go` and `core/parts/table_fork.go` files, and list the route as closed in `accounts/plugin_scopes.json`. | `rg -n 'GET /api/v1/my/up-next' app/backend/tools/structurecheck/testdata/route-table.txt` prints one line with `auth=signed_in scope=read` and `part=media`, `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0, and `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/... ./app/backend/internal/core/parts/...)` exits 0. |
| REQ-002 | Answer with `enabled`, `linked`, `days` and `shows` where each show has `title_id`, `tmdb_id`, `ref`, `name`, `year`, `poster`, `backdrop`, `logo`, `genres`, `single_season`, `next`, `left`, `watched`, `total` and `last_watched_at`. Each `next` has `item_id`, `season`, `episode`, `tmdb_season`, `tmdb_episode`, `name`, `air_date`, `state` and `keep_up_to_date`. | `TestUpNextWatchHistoryOff` and `TestUpNextAnswerShape` pass in `(go test ./app/backend/internal/mediaservers -run TestUpNext)` and cover the key and raw number fields. With watch history off in this phase, before own marks exist, the answer is `enabled:false`, `linked:false`, `days:30` and `shows:[]`. Phase 008 later returns own-play rows with `enabled:false`. |
| REQ-003 | Pick the next aired regular episode from raw numbers above the highest watched regular pair, exclude season 0 specials, items with `dropped_at`, items whose air day (`air_day`, else the day part of `air_date`) is unknown or after today, and removed titles. Order `shows` by last watched newest first, then name. Drop shows with no next episode. Phase `../011-dropped-and-rewatched-shows/` later changes two cases: a dropped show is left out, and a finished show returns while it is watched again (shared decisions 106 and 107). Count `total` as aired regular items, `watched` as watched aired regular items and `left` as `total - watched`. | `TestUpNextNextEpisode`, `TestUpNextCounts`, `TestUpNextEpisodeGroup`, `TestUpNextNoNext` and `TestUpNextRemovedTitle` pass in `(go test ./app/backend/internal/library/... ./app/backend/internal/mediaservers/...)`. |
| REQ-004 | Apply the Kid rule with `h.KidMax(r)` and `h.AllowedTitleIDs(ctx, max, ids)` as the Calendar does, and keep all shows for the owner and admins. | `TestUpNextKidFilter` passes in `(go test ./app/backend/internal/mediaservers -run TestUpNextKidFilter)`. It hides a title outside a member's limit and keeps it for the owner. |
| REQ-005 | Read watch rows and library data as one bounded query set for the whole list. `mediaservers` must not run SQL on `items`, `slots`, `versions`, `files` or `titles`. | `TestUpNextBatched` passes in `(go test ./app/backend/internal/library -run TestUpNextBatched)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | Regenerate `openapi.json`, `route-table.txt`, `json-keys.txt` and `docs/dev/api-routes.md` from the code, and keep the generated API tests green. | `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` exits 0 and `(go test ./app/backend/tools/apidoc/...)` exits 0. |
| REQ-007 | Update the code skill references and recipes for this route, its permission, scope, part owner, Kid check and snapshots. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-008 | The route has a place in `fork/holyarrs-cli/route-places.txt`, the short command `upnext`, the reference and a test (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestUpNext' -count=1)` prints `ok` and `rg -l 'my/up-next' fork/sk-cli--holyarrs` prints at least one file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go build ./... && go vet ./...)` exits 0.
- **SC-002**: `(go test ./app/backend/internal/library/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0.
- **SC-003**: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test ./app/backend/tools/apidoc/...)` exits 0.
- **SC-004**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and the route table has one line for `GET /api/v1/my/up-next`.
- **SC-005**: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Existing watch tables, `items`, `slots`, `versions`, `files` and `titles` in HolyArrs 1.4.26 | Med | Name every read column in `plan.md`. Keep the queries in `store_upnext.go` and `library/upnext.go` with tests beside them. |
| Dependency | `specs/006-f01-watched-history/` own plays for phase `008-up-next-own-marks` | Med | This phase ships without own marks. Keep watch pair collection in one function in `store_upnext.go` so phase 008 can add own plays against it. |
| Risk | Watch history off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` at `app/backend/internal/mediaservers/store_watch.go:44-52` while `watched_local` survives | Med | Return the empty `enabled:false` answer before reading rows in this phase, as `WatchedBy` does at `watched_mine.go:30-34`. Phase 008 reads own plays before the switch check so own marks still return rows with `enabled:false`. Add `TestUpNextWatchHistoryOff`. |
| Risk | A Kid account sees a show above its rating or with a hidden part | High | Call `KidMax` and `AllowedTitleIDs` in the handler like `discover/calendar.go:113-129`. Fail closed when the limit is active and the allowed function is nil. Add `TestUpNextKidFilter`. |
| Risk | A show with `episode_group_id` shows alt numbers while watch rows keep raw numbers | Med | Match watch rows and choose the next item on raw `season` and `episode`. Show alt numbers only when both alt values exist, as `library/calendar.go:484-486` does. Add `TestUpNextEpisodeGroup`. |
| Risk | A large watch history makes one query per show | Med | Batch all title ids as one JSON array with `json_each(?)`. Add `TestUpNextBatched` and keep SQL out of `mediaservers`. |
| Risk | A move to a newer HolyArrs release conflicts in edited upstream files | Med | Keep the new registry rows in `scopes_upnext.go` and `table_fork.go` so `scopes.go` and `table.go` stay at 800 lines. Keep edits to one line or two fields beside `my/watched`. Regenerate snapshots and rerun the commands in `plan.md` after a rebase. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does `left` count? Decision: `left = total - watched`, where `total` counts aired regular items of the show and `watched` counts aired regular items with a watch row for this person.
- Which season and episode numbers does `next` show? Decision: raw numbers decide matching and the next item, and `season` and `episode` use alt numbers when the title has `episode_group_id` and both alt values exist, as the Calendar does. `item_id` lets later mark routes resolve the raw pair.
- Does this phase read a split days setting? Decision: no. It reports `days: 30` until phase `005-split-days-setting` adds the setting routes and reads the saved value.
- Does a finished show ever come back? Decision: not in this phase. Phase `../011-dropped-and-rewatched-shows/` adds the rule for watching again, and the fields `again` and `dropped`.
- Does this phase count own plays? Decision: no. Phase `008-up-next-own-marks` adds own plays and hidden plays before the watch history switch check. It also replaces the direct reads of the synced watch tables with the reader of `../../006-f01-watched-history/005-synced-join-and-dedupe/` (shared decision 45). The answer fields stay.
<!-- /ANCHOR:questions -->

---
