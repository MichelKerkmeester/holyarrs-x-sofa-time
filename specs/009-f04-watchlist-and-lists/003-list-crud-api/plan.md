---
title: "Implementation Plan: Phase 3: List CRUD and sharing API"
description: "Add six signed-in list CRUD and sharing routes in requests, register their permissions, scopes and Media part owner, and regenerate the route and OpenAPI snapshots."
trigger_phrases:
  - "list crud and sharing api plan"
  - "my lists routes technical design"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: List CRUD and sharing API

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, net/http `ServeMux` method and path patterns |
| **Framework** | HolyArrs backend `requests` and `accounts` modules |
| **Storage** | SQLite `holyarrs.db` tables from phase 002, no new table |
| **Testing** | Go `testing`, route-table and OpenAPI snapshot tests, structure check with `-tags structure` |

### Overview
This phase adds `ListHandlers` and six `/api/v1/my/lists` routes to the `requests` module. A new `accounts/scopes_lists.go` sets `NeedSignedIn` and read scope for these routes and exports shown-name person-card helpers for owner names and sharing. A new `init()` in `core/parts/table_fork.go` marks the six routes as `Media`, `accounts/plugin_scopes.json` closes the six routes to plugins, and `cmd/holyarrs/router.go` wires the handler. Prove it with package tests and the generated snapshot tests. This phase exports no list lookup function for other topics. Per shared decisions section 6.39, `specs/015-f10-public-profiles/002-visibility-settings-api/` adds the exported `requests.ListsOfPerson` reader and its type in a new file in `requests`.

Message files: none. This phase adds no screen text. Design system folder: unchanged, because no screen or visual rule changes.
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/009-f04-watchlist-and-lists/002-list-tables-store/` is complete and `(go test ./app/backend/internal/requests/...)` passes.
- [ ] `store_lists.go` exists and holds the three list table names only.
- [ ] `app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/accounts/scopes_lists.go` and `app/backend/internal/core/parts/table_fork.go` are absent.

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
- **`requests.ListHandlers`** in `routes_my_lists.go`: holds `Store *database.Store`, `Person func(r *http.Request) Person` and `KidMax func(*http.Request) metadata.View`. `Routes(m *http.ServeMux)` registers the six literal routes.
- **`accounts/scopes_lists.go`**: package `init` adds `NeedSignedIn` for every route to `RoutePerms` and the GET routes to `ReadRoutes`. It also exports `PersonCard` helpers that read `users`, `user_profiles` and `user_avatars` from the owning `accounts` package. Person cards hold `id`, `display_name` and `avatar_url`, and never the sign-in name.
- **`parts/table_fork.go`**: package `init` adds the six routes to `routeOwners` as `Media`.
- **`accounts/plugin_scopes.json`**: adds the six exact routes `GET /api/v1/my/lists`, `POST /api/v1/my/lists`, `GET /api/v1/my/lists/{id}`, `PUT /api/v1/my/lists/{id}`, `DELETE /api/v1/my/lists/{id}` and `PUT /api/v1/my/lists/{id}/sharing` to `closed`, per shared decisions section 6.11.
- **`requests/store_lists.go`**: extended with list CRUD and sharing queries on `user_lists`, `user_list_items` and `user_list_people`, and `ensureWatchlist(ctx, store, userID)`, which inserts the Watchlist when it is missing and relies on `user_lists_one_watchlist` against a second row.
- **`cmd/holyarrs/router.go`**: registers `ListHandlers` once next to the follow handlers.

### Data Flow
The browser or app sends a signed-in request to `/api/v1/my/lists`. The permission gate checks `NeedSignedIn`, the scope gate reads the route scope from `ReadRoutes`, and the part gate uses `Media`. `ListHandlers` takes the viewer id from the session, loads the list through a visibility query, writes through `store_lists.go`, and builds the answer with person-card helpers from `accounts/scopes_lists.go`. List writes touch only the three list tables.

### Routes, Permissions, Scopes, Part Owner and Kid Rule

| Method and path | Who may call | Permission | Scope | Part owner | Kid rule |
|-----------------|--------------|------------|-------|------------|----------|
| `GET /api/v1/my/lists` | Signed-in person | `NeedSignedIn` | read | `Media` | Kid accounts may call. They see own lists only. Title filtering arrives in phase 005. |
| `POST /api/v1/my/lists` | Signed-in person | `NeedSignedIn` | write | `Media` | Kid accounts may create their own list. |
| `GET /api/v1/my/lists/{id}` | Owner or picked viewer | `NeedSignedIn` | read | `Media` | Kid accounts read own lists only. Title filtering arrives in phase 005. |
| `PUT /api/v1/my/lists/{id}` | Owner only | `NeedSignedIn` | write | `Media` | Kid accounts may edit their own list. |
| `DELETE /api/v1/my/lists/{id}` | Owner only | `NeedSignedIn` | write | `Media` | Kid accounts may delete their own list. |
| `PUT /api/v1/my/lists/{id}/sharing` | Owner only | `NeedSignedIn` | write | `Media` | Kid accounts get 403 for a body with any id. An empty list is allowed and only makes the list private. |

No route without `NeedSignedIn` is owner only. `accounts/scopes_lists.go` sets every permission and read route through package `init`, matching the pattern in `scope_routes.go`. `table_fork.go` sets all six owners to `Media` through package `init`, matching `table_my.go`.

### Request Fields

- `POST /api/v1/my/lists` body: `{"name": "..."}` with optional `"kind": "personal"` or `"watchlist"`. `kind` defaults to `personal`. `name` is trimmed, needs 1 to 80 code points (`utf8.RuneCountInString`, not `len`), and returns 400 otherwise. Two lists may have the same name. A `watchlist` request returns the existing Watchlist with status 200 when one exists, otherwise it creates it with status 201. Its `name` is not needed and is ignored. A personal list returns 201. No sharing fields are accepted here.
- A list an import made (shared decisions section 8.114) needs no own route or field. `store_lists.go` also holds `cutListName(raw string) string`, which trims and keeps the first 80 code points, for the import of `008`. Two lists may have the same name, so an imported list can stand beside one made by hand.
- `PUT /api/v1/my/lists/{id}` body: optional `"name"`, `"cover_kind"`, `"cover_tmdb_id"`, `"cover_ref"` and `"sort"`. Missing fields keep their stored value. `name` follows the create rules. Cover values must satisfy the table check: either all cover fields empty, or `cover_kind` is `movie` or `show` and `cover_tmdb_id` or `cover_ref` is non-empty. Bad values return 400. A `name` for a `watchlist` list returns 400.
- `PUT /api/v1/my/lists/{id}/sharing` body: `{"user_ids": []}` where each entry is an integer user id. It replaces the full viewer set for the list. Duplicate ids collapse. The owner id, removed users, users whose `state` is not `active` and Kids (`max_rating != ''`) are refused with 400, so only active adults can be picked per shared decisions section 6.21. This body is the only list request that accepts a user id.
- `DELETE /api/v1/my/lists/{id}` has no body and returns 204. It returns 400 for a `watchlist` list.

### Answer Fields

`ListAnswer` fields in this phase:

| Field | Type | Rule |
|-------|------|------|
| `id` | `int64` | List id |
| `name` | `string` | Trimmed list name. Screens show a message key for a `watchlist` list |
| `kind` | `string` | `watchlist` or `personal` |
| `shared` | `bool` | True when at least one viewer row exists |
| `sort` | `int` | List order value |
| `cover_kind` | `string` | Empty, `movie` or `show` |
| `cover_tmdb_id` | `string` | Cover TMDB id or empty |
| `cover_ref` | `string` | Cover ref or empty |
| `owner_id` | `int64` | 0 on wholly owned lists, owner id on lists shared with the viewer |
| `owner_display_name` | `string` | Empty on wholly owned lists, owner shown display name from `user_profiles.display_name` on shared lists, never a sign-in name |
| `owner_avatar_url` | `string` | Empty on wholly owned lists or when the owner has no picture |
| `items_count` | `int` | Number of item rows on the list |
| `updated_at` | `string` | Time of the last change to the list or its items |
| `by_name` | `string` | Shown name of the owner, on every list, for the line "By {name}". `owner_id` stays 0 on own lists |
| `shared_with` | `[]int64` | Current viewer ids for the owner only, empty for shared viewers |
| `shared_with_names` | `[]string` | Shown names of the viewers, for the owner only, empty for shared viewers |

Phase 005 adds `watched`, `total` and `history_off`. Phase 009 adds `next_episode` and `server_state`. Phase 004 adds the item route fields.

`GET /api/v1/my/lists` first runs `ensureWatchlist` for the caller (shared decisions section 7.49). It returns `{"lists": []}` where each entry is a ListAnswer, with own lists first ordered by `sort, id`, then shared lists ordered by `id`. `POST /api/v1/my/lists`, `PUT /api/v1/my/lists/{id}` and `PUT /api/v1/my/lists/{id}/sharing` return a ListAnswer. `GET /api/v1/my/lists/{id}` returns `{"list": {}, "items": []}` with the ListAnswer in `list` and ItemAnswer entries in `items`, where the base `ItemAnswer` fields are `id`, `list_id`, `kind`, `tmdb_id`, `ref`, `title_id`, `position`, `added_at` and `import_run_id`. Phase 005 adds the progress fields.

### Access and Error Rules
- The viewer id comes from the signed-in session, never from the path or query for list access.
- A visible list is one owned by the viewer or one with a `user_list_people` row for the viewer. While the viewer is a Kid (`KidMax(r).Max` is not empty) viewer rows are ignored, so somebody who was picked and later became a Kid sees their own lists only. The visibility query takes this as a flag and reads no accounts table. The owner still sees the person in `shared_with` and can remove them.
- Every handler answers 404 for an id that is not a positive integer. A request body that is not JSON answers 400. Bodies use the size limit the neighbouring `requests` handlers use.
- An unknown id or a list not visible to the viewer returns 404.
- A picked viewer who calls `PUT`, `DELETE` or `PUT .../sharing` gets 403. An unshared caller gets 404. A picked viewer may add titles (shared decisions section 7.50); that route is in phase 004.
- A deleted person's session is already removed by the account delete path. Their list rows are gone from phase 002 cleanup.
- A block in either direction between owner and viewer hides shared lists and answers 404. The feature 10 phase that blocks adds this check in the older code in the same transaction per shared decisions section 6.16. This phase builds no block hook.
- Delete removes only the three list tables in this phase. Later features add their own cleanup call in the same transaction per shared decisions section 6.16.
- Own lists leave `owner_id`, `owner_display_name` and `owner_avatar_url` empty so feature 8 can tell shared lists apart.
- List creation and updates never call a download, ask or search path.

### Upstream Edits and Newer Release Conflicts
Upstream files edited: `app/backend/cmd/holyarrs/router.go`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`. All other code files are new or were created by phase 002.

On a move to a newer release, re-apply the one handler registration block in `router.go` next to the follow handlers, and re-add the six route strings to the closed array in `plugin_scopes.json`. Regenerate the snapshots with the commands below rather than merging hand edits. Keep route literals in `routes_my_lists.go` so `TestNoHiddenRoutes` and the OpenAPI generator see them. If upstream adds a route in the same area, keep both rows and rerun the snapshot tests.

### Snapshot Commands
Run each command from the root of the repository:
- `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)`
- `(go generate ./app/backend/cmd/holyarrs)`
- `(go run ./app/backend/tools/apidoc)`

After `go generate`, fill the summary, request body and answer descriptions for every new route in `openapi.json`, because the generator creates an empty entry that fails until it is described.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/lists`, `GET /api/v1/my/lists/{id}`. Why: it only reads.
- `add`: `POST /api/v1/my/lists`, `PUT /api/v1/my/lists/{id}`, `PUT /api/v1/my/lists/{id}/sharing`. Why: marking, rating or list work, which must never fall into Settings.
- `delete`: `DELETE /api/v1/my/lists/{id}`. Why: it takes something away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/lists`, `PUT /api/v1/my/lists/{id}`, `PUT /api/v1/my/lists/{id}/sharing`. Add one line for each of these to the `overrides` map in that file.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms phase 002 is present. Implementation adds the store helpers, scope and part files, routes, router wiring, tests and snapshots. Verification runs the route, snapshot and structure tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run each command from the root of the repository:
- `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...)` must print `ok` for every package and proves the handlers, access rules, scopes and wiring.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok` and proves layer, SQL placement, table ownership and route table snapshots.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` must print `ok` and proves the generated contract and part owners.
- `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` must print `ok` and proves the route table snapshot.
- `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` must print `ok` and proves the six routes are closed to plugins.
- `(go test ./app/backend/tools/apidoc/...)` proves `docs/dev/api-routes.md` matches the route snapshot.

Route tests in `routes_my_lists_test.go` cover owner create, list and read, rename and cover update, delete, Watchlist idempotent create, member isolation, `TestWatchlistMadeAtFirstRead`, refused rename and delete of the Watchlist, `by_name` and `shared_with_names`, shared viewer read, shared viewer write refusal with 403, unknown and unshared id with 404, a Kid who sends ids (403), a picked viewer who became a Kid (404), a name of 80 and of 81 non-ASCII code points, sharing replace with owner and inactive refusal, and a removed user failing to call a list route. Store tests cover list create, visibility query, sharing transaction, `shared` flag and delete cascade on list rows only. The full Go suite uses `make test` with its 25 minute limit when run.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` for tables, store helpers and account cleanup.
- `specs/007-f02-title-page-buttons/` consumes the list membership and item routes, which start here and finish in phase 004.
- `specs/010-f05-import-history/` consumes the idempotent Watchlist create rule from this phase.
- Go 1.27.5 and the existing `net/http`, SQLite and test setup. No new package.
- `specs/006-f01-watched-history/002-fork-migration-series/` comes first: it makes `core/parts/table_fork.go`, which this phase extends.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: an access leak lets a person read or write another person's list, a route snapshot fails after regeneration, or the part gate marks a route with the wrong owner. Revert the phase commit and regenerate the route table, OpenAPI file and API routes document from the reverted tree. The tables and store from phase 002 stay in place and harmless. No data migration is removed by this rollback.
<!-- /ANCHOR:rollback -->

---
