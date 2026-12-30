---
title: "Feature Specification: Phase 4: List items and order API"
description: "Add the four routes that add, remove, reorder and check titles on a personal list, with owner and picked-viewer rights, key validation and one-transaction order saves."
trigger_phrases:
  - "list items and order api"
  - "personal list item routes"
  - "list order and for-title membership"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: List items and order API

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
| **Phase** | 4 of 11 |
| **Predecessor** | 003-list-crud-api |
| **Successor** | 005-list-progress-and-kid |
| **Handoff Criteria** | The four item and order routes work, picked viewers can add, title membership returns the exact fields for feature 2, the generated snapshots are updated, and the phase tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Watchlist and personal lists specification.

**Scope Boundary**: This phase adds the title membership query, item add and remove routes and the order route. It adds no computed progress, no Kid title filter and no screen.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` holds the handler, permissions, scopes, part owner and regenerated snapshot setup.
- `specs/context/decisions/shared-decisions.md` fixes the title key `(kind, tmdb_id, ref)` and says tracking never starts a download.

**Deliverables**:
- Four more routes in `routes_my_lists.go`: `GET /api/v1/my/lists/for-title`, `POST /api/v1/my/lists/{id}/items`, `DELETE /api/v1/my/lists/{id}/items/{itemId}` and `PUT /api/v1/my/lists/{id}/order`.
- Item store helpers with duplicate-key handling, title linking, one-transaction append or insert and one-transaction reorder.
- Permission, read-scope, part owner and plugin closed-list rows for the four routes.
- Updated route table, OpenAPI file, API routes document, tests and the general route recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 003 a person can make a list, but no route can put a title on it, remove a title, change the order or tell a title page which lists already hold a title. Feature 2 cannot wire its title-page lists button without the membership route.

### Purpose
Add the four list item and order routes so an owner can fill and order a list, and feature 2 can read and change membership by title key.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(rg -n 'user_list_items' app/backend/internal/requests || echo "no list item store or route") && (rg -n 'my/lists' app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md || echo "no /api/v1/my/lists routes in route table or API docs")
no list item store or route
no /api/v1/my/lists routes in route table or API docs
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` returning `list_id`, `name`, `kind`, `present`, `item_id`, `owner_id` and `owner_display_name` for the viewer's own lists and the lists shared with the viewer (shared decisions section 7.50). It makes the Watchlist first when it is missing (shared decisions section 7.49).
- Add `POST /api/v1/my/lists/{id}/items` with `kind`, `tmdb_id`, `ref`, optional `position` and optional `import_run_id` (checked with `OwnsImportRun`), for the owner and for picked viewers (shared decisions section 7.50). Return the new item or the existing item for a duplicate key.
- Add `DELETE /api/v1/my/lists/{id}/items/{itemId}` to remove one item row and keep all play data. Every row below it, hidden or not, moves up by one in the same transaction.
- Add `PUT /api/v1/my/lists/{id}/order` with `{"item_ids":[...]}` to save the order of the items the caller can see, in one transaction (shared decisions section 7.51).
- Add read-scope, part-owner and closed-list entries for the four routes and set `title_id` through a read-only Library lookup when the title is in the Library. Add the four exact route strings to the closed list in `accounts/plugin_scopes.json` per shared decisions section 6.11.
- Regenerate route and API snapshots and add tests.

### Out of Scope
- Watched counts, episode progress, next episode, server state and Kid title filtering or refusal - owned by `005-list-progress-and-kid`.
- Any download, request or search action - adding a title only stores its key and never starts a download.
- List screens, message files and design system pages - owned by `006-lists-and-list-page`, `007-add-titles-and-ticks` and later phases.
- The `import_runs` table and import Undo - owned by `specs/010-f05-import-history/`. This phase only accepts an optional tag id for the row.
- The exported `requests.ListsOfPerson` list reader and its type - added by `specs/015-f10-public-profiles/002-visibility-settings-api/` in a new file in `requests` per shared decisions section 6.39. This phase exports no list reader for other topics.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Add four item and order routes and handlers |
| `app/backend/internal/requests/routes_my_lists_test.go` | Modify | Route tests for membership, add, remove and order |
| `app/backend/internal/requests/store_lists.go` | Modify | Item store helpers, key lookup and order transaction |
| `app/backend/internal/requests/store_lists_test.go` | Modify | Store tests for duplicate key, title link and order |
| `app/backend/internal/accounts/scopes_lists.go` | Modify | Add read scope for the membership GET route |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add four route owners as `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the four routes to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated contract with four operations |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route table snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerated route documentation |
| `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` | Modify | Add the general lesson on an add that answers 200 on a duplicate key and on order saves with hidden rows |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/holyarrs-cli/cmd_lists.go` | Create | The `lists` commands |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Rows marked as fork routes |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/group.go` | Modify | Take over the overrides added to `groups.go` |
| `fork/holyarrs-cli/standin_test.go` | Modify | A server with and without the routes |
| `fork/holyarrs-cli/features_test.go` | Modify | The list commands |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The new commands |
| `fork/sk-cli--holyarrs/commands/holyarrs/lists.md` | Create | `/holyarrs:lists` |
| `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md` | Modify | One new entry |
| `fork/sk-cli--holyarrs/feature-catalog/mine/lists.md` | Create | Catalog entry |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Register the four literal routes `GET /api/v1/my/lists/for-title`, `POST /api/v1/my/lists/{id}/items`, `DELETE /api/v1/my/lists/{id}/items/{itemId}` and `PUT /api/v1/my/lists/{id}/order` in `routes_my_lists.go`. | `(rg -c 'HandleFunc' app/backend/internal/requests/routes_my_lists.go)` prints `10` after adding the four routes to the six from phase 003. |
| REQ-002 | All four routes have `NeedSignedIn`, the GET route is in `ReadRoutes` for read scope, the three mutations use write scope, all four have part owner `Media`, each Kid rule is recorded in the plan, and the four exact route strings are in the closed list of `accounts/plugin_scopes.json` per shared decisions section 6.11. | `(go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0. |
| REQ-003 | `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` validates `kind` as `movie` or `show` and needs a non-empty `tmdb_id` or `ref`. It makes the caller's Watchlist first when it is missing, returns each own list and each list shared with the caller with `list_id`, `name`, `kind`, `present`, `item_id`, `owner_id` (0 on own lists, else the owner) and `owner_display_name` (empty on own lists), and no other list. | `(go test ./app/backend/internal/requests/...)` exits 0 with the membership tests. |
| REQ-004 | `POST /api/v1/my/lists/{id}/items` is for the owner and picked viewers. An unshared person gets 404. It validates the title key, stores `(kind, tmdb_id, ref)`, sets `title_id` when a live Library title matches, appends at the end when `position` is absent, and returns 201 for a new row or 200 with the existing row for a duplicate key. A picked viewer's `import_run_id` is ignored. It starts no download. | `(go test ./app/backend/internal/requests/...)` exits 0 with the add and duplicate tests. |
| REQ-005 | `DELETE /api/v1/my/lists/{id}/items/{itemId}` is owner only (a picked viewer gets 403), requires the item to belong to that list, removes only that item row, moves every row below it up by one in the same transaction, hidden rows too, so positions stay 1 to n and no row changes its place in the order, and leaves all plays untouched. | `(go test ./app/backend/internal/requests/...)` exits 0 with the remove tests. |
| REQ-006 | `PUT /api/v1/my/lists/{id}/order` is owner only. It accepts exactly the item ids the caller can see on the list, each once. Hidden rows keep their positions and the sent ids fill the other positions in the sent order, all in one transaction. A missing, repeated, hidden or foreign id gives 400. | `(go test ./app/backend/internal/requests/...)` exits 0 with the order tests. |
| REQ-007 | Regenerate `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md`, and give every new operation a summary and answers. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` prints `ok` and exits 0, and `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Accept optional `import_run_id` on item add from the owner. It is saved only when `ListHandlers.OwnsImportRun` says that the run belongs to the signed-in person. Another person's run, a value below 1 or an unset field answers 400 and writes nothing, as on plays and scores (shared decisions section 7.77). Feature 5 sets the field (`010/confirmed-import-job`). A picked viewer's value is ignored. | `(go test ./app/backend/internal/requests/...)` exits 0 with the import tag test for an own run, another person's run and no check set. |
| REQ-009 | Add to the general route recipe that an add answers 200 with the stored row on a duplicate key, and that an order save keeps hidden rows in place. This is a general recipe of topic 001 (shared decisions section 7.76). | `rg -n 'duplicate key' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` prints at least one line. |
| REQ-010 | `holyarrs-cli` gets the list commands (shared decision 122): `lists`, `lists show <id>`, `lists new <name>`, `lists add <id> movie\|show <tmdb id>`, `lists remove <id> <item id>` and `lists delete <id>`, over the routes of phases `009/list-crud-api` and this one. Reads run at once, `new` and `add` run when asked for, `remove` and `delete` show a plan and wait for the yes. The skill has `/holyarrs:lists`, the reference and a catalog entry. | `(cd fork/holyarrs-cli && go test ./... -run 'TestLists' -count=1)` prints `ok` and `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0. |
| REQ-011 | On a server without the list routes each list command sends nothing, says `This server does not have lists. It comes with our fork.` and ends with exit 5. | `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A list owner can add and remove a title, a picked viewer can add one, reorder the list and read membership for the title page through the four routes.
- **SC-002**: A duplicate add returns the existing item and leaves one row per key, proven by `(go test ./app/backend/internal/requests/...)`.
- **SC-003**: Reordering a list keeps positions 1 to n in one transaction and a reload returns the same order.
- **SC-004**: The four routes appear in the route table, OpenAPI file and API routes document, and the snapshot tests pass.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/009-f04-watchlist-and-lists/003-list-crud-api/` | No handler, permission setup or part owner table exists without it | Extend the files from phase 003 and keep one Routes method. |
| Dependency | `specs/007-f02-title-page-buttons/` consumes the membership and add routes | Feature 2 is blocked until this phase lands | Keep the `for-title` answer fields exactly as the plan names them. |
| Risk | List item SQL could name the `titles` table owned by `mediafiles` | Structure check fails | Set `title_id` only through the exported `mediafiles.OtherTitleWithID` lookup. Keep list SQL on the three request tables. |
| Risk | A partial or duplicate order request could leave two items with one position | Med | Check the exact item id set inside the same transaction and update all rows together. Test a bad set and a good set. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does a duplicate item add return? Decision: status 200 with the existing item, not 409, so feature 2 and feature 5 can add idempotently.
- Should positions start at 0 or 1? Decision: positions are 1 to n and stay contiguous after every add, remove or order save. After a delete the rows below move up by one, hidden rows too, so every row keeps its place in the order.
- Does `for-title` include lists shared with the viewer? Decision: yes. A person may add to them (shared decisions section 7.50), so the title page picker shows them. `owner_id` and `owner_display_name` say whose list it is, with the rule of the list answer of phase 003.
- Which ids does an order save take when rows are hidden? Decision: shared decisions section 7.51. Rows are hidden by the Watchlist watched rule (phase 009) and by the Kid limit (phase 005). Until those phases all rows are visible.
<!-- /ANCHOR:questions -->

---
