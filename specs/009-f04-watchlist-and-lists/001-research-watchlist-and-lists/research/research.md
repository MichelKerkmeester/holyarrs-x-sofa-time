# Research: Feature 4, Watchlist and personal lists (HolyArrs fork)

Status: progressive synthesis, iteration 5 of 5. Round 1 checked what exists in 1.4.22. Round 2 fixes the exact tables, migration, API routes, permissions, part owners and frontend parts. Round 3 mapped consumers, the smallest useful version and every screen. Round 4 records failure modes, guards and release risk. Round 5 reopens each cited file, corrects the wiring and test-setup details, merges the failure guards into the phases and finalizes the phase list with commands and acceptance checks.

## 1. What exists in HolyArrs 1.4.22

- No Watchlist and no personal lists. Only Outside lists (TMDB, Trakt, MDBList, Simkl, plugin lists) exist in `app/backend/internal/requests/outside_lists.go:20-24`, with routes in `requests/routes_outside_lists.go:43-48` and `PermSettings` in `accounts/scopes.go:604-608`. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists.go:19-24] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:604-608]
- `user_plays` does not exist in 1.4.22. Own marks live in `watched_local` (migration 0220), keyed by `title_id, season, episode`, with no `user_id`. `PUT /api/v1/titles/{id}/watched` is `NeedOwner`, and `WatchedBy` reads `watched_local` only for the owner. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-13] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128-128] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:60-80]
- `GET /api/v1/my/watched` returns `{enabled, linked, movies, shows}` where `shows` is episode counts per show and season, no dates, and returns empty when watch history is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-34]
- All three remote watch-state tables reference `titles(id)`, so titles outside the Library have no watch rows. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:3-15]
- `shows.SeasonSummary` already has `aired` and `in_library` per season. [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:121-129]
- The reuse list mostly holds: `0054_tmdb_follows.sql`, `outside_lists_requests.go`, `mediafiles/kid.go`, `saved_views.go`, `watched.ts`, `watched.svelte.ts`, `show_info.go`, `PosterCard.svelte`, `Shelf.svelte`, `SegmentedControl.svelte`. `saved_views.go` has no Lists view name yet. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:22-40]

## 2. Decisions fixed by shared decisions and feature 1

- Fork migrations live in `migrations/fork/` with `fork_schema_migrations`, built by feature 1 phase 0. Feature 1 adds `user_plays` and `user_unwatched` in `0002_user_plays.sql`. Feature 4 does not use a main migration number. [SOURCE: specs/context/decisions/shared-decisions.md:7-14] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:22-45]
- Feature 4 defines the list tables. Feature 1 defines the fork series and per-person plays. [SOURCE: specs/context/decisions/shared-decisions.md:17-27]
- Titles are keyed by kind and TMDB id, with `ref` following feature 1's answer for shows without a TMDB id. Tracking never starts a download. Every person table is cleared in `accounts/store_delete_person.go`. Every route has a permission, scope, part owner and Kid rule. [SOURCE: specs/context/decisions/shared-decisions.md:31-38] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:30-45]

## 3. Exact missing tables owned by feature 4

All three tables live in `app/backend/internal/core/database/migrations/fork/0003_user_lists.sql` and are owned by the `requests` module in `tools/structurecheck/allow.go`.

### `user_lists`

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `name` | TEXT NOT NULL CHECK (length(trim(name)) > 0) |
| `kind` | TEXT NOT NULL CHECK (kind IN ('watchlist','personal')) |
| `shared` | INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0,1)) |
| `cover_kind` | TEXT NOT NULL DEFAULT '' CHECK (cover_kind IN ('','movie','show')) |
| `cover_tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `cover_ref` | TEXT NOT NULL DEFAULT '' |
| `sort` | INTEGER NOT NULL DEFAULT 0 |
| `created_at`, `created_by`, `updated_at`, `updated_by` | audit columns |

Cover check: all cover fields empty, or `cover_kind <> ''` and at least one of `cover_tmdb_id` or `cover_ref` is non-empty. Indexes: unique partial `user_lists_one_watchlist ON user_lists(user_id) WHERE kind = 'watchlist'`; `user_lists_user ON user_lists(user_id, sort, id)`.

### `user_list_items`

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `list_id` | INTEGER NOT NULL REFERENCES `user_lists(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `position` | INTEGER NOT NULL |
| `added_at` | TEXT NOT NULL |
| `import_run_id` | INTEGER NOT NULL DEFAULT 0; 0 means added by hand, a positive id tags an import row for feature 5 Undo; no cross-feature FK because feature 5's fork number may be later |
| `created_at`, `created_by`, `updated_at`, `updated_by` | audit columns |

Key check: `CHECK (tmdb_id <> '' OR ref <> '')`. Unique key: `UNIQUE (list_id, kind, tmdb_id, ref)`. Indexes: `user_list_items_order ON user_list_items(list_id, position, id)` (not unique because a reorder swaps positions in one transaction); `user_list_items_key ON user_list_items(kind, tmdb_id, ref)`; `user_list_items_title ON user_list_items(title_id)`; partial `user_list_items_import ON user_list_items(import_run_id) WHERE import_run_id > 0`. Import runs are owned by feature 5 and read by feature 4; feature 5 tags imported list rows and Undo deletes by `import_run_id` through one `requests` store function. [SOURCE: specs/context/decisions/shared-decisions.md:23] [SOURCE: specs/context/holyarrs/concept/feature-05.md:82]

### `user_list_people`

| Column | Type and rule |
|---|---|
| `list_id` | INTEGER NOT NULL REFERENCES `user_lists(id)` ON DELETE CASCADE |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `added_at` | TEXT NOT NULL |
| `added_by` | TEXT NOT NULL |

Primary key `(list_id, user_id)`. Index `user_list_people_viewer ON user_list_people(user_id, list_id)`. Sharing is picked people only in the first version. `user_lists.shared` is updated in the same transaction as people rows. The owner is refused as a member.

### No list marks table

List ticks use feature 1's `user_plays` and `user_unwatched` through the play routes. A tick on a show marks its aired episodes. Watched counts merge own plays and synced rows before adding up, then count against aired episodes outside specials. A movie is watched after one play; a show only when every aired episode is seen; a partly seen show reports seen and aired but adds nothing to the list total. Shared lists compute counts per viewer.

## 4. Exact missing backend routes, permissions and parts

All routes are registered as literals in new `app/backend/internal/requests/routes_my_lists.go`. New `app/backend/internal/accounts/scopes_lists.go` adds `webserver.NeedSignedIn` for every route and `ReadRoutes` entries for GETs. Mutations use the default write scope. `user_list_people` sharing body is the only place a user id appears, and only the list owner may send it. Shared viewers may read only lists shared with them; others get 404.

| Method and path | Who | Scope |
|---|---|---|
| `GET /api/v1/my/lists` | signed in | read |
| `POST /api/v1/my/lists` | signed in | write |
| `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` | signed in | read |
| `GET /api/v1/my/lists/{id}` | owner or picked viewer | read |
| `PUT /api/v1/my/lists/{id}` | owner | write |
| `DELETE /api/v1/my/lists/{id}` | owner | write |
| `PUT /api/v1/my/lists/{id}/sharing` | owner | write |
| `POST /api/v1/my/lists/{id}/items` | owner | write |
| `DELETE /api/v1/my/lists/{id}/items/{itemId}` | owner | write |
| `PUT /api/v1/my/lists/{id}/order` | owner | write |

New `app/backend/internal/core/parts/table_lists.go` assigns all ten routes to `Media`. `core/parts/table_screens.go` assigns `/lists` and `/lists/[id]` to `Media`. `routePackages` already includes `../../internal/requests`. `openapi.json`, `testdata/route-table.txt` and `docs/dev/api-routes.md` must be regenerated. The extra `for-title` route is needed by feature 2's title-page lists button and returns each own list with `list_id, name, present, item_id`; `POST /{id}/items` also returns the created item or the existing item on duplicate key. Registration uses the existing Go method-and-path pattern style (`m.HandleFunc("GET /api/v1/...", ...)`); the static `for-title` segment is more specific than `{id}`. [SOURCE: specs/context/holyarrs/concept/feature-02.md:34-39] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:28-37]

Answer fields: per list `id, name, kind, shared, sort, cover_kind, cover_tmdb_id, cover_ref, owner_id, owner_display_name, owner_avatar_url, watched, total, items_count, next_episode, server_state, history_off`; per item `id, kind, tmdb_id, ref, title_id, position, import_run_id, seen_episodes, aired_episodes, watched, next_episode, last_watched_at, server_state`. Owner fields are blank for own lists and filled for lists shared with the viewer, so feature 8 can show lists shared by a person. [SOURCE: specs/context/holyarrs/concept/feature-08.md:43-48] `server_state` is `on_server`, `not_on_server` or `not_out_yet`. Kid filtering runs through `KidMax` passed in `requests.Deps`, `mediafiles.TitleAllowed` or `AllowedTitleIDs` for Library titles and the wired `KidAllowed` lookup for titles outside the Library.

Feature 10 request, deferred: add a `visibility` column or its own table for Only me / This server / Followers / Everyone and a copy call `POST /api/v1/my/lists/copy` that creates the viewer's own list from a public source list, preserving item keys and order and filtering by Kid limits. First version keeps picked-people sharing only. [SOURCE: specs/context/holyarrs/concept/feature-10.md:78-83] [SOURCE: specs/context/holyarrs/concept/feature-10.md:125-127]

Own-play reads need an exported function from feature 1 (`mediaservers`) because `user_plays` and `user_unwatched` are mediaservers tables and `requests` may not query them with SQL. Request to feature 1: export one per-viewer episode merge with episode numbers and dates, usable before `WatchHistoryOn` returns, plus a play-change event for UI refresh.

## 5. Exact missing frontend parts

Keep the new parts in the existing `requests` module and route `/lists`.

New files:

- `app/frontend/src/routes/lists/+page.svelte` and `+page.ts`
- `app/frontend/src/routes/lists/[id]/+page.svelte` and `+page.ts`
- `app/frontend/src/lib/requests/personal-lists.ts` and tests
- `app/frontend/src/lib/requests/ListRow.svelte`
- `app/frontend/src/lib/requests/ListCover.svelte`
- `app/frontend/src/lib/requests/ListItemsView.svelte`
- `app/frontend/src/lib/requests/ListMenu.svelte`
- `app/frontend/src/lib/requests/NewListSheet.svelte`
- `app/frontend/src/lib/requests/AddTitlesSheet.svelte`
- `app/frontend/src/lib/requests/EditOrder.svelte`
- `app/frontend/src/lib/requests/ShareSheet.svelte`
- `app/frontend/src/lib/requests/WatchlistNext.svelte`
- `app/tests/requests/personal-lists.spec.ts`

Edits:

- `app/frontend/src/structure-graph.ts`: add `lists` to the `requests` route regex.
- `app/frontend/src/routes/(frame)/nav.ts`: add `/lists` under `yours`.
- `app/frontend/src/lib/core/i18n/messages/en/requests.json` and `frame.json`.
- `app/backend/internal/core/parts/table_screens.go`: add `/lists` and `/lists/[id]`.
- `app/tests/whole-app/phone-audit.spec.ts`: add `/lists` to `pages`, and `/lists/[id]` to `notAudited` unless the audit seeds a list.
- `app/frontend/playwright.config.ts`: add project `personal-lists` matching `**/requests/personal-lists.spec.ts`.
- `app/backend/internal/accounts/saved_views.go`: add `lists.view` to `viewNames`.

Reuse `PosterCard`, `Shelf`, `SegmentedControl`, `Sheet` and the Undo toast. The `requests` frontend module is at layer 8, below `discover` at 9, so feature 2 can import the list button from `#lib/requests/index.ts` without a layer edit.

## 6. Concept screens and the phase that builds each

All 11 screens (22 shots) are present in `specs/context/holyarrs/concept/shots` and are built by the phases below. Left out of the first version: Download for the whole Watchlist or list, deferred by the concept; everyone-signed-in and public sharing, deferred to feature 10; Watchlist and Covers, which come after the smallest useful version.

| Screen | Shots | Phase | Acceptance check |
|---|---|---|---|
| Your lists as rows | `lists-d.jpg`, `lists-p1.jpg` | Phase 4 skeleton; Phase 6 Watchlist details | `/lists` lists the person's personal lists as rows; Phase 6 adds the Watchlist row with next episode or title count, server count and Download/Request for allowed titles; Watchlist never shows a watched count. |
| The same lists as covers | `lists-cov-d.jpg`, `lists-p2.jpg` | Phase 5 | Rows/Covers switch persists through `GET`/`PUT /api/v1/my/views` key `lists.view`; each personal list tile shows `X of Y` watched; reload keeps the choice. |
| Open a list | `l-open-d.jpg`, `lists-p3.jpg` | Phase 3 counts; Phase 4 page with Not watched first default | Header shows `4 of 9 watched`; Not watched first by default; partly seen shows show a progress bar but add nothing to the total; shared viewers see their own count (Phase 5 finishes the shared-list look with cover choice). |
| Tick Arrival with Undo | `l-tick-d.jpg`, `l-tick-p.jpg` | Phase 3 API; Phase 4 UI | Tick writes a feature 1 play (aired episodes for a show); count goes 4 to 5 of 9 and the row moves to Watched; Undo removes the play and restores count and row; a shared viewer ticks for themselves. |
| Press New list | `l-new-d.jpg`, `l-new-p.jpg` | Phase 4 name only; Phase 5 sharing picker | Sheet asks name and who can see it; POST `/my/lists` trims a non-empty name and defaults private; a second Watchlist is rejected; the new list opens. |
| The new list opens, suggestions from Watchlist | `m-empty-d.jpg`, `m-empty-p.jpg` | Phase 6 | Empty list shows suggestions from the viewer's Watchlist; Kid filtering applies; adding a suggestion calls POST items; no download starts. |
| Press Add titles, search anything | `m-add-d.jpg`, `m-add-p.jpg` | Phase 4 | Search finds titles on and off the server; add stores `(kind, tmdb_id, ref)` and appends position; duplicate key returns the existing item or 409; an off-server title does not download. |
| Press the dots on a list | `m-menu-d.jpg`, `m-menu-p.jpg` | Phase 4 basic menu; Phase 5 order/cover/share; Phase 6 download missing | Owner sees add, reorder, rename, cover, share, download missing and delete; shared viewers have no menu; download-missing stays hidden until Phase 6. |
| Press Edit order, drag to move | `m-edit-d.jpg`, `m-edit-p.jpg` | Phase 2 API; Phase 5 UI | Drag move persists through `PUT /{id}/order` in one transaction; positions stay contiguous; removing an item keeps the watched mark; reload keeps order. |
| Press Sharing | `m-share-d.jpg`, `m-share-p.jpg` | Phase 2 API; Phase 5 UI | Picker excludes owner, removed and inactive users; replace runs in one transaction and keeps `shared` in step; viewer sees only shared lists with own ticks; unshared user gets 404; Kid filtering hides above-limit titles. |
| Press Delete list, confirm what stays | `m-del-d.jpg`, `m-del-p.jpg` | Phase 2 API; Phase 4 confirm UI | Confirm text says watched marks and files stay; DELETE removes list, items and sharing rows only; plays and files remain; shared viewers lose access. |

## 7. Consumer features and exact calls

- **Feature 1 (provider).** Owns `user_plays`/`user_unwatched` keyed by `(kind, tmdb_id, ref, season, episode)` and the play routes. Feature 4 does not define play tables; list ticks call `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}` and the hide route, and progress reads need feature 1's exported per-viewer episode merge (usable before `WatchHistoryOn` returns) plus a play-change event for UI refresh. [SOURCE: specs/context/holyarrs/concept/feature-01.md:26] [SOURCE: specs/context/holyarrs/concept/feature-01.md:44] [SOURCE: specs/context/decisions/shared-decisions.md:21]
- **Feature 2 (title-page lists button).** Ticks which lists a title belongs on and shows the count. Calls `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` for membership, `POST /api/v1/my/lists/{id}/items` to add, and `DELETE /api/v1/my/lists/{id}/items/{itemId}` to remove; add returns the item id. Left out until the tables exist, as feature 2 says. [SOURCE: specs/context/holyarrs/concept/feature-02.md:34-39] [SOURCE: specs/context/holyarrs/concept/feature-02.md:149]
- **Feature 5 (import Watchlist and Undo).** Copies plantowatch into the person's Watchlist, never an Outside list, and never downloads. Calls an idempotent Watchlist create (POST `/my/lists` with `kind='watchlist'` returning the existing row when present) and POST items keyed by `(kind, tmdb_id, ref)`, setting `import_run_id`. Undo deletes items by `import_run_id` through one `requests` store function. Shared decisions assign import runs to feature 5 and let feature 4 read them. [SOURCE: specs/context/holyarrs/concept/feature-05.md:76] [SOURCE: specs/context/holyarrs/concept/feature-05.md:82] [SOURCE: specs/context/decisions/shared-decisions.md:22-23]
- **Feature 8 (profile lists).** Shows only favourites and lists that person shared with the viewer, no totals, activity or scores. Reads shared lists through `user_list_people`; the list answer carries `owner_id`, `owner_display_name` and `owner_avatar_url` so a people-scoped read can filter by owner; counts are always the viewer's own. [SOURCE: specs/context/holyarrs/concept/feature-08.md:43-48] [SOURCE: specs/context/decisions/shared-decisions.md:22]
- **Feature 10 (public lists, later).** Reads lists from followed people on the viewer's server and lets the viewer save a copy; visibility has four modes. First version keeps picked-people sharing only. Request to feature 10: add a `visibility` column or its own table, and `POST /api/v1/my/lists/copy` (source list id in, viewer's own list out, item keys and positions preserved, Kid filtering applied). [SOURCE: specs/context/holyarrs/concept/feature-10.md:71-83] [SOURCE: specs/context/holyarrs/concept/feature-10.md:125-127] [SOURCE: specs/context/decisions/shared-decisions.md:26]
- **Not consumers.** Features 3, 6, 7 and 9 do not read the list tables per shared decisions; their concept hits are UI uses of the word "list". [SOURCE: specs/context/decisions/shared-decisions.md:22]

### Smallest useful version

One personal list per person, any number allowed, with a watched count and a tick per title, reading marks from feature 1's merged history. It ships at the end of Phase 4: hands-on data model (Phase 1), core list CRUD and item add/remove (Phase 2), viewer progress merge and ticks with Undo (Phase 3), and a rows-only UI with New list, Add titles, list page with count, tick/Undo and delete confirm (Phase 4). It excludes Covers view, sharing, drag order, cover choice, Watchlist, suggestions from Watchlist, server state and Download. Depends on feature 1 Phases 0 to 2 plus the merged episode read. [SOURCE: specs/context/holyarrs/concept/feature-04.md:97] [SOURCE: specs/context/holyarrs/concept/feature-04.md:100-108]

## 8. Failure modes, guards and tests

Each guard below is a required test in the phase named beside it.

| Risk | What breaks in 1.4.22 | Guard and test |
|---|---|---|
| Kid accounts | `KidGate` checks only `/api/v1/titles/{id}` and hidden part owners, not `/api/v1/my/lists`; handlers must call `KidMax` themselves. `KidAllowed` stops after 24 rating lookups per answer and 120 per person per minute, leaves unknown ratings hidden, and never allows music. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:388-420] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:47-54] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:193-238] | Phase 3 and Phase 4: Kid read hides above-limit titles for Library and non-Library items; unrated items stay hidden; a list longer than 24 unknown items still returns a stable answer or explicit unknown state, not silent drops; adding an above-limit title is refused. |
| Permissions | List routes use `NeedSignedIn`; removed people lose sessions and keys in `deletePerson`, and unused list ids must 404, not leak 403. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:66-76] | Phase 2: member isolation; shared viewer read-only; owner-only writes; unshared or unknown id returns 404; removed user's session cannot call list routes. |
| Switched-off watch history | `WatchedBy` returns empty when watch history is off; `SetWatchHistory(false)` deletes only synced state, not `watched_local`; feature 1 keeps own plays readable before the early return. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-33] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-52] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69] | Phase 3: with watch history off, own ticks still show and count, `history_off` is true, and a tick survives reload; synced-only titles drop to unwatched. |
| Deleted people | Users are updated (`state = 'disabled'`, `removed_at`) not deleted, so `ON DELETE CASCADE` on `user_lists` and `user_list_people` never fires; `removePersonRow` is a hand-written delete list. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] | Phase 1: deleting a person removes their lists and items, removes their sharing rows from other people's lists, and recomputes `shared` when a list loses its last viewer. |
| Deleted titles | Library delete sets `titles.state = 'removed'` and keeps the row; `ON DELETE SET NULL` does not fire; `EventTitleRemoved` is emitted. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:334] | Phase 1 and Phase 3: a removed title stays in the list as off-server; queries filter `state != 'removed'`; deleting a title does not delete list rows; a match change clears `title_id` in `ForgetMatchTx` and relinks by key on `EventTitleAdded` or `EventMatchChanged`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/change_match.go:31-34] [SOURCE: fork/holyarrs/app/backend/internal/requests/relink.go:30-43] |
| Episode order | With a chosen episode group, `groupSeasons` uses `alt_season` and drops episodes outside the order; `Seasons` can include season 0; `Aired` counts specials if present; `WatchedBy` counts season 0 and treats season 0 episode 0 as a movie. [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:232-251] [SOURCE: fork/holyarrs/app/backend/internal/shows/episode_order.go:45-60] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:104-111] | Phase 3: show total counts only season > 0 and follows the show's episode order; a watched special does not complete or inflate the show; season 0 episode 0 is a movie, not a show episode; upcoming episodes count in total but not aired. |
| Large libraries | `AllowedTitleIDs` runs one SELECT per id (N+1); `KidAllowed` caps rating lookups at 24 per answer; `WatchedBy` returns whole-Library maps. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:366-380] | Phase 3: list progress and Kid rating checks batch by list id, with a test list of at least 500 items and a query count bound; no per-item title query. |
| Newer HolyArrs release | Fork migrations live outside the main/events hash snapshot, but route table and OpenAPI snapshots fail on new routes until regenerated, `TestTableOwnership` needs the new tables in `tableOwner`, and SQL stays in store files. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-109] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-183] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:218-230] | Phase 1 and Phase 2: run `go test -tags structure ./app/backend/tools/structurecheck`, `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart|TestRouteTableUnchanged'`, and keep upstream edits to appended rows. |

### Round 5 verified corrections

- `WatchRelink` is started by `WatchTMDBFollows` (`follows_tmdb.go:323-324`), called from `main.go:725`; its `EventTitleAdded`/`EventMatchChanged` loop is `relink.go:33-53`. Extend that handler inside the `requests` package; no new `main.go` registration is needed.
- Handler registration in `cmd/holyarrs` happens in `router.go` (`OutsideListHandlers` at line 80, `FollowHandlers` at line 153), not `wiring.go` or `routes.go`.
- `cmd/holyarrs/router.go` and `table_screens.go` edits are upstream conflicts; new `table_lists.go` and `scopes_lists.go` can extend `routeOwners`, `RoutePerms` and `ReadRoutes` in package `init()` (`table_my.go:4-11`, `scope_routes.go:334-372`).
- `app/backend/internal/core/parts/screens_test.go:24-52` fails both ways: a new page needs a `screenOwners` row, and a `screenOwners` row whose page is missing fails. Both land together in Phase 4.
- `playwright.config.ts:62` already has a `lists` project for `**/requests/lists.spec.ts` (Outside lists settings). Feature 4 adds a new project `personal-lists` and file `app/tests/requests/personal-lists.spec.ts`.
- Feature 1's research line 46 still says `title_id` is set NULL when a title leaves the Library; 1.4.22 only marks `state = 'removed'` (`library/delete.go:276`). Feature 4 keeps its design and records the wording fix as out-of-packet follow-up for feature 1.

## 9. Proposed build phases

Each phase can be built, tested and committed alone. Phases run in this order. Feature 4 depends on feature 1 Phase 0 (fork migration series) and, for progress and ticks, on feature 1 Phases 1 to 3 (plays tables, play routes and merged watched answer). Commands run from the `fork/holyarrs` repo root unless a `cd` is shown. The smallest useful version ships at the end of Phase 4. Every screen in section 6 maps to a phase below; left out until later: Download for the whole Watchlist or list, and public or everyone-signed-in sharing (feature 10).

### Phase 0: Fork migration series (feature 1 dependency)

- Goal: add `migrations/fork/` and `fork_schema_migrations`, run after main migrations.
- Files, data and API: owned by feature 1; feature 4 consumes it and does not edit it.
- Tests and commands: feature 1 tests (`go test ./app/backend/internal/core/database/...`).
- Acceptance checks: fork migrations run after main migrations on the same `holyarrs.db`, are booked in `fork_schema_migrations`, keep existing main numbers free, and apply cleanly on a new and an existing database.
- Depends on: nothing.
- Newer-release break: upstream database open and version-display changes in `store.go`.

### Phase 1: List tables, store, delete and match cleanup

- Goal: create and own the three list tables, including the import tag, and all cleanup and relink paths. No HTTP route yet.
- Files: new `app/backend/internal/core/database/migrations/fork/0003_user_lists.sql` (confirm `0003` is still the next free fork number after feature 1's `0001_fork_schema.sql` and `0002_user_plays.sql`; `migrations/fork/` does not exist in 1.4.22 yet); edit `app/backend/tools/structurecheck/allow.go` (`tableOwner`, add `user_lists`, `user_list_items`, `user_list_people` to the `requests` block at lines 175-200); new `app/backend/internal/requests/store_lists.go` and `store_lists_test.go`; new `lists_events.go` and `lists_events_test.go` or add the relink call in `app/backend/internal/requests/relink.go` inside the existing `WatchRelink` event loop (lines 33-53); edit `app/backend/internal/accounts/store_delete_person.go` (append deletes to `removePersonRow`, lines 25-70, and recompute `user_lists.shared`); edit `app/backend/internal/requests/store_change_match.go` (`ForgetMatchTx`, add `UPDATE user_list_items SET title_id = NULL WHERE title_id = ?`); update the fork migration snapshot test that feature 1 added in Phase 0.
- Data and API: three tables, columns, checks and indexes exactly as section 3, including `import_run_id`; add `DeleteListItemsByImportRun(importRunID int64) (int64, error)` for feature 5 Undo. No HTTP route.
- Tests and commands: `go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/...`; `go test -tags structure ./app/backend/tools/structurecheck`; the fork migration snapshot test.
- Acceptance checks: deleting a person removes their lists and items, removes their sharing rows from other people's lists, and recomputes `shared` when a list loses its last viewer (no reliance on `ON DELETE CASCADE`); a match change clears `title_id` and a title added or match changed relinks by `(kind, tmdb_id, ref)`; a Library title removal keeps the item row because `titles.state = 'removed'` keeps the title row, and queries treat `state = 'removed'` as off-server (no reliance on `ON DELETE SET NULL`); the partial unique index allows only one Watchlist per person; duplicate item keys are rejected; `DeleteListItemsByImportRun` deletes only tagged rows.
- Depends on: feature 1 Phase 0.
- Newer-release break: edits to `allow.go`, `store_delete_person.go`, `store_change_match.go` and `relink.go` can conflict; keep edits to small appended rows or calls.

### Phase 2: Core list CRUD and items API

- Goal: create, list, read, rename, cover, delete lists and add, remove, reorder and find membership of items for the signed-in person and picked viewers.
- Files: new `app/backend/internal/requests/routes_my_lists.go` and `routes_my_lists_test.go`; new `app/backend/internal/accounts/scopes_lists.go` (package `init()` adds `webserver.NeedSignedIn` for every route to `RoutePerms` and the GET routes to `ReadRoutes`, the pattern used at `scope_routes.go:334-372`); new `app/backend/internal/core/parts/table_lists.go` (package `init()` adds all ten routes to `routeOwners` as `Media`, the pattern used at `table_my.go:4-11`); edit `app/backend/cmd/holyarrs/router.go` to register the new handler next to `OutsideListHandlers` (line 80) or `FollowHandlers` (line 153), do not edit `wiring.go` or `routes.go`; regenerate snapshots with `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update`, `go generate ./app/backend/cmd/holyarrs`, and `go run ./app/backend/tools/apidoc` (updates `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/cmd/holyarrs/openapi.json` and `docs/dev/api-routes.md`).
- Data and API: all ten routes in section 4, including `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` returning `list_id, name, present, item_id` and `POST /{id}/items` returning the created item id (or the existing item on duplicate key); `NeedSignedIn`, read or write scope, `Media` part owner, owner and picked-viewer checks, 404 hiding, one Watchlist per person, item key `(kind, tmdb_id, ref)`, positions in one transaction, sharing and order routes implemented here. Answers omit computed progress until Phase 3. `GET /my/lists` includes own + shared lists and owner fields. Creating or adding never starts a download.
- Tests and commands: `go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...`; `go test -tags structure ./app/backend/tools/structurecheck`; `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart|TestRouteTableUnchanged'`.
- Acceptance checks: member isolation; owner-only writes; shared viewer read-only; removed user's session cannot call list routes; unshared or unknown id returns 404 (not 403); a second Watchlist is rejected; duplicate item returns the existing item or documented conflict; for-title membership and add/remove round-trip; reorder persists in one transaction; sharing replace excludes owner/removed/inactive users and keeps `shared` in step; DELETE removes list, items and sharing rows only and keeps plays and files; no download starts on add; route table, OpenAPI and API docs regenerated and their tests pass.
- Depends on: Phase 1.
- Newer-release break: upstream `router.go`, `allow.go` snapshot and OpenAPI edits conflict; new files hold almost all code.

### Phase 3: Per-viewer progress, ticks and Undo

- Goal: return watched and total counts, per-item episode progress, next episode and last watched date, and make list ticks write feature 1 plays.
- Files: new `app/backend/internal/requests/lists_progress.go` and `lists_progress_test.go`; edit `routes_my_lists.go` and `store_lists.go`; consume feature 1's exported per-viewer episode merge and play-change event; update response docs and tests from the `openapi` regeneration if fields change. No new table and no new migration.
- Data and API: section 4 answer fields; a show counts watched only when every aired episode outside specials is watched; a movie after one play; a partly seen show reports seen and aired but adds nothing to the list total; shared list counts are always the viewer's own; Kid filtering through `KidMax`, `TitleAllowed`, `AllowedTitleIDs` or `KidAllowed`; own plays count while watch history is off with `history_off: true`; Watchlist read filters watched items and returns next episode or title count, never a watched count, and Undo of a play brings the title back; a new aired season makes a finished show partly watched; show totals count only season greater than 0 and follow the show's episode order; season 0 episode 0 is a movie.
- Tests and commands: `go test ./app/backend/internal/requests/...`; `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestRouteTableUnchanged'`.
- Acceptance checks: merged own + synced play counts each episode once (double-count test); aired versus in-library distinction; watch history off keeps own ticks and sets `history_off`; an outside-Library title with own plays counts; a shared viewer sees their own ticks not the maker's; Kid hides above-limit and unrated items, including a list with more than 24 non-Library unknown ratings returning a stable hidden/unknown state rather than silent random drops, and above-limit adds are refused; a show with specials and a chosen episode order gives the right total and aired count; a removed title stays listed as off-server; Watchlist leave and Undo; a 500-item list uses batched progress and Kid rating queries with a query-count bound and no per-item title query.
- Depends on: Phase 2, feature 1 Phases 1 to 3 (tables, routes, merged episode read and play event).
- Newer-release break: upstream changes to `mediaservers/watched_mine.go` or `shows/show_info.go`; isolate calls in `lists_progress.go`.

### Phase 4: Minimal lists UI (smallest useful version)

- Goal: ship the smallest useful version: `/lists` rows page, open list with watched count and Not watched first default, tick with Undo, New list (name only), Add titles, delete confirm. No covers, sharing UI, order drag, Watchlist, server state, suggestions or Download.
- Files: new `app/frontend/src/routes/lists/+page.svelte` and `+page.ts`; new `app/frontend/src/routes/lists/[id]/+page.svelte` and `+page.ts`; new `app/frontend/src/lib/requests/personal-lists.ts` and Vitest tests, `ListRow.svelte`, `ListItemsView.svelte`, `NewListSheet.svelte`, `AddTitlesSheet.svelte`; new `app/tests/requests/personal-lists.spec.ts`. Edit `app/frontend/src/structure-graph.ts` (add `lists` to the requests route regex at line 91); `app/frontend/src/routes/(frame)/nav.ts` (add `/lists` under `yours`); `app/frontend/src/lib/core/i18n/messages/en/frame.json` and `requests.json`; `app/backend/internal/core/parts/table_screens.go` (add `/lists` and `/lists/[id]` as `Media` in the same commit as the page files, because `screens_test.go:24-52` fails both for an unowned page and for a stale row); `app/tests/whole-app/phone-audit.spec.ts` (add `/lists` to `pages`; add `/lists/[id]` to `notAudited` with reason "needs a list" unless the audit seeds a list); `app/frontend/playwright.config.ts` (add project `personal-lists` matching `**/requests/personal-lists.spec.ts`; do not reuse the existing `lists` project at line 62). Reuse `PosterCard`, `Shelf`, `SegmentedControl`, `Sheet` and the Undo toast (`offer-undo.ts`). Add `lists.view` to `saved_views.go` only in Phase 5.
- Data and API: calls Phase 2 routes and Phase 3 counts/ticks; personal lists only shown as rows; list page Not watched first; tick per row with Undo; New list asks name only (sharing picker comes Phase 5); Add titles search on and off server; delete confirm text says watched marks and files stay.
- Tests and commands: `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run build` (runs `check-words.mjs`); `npm --prefix app/frontend run e2e -- --project=personal-lists`; `npm --prefix app/frontend run test:e2e:phone-audit`; `go test ./app/backend/internal/core/parts/...`.
- Acceptance checks: `/lists` shows personal lists as rows; New list rejects an empty name and a second Watchlist and opens the new list; Add titles finds on-server and off-server titles, appends position, and starts no download; open list header shows `X of Y watched`, Not watched first, partly seen show shows a progress bar and adds nothing to the total; tick changes the count and moves the row to Watched, Undo restores it; delete confirm names watched marks and files and removes only the list; light, dark, desktop, phone and RTL screens work; banned-word build check passes.
- Depends on: Phases 2 and 3.
- Newer-release break: upstream edits to `structure-graph.ts`, `nav.ts`, `table_screens.go`, `phone-audit.spec.ts`, `playwright.config.ts` and message files; keep additions small.

### Phase 5: Sharing UI, order, cover and Covers view

- Goal: finish the remaining management screens and saved view: Covers view, Edit order, Sharing sheet, cover choice and New list sharing picker.
- Files: new `ListCover.svelte`, `ShareSheet.svelte`, `EditOrder.svelte`, `ListMenu.svelte` and tests; edit `ListRow.svelte`, `ListItemsView.svelte`, `NewListSheet.svelte`, `personal-lists.spec.ts`; edit `app/backend/internal/accounts/saved_views.go` (add `lists.view` to `viewNames`, lines 26-40) and `saved_views_test.go`.
- Data and API: Rows/Covers saved through existing `GET`/`PUT /api/v1/my/views` key `lists.view`; uses Phase 2 `PUT /{id}/sharing` and `PUT /{id}/order` APIs; cover validation UI; menu shows add, reorder, rename, cover, share, delete (download missing stays Phase 6).
- Tests and commands: `go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/...`; `npm --prefix app/frontend run check`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run build`; `npm --prefix app/frontend run e2e -- --project=personal-lists`; `npm --prefix app/frontend run test:e2e:phone-audit`.
- Acceptance checks: Rows/Covers choice persists through `/my/views` and reload; if the separate `lists` project is ever run it still tests only Outside lists; Edit order drag persists contiguous positions in one transaction and removing an item keeps its watched mark; Sharing picker excludes owner, removed and inactive users, replace keeps `shared` in step, a shared viewer sees only shared lists with their own ticks and an unshared user gets 404, Kid filtering hides above-limit titles on shared lists; cover choice persists; light, dark, phone and RTL.
- Depends on: Phases 2, 3 and 4.
- Newer-release break: `accounts/saved_views.go` conflicts; keep to one `viewNames` row and one test; upstream UI edits small.

### Phase 6: Watchlist row, suggestions, server state and Download or Request

- Goal: add the Watchlist row and management screens that need it: next episode, server count, Download/Request, empty-list suggestions from Watchlist, and download what is missing from the dots menu.
- Files: new `app/backend/internal/requests/lists_watchlist.go` and test if next-episode and server-state assembly moves out of `lists_progress.go`; new `WatchlistNext.svelte`; edit `ListRow.svelte`, `ListMenu.svelte`, `ListItemsView.svelte`, `personal-lists.spec.ts`; extend `app/tests/whole-app/phone-audit.spec.ts` if `/lists/[id]` becomes auditable.
- Data and API: implement `server_state` (`on_server`, `not_on_server`, `not_out_yet`) and next episode for Watchlist and list rows; suggestions read the viewer's Watchlist; Watchlist never shows a watched count (next episode or title count, server count, Download/Request for allowed titles); Download uses the normal add or search path for people who may, Request for everyone else; Request limits and approval apply; Download for the whole Watchlist or list stays out (left out, deferred).
- Tests and commands: `go test ./app/backend/internal/requests/...`; `npm --prefix app/frontend run check`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run build`; `npm --prefix app/frontend run e2e -- --project=personal-lists`; `npm --prefix app/frontend run test:e2e:phone-audit`.
- Acceptance checks: Watchlist row shows next episode or title count, server count and Download/Request, never a watched count; a watched movie leaves and a finished show leaves after its last aired episode, with Undo; empty new list shows Kid-filtered suggestions from the viewer's Watchlist and adding one starts no download; member without Manage library sees Request and Request limits/approval apply; Kid shared list hides above-limit titles; server states are right for movie and show; all 11 screens (22 shots) in section 6 are reachable; light, dark, phone, RTL.
- Depends on: Phase 5 and existing ask and add paths.
- Newer-release break: changes to download or ask routes, permission names and phone-audit lists.

## Corrections after review

- Where this report says shared viewers only read and have no menu: picked people may also add titles, so their menu holds Add titles (shared decisions section 7, decision 50).
- Where this report says `import_run_id` is NOT NULL with 0 for a hand-added row: it is nullable without a default, and NULL means added by hand (shared decisions section 6, decision 3).
- This report studied HolyArrs 1.4.22 and names some fork migration files with a number. The specs stand on 1.4.26 (shared decision 130) and fix no number except `0001` (decision 58). Read the cited lines again before using them.
