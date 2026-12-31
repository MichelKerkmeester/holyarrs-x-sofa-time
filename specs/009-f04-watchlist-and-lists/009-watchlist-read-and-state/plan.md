---
title: "Implementation Plan: Phase 9: Watchlist read and server state"
description: "Filter watched items from Watchlist reads, compute next episode and server state per item, and carry server counts and Watchlist summary fields on list answers."
trigger_phrases:
  - "watchlist read and state plan"
  - "watchlist next episode plan"
  - "list server state plan"
  - "phase 9 watchlist read and state plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: watchlist-read-and-state

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend with `net/http` handlers and SQLite. No frontend change. |
| **Framework** | HolyArrs `requests` module, `mediaservers` exported read for many titles at once, `shows` episode order helpers, `metadata` provider and `mediafiles` Kid and list-read helpers. |
| **Storage** | Reads the phase 002 list tables, the feature 1 play tables and existing Library tables. No schema change. |
| **Testing** | `(go test ./app/backend/internal/requests/...)`, `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')`, and `(go test -tags structure ./app/backend/tools/structurecheck)`. |

### Overview
Add `lists_watchlist.go` to remove watched items from Watchlist reads and build the Watchlist summary. Extend `lists_progress.go` to compute `next_episode` and `server_state` in batches from the viewer's merged plays and the Library file tables. Update the list routes and OpenAPI contract, then prove the result with unit tests for Watchlist hiding, episode order, server state, Kid filtering, history off and a 500 item list.
No mockup needed: this phase changes no screen.
The CLI gets one small task: it shows the next episode and the server state where `lists` prints them (shared decision 136). No route is added.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 5 files exist: `(test -f app/backend/internal/requests/lists_progress.go && echo present)` prints `present`.
- [ ] The feature 1 exported read for many titles at once exists: `(rg -n 'WatchHistoryOn|^func [A-Z]' app/backend/internal/mediaservers/plays_merge.go)` prints matching lines.
- [ ] The list route file exists: `(test -f app/backend/internal/requests/routes_my_lists.go && echo present)` prints `present`.
- [ ] The list tables are present in phase 002 and not in the 1.4.26 upstream migrations: `ls app/backend/internal/core/database/migrations/fork/*_user_lists.sql && echo present` prints the path and `present` after phase 002.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests/...)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin list handlers with batched viewer reads

### Key Components
- **`app/backend/internal/requests/lists_watchlist.go`**: `watchedFilter(listKind, viewer, items)` leaves out a movie when the viewer has one play, and a show when every aired episode outside specials is watched, and keeps a partly watched show. It writes nothing. A watched title that is added again stays hidden, and the add still answers 201 or 200; phase 010 tells the person. It is added to `visibleItemIDs` of phase 004, so an order save keeps hidden rows in place. It returns `items_count` as the remaining title count and `next_episode` as the first non-null item `next_episode` in position order, omits `watched` and `total`, and adds `server_count`, `not_out_count` and `missing_count` from the remaining items.
- **`app/backend/internal/requests/lists_progress.go`**: keeps the phase 5 watched, seen and aired counts. It adds `nextEpisodeFor(show, viewedEpisodes)` and `serverStateFor(item, nextEpisode, present, dates)` using `mediafiles.ListPresentItems` and cached metadata dates. `nextEpisodeFor` walks episodes in the show episode order, keeps season numbers above 0, and returns the first aired unwatched episode. When no aired episode is unwatched it returns the first upcoming episode with a known air date, else `null`. `serverStateFor` returns `on_server` when a present main file exists for the movie or for the next episode of a show, or, for a show with no next episode, when every aired episode has one, `not_out_yet` when there is no file and it is not out, else `not_on_server`. Not out means: for a movie, at least one release date is known and `library.Stage` is not `released` (a date after now alone would be wrong for a movie out after 90 days in cinemas); for a show, the episode looked at has a future air date.
- **`app/backend/internal/mediafiles/store_list_reads.go`**: adds exported `ListPresentItems(ctx, q, titleIDs)` returning present main file rows for movies and episodes by title id, and adds `runtime_minutes` and the three release dates to `ListTitleFacts`. SQL for `items`, `slots`, `files` and `versions` stays in the owning `mediafiles` module. `metadata.LookupCache.GetMany` reads cached metadata rows in the owning `metadata` module. No query runs per item. As in phase 005, one request calls each of `ListPresentItems` and `GetMany` once, with the titles and keys of all lists. An off-Library title with no cached data has unknown dates, so it is `not_on_server`. `in_cinemas` comes from `library.Stage` over `library.Dates` (`library/gate.go:82-95`).
- **`app/backend/internal/requests/store_lists.go`**: keeps only `user_lists`, `user_list_items` and `user_list_people` SQL from phases 002 to 005. This phase adds no foreign-table SQL to it.
- **`app/backend/internal/requests/routes_my_lists.go`**: passes the signed-in person, `KidMax`, allowed title ids and `history_off` into the progress and Watchlist builders. It uses `lists_watchlist.go` only when `list.kind == "watchlist"` and keeps the same envelope for both list kinds.
- **`app/backend/cmd/holyarrs/openapi.json`**: regenerated with `(go generate ./app/backend/cmd/holyarrs)` for the new answer fields and descriptions.

### Data Contract

Tables: none created or changed. These columns are read from tables owned by other features. No table in `specs/context/decisions/shared-decisions.md` is defined here. Rows from upstream tables are read only through `mediafiles.ListTitleFacts`, `mediafiles.ListEpisodeFacts`, `mediafiles.ListPresentItems` and `metadata.LookupCache.GetMany`, never through SQL in `requests/store_lists.go`.

| Owner folder | Table | Column | Type and rule | Use |
|---|---|---|---|---|
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_lists` | `id` | INTEGER PRIMARY KEY | List read |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_lists` | `user_id` | INTEGER NOT NULL | Owner |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_lists` | `kind` | TEXT `'watchlist'` or `'personal'` | Watchlist filter |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_lists` | `cover_kind` | TEXT `''`, `'movie'` or `'show'` | List cover |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `id` | INTEGER PRIMARY KEY | Item id |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `list_id` | INTEGER NOT NULL | Batch by list id |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `kind` | TEXT `'movie'` or `'show'` | Key |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `tmdb_id` | TEXT NOT NULL DEFAULT `''` | Key |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `ref` | TEXT NOT NULL DEFAULT `''` | Key |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `title_id` | INTEGER NULL | Library match |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_items` | `position` | INTEGER NOT NULL | Order |
| `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | `user_list_people` | `list_id`, `user_id` | INTEGER NOT NULL, PK pair | Shared viewer read |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `id` | INTEGER PRIMARY KEY | Own play |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `user_id` | INTEGER NOT NULL | Viewer |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `kind`, `tmdb_id`, `ref` | TEXT | Title key |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `season`, `episode` | INTEGER NOT NULL DEFAULT 0 | Episode key |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `title_id` | INTEGER NULL | Library join |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_plays` | `watched_at` | TEXT NOT NULL | Play date |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_unwatched` | `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode` | same keys as `user_plays` | Hide synced plays |
| `specs/006-f01-watched-history/003-plays-and-hidden-tables/` | `user_unwatched` | `hidden_before` | TEXT NOT NULL | Hide cut-off |
| Upstream `0002_domain.sql` and later migrations | `titles` | `id` | INTEGER PRIMARY KEY | Library join |
| Upstream `0002_domain.sql` and later migrations | `titles` | `kind` | TEXT `'movie'`, `'show'` or `'artist'` | Kind |
| Upstream `0002_domain.sql` and later migrations | `titles` | `source_ids` | TEXT JSON | TMDB id |
| Upstream `0002_domain.sql` and later migrations | `titles` | `state` | TEXT, `'removed'` means off server | Removed title |
| Upstream `0002_domain.sql` and later migrations | `titles` | `episode_order`, `episode_group_id` | TEXT NULL | Episode order |
| Upstream `0043_title_details.sql` | `titles` | `rating` | TEXT NOT NULL DEFAULT `''` | Kid filter |
| Upstream `0043_title_details.sql` | `titles` | `runtime_minutes` | INTEGER NOT NULL DEFAULT 0 | Movie running time |
| Upstream `0007_m1_titles.sql` | `titles` | `cinema_date`, `digital_date`, `physical_date` | TEXT NULL | Not out yet |
| Upstream `0002_domain.sql` | `parts` | `id`, `title_id`, `kind`, `number`, `dropped_at` | INTEGER, INTEGER, TEXT, INTEGER, TEXT NULL | Seasons |
| Upstream `0002_domain.sql` | `items` | `id`, `title_id`, `part_id`, `kind`, `numbers`, `name`, `air_date`, `dropped_at` | INTEGER, INTEGER, INTEGER, TEXT, TEXT JSON, TEXT, TEXT, TEXT NULL | Episodes |
| Upstream `0002_domain.sql` | `slots` | `item_id`, `version_id`, `state`, `file_id` | INTEGER, INTEGER, TEXT, INTEGER NULL | Present file |
| Upstream `0002_domain.sql` | `files` | `id`, `version_id`, `state`, `role` | INTEGER, INTEGER, TEXT, TEXT | Present main file |

Route methods, request and answer fields:

| Method and path | Permission | Scope | Part owner | Request | Answer additions |
|---|---|---|---|---|---|
| `GET /api/v1/my/lists` | `webserver.NeedSignedIn` | read | `Media` | none | `{"lists": [ List]}` with Watchlist filter and summary |
| `GET /api/v1/my/lists/{id}` | `webserver.NeedSignedIn` | read | `Media` | none | `{"list": List, "items": [ Item]}` with Watchlist filter and item fields |

No route is added or removed. `List` fields in full: `id` integer, `name` string, `kind` string, `shared` boolean, `sort` integer, `cover_kind` string, `cover_tmdb_id` string, `cover_ref` string, `owner_id` integer, `owner_display_name` string, `owner_avatar_url` string, `by_name` string, `shared_with` array, `shared_with_names` array, `updated_at` string, `first_item` object or absent (phase 008), `watched` integer (absent on a Watchlist), `total` integer (absent on a Watchlist), `items_count` integer, `next_episode` object or null, `server_state` string, `history_off` boolean, `server_count` integer, `not_out_count` integer, `missing_count` integer. `Item` fields in full: `id` integer, `kind` string, `tmdb_id` string, `ref` string, `title_id` integer or null, `position` integer, `import_run_id` integer or null, `seen_episodes` integer, `aired_episodes` integer, `watched` boolean, `next_episode` object or null, `last_watched_at` string or null, `server_state` string, `runtime_minutes` integer (0 when unknown), `release_date` string `YYYY-MM-DD` or `""`, `in_cinemas` boolean, `aired_seasons` integer (seasons above 0 with an aired episode, 0 for a movie). `NextEpisode` fields: `season` integer, `episode` integer, `name` string, `air_date` string in UTC RFC 3339 or `""`.

`server_state` values are exactly `on_server`, `not_on_server` and `not_out_yet`.

Kid rule: all list routes use `NeedSignedIn`, so Kids reach them. The phase 5 handlers filter Library titles through `AllowedTitleIDs` and `TitleAllowed` (`mediafiles/kid.go:34`, `mediafiles/kid.go:366`) and off-Library titles through `KidAllowed` (`mediafiles/kid.go:198`) with `RatingLookupsPerRequest = 24` (`mediafiles/kid.go:55`). Above-limit and unrated items stay hidden and are left out of `items_count`, `server_count`, `not_out_count` and `missing_count`. When the lookup cap is reached, the remaining unknown items stay hidden in stable item-id order across calls.

### Frontend Components and Message Files
Component names: none in this phase. The existing list page files in `app/frontend/src` are not edited. Message files: none in this phase. The download control of the rows is built in phase 010 and the Watchlist shelves in phase 011. The design system page docs are updated with the new field labels only.

### Data Flow
1. A signed-in person calls `GET /api/v1/my/lists` or `GET /api/v1/my/lists/{id}`.
2. `routes_my_lists.go` loads list rows and checks ownership or a `user_list_people` row. It builds the viewer context with `KidMax`, hidden parts and `history_off`.
3. `store_lists.go` loads the list item rows from `user_list_items` only. `mediafiles.ListTitleFacts`, `mediafiles.ListEpisodeFacts` and `mediafiles.ListPresentItems` load Library title, episode and present-file facts, and `metadata.LookupCache.GetMany` loads cached metadata for off-Library items.
4. `lists_progress.go` merges the viewer's own and synced plays through the feature 1 export, counts watched and aired episodes, computes `next_episode` and `server_state`, and assembles `server_count`, `not_out_count` and `missing_count`.
5. For `kind == "watchlist"`, `lists_watchlist.go` leaves out watched items, computes `items_count` and the list `next_episode`, and omits `watched` and `total`.
6. The handler writes the answer and updates `openapi.json` through generation.

### Upstream Edits and Release Moves

| Upstream file | Edit | Conflict rule on a move to a newer release |
|---|---|---|
| `app/backend/cmd/holyarrs/openapi.json` | Regenerated answer fields and descriptions | Never hand merge. Run `(go generate ./app/backend/cmd/holyarrs)`. |

All Go files edited in this phase are fork-created in earlier phases: `lists_progress.go` and `mediafiles/store_list_reads.go` from phase 005, and `routes_my_lists.go` from phase 003. `store_lists.go` keeps only the three list table names and is not extended with foreign-table SQL. If a newer release changes an upstream neighbor, keep the new helpers in `lists_watchlist.go`, `lists_progress.go` and `mediafiles/store_list_reads.go` and call them from the fork files.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run each command from the root of the repository.

| Command | Expected |
|---|---|
| `(go test ./app/backend/internal/requests/...)` | exits 0, including `TestWatchlistHidesWatched`, `TestListNextEpisode`, `TestListServerState`, `TestListServerCounts`, `TestListProgress`, `TestListKid` and `TestListBatch` |
| `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` | exits 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | exits 0 |
| `(node design-system/scripts/check.mjs)` | exits 0 |

The full Go suite runs with `make test` and has a 25 minute limit because Go stops at 10 minutes by itself. Run the web build from a clone path without a space, because `app/frontend/scripts/precompress.mjs` and `server-words` fail on encoded paths.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` for the list tables and store helpers.
- `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid/` for phase 5 progress, Kid filtering and shared list counts.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` for `user_plays` and `user_unwatched`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the exported read for many titles at once and `history_off`, per shared decisions section 6.8.
- `specs/001-holyarrs-code-skill/` for the general route recipe.
- `specs/002-holyarrs-design-system/` for the list page docs.
- No new Go package. Uses existing `metadata` provider, `shows` episode order helper and `mediafiles` Kid helpers.
- `specs/009-f04-watchlist-and-lists/006-lists-and-list-page/` comes first: it makes the `/lists` page docs that this phase extends.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: Watchlist reads hide the wrong titles, server state flips between identical calls, or a list answer shows a watched count for the Watchlist. Revert the phase commit with `git revert HEAD`, then run `(go test ./app/backend/internal/requests/...)` and `(go generate ./app/backend/cmd/holyarrs)`. No table or schema change needs cleanup.
<!-- /ANCHOR:rollback -->

---
