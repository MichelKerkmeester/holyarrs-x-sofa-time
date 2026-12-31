---
title: "Implementation Plan: Progress counts and Kid filter"
description: "Add per-viewer progress from merged own and synced plays to the list answers, read list items from user_list_items and linked titles and episodes through exported mediafiles readers, and apply the Kid limit to every list read and write with the wired KidAllowed lookup and metadata show source."
trigger_phrases:
  - "list progress and kid plan"
  - "list counts watcher plan"
  - "kid filter lists plan"
  - "phase 5 watchlist lists plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Progress counts and Kid filter

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` ServeMux and SQLite |
| **Framework** | HolyArrs backend packages `requests`, `mediaservers`, `mediafiles`, `shows`, `metadata` and `core/database` |
| **Storage** | Existing list tables from `../002-list-tables-store/` and play tables from `specs/006-f01-watched-history/003-plays-and-hidden-tables/` |
| **Testing** | `go test` package tests and `(go test -tags structure ./app/backend/tools/structurecheck)` |

### Overview
Add `lists_progress.go` with the counting rules and Kid filters for list answers. Read list items from `user_list_items` in `store_lists.go`, read linked titles and Library episodes through exported batched readers in `mediafiles/store_list_reads.go`, call feature 1's `mediaservers.MergeListPlays` (the read of shared decisions section 6.8) once per request for all lists together, and add the progress and Kid rules to `routes_my_lists.go`. Wire `KidAllowed` and the show metadata source in `router.go`, regenerate `openapi.json`, add to the general Kid recipe and prove the result with request, command and structure tests.
No mockup needed: this phase changes no screen.
The CLI gets one small task: it shows the watched and total counts of lists and titles where `lists` prints them (shared decision 136). No route is added.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/backend/internal/requests/routes_my_lists.go && test -f app/backend/internal/requests/store_lists.go && echo ok` prints `ok`
- [ ] `rg -n 'GET /api/v1/my/lists/for-title|POST /api/v1/my/lists/\{id\}/items' app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/requests/...)` exits 0 and prints `ok`
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Handler, batched store reads and one progress helper

### Key Components
- **`lists_progress.go`**: New file with the counting rules and Kid filter. It holds `progressInput`, `progressResult`, `itemProgress` and `listProgress` types, the pure helpers `countMovie`, `countShow` and `sumList`, the batched Kid filter `visibleItems`, and the adapter `readMergedPlays` that calls `MergeListPlays(ctx context.Context, q database.Lister, userID int64, keys []PlayKey) (map[PlayKey]MergedTitle, error)` of `mediaservers/plays_merge.go`, as `006-f01-watched-history/005-synced-join-and-dedupe` defines it. Keys have season and episode 0. Each `MergedTitle` holds `Episodes`, each with `WatchedAt`, `Own`, `Synced`, `Hidden` and `PlayID`. An episode marked `Hidden` does not count. It queries no table itself and reads the play tables only through the `mediaservers` export.
- **`store_lists.go`**: Adds `listItems(ctx, q, listIDs)`, one query that returns the rows of all the given lists grouped by list id, reading `user_list_items` only, and joins them in Go with the exported mediafiles facts. It holds SQL for `user_lists`, `user_list_items` and `user_list_people` only and names no upstream table.
- **`mediafiles/store_list_reads.go`**: New file in the owning `mediafiles` module. Exports `ListTitleFacts(ctx, q, titleIDs)` returning kind, rating, state, episode order and source ids for each Library title id, and `ListEpisodeFacts(ctx, q, titleIDs)` returning Library episode season, alternate numbers, air date and air day for each show title id. All SQL for `titles` and `items` stays in this mediafiles file.
- **`routes_my_lists.go`**: Extends `ListHandlers` with `KidAllowed func(ctx context.Context, v metadata.View, refs []mediafiles.RatingRef, n int) []bool` and `ShowSource func(name string) (metadata.ShowProvider, error)`. `GET /my/lists` and `GET /my/lists/{id}` call `listProgress` before writing JSON. `POST /items`, `DELETE /items/{itemId}`, `PUT /order` and `GET /for-title` apply the Kid rules. Other handlers keep their contracts.
- **`router.go`**: Wires `KidAllowed: a.kidAllowed` and `ShowSource: a.shows.ShowSource` on the list handler built in phase 3. No new route is registered.
- **`openapi.json`**: Regenerated from the request and answer types. No manual edit.
- **`add-a-kid-check.md`**: The general Kid recipe gains the lesson on filtering a list before counting and on reading plays through the `mediaservers` export.

### Data Flow
A list request reads the viewer from the signed-in session. The handler loads the item rows of every list in the answer with one `listItems` call. It collects each title key and title id once, so a title on three lists is checked, merged and looked up once. The Kid filter runs first: Library items are checked against title kind and rating from `mediafiles.ListTitleFacts` with `metadata.View.Allows`, while non-Library items and unlinked items go to the wired `KidAllowed` lookup with a stable item order and a cap of 24 lookups per answer. Hidden items are removed before any count. `lists_progress.go` then calls `MergeListPlays` once for the visible keys of all lists. Each list is then summed from that one result in Go. This read already joins own plays and synced plays, hides synced rows and works before `WatchHistoryOn` returns. Each item is counted by `kind`: a movie is watched after one play. A show counts aired episodes outside season 0 and compares watched aired episodes with the show's aired total from Library episode rows from `mediafiles.ListEpisodeFacts` or the metadata show source for an outside-Library show. `sumList` counts watched visible titles and visible items, omits `watched` and `total` for a Watchlist, and sets `history_off` from `mediaservers.WatchHistoryOn(ctx, q)`. The final fields are written in the JSON shapes below.

### Tables Read and Owned by Others

No table is defined in this phase. This phase reads these columns through the listed owners and writes no new table or migration.

| Table | Owner folder | Columns read and type |
|---|---|---|
| `user_lists` | `../002-list-tables-store/` | `id INTEGER PRIMARY KEY`, `user_id INTEGER NOT NULL`, `name TEXT NOT NULL`, `kind TEXT NOT NULL`, `shared INTEGER NOT NULL`, `sort INTEGER NOT NULL` |
| `user_list_items` | `../002-list-tables-store/` | `id INTEGER PRIMARY KEY`, `list_id INTEGER NOT NULL`, `kind TEXT NOT NULL`, `tmdb_id TEXT NOT NULL`, `ref TEXT NOT NULL`, `title_id INTEGER NULL`, `position INTEGER NOT NULL`, `import_run_id INTEGER NULL` nullable, no default, `NULL` for rows added by hand |
| `user_list_people` | `../002-list-tables-store/` | `list_id INTEGER NOT NULL`, `user_id INTEGER NOT NULL` |
| `titles` | HolyArrs 1.4.26 `migrations/main/0002_domain.sql` | Read only through `mediafiles.ListTitleFacts`, not SQL in `requests`. `id INTEGER PRIMARY KEY`, `kind TEXT NOT NULL`, `rating TEXT`, `state TEXT NOT NULL`, `source_ids TEXT NOT NULL`, `episode_order TEXT`, `episode_group_id TEXT NULL` |
| `items` | HolyArrs 1.4.26 `migrations/main/0002_domain.sql` | Read only through `mediafiles.ListEpisodeFacts`, not SQL in `requests`. `title_id INTEGER NOT NULL`, `kind TEXT NOT NULL`, `numbers TEXT`, `air_date TEXT`, `air_day TEXT` |
| `parts` | HolyArrs 1.4.26 `migrations/main/0002_domain.sql` | Read only through `mediafiles.ListEpisodeFacts`, not SQL in `requests`. `id INTEGER PRIMARY KEY`, `title_id INTEGER NOT NULL`, `kind TEXT NOT NULL`, `number INTEGER` |
| `user_plays` | `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | Read only through feature 1's exported merge. Key columns `kind TEXT`, `tmdb_id TEXT`, `ref TEXT`, `season INTEGER`, `episode INTEGER`, `watched_at TEXT` |
| `user_unwatched` | `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | Read only through feature 1's exported merge. Key columns `kind TEXT`, `tmdb_id TEXT`, `ref TEXT`, `season INTEGER`, `episode INTEGER`, `hidden_before TEXT` |

### Routes, Permissions and Kid Rule

No route is added or changed in method, path, permission, scope or part owner. All ten routes keep `webserver.NeedSignedIn`, the `parts.Media` owner row from `../003-list-crud-api/` and the scope from `../004-list-items-api/`.

| Method and path | Who | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/my/lists` | signed in | `webserver.NeedSignedIn` | `read` | `parts.Media` | Hidden items removed. `items_count`, `total` and `watched` count only visible items. Watchlist omits `watched` and `total`. |
| `POST /api/v1/my/lists` | signed in, owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Creates only the caller's list. No title filter on an empty list. |
| `GET /api/v1/my/lists/for-title` | signed in | `webserver.NeedSignedIn` | `read` | `parts.Media` | A Kid asking for a title outside the limit or with unknown rating gets 404. Own and shared lists only, with `owner_id` and `owner_display_name`. |
| `GET /api/v1/my/lists/{id}` | owner or picked viewer | `webserver.NeedSignedIn` | `read` | `parts.Media` | Hidden items removed before counts. A list with no visible items answers empty `items` and zero counts. |
| `PUT /api/v1/my/lists/{id}` | owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Owner only. A picked viewer gets 403 and an unshared person 404. |
| `DELETE /api/v1/my/lists/{id}` | owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Owner only. Deletes list, items and sharing rows only in this phase. Later features add their own cleanup in the same transaction per shared decisions section 6.16. |
| `PUT /api/v1/my/lists/{id}/sharing` | owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Owner only. A Kid may send an empty list only (phase 003). A Kid sees no shared list. |
| `POST /api/v1/my/lists/{id}/items` | owner or picked viewer | `webserver.NeedSignedIn` | `write` | `parts.Media` | Over-limit or unrated title answers 403 `metadata.AboveLimit`. Allowed titles are stored. |
| `DELETE /api/v1/my/lists/{id}/items/{itemId}` | owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Hidden or unknown item answers 404. Deleting an item keeps the viewer's plays. |
| `PUT /api/v1/my/lists/{id}/order` | owner | `webserver.NeedSignedIn` | `write` | `parts.Media` | Takes the ids the owner can see (shared decisions section 7.51). Hidden rows keep their places. A missing, hidden or unknown id answers 400. |

### Request and Answer Fields

No request body carries `user_id`. The viewer always comes from the session.

| Route | Request fields |
|---|---|
| `GET /api/v1/my/lists` | None |
| `POST /api/v1/my/lists` | `name` string trimmed non-empty, `kind` `watchlist` or `personal` (from phase 3) |
| `GET /api/v1/my/lists/for-title` | Query `kind` `movie` or `show`, `tmdb_id` string, `ref` string, at least one of `tmdb_id` or `ref` non-empty |
| `GET /api/v1/my/lists/{id}` | Path `id` integer |
| `PUT /api/v1/my/lists/{id}` | Path `id` integer, phase 3 fields such as `name` |
| `DELETE /api/v1/my/lists/{id}` | Path `id` integer |
| `PUT /api/v1/my/lists/{id}/sharing` | Path `id` integer, `user_ids` integer array (phase 3) |
| `POST /api/v1/my/lists/{id}/items` | Path `id` integer, `kind` `movie` or `show`, `tmdb_id` string, `ref` string, at least one non-empty, optional `position` integer (phase 4) |
| `DELETE /api/v1/my/lists/{id}/items/{itemId}` | Path `id` integer, path `itemId` integer |
| `PUT /api/v1/my/lists/{id}/order` | Path `id` integer, `item_ids` integer array |

Answer fields for `GET /api/v1/my/lists` and `GET /api/v1/my/lists/{id}`:

| Field | Type | Owner phase | Rule in this phase |
|---|---|---|---|
| `id` | int64 | 003 | Unchanged |
| `name` | string | 003 | Unchanged |
| `kind` | string | 003 | `watchlist` or `personal` |
| `shared` | bool | 003 | Unchanged |
| `sort` | int64 | 003 | Unchanged |
| `cover_kind` | string | 003 | Unchanged |
| `cover_tmdb_id` | string | 003 | Unchanged |
| `cover_ref` | string | 003 | Unchanged |
| `owner_id` | int64 | 003 | Blank `0` for own lists, filled for shared lists |
| `owner_display_name` | string | 003 | Blank for own lists, filled for shared lists |
| `owner_avatar_url` | string | 003 | Blank for own lists, filled for shared lists |
| `by_name` | string | 003 | Unchanged |
| `shared_with` | []int64 | 003 | Unchanged |
| `shared_with_names` | []string | 003 | Unchanged |
| `updated_at` | string | 003 | Unchanged |
| `watched` | int64, omitted on Watchlist | 005 | Count of visible items with `watched: true`. A partly seen show adds 0. |
| `total` | int64, omitted on Watchlist | 005 | Count of visible items. |
| `items_count` | int64 | 003 base, 005 filtered | Count of visible items after Kid filtering. |
| `history_off` | bool | 005 | True when `mediaservers.WatchHistoryOn` is false. |
| `next_episode` | object, omitted | 009 | Not set in this phase. |
| `server_state` | string, omitted | 009 | Not set in this phase. |
| `server_count` | int64 | 009 | Not set in this phase. |
| `not_out_count` | int64 | 009 | Not set in this phase. |
| `missing_count` | int64 | 009 | Not set in this phase. |

Answer fields per item in `GET /api/v1/my/lists/{id}`:

| Field | Type | Owner phase | Rule in this phase |
|---|---|---|---|
| `id` | int64 | 004 | Unchanged |
| `kind` | string | 004 | `movie` or `show` |
| `tmdb_id` | string | 004 | Unchanged |
| `ref` | string | 004 | Unchanged |
| `title_id` | int64 nullable | 004 | `0` or null when not linked or when the Library title is removed |
| `position` | int64 | 004 | Unchanged |
| `import_run_id` | int64 nullable | 004 | Unchanged. Nullable with no default and `NULL` for rows added by hand. |
| `seen_episodes` | int64 | 005 | Watched aired episodes outside specials for a show, or `1` or `0` for a movie. |
| `aired_episodes` | int64 | 005 | Aired episodes outside specials for a show, or `1` for a movie. |
| `watched` | bool | 005 | Movie after one play. Show when `aired_episodes > 0` and `seen_episodes >= aired_episodes`. |
| `last_watched_at` | string, omitted | 005 | Newest watched date among counted episodes in UTC `database.TimeLayout`, omitted when none count. |
| `next_episode` | object, omitted | 009 | Not set in this phase. |
| `server_state` | string, omitted | 009 | Not set in this phase. |

### Counting Rules

- One item key is `(kind, tmdb_id, ref)`. Own and synced episodes are merged by feature 1 before counting, so one episode watched on a server and marked by hand counts once. Own plays stay visible when watch history is off.
- A movie is watched after one play with season and episode 0. `seen_episodes` is 1 or 0 and `aired_episodes` is 1.
- A show counts only aired episodes with season greater than 0. Aired means the air day is known and not after today, for Library and outside-Library shows alike. A show's watched state needs at least one aired episode and every aired non-special episode watched. A watched season 0 episode does not complete or inflate the show.
- The Library show episode set follows the show's chosen episode order. Episode rows from `items` with `alt_season` and `alt_episode` follow the same rule as `shows.groupSeasons` (`app/backend/internal/shows/episode_order.go:13-60`). A display episode maps to the merged played episode by display season and episode. An `outside_order` episode keeps its TMDB numbers.
- For a show outside the Library, the aired episode set comes from the metadata show source through the wired `ShowSource` call. Only episodes with a known air day not after today count (shared decisions section 7.44), season 0 is skipped, and one lookup per unique key is cached for the request. Lookups run at most 4 at a time with the request's context, so a closed page stops them. A movie, and a show in the Library, need no lookup.
- A partly seen show returns `seen_episodes` and `aired_episodes` and `watched: false`. It counts in list `total` and adds nothing to list `watched`.
- A Watchlist answer returns item progress and `items_count`, never `watched` or `total`. Phase 9 owns its filtered read.
- Lists count aired episodes outside specials, as every screen does (shared decisions section 8.103). `007/aired-count-everywhere` of feature 2 brings the Library cards to the same rule. The number of files never counts: a Library show with fewer files than aired episodes is not watched until the viewer has played every aired episode.

### Kid Filter Rules

- `KidMax` is already in `requests.Deps` (`app/backend/internal/requests/routes.go:12-16`). `TitleAllowed` (`app/backend/internal/mediafiles/kid.go:34-36`), `KidAllowed` (`kid.go:198-244`) and `AllowedTitleIDs` (`kid.go:372-386`) exist in 1.4.26. This phase uses `mediafiles.ListTitleFacts` for batched Library ratings and the wired `KidAllowed` for non-Library and unlinked items. No rating SQL runs in `store_lists.go`.
- Filter order: resolve item keys, split Library items from non-Library items, check Library items with `metadata.View.Allows(kind, rating)`, call `KidAllowed` once for the non-Library refs with a stable item order, drop hidden items, then compute progress and totals.
- A non-Library item with no rating from cache or TMDB, or an unrated Library item, stays hidden. `KidAllowed` caps lookups at `RatingLookupsPerRequest` 24 per answer and `ratingLookupsPerMinute` 120 per person (`kid.go:53-59`). An item whose lookup is skipped beyond the cap stays hidden in the answer and is never shown later in the same answer with a changed state.
- A Kid add checks allowed key before the insert. Over-limit or unrated answers 403 with `metadata.AboveLimit`. A hidden item id in delete answers 404. The Kid filter is added to `visibleItemIDs` of phase 004, so an order save that names a hidden id answers 400 and hidden rows keep their places. `GET /for-title` for a hidden title answers 404.

### Components and Message Files

| Area | Value |
|---|---|
| Components | None. No Svelte component changes. |
| Message files | None. No file under `app/frontend/src/lib/core/i18n/messages/` changes. |
| Design system | None. No screen or shared UI rule changes. The design system folder is confirmed unchanged. |
| Code skill | `sk-code--holyarrs/references/recipes/add-a-kid-check.md` records filtering before counting, the 403 on an add and the read of plays through the `mediaservers` export. |
| New packages | None. |

### Upstream Files Edited and Release-Move Conflicts

Upstream HolyArrs 1.4.26 files edited by this phase:
- `app/backend/cmd/holyarrs/router.go`: add two fields to the list handler wiring beside the `OutsideListHandlers` and `FollowHandlers` rows at lines 78 to 80 and 151 to 153.
- `app/backend/cmd/holyarrs/openapi.json`: generated snapshot, never hand-edited.

Fork files touched: `routes_my_lists.go` and `store_lists.go` are created by phases 3 and 4 in this fork, so upstream does not carry them. `lists_progress.go`, `lists_progress_test.go`, `mediafiles/store_list_reads.go`, `mediafiles/store_list_reads_test.go` are fork files. The general Kid recipe stands in `sk-code--holyarrs/` (shared decision 139). Phase 2 owns the migration and table files, which this phase does not edit.

On a move to a newer release, `fork/repin.sh` replays our commits and aborts with the shared-file list when HolyArrs changed the same lines (`fork/repin.sh:42-46`). Solve a conflict in `router.go` by reopening the new upstream copy and adding the same two wiring fields to the list handler, keeping upstream routes around it. Never hand-merge `openapi.json`. Regenerate it with `(cd app/backend/cmd/holyarrs && go test -run TestOpenAPIGenerated -update .)` and run `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` and `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)`. If upstream changes `mediafiles/kid.go`, `shows/show_info.go` or `mediaservers/store_watch.go`, keep calls inside `lists_progress.go` and `mediafiles/store_list_reads.go` and reapply only small adapters. Run the request tests and the structure check after the move.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 2 to 4 list files, the feature 1 play routes and the design system and skill folders exist. Implementation adds progress types and counting rules, the list item read in `store_lists.go`, the exported mediafiles title and episode readers, progress fields in the list routes, Kid filtering on reads and writes, handler wiring in `router.go`, tests, the regenerated `openapi.json` and the lesson in the general Kid recipe. Verification runs the request tests, the targeted command tests, the structure check, vet and a no-screen-change check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. The web build is not part of this phase.

| Command | Expected output |
|---|---|
| `(go test ./app/backend/internal/requests/...)` | `ok` for `requests` and exit 0 |
| `(go test ./app/backend/internal/requests -run 'TestListProgress|TestListAnswerFields|TestListKid' -count=1)` | `ok` for `requests` and exit 0 |
| `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` | `ok` for `cmd/holyarrs` and exit 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` | `ok` for `structurecheck` and exit 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | `ok` for `structurecheck` and exit 0 |
| `(go vet ./app/backend/internal/requests/...)` | No output and exit 0 |

The request tests use the existing handler harness in `app/backend/internal/requests/main_test.go`, a temporary `holyarrs.db` with the fork migration series from feature 1 and phase 2, and seeded `user_lists` and `user_list_items` rows. Seed plays through feature 1's play store and routes. Cover a 500-item list with a query counter around the handler's read handle. Cover 10 lists that share titles (one merge call, same query bound, one lookup per unique show). Cover a shared list with two viewers, watch history off, a removed Library title, an alternate episode order, a special, an upcoming episode, a Kid over the limit and a Kid on an unrated title. Cover the 24 lookup cap with 30 unknown non-Library items and assert the answer is stable across two calls.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` for the three list tables and their stores.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` and `004-list-items-api/` for `routes_my_lists.go`, `store_lists.go`, scopes, part owner and the ten routes.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/`, `004-personal-plays-api/` and `005-synced-join-and-dedupe/` for the play tables, play routes and exported read for many titles at once.
- `specs/006-f01-watched-history/007-dates-and-month-api/` for the batch play request and date fields if needed by tests.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for the design system confirmation and recipe update.
- The Go 1.27.5 toolchain and existing dependencies. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: list counts are wrong, a shared viewer sees the owner's history, watch history off drops own plays, a Kid sees or adds an above-limit title, or the request, command or structure tests fail. Revert the phase commit or commits with `git revert <commit>`.

The new `lists_progress.go`, `lists_progress_test.go`, `mediafiles/store_list_reads.go` and `mediafiles/store_list_reads_test.go` are deleted. `routes_my_lists.go` and `store_lists.go` return to their phase 4 answers without progress fields. The two `router.go` wiring fields revert. `openapi.json` is regenerated from the reverted handlers with `(cd app/backend/cmd/holyarrs && go test -run TestOpenAPIGenerated -update .)`. No table, migration, route, permission or stored row belongs to this phase, so no data restore is needed. Existing list rows and plays stay valid.
<!-- /ANCHOR:rollback -->

---
