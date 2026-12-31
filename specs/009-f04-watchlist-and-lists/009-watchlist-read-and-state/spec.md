---
title: "Feature Specification: Phase 9: Watchlist read and server state"
description: "Make Watchlist reads hide watched titles and return next episode or title count, and add server state and next episode fields to every list row."
trigger_phrases:
  - "watchlist read and server state"
  - "watchlist next episode"
  - "list server state"
  - "phase 9 watchlist read and state"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: watchlist-read-and-state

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
| **Phase** | 9 of 11 |
| **Predecessor** | 008-sharing-order-covers |
| **Successor** | 010-watchlist-ui-and-download |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes. Watchlist reads hide watched items and carry `items_count`, `next_episode` and `server_state`. Every list item carries `server_state`, `next_episode`, `runtime_minutes`, `release_date`, `in_cinemas` and `aired_seasons`. OpenAPI and tests match. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Watchlist and personal lists specification.

**Scope Boundary**: Extend the list read answers with Watchlist filtering, next episode, server state and server counts. Add `lists_watchlist.go` and its tests. Extend `lists_progress.go`, `mediafiles/store_list_reads.go`, `routes_my_lists.go` and the API contract. Keep `store_lists.go` on the three list table names only. Update the list page data notes and add to the general route recipe. Do not change the list table schema, add routes or build Watchlist UI.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` owns `user_lists`, `user_list_items` and `user_list_people`.
- `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid/` supplies the first progress counts, Kid filter and shared-viewer counts.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` owns `user_plays` and `user_unwatched`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` supplies the exported read for many titles at once and the `history_off` rule, per shared decisions section 6.8.
- `specs/009-f04-watchlist-and-lists/001-research-watchlist-and-lists/` records the answer fields and failure guards.

**Deliverables**:
- `lists_watchlist.go` and `lists_watchlist_test.go` with Watchlist filtering and summary counts.
- `lists_progress.go` and `lists_progress_test.go` with `server_state`, `next_episode`, server counts and batched queries.
- Updated `routes_my_lists.go`, `lists_progress.go`, `mediafiles/store_list_reads.go` and `openapi.json`.
- Updated list page docs and one lesson in the general route recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
List reads from phase 5 return the same watched counts for the Watchlist and carry no server state. The Watchlist cannot hide a title once it is watched or say what comes next, and list rows cannot say whether a title is on the server, not on the server or not out yet.

### Purpose
Make Watchlist reads hide watched titles and show next episode or title count, and add server state and next episode fields to every list row.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ test -f app/backend/internal/requests/lists_watchlist.go && echo present || echo missing
missing
$ test -f app/backend/internal/requests/lists_watchlist_test.go && echo present || echo missing
missing
$ test -f app/backend/internal/requests/lists_progress.go && echo present || echo missing
missing
$ rg -n "server_state|next_episode" app/backend/internal/requests --glob '*.go' || echo "no server_state or next_episode"
no server_state or next_episode
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `lists_watchlist.go` to hide watched items from Watchlist reads for the signed-in viewer. Watched items are only hidden and never deleted (shared decisions section 7.49).
- Add Watchlist summary fields `items_count`, `next_episode`, `server_count`, `not_out_count` and `missing_count`. The Watchlist answer has no `watched` and no `total`, as phase 005 sets. `missing_count` counts visible items that are not watched and are `not_on_server`.
- Extend `lists_progress.go` with `server_state` and `next_episode` for each item and `server_state` and server counts for each list. Add the item fields the pictures show: `runtime_minutes`, `release_date` and `in_cinemas` for a movie, and `aired_seasons` for a show.
- Compute server state for Library titles from present files in `slots` and `files` through new exported `mediafiles.ListPresentItems`, and for off-Library titles from cached metadata dates through `metadata.LookupCache.GetMany`. Keep `requests/store_lists.go` on the three list table names only.
- Keep the phase 5 Kid rule, shared-viewer counts, `history_off` rule and episode order rule.
- Update the API contract and the list page docs, and add to the general route recipe.

### Out of Scope
- Watchlist row layout, Download or Request buttons, the dots menu item and empty-list suggestions - owned by `010-watchlist-ui-and-download`.
- New list tables, columns or migrations - owned by `002-list-tables-store` and `specs/006-f01-watched-history/003-plays-and-hidden-tables/`.
- Play writing, Undo or synced play merge - owned by `specs/006-f01-watched-history/005-synced-join-and-dedupe/` and `specs/006-f01-watched-history/004-personal-plays-api/`.
- Public list visibility and list copy - deferred to `specs/015-f10-public-profiles`. `POST /api/v1/my/lists/copy` is built by `015/public-lists-screen` per shared decisions section 6.20.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/lists_watchlist.go` | Create | Watchlist filter, summary counts and next episode selection |
| `app/backend/internal/requests/lists_watchlist_test.go` | Create | Tests for Watchlist hide, undo, counts and empty cases |
| `app/backend/internal/requests/lists_progress.go` | Modify | Add server state, next episode and batched progress assembly |
| `app/backend/internal/requests/lists_progress_test.go` | Modify | Add server state, episode order, history off and 500 item tests |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Pass the viewer and merge Watchlist fields into list answers |
| `app/backend/internal/mediafiles/store_list_reads.go` | Modify | Add exported `ListPresentItems`, and runtime and release dates to `ListTitleFacts`, in the owning `mediafiles` module |
| `app/backend/internal/mediafiles/store_list_reads_test.go` | Modify | Add tests for `ListPresentItems` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate answer fields and descriptions |
| `design-system/pages/lists/README.md` | Modify | Record Watchlist row fields and server state labels |
| `design-system/pages/lists/[id]/README.md` | Modify | Record next episode and server state fields |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | Add the general lesson on a read that hides rows without deleting them |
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
| REQ-001 | Watchlist reads hide watched items for the viewer and delete nothing. A movie is hidden after one play. A show is hidden when every aired episode outside specials is watched. Undo of a play brings it back. The Watchlist list answer has no `watched` and no `total`. | `(go test ./app/backend/internal/requests -run TestWatchlistHidesWatched)` exits 0 and checks that the hidden item row still stands in `user_list_items`. |
| REQ-002 | Watchlist and list answers return `next_episode` as `{"season":int,"episode":int,"name":string,"air_date":string}` or null. The next episode is the first unwatched aired episode in the show's episode order, where aired means a known air day not after today (shared decisions section 7.44). Season 0 is excluded. Season 0 episode 0 is a movie, not a show episode. | `(go test ./app/backend/internal/requests -run TestListNextEpisode)` exits 0, including a show with specials, an episode without an air day and a chosen episode order. |
| REQ-003 | Every list item and list answer carries `server_state` as `on_server`, `not_on_server` or `not_out_yet`. For a show with a next episode it looks at that episode. For a show with no next episode it looks at all aired episodes: `on_server` when every one of them has a present file. A movie with a present main file is `on_server`. A movie without a file is `not_out_yet` when at least one release date is known and `library.Stage` does not say `released`, so a movie in cinemas with a later digital date is not out yet. A movie with no known date is `not_on_server`. A show is `not_out_yet` when the episode looked at has a future air date. A removed Library title is `not_on_server`. `in_cinemas` is true for a movie without a file whose stage (`library.Stage`) is `in_cinemas`. Present files come only through `mediafiles.ListPresentItems`, cached dates only through `metadata.LookupCache.GetMany`, and `store_lists.go` keeps only the three list table names. | `(go test ./app/backend/internal/requests -run TestListServerState)` exits 0 for movie, show, a finished show with all files, not-out-yet, in-cinemas, a movie with no known date and removed title cases. |
| REQ-004 | List answers carry `server_count`, `not_out_count` and `missing_count` for visible items. `missing_count` counts only items that are not watched and are `not_on_server`. List-level `server_state` is `on_server` when every visible item is `on_server`, `not_out_yet` when all visible items are `on_server` or `not_out_yet` with at least one `not_out_yet`, and `not_on_server` otherwise. | `(go test ./app/backend/internal/requests -run TestListServerCounts)` exits 0. |
| REQ-005 | Progress counts merge own and synced plays once per episode. With watch history off, own plays still count and `history_off` is true. A shared viewer gets their own counts. A Kid sees only allowed titles. A 500 item list uses batched queries with a query count bound. | `(go test ./app/backend/internal/requests -run 'TestListProgress|TestListKid|TestListBatch')` exits 0. |
| REQ-006 | The API contract lists the new answer fields and the route table stays unchanged. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0 and `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The list page docs record the Watchlist and server state fields, and the general route recipe says that a read which hides rows never deletes them. This is a general recipe of topic 001 (shared decisions section 7.76). | `rg -n 'hides rows' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` prints at least one line. `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A watched movie and a finished show leave the Watchlist read, and Undo brings them back.
- **SC-002**: Watchlist reads give `items_count` and `next_episode` and no watched count.
- **SC-003**: Every item and list answer has a stable `server_state` for movie and show cases.
- **SC-004**: Own ticks count with watch history off, shared viewers see their own counts, and Kid filtering is stable for more than 24 unknown off-Library items.
- **SC-005**: `(go test ./app/backend/internal/requests/...)` and the API contract tests exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid/` | Progress counts and Kid filter come from phase 5 | Build after phase 5 and call its exported helpers. Keep all new logic in `lists_watchlist.go` and `lists_progress.go`. |
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` | No exported read for many titles at once or `history_off` flag | Wait for the feature 1 export named in shared decisions section 6.8. Add no duplicate merge in `requests`. |
| Dependency | `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | List tables and stores are owned by phase 2 | Read the columns from phase 2. Add no table or column here. |
| Risk | Episode order and specials change totals or next episode | A finished show stays in the Watchlist or a partly seen show counts wrong | Exclude season 0 and use the show episode order helper. Test a chosen order, specials and season 0 episode 0. |
| Risk | Off-Library metadata calls fail or cost too much | List reads slow down or flip state between calls | Use the cached metadata provider. Count at most 24 Kid rating lookups per answer. When no future date is known, return `not_on_server`. Test repeated calls. |
| Risk | Kid rating cap drops items silently and depends on order | Unstable list totals | Hide unknown or above-limit items in stable item-id order and test a list longer than 24 off-Library items twice for the same answer. |
| Risk | OpenAPI drift on a newer release | Contract test fails | Regenerate `openapi.json` with `(go generate ./app/backend/cmd/holyarrs)`. Never hand merge generated output. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does a Watchlist list answer return for `watched` and `total`? Decision: it omits both, as phase 005 does.
- What is `server_state` of a show with nothing left to watch and nothing coming? Decision: it comes from all aired episodes, so a complete show on the server reads `on_server`.
- Which fields does the Lists page of phase 011 need? Decision: `runtime_minutes`, `release_date`, `in_cinemas`, `aired_seasons`, `next_episode`, `seen_episodes`, `aired_episodes` and `last_watched_at` per item. The counts of each shelf are worked out from the items of the list.
- What is `next_episode` when a show has no aired unwatched episode? Decision: the first upcoming episode if its air date is known, else null.
- What is `next_episode` on a list? Decision: the first non-null item `next_episode` in list position order.
- When is a movie `not_out_yet`? Decision: when it has no present file and its cinema, digital or physical date from cached metadata is after now.

<!-- /ANCHOR:questions -->

---
