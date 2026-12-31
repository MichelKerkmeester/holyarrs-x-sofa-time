---
title: "Feature Specification: Phase 3: List CRUD and sharing API"
description: "Add the six signed-in routes that create, list, read, rename, share and delete personal lists, with scopes, part owners and regenerated API snapshots."
trigger_phrases:
  - "list crud and sharing api"
  - "my lists routes"
  - "personal list permissions and scopes"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: List CRUD and sharing API

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 11 |
| **Predecessor** | 002-list-tables-store |
| **Successor** | 004-list-items-api |
| **Handoff Criteria** | The six list CRUD and sharing routes work for signed-in owners and picked viewers, the route table and OpenAPI snapshots are regenerated, and the phase tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Watchlist and personal lists specification.

**Scope Boundary**: This phase adds the list creation, read, rename, cover, delete and sharing routes with their permissions, scopes and part ownership. It adds no item route and no computed progress.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` holds the three tables and store helpers.
- `specs/context/decisions/shared-decisions.md` gives every route a permission, scope, part owner and Kid rule.

**Deliverables**:
- New `routes_my_lists.go` with `ListHandlers` and six routes.
- New `accounts/scopes_lists.go` with `NeedSignedIn`, read-scope entries and person-card helpers.
- A new `init()` in `core/parts/table_fork.go` assigning the six routes to `Media`.
- Closed list entries for the six routes in `accounts/plugin_scopes.json` and router wiring, regenerated snapshots and route tests.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no personal list routes, so a signed-in person cannot create, list, read, rename, share or delete a Watchlist or personal list. The table store from phase 002 cannot be reached by any client.

### Purpose
Add the six list CRUD and sharing routes with signed-in access, picked-viewer reads and owner-only writes, then prove the generated route and API snapshots match.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(ls -1 app/backend/internal/requests/routes_my_lists.go app/backend/internal/accounts/scopes_lists.go app/backend/internal/core/parts/table_fork.go 2>&1 || true) && (rg -n '/api/v1/my/lists' app/backend/internal app/backend/cmd || echo "no /api/v1/my/lists route")
ls: app/backend/internal/accounts/scopes_lists.go: No such file or directory
ls: app/backend/internal/core/parts/table_fork.go: No such file or directory
ls: app/backend/internal/requests/routes_my_lists.go: No such file or directory
no /api/v1/my/lists route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Register six `/api/v1/my/lists` routes with literal method and path strings in `routes_my_lists.go`.
- Add create, list, detail, update, delete and sharing handlers with owner and picked-viewer checks and 404 hiding.
- Make the Watchlist of a person by itself at the first read of their lists (shared decisions section 7.49), and refuse to rename or delete it.
- Add `NeedSignedIn` permissions and read-scope entries in `accounts/scopes_lists.go`. Also add exported person-card helpers there so list answers do not query accounts tables from `requests`.
- Assign the six routes to `Media` in `core/parts/table_fork.go`, add the six exact route strings to the closed list in `accounts/plugin_scopes.json` and wire `ListHandlers` in `cmd/holyarrs/router.go`.
- Regenerate the route table snapshot, `openapi.json` and `docs/dev/api-routes.md`.
- Extend the store with list CRUD and sharing helpers and add route and store tests.

### Out of Scope
- The `for-title` membership route, item add and remove, and order route - owned by `004-list-items-api`.
- Watched counts, episode progress, next episode, server state and Kid title filtering - owned by `005-list-progress-and-kid`.
- List screens, message files and design system pages - owned by `006-lists-and-list-page` and later phases.
- Saved Rows or Covers view key `lists.view` - owned by `008-sharing-order-covers`.
- Public or every-signed-in sharing and visibility modes - deferred to feature 10.
- The exported `requests.ListsOfPerson` list reader and its type - added by `specs/015-f10-public-profiles/002-visibility-settings-api/` in a new file in `requests` per shared decisions section 6.39. This phase exports no list lookup function for other topics.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/routes_my_lists.go` | Create | `ListHandlers` and six list CRUD and sharing routes |
| `app/backend/internal/requests/routes_my_lists_test.go` | Create | Route tests for access, CRUD and sharing |
| `app/backend/internal/requests/store_lists.go` | Modify | List CRUD and sharing store helpers |
| `app/backend/internal/requests/store_lists_test.go` | Modify | Store tests for list CRUD and sharing |
| `app/backend/internal/accounts/scopes_lists.go` | Create | Permissions, read routes and person-card helpers |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Six route owners as `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the six routes to the closed list |
| `app/backend/cmd/holyarrs/router.go` | Modify | Register `ListHandlers` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated API contract with route summaries and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route table snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerated route documentation |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | Add the general lesson on a row made at first read and on owner and viewer rights |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Register the six literal routes `GET /api/v1/my/lists`, `POST /api/v1/my/lists`, `GET /api/v1/my/lists/{id}`, `PUT /api/v1/my/lists/{id}`, `DELETE /api/v1/my/lists/{id}` and `PUT /api/v1/my/lists/{id}/sharing` in `routes_my_lists.go`. | `(rg -c 'HandleFunc\("(GET|POST|PUT|DELETE) /api/v1/my/lists' app/backend/internal/requests/routes_my_lists.go)` prints `6`. |
| REQ-002 | Every route has `NeedSignedIn`, GET routes are in `ReadRoutes` for read scope, mutations use write scope, all six have part owner `Media`, each route states its Kid rule in the plan, and the six exact route strings are in the closed list of `accounts/plugin_scopes.json` per shared decisions section 6.11. | `(go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0. |
| REQ-003 | Enforce access: unknown or unshared list ids return 404, picked viewers can read only lists shared with them, picked viewers get 403 on rename, cover, delete and sharing (adding titles is theirs too, per shared decisions section 7.50, and arrives with phase 004), owners can write, and a removed person's session cannot call any list route. A block in either direction hides shared lists and answers 404, added later by the feature 10 phase that blocks in the same transaction per shared decisions section 6.16. The sharing body is the only place a user id is accepted. | `(go test ./app/backend/internal/requests/...)` exits 0 with the access tests. |
| REQ-004 | Implement list CRUD: create trims a non-empty name of at most 80 characters (code points, not bytes, and two lists may have the same name), defaults to a private personal list, and returns the existing Watchlist for a `kind=watchlist` request instead of creating a second row. List answers include own and shared lists with owner fields only on shared lists, and `by_name` on every list. PUT updates name, cover and sort. A new name for the Watchlist and a DELETE of the Watchlist answer 400. DELETE removes the list, its items and sharing rows only in this phase. Later features add their own cleanup in the same transaction per shared decisions section 6.16. | `(go test ./app/backend/internal/requests/...)` exits 0 with the CRUD tests. |
| REQ-009 | `GET /api/v1/my/lists` makes the caller's Watchlist when it is missing, so a new person has one without any other call. Two calls at once still leave one row. | `(go test ./app/backend/internal/requests/... -run TestWatchlistMadeAtFirstRead)` prints `ok`. |
| REQ-005 | Implement sharing replace: `{"user_ids":[...]}` replaces `user_list_people` in one transaction, refuses the owner, removed, inactive or Kid users so only active adults are picked, deduplicates ids, and sets `shared` to 1 only when a viewer remains. A Kid caller who sends any id gets 403, because Kids cannot read the people route (shared decisions section 6.21). A viewer row does nothing while that person is a Kid. | `(go test ./app/backend/internal/requests/...)` exits 0 with the sharing tests. |
| REQ-006 | Regenerate `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md` and give every new route a summary and answers. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` prints `ok` and exits 0, and `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Every route answers with the exact list and item fields in the plan, and writes never start a download. | `(go test ./app/backend/internal/requests/...)` exits 0 with the answer-field tests. |
| REQ-008 | Add to the general route recipe how a missing row is made at the first read, and when a route answers 404 or 403 to somebody who may not write. This is a general recipe of topic 001 (shared decisions section 7.76). | `rg -n 'first read' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` prints at least one line. |
| REQ-010 | A list that an import made is an ordinary personal list (shared decisions section 8.114): private, without a cover, `sort` 0, read, renamed, shared and deleted like any other. Its name follows the create rules: `cutListName(raw)` in `store_lists.go` trims and keeps the first 80 code points, and `008` calls it. Favourites of an import make no list, because feature 8 owns them. | `(go test ./app/backend/internal/requests -run TestImportedList)` exits 0: a name of 90 code points is cut to 80, and a row with an `import_run_id` is listed, renamed and deleted by its owner. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A signed-in person can create, list, read, rename, delete and share a list with picked people through the six routes.
- **SC-002**: `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...)` prints `ok` for every package.
- **SC-003**: The route table, OpenAPI file and API routes document include the six routes and pass their tests.
- **SC-004**: `(go test -tags structure ./app/backend/tools/structurecheck)` passes with the six routes owned by `Media`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/009-f04-watchlist-and-lists/002-list-tables-store/` | Routes cannot be stored without the tables and store | Wait for phase 002 and extend its `store_lists.go`. |
| Risk | Upstream `cmd/holyarrs/router.go` and generated snapshots conflict on a newer release | Med | Keep the router edit to one appended handler block. Regenerate snapshots with the documented commands instead of hand editing them. |
| Risk | `requests` cannot query accounts tables for owner names or avatars under the structure rules | Med | Add exported person-card helpers in the new `accounts/scopes_lists.go` file, which already owns the route permission rules. |
| Risk | A shared viewer could read or write a list that was not shared with them | High | Load the list through one visibility query. Return 404 for unknown or unshared ids and 403 for shared viewers on writes. Test both cases. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What happens when `POST /api/v1/my/lists` asks for a second Watchlist? Decision: `kind=watchlist` returns the existing Watchlist row with status 200 so feature 5 can create it idempotently. The partial unique index blocks any second row.
- When is the Watchlist made? Decision: shared decisions section 7.49. The first `GET /api/v1/my/lists` of a person makes it, also for a Kid. Phase 004 does the same in `GET /api/v1/my/lists/for-title`. A read token can cause this one insert.
- What name does the Watchlist have? Decision: the row holds the fixed text `Watchlist` only because the column needs a value. Screens show a message key and never this text. Renaming it is refused, and so is deleting it, because the next read would make it again.
- How does the Sharing screen get people to pick? Decision: from `GET /api/v1/my/lists/people` in phase 008 (shared decisions section 6.21). The list answers give the owner only `shared_with` (ids) and `shared_with_names`, which the delete question of phase 006 shows.
- Does `PUT /api/v1/my/lists/{id}/sharing` return a body? Decision: it returns a bare `ListAnswer`, as the Answer Fields section defines.
<!-- /ANCHOR:questions -->

---
