---
title: "Feature Specification: Progress counts and Kid filter"
description: "List answers carry no progress, so a personal list cannot show how much is watched, and the list routes sit outside the Kid gate, so a Kid account can see or add titles above its limit. This phase adds per-viewer progress from merged own and synced plays, a history off flag and Kid filtering to every list read and write."
trigger_phrases:
  - "list progress and kid"
  - "list counts watched total"
  - "kid filter lists"
  - "phase 5 watchlist lists"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Progress counts and Kid filter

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
| **Phase** | 5 of 11 |
| **Predecessor** | 004-list-items-api |
| **Successor** | 006-lists-and-list-page |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(go test ./app/backend/internal/requests/... ./app/backend/cmd/holyarrs/... && go test -tags structure ./app/backend/tools/structurecheck)` exits 0, and every list answer field matches the tables in `plan.md`. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Watchlist and personal lists specification.

**Scope Boundary**: Add viewer progress counts and Kid filtering to the list answers and handlers of phases 3 and 4. Add no table, migration, route, screen or message key. Leave `next_episode` and `server_state` to `../009-watchlist-read-and-state/`.

**Dependencies**:
- `../004-list-items-api/` for the ten list routes, item store and item answer.
- `../002-list-tables-store/` for `user_lists`, `user_list_items` and `user_list_people`.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` for `user_plays` and `user_unwatched`.
- `specs/006-f01-watched-history/004-personal-plays-api/` for the play routes.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the exported read for many titles at once.
- `specs/context/decisions/shared-decisions.md` for the Kid rule and table ownership.

**Deliverables**:
- New `lists_progress.go` and `lists_progress_test.go` in `app/backend/internal/requests`.
- Progress and Kid filter in `routes_my_lists.go`, list item reads in `store_lists.go`, and exported title and episode readers in `mediafiles/store_list_reads.go`.
- Wired Kid rating lookup and show source in `cmd/holyarrs/router.go`.
- Regenerated `openapi.json` and one lesson in the general Kid recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The list routes from phases 3 and 4 return list membership and item keys only. `WatchedBy` returns whole-Library counts per season and no episode numbers, and returns empty when watch history is off (`app/backend/internal/mediaservers/watched_mine.go:27-34`). `KidGate` checks only `/api/v1/titles/{id}` routes and hidden part owners, so `/api/v1/my/lists` is not filtered for a Kid (`app/backend/internal/mediafiles/kid.go:388-429`). A person therefore sees no watched count or episode progress on a list, and a Kid account can see or add a title above its limit.

### Purpose
Every list answer carries the viewer's watched and total counts and per-item episode progress from merged own and synced plays, while Kid accounts see and add only titles within their limit.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/backend/internal/requests/lists_progress.go app/backend/internal/requests/routes_my_lists.go 2>&1
rg -n "KidMax|KidGate|kidRatingSQL" app/backend/internal/requests/routes.go app/backend/internal/mediafiles/kid.go | head -8
ls: app/backend/internal/requests/lists_progress.go: No such file or directory
ls: app/backend/internal/requests/routes_my_lists.go: No such file or directory
app/backend/internal/requests/routes.go:14:	// KidMax is the signed-in person's age-rating limit ("" for none).
app/backend/internal/requests/routes.go:15:	KidMax func(*http.Request) metadata.View
app/backend/internal/mediafiles/kid.go:336:	where, args := kidRatingSQL(v.Max)
app/backend/internal/mediafiles/kid.go:343:// kidRatingSQL is the age-limit half of KidSQL.
app/backend/internal/mediafiles/kid.go:344:func kidRatingSQL(max string) (string, []any) {
app/backend/internal/mediafiles/kid.go:388:// KidGate answers 404 to a Kid for any /titles/{id} route of a title above
app/backend/internal/mediafiles/kid.go:394:func (h *Handlers) KidGate(m *http.ServeMux, next http.Handler) http.Handler {
app/backend/internal/mediafiles/kid.go:396:		v := h.KidMax(r)
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add per-viewer list and item progress in new `lists_progress.go` from the merged own and synced episodes of feature 1, with the `history_off` flag when watch history is off.
- Count a movie after one play, and a show only when every aired episode outside specials is watched. Exclude season 0 from show totals and follow the show's chosen episode order.
- Add a list item read in `store_lists.go` from `user_list_items` only. Add exported batched readers `ListTitleFacts` and `ListEpisodeFacts` in new `mediafiles/store_list_reads.go` for linked title kind, rating, state, episode order and Library episode air dates. `store_lists.go` holds SQL for the three list tables only and names no upstream table.
- Add list and item progress fields to the list routes in `routes_my_lists.go` and regenerate `openapi.json`.
- Filter every list read by the viewer's Kid limit through `KidMax`, a batched Library rating read and the wired `KidAllowed` lookup for titles outside the Library, and refuse over-limit or unrated adds with 403 `metadata.AboveLimit`.
- Wire `KidAllowed` and the show metadata source into the list handlers in `router.go`, then test counts, episode order, history off, shared viewers, Kid reads and writes, removed titles and a 500-item list.
- Add to the general Kid recipe `sk-code--holyarrs/references/recipes/add-a-kid-check.md` how a list is filtered before counting and how plays are read through the `mediaservers` export.

### Out of Scope
- New tables or migrations - the three list tables belong to `../002-list-tables-store/`, and the play tables belong to `specs/006-f01-watched-history/003-plays-and-hidden-tables/`.
- New routes, permission entries or part owner rows - the ten routes and their permissions belong to `../003-list-crud-api/` and `../004-list-items-api/`.
- `next_episode` and `server_state` - owned by `../009-watchlist-read-and-state/`.
- Watchlist hiding of watched items and its title count - owned by `../009-watchlist-read-and-state/`.
- Screens, message files and the design system - no screen or shared UI rule changes here. The general Kid recipe gains a lesson because a shared backend rule changes.
- The play merge itself and the play-change event - owned by `specs/006-f01-watched-history/005-synced-join-and-dedupe/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/lists_progress.go` | Create | Per-viewer progress, counting rules and Kid filter helpers |
| `app/backend/internal/requests/lists_progress_test.go` | Create | Tests for counts, episode order, history off, shared viewers, Kid rules, removed titles and query bound |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Return progress fields and apply Kid filtering and write refusals |
| `app/backend/internal/requests/store_lists.go` | Modify | List item read on `user_list_items` only and joining with exported mediafiles facts |
| `app/backend/internal/mediafiles/store_list_reads.go` | Create | Exported batched readers `ListTitleFacts` and `ListEpisodeFacts` in the owning `mediafiles` module |
| `app/backend/internal/mediafiles/store_list_reads_test.go` | Create | Tests for the exported title and episode readers |
| `app/backend/cmd/holyarrs/router.go` | Modify | Wire `KidAllowed` and the show source into the list handlers |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated answer fields for the list routes |
| `sk-code--holyarrs/references/recipes/add-a-kid-check.md` | Modify | Add the general lesson on filtering before counting |
| `fork/holyarrs-cli/cmd_lists.go` | Modify | The CLI shows the new fields (shared decision 136) |
| `fork/holyarrs-cli/features_test.go` | Modify | The CLI shows the new fields (shared decision 136) |
| `sk-cli--holyarrs/references/commands.md` | Modify | The CLI shows the new fields (shared decision 136) |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | List progress merges the viewer's own plays and synced plays through feature 1's exported read for many titles at once, counts each episode once, and works with watch history off. When `mediaservers.WatchHistoryOn` is false, own plays still count, synced-only titles drop to unwatched and `history_off` is true. | `(go test ./app/backend/internal/requests -run TestListProgress -count=1)` exits 0 and covers a double-count merge and the off switch. |
| REQ-002 | A movie is watched after one play. A show is watched only when every aired episode outside specials is watched and at least one episode aired. An episode is aired when its air day is known and not after today (shared decisions section 7.44). Season 0 is excluded from show totals and watched counts, a watched special neither completes nor inflates a show, and a season 0 episode 0 play is a movie. Upcoming episodes count in neither `seen_episodes` nor `aired_episodes`. The show's chosen episode order maps played episodes to aired episodes. | `TestListProgress` exits 0 and covers a movie, a partly seen show, a finished show, specials, an upcoming episode and an alternate episode order. |
| REQ-003 | Per item answers carry `seen_episodes`, `aired_episodes`, `watched` and `last_watched_at`. Per list answers carry `watched`, `total`, `items_count` and `history_off`. A partly seen show reports its counts and progress bar data but adds nothing to list `watched`. `total` counts visible items and `watched` counts visible watched items. A Watchlist answer omits `watched` and `total` and returns `items_count` and item progress only. | `(go test ./app/backend/internal/requests -run TestListAnswerFields -count=1)` exits 0 and checks every field and the Watchlist omission. |
| REQ-004 | Counts are always the viewer's own, also on a list shared with the viewer. The list owner's history never leaks into a shared viewer's answer. | `TestListProgress` exits 0 and includes a shared list with a second viewer whose watched count differs from the owner's. |
| REQ-005 | Every list read hides titles above the viewer's Kid limit or without a known rating, for Library and non-Library items. Hidden items are left out of `items`, `items_count`, `total` and `watched`. A Kid answer with more than 24 non-Library unknown ratings keeps every title it could not check hidden, in a stable order, so two calls in a row never show a title and then drop it. | `(go test ./app/backend/internal/requests -run TestListKid -count=1)` exits 0 and covers an over-limit Library title, an unrated Library title, an allowed and a refused non-Library title, and 30 unknown non-Library items. |
| REQ-006 | A Kid add of an over-limit or unrated title answers 403 with `metadata.AboveLimit`. Allowed Library and non-Library titles can be added. A Kid cannot see or act on a hidden item: item delete answers 404, an order save that names it answers 400 as any id the caller cannot see, and `for-title` for a title outside the limit answers 404. An order save without the hidden ids keeps the hidden rows in their places. | `TestListKid` exits 0 and checks the 403 refusal, the allowed add, the 404 delete and `for-title` cases, and the order save with a hidden row. |
| REQ-007 | One request batches its reads, for one list or for all of them. The number of SQL queries does not grow with the number of lists or items. Item rows come from `user_list_items` through `store_lists.go`. Linked title kind, rating, state and episode order come from `mediafiles.ListTitleFacts`, and Library show air dates and episode numbers from `mediafiles.ListEpisodeFacts`. Feature 1's exported read for many titles at once is called once per request with the keys of all lists, each key once. `store_lists.go` names only the three list tables and no item issues its own title query. | `TestListProgress` exits 0 with a 500-item list and a query counter bound of at most 12 SQL queries, and with 10 lists on `GET /api/v1/my/lists` under the same bound. |
| REQ-008 | A Library title marked `removed` stays in its list as off-server, with its `title_id` link ignored for ratings and progress and its own plays still counted under the item key. A title added or matched again is linked again by phase 2's triggers. | `TestListProgress` exits 0 and includes a removed title with and without an own play. |
| REQ-012 | A show is counted against its aired episodes, never against its files (shared decisions section 8.103). A Library show with 10 aired episodes, 6 files and 6 watched episodes gives `seen_episodes: 6`, `aired_episodes: 10` and `watched: false`. | `TestListProgress` exits 0 with this case. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | `openapi.json` is regenerated from the handlers. The ten route methods, paths, permissions, scopes and part owner rows stay as phases 3 and 4 built them. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0, `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0 and `git diff --name-only -- app/backend/tools/structurecheck/testdata/route-table.txt` prints nothing. |
| REQ-010 | Add to the general Kid recipe that hidden titles are filtered before counting, that an add above the limit answers 403, and that plays are read only through the `mediaservers` export. This is a general recipe of topic 001 (shared decisions section 7.76). | `rg -n 'before counting' sk-code--holyarrs/references/recipes/add-a-kid-check.md` prints at least one line. |
| REQ-011 | No screen, message key or design system file changes in this phase. | `git diff --name-only -- app/frontend app/backend/internal/core/parts/table_screens.go` prints nothing. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests/...)` exits 0 and prints `ok` for `requests`.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0 and `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: A personal list with 9 visible titles and 4 watched returns `watched: 4`, `total: 9`, with a partly seen show showing `seen_episodes` and `aired_episodes` and adding nothing to `watched`.
- **SC-005**: A Kid list answer hides above-limit and unrated titles from items and totals, and an add above the limit answers 403 `metadata.AboveLimit`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` owns the exported read for many titles at once that other packages use, per shared decisions section 6.8, and it must work before `WatchHistoryOn` returns. | High | Keep the call in one adapter `readMergedPlays` in `lists_progress.go`. It calls `mediaservers.MergeListPlays`, quoted in `plan.md`, and only that adapter adapts if the owner changes it. Do not query `user_plays` from `requests`. |
| Dependency | `specs/006-f01-watched-history/007-dates-and-month-api/` play API answer and `user_plays` shapes | Medium | Read the exported feature 1 helper and types first. Keep the item key `(kind, tmdb_id, ref)` and the list tables from phase 2 unchanged. |
| Risk | Per-item title and Kid rating queries make a 500-item list slow | High | Read items from `user_list_items` in `store_lists.go` and call the exported batched `mediafiles.ListTitleFacts` and `mediafiles.ListEpisodeFacts` readers by list title ids. Test with a query counter on 500 items. |
| Risk | Kid filtering changes totals or reveals a hidden title through counts or 404 order | High | Filter items before counting, answer 404 for hidden write targets, and test totals, `for-title`, delete and order. |
| Risk | Episode order, specials and upcoming episodes give the wrong show total | High | Use feature 1 display episode numbers with `shows.Seasons` order rules, exclude season 0 from show totals, count only aired episodes, and test a remapped episode, a special and an upcoming episode. |
| Risk | A newer HolyArrs release changes `mediafiles/kid.go`, `shows/show_info.go` or `mediaservers/watched_mine.go` | Med | Keep progress and filtering in the new `lists_progress.go`, call upstream helpers through small functions, and reapply the few wiring lines after `fork/repin.sh`. |
| Risk | Non-Library show episode data comes from the metadata server and may fail | Med | Cache one show lookup per request by key. On failure return `aired_episodes: 0`, `watched: false` for that item and keep the rest of the list answer. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- List answer envelope: decision is `{"lists":[...]}` for `GET /my/lists` and `{"list":{...},"items":[...]}` for `GET /my/lists/{id}`. If phase 3 or 4 ships another envelope, adapt only the client in phase 6 and keep the field names.
- Watchlist progress: decision is that phase 5 returns item progress and `items_count` for a Watchlist but omits list `watched` and `total`. Phase 9 owns Watchlist hiding and title counts.
- Unknown rating for a Kid add: decision is refuse with 403 `metadata.AboveLimit`, the same as an above-limit title.
- Non-Library show with no metadata answer: decision is `aired_episodes: 0` and `watched: false` for that item. Nothing is hidden beyond the Kid check.
- A show with no aired episodes: decision is `watched: false` and it counts in `total` but in neither `watched` nor as watched.
- Show count against Library cards: decision is shared decisions section 8.103. Aired episodes count everywhere, also on Library cards, which `007/aired-count-everywhere` of feature 2 changes. Lists count the same way from the start. A file on the server never makes a show finished.
- Query bound: decision is at most 12 SQL queries per request, also for all lists at once, plus at most one metadata lookup per unique outside-Library show, at most 4 lookups at a time.
- Answer field `last_watched_at`: decision is the newest watched date among the counted episodes, empty or omitted when none count.
<!-- /ANCHOR:questions -->

---
