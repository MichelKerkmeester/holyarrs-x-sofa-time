---
title: "Implementation Plan: Phase 4: List items and order API"
description: "Extend the list handler and store with title membership, item add and remove and one-transaction reorder routes, then regenerate the route and OpenAPI snapshots."
trigger_phrases:
  - "list items and order api plan"
  - "personal list item routes technical design"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: List items and order API

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, net/http `ServeMux` method and path patterns |
| **Framework** | HolyArrs backend `requests` module with `mediafiles` read-only lookup |
| **Storage** | SQLite `holyarrs.db` tables from phase 002, no new table |
| **Testing** | Go `testing`, route-table and OpenAPI snapshot tests, structure check with `-tags structure` |

### Overview
This phase adds four routes to `routes_my_lists.go` and the matching store helpers to `store_lists.go`. The membership query reads the viewer's own lists, the lists shared with the viewer and their item rows. `POST /api/v1/my/lists/copy` is built in `specs/015-f10-public-profiles/011-public-lists-screen/` per shared decisions section 6.20, not here. Picked viewers may add, and only add (shared decisions section 7.50). Item add links a live Library title through `mediafiles.OtherTitleWithID` and never downloads anything. Item remove deletes one item row, and order save checks the ids the caller can see and writes positions in one transaction. Prove it with request, store, snapshot and structure tests. This phase exports no list reader for other topics. Per shared decisions section 6.39, `specs/015-f10-public-profiles/002-visibility-settings-api/` adds the exported `requests.ListsOfPerson` reader and its type in a new file in `requests`.

Message files: none. This phase adds no screen text. Design system folder: unchanged, because no screen or visual rule changes.
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/009-f04-watchlist-and-lists/003-list-crud-api/` is complete and its tests pass.
- [ ] `routes_my_lists.go` has six routes and `store_lists.go` holds list CRUD and sharing helpers.
- [ ] `table_fork.go` names six routes as `Media` and `scopes_lists.go` has entries for those six routes.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...)` prints `ok` for every package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` prints `ok`.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` prints `ok`.
- [ ] Docs updated in `spec.md`, `plan.md` and `tasks.md`, and the general route recipe holds the new lesson.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module monolith

### Key Components
- **`requests.ListHandlers.Routes`** in `routes_my_lists.go`: adds the four literal routes to the six from phase 003.
- **`requests/store_lists.go`**: item key queries, membership query, item insert with position handling, item delete, order update in one transaction and `TitleRef` parsing. One function `visibleItemIDs(ctx, q, listID, viewer)` gives the ids the caller can see. Here it returns every item; phases 005 and 009 add their hiding rules to it.
- **`mediafiles.OtherTitleWithID`**: existing exported read-only title lookup by kind and ids. It filters `state != 'removed'` and is the only path from list code to the `titles` table.
- **`accounts/scopes_lists.go`**: adds `GET /api/v1/my/lists/for-title` to `ReadRoutes`.
- **`parts/table_fork.go`**: adds the four routes to `routeOwners` as `Media`.
- **`accounts/plugin_scopes.json`**: adds the four exact routes `GET /api/v1/my/lists/for-title`, `POST /api/v1/my/lists/{id}/items`, `DELETE /api/v1/my/lists/{id}/items/{itemId}` and `PUT /api/v1/my/lists/{id}/order` to `closed`, per shared decisions section 6.11.

### Data Flow
A signed-in request enters the permission and scope gates. The handler reads the viewer id from the session. Membership runs `ensureWatchlist` (phase 003), then reads the `user_lists` the viewer owns or is picked for and left-joins `user_list_items` by key. Item add validates the key, looks up a live Library title with `mediafiles.OtherTitleWithID`, computes a position inside `store.Write`, and inserts one item row. A duplicate key returns the existing row. Item remove deletes that item row and moves every row below it up by one in the same `store.Write`. Order save verifies the sent ids equal the visible id set, then places them into the positions that visible rows held, in order, in one write transaction. No download, ask or search path is called.

### Routes, Permissions, Scopes, Part Owner and Kid Rule

| Method and path | Who may call | Permission | Scope | Part owner | Kid rule |
|-----------------|--------------|------------|-------|------------|----------|
| `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` | Signed-in person | `NeedSignedIn` | read | `Media` | Kid accounts may call and see their own lists only: a Kid sees no list shared with them (shared decision 93). Above-limit titles are hidden or refused by phase 005. |
| `POST /api/v1/my/lists/{id}/items` | Owner or picked viewer | `NeedSignedIn` | write | `Media` | Kid accounts may add to their own list. Kids cannot be picked for another list. Title age-limit refusal is added in phase 005. |
| `DELETE /api/v1/my/lists/{id}/items/{itemId}` | Owner only | `NeedSignedIn` | write | `Media` | Kid accounts may remove from their own list. |
| `PUT /api/v1/my/lists/{id}/order` | Owner only | `NeedSignedIn` | write | `Media` | Kid accounts may reorder their own list. |

A picked viewer may add, and gets 403 on remove and order. An unknown list or a list not visible to the caller returns 404. The `for-title` route is a static segment and is more specific than `{id}` in Go `ServeMux`, so it is registered as `GET /api/v1/my/lists/for-title`.

### Request Fields

- `GET /api/v1/my/lists/for-title` query: `kind` must be `movie` or `show`. `tmdb_id` and `ref` are strings, and at least one must be non-empty. A missing or bad value returns 400.
- `POST /api/v1/my/lists/{id}/items` body: `{"kind": "movie"|"show", "tmdb_id": "...", "ref": "..."}` with optional `"position"` and optional `"import_run_id"`. `kind` and a non-empty `tmdb_id` or `ref` are required. `position` is the stored position, which counts hidden rows, so an Undo that sends the removed item's `position` puts it back in its old place. A value from 1 to `max(position)` inserts there and moves that row and the later ones down one. An absent or 0 value, or a value above `max(position)`, appends at `max(position) + 1` (1 on an empty list), so positions never get a gap. A negative value answers 400. `import_run_id` from the owner must be 1 or higher and `OwnsImportRun(ctx, userID, runID)` must answer true. A false answer, a lower value or an unset field answers 400 and writes nothing. An error from the check answers 500. Without the field it is `NULL`. `ListHandlers` gets the field `OwnsImportRun func(ctx context.Context, userID, runID int64) (bool, error)`, unset here and set by `010/confirmed-import-job`. A duplicate key `(list_id, kind, tmdb_id, ref)` returns the existing item with no new row. For a picked viewer `import_run_id` is ignored, and `created_by` holds the viewer.
- `DELETE /api/v1/my/lists/{id}/items/{itemId}` has no body and returns 204. Every row below the removed one, hidden or not, moves up by one, so positions stay 1 to n and no row changes its place in the order.
- `PUT /api/v1/my/lists/{id}/order` body: `{"item_ids": []}` where each entry is an integer item id in the new order. The ids must be exactly the item ids the caller can see on that list, with no duplicate, missing, hidden or foreign id. Hidden rows keep their positions. A bad set returns 400.

### Answer Fields

`GET /api/v1/my/lists/for-title` returns `{"lists": [{"list_id": 1, "name": "...", "kind": "personal", "present": true, "item_id": 7, "owner_id": 0, "owner_display_name": ""}]}`. `list_id` is `int64`, `name` is `string`, `kind` is `watchlist` or `personal` so a client can show the message key for the Watchlist, `present` is `bool` (true whenever the row exists, also a watched Watchlist row that phase 009 hides from the list), and `item_id` is `int64` or `null` when not present. `owner_id` is `int64`, 0 on own lists, and `owner_display_name` is the owner's shown name, empty on own lists, as in the list answer of phase 003. Own lists come first ordered by `sort, id`, then shared lists ordered by `id`.

`ItemAnswer` fields in this phase:

| Field | Type | Rule |
|-------|------|------|
| `id` | `int64` | Item id |
| `list_id` | `int64` | Parent list id |
| `kind` | `string` | `movie` or `show` |
| `tmdb_id` | `string` | TMDB id or empty |
| `ref` | `string` | Ref key such as `tvmaze:82` or empty |
| `title_id` | `int64` or `null` | Live Library title id when matched, else null |
| `position` | `int` | 1 to n position on the list |
| `added_at` | `string` | Store timestamp |
| `import_run_id` | `int64` or `null` | Import tag when set, else null |

Phase 005 adds `seen_episodes`, `aired_episodes`, `watched` and `last_watched_at`. Phase 009 adds `next_episode` and `server_state`.

`POST /api/v1/my/lists/{id}/items` returns an ItemAnswer with status 201 for a new item and status 200 for the existing item on a duplicate key. `PUT /api/v1/my/lists/{id}/order` returns `{"list": {}, "items": []}` with the ListAnswer in `list` and ItemAnswer entries in `items` in the saved order. `GET /api/v1/my/lists/{id}` from phase 003 returns the same `list` and `items` shape, now with rows when the list has items.

### Validation and Title Linking
- Validate `kind` as `movie` or `show` and require `tmdb_id <> ''` or `ref <> ''`, matching the table check.
- For `tmdb_id`, call `mediafiles.OtherTitleWithID(ctx, store.Read(), kind, 0, map[string]string{"tmdb": tmdbID})` and store the returned id or 0. For a `ref` like `tvmaze:82`, split at the first colon and put the value under keys only from `tmdb`, `tvdb`, `tvmaze`, `imdb` and `musicbrainz`.
- A title with `state = 'removed'` returns 0 from `OtherTitleWithID`, so the item stays listed as off-server.
- Add, remove and order save set the list's `updated_at` in the same transaction. A duplicate add changes nothing.
- Two tabs or two people: a remove of an item that is already gone answers 404, and an order save made from an old set of rows answers 400 and writes nothing. Screens reload the list in both cases (phases 007 and 008).
- Duplicate detection uses the unique key in SQL. If two adds race, catch the unique error and read the existing row.
- Reorder reads the visible ids and positions in the transaction, compares the ids as a set with the body, gives the sent ids the visible positions from low to high, and returns 400 on any difference without changing rows. Positions are not unique in the table because a transaction updates rows one by one.

### Upstream Edits and Newer Release Conflicts
Upstream files edited: `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`. All source files are new from phases 002 and 003. No edit to `cmd/holyarrs/router.go` is needed because `ListHandlers.Routes` already registered in phase 003 adds the four routes.

On a move to a newer release, keep all item code in our new files, re-add the four route strings to the closed array in `plugin_scopes.json` and regenerate the snapshots. If upstream changes the route table or OpenAPI generator, run the regenerate commands again and describe the four new operations. Do not hand merge snapshot lines.

### Snapshot Commands
Run each command from the root of the repository:
- `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)`
- `(go generate ./app/backend/cmd/holyarrs)`
- `(go run ./app/backend/tools/apidoc)`

After `go generate`, fill the summary, request body and answer descriptions for every new route in `openapi.json`.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/lists/for-title`. Why: it only reads.
- `add`: `POST /api/v1/my/lists/{id}/items`, `PUT /api/v1/my/lists/{id}/order`. Why: marking, rating or list work, which must never fall into Settings.
- `delete`: `DELETE /api/v1/my/lists/{id}/items/{itemId}`. Why: it takes something away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/lists/{id}/items`, `PUT /api/v1/my/lists/{id}/order`. Add one line for each of these to the `overrides` map in that file.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms phase 003 is present. Implementation adds the store helpers, four routes, scope and part rows, tests and snapshots. Verification runs the route, snapshot and structure tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run each command from the root of the repository:
- `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...)` must print `ok` for every package and proves membership, add, remove, order and snapshot behavior.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok` and proves SQL placement, table ownership and route table snapshots.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` must print `ok`.
- `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` must print `ok`.
- `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` must print `ok` and proves the four routes are closed to plugins.

Route tests in `routes_my_lists_test.go` cover `for-title` validation and membership, own and shared lists with their owner fields and no other list in membership, `TestWatchlistMadeByForTitle`, item add by a picked viewer (201) and by an unshared person (404), item add with new status 201, duplicate add returning 200 and the same id, optional position insert, a position past the end (appends) and a negative one (400), a second remove of the same item (404), `updated_at` moving on add, remove and order, the import tag with an own run, another person's run and no check set, positions after a delete with a hidden row, title link and removed title handling, picked-viewer remove and order refusal with 403, unknown list with 404, item remove leaving other rows and plays untouched, order save with reload, order with a hidden row keeping its place (a test stub of the visibility rule), and bad order sets returning 400. Store tests cover duplicate key, hidden rows keeping their positions, contiguous positions 1 to n and the order transaction rollback. The full Go suite uses `make test` with its 25 minute limit when run.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for the handler, permissions, scopes, part owner and snapshot setup.
- `specs/007-f02-title-page-buttons/` consumes `GET /api/v1/my/lists/for-title`, `POST /api/v1/my/lists/{id}/items` and `DELETE /api/v1/my/lists/{id}/items/{itemId}`.
- `specs/010-f05-import-history/` consumes the optional `import_run_id` field on item add.
- `mediafiles.OtherTitleWithID` from the existing source. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a bad order save leaves positions non-contiguous, a duplicate add creates two rows, item SQL names the `titles` table and fails the structure check, or the membership contract breaks feature 2. Revert the phase commit and regenerate the route table, OpenAPI file and API routes document from the reverted tree. Item rows already stored remain in `user_list_items` and are harmless if the routes are removed. Phase 003 list routes stay working.
<!-- /ANCHOR:rollback -->

---
