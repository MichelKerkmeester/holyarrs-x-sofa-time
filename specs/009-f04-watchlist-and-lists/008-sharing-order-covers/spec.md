---
title: "Feature Specification: Phase 8: Sharing, order and covers"
description: "Let list owners save the Lists page as Rows or Covers, share a list with picked active adults, drag items into a kept order and choose a cover from the list."
trigger_phrases:
  - "sharing order and covers"
  - "personal lists sharing"
  - "list covers view"
  - "phase 8 sharing order covers"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: sharing-order-covers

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
| **Phase** | 8 of 11 |
| **Predecessor** | 007-add-titles-and-ticks |
| **Successor** | 009-watchlist-read-and-state |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes. `lists.view` saves Rows or Covers through `/api/v1/my/views`. Sharing, drag order and cover choice save through the list routes. The design system pages and code skill match the screens. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Watchlist and personal lists specification.

**Scope Boundary**: Add the saved `lists.view` choice, the signed-in people chooser, the Covers view, the Sharing sheet, the Edit order page with drag and remove, cover choice and the New list sharing choice. Update the design system pages and screenshots and add to the general page recipe of the code skill. Do not change list tables, Watchlist read fields, server state or Download.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/007-add-titles-and-ticks/` supplies the base Lists page, list page, Add titles sheet, tick with Undo and delete confirm.
- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` owns `user_lists`, `user_list_items` and `user_list_people`.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` owns the list CRUD routes, sharing route and list scopes.
- `specs/009-f04-watchlist-and-lists/004-list-items-api/` owns the item and order routes.
- `specs/002-holyarrs-design-system/` owns the design system folder, page folders and `design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` owns the skill root and the general recipes.

**Deliverables**:
- `lists.view` saved per person as `rows` or `covers`.
- Signed-in adult people chooser route `GET /api/v1/my/lists/people`, refused for Kids and giving only shown names and pictures.
- `ListCard`, `ListCover`, `ListSection`, `ListMenu`, `ShareSheet` and `EditOrder` Svelte parts in `lib/requests` and the page `lists/[id]/order`. `ListRow` stays the title row from phase 006.
- Covers view on `/lists`, cover and menu on `/lists/[id]`, and the sharing picker in `NewListSheet`.
- Updated messages, Vitest tests, Playwright personal lists spec, design system pages and screenshots, and one lesson in the general page recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Lists page from phase 7 shows personal lists only as rows and has no saved view choice, no sharing sheet, no drag order and no cover choice. A list owner cannot share a list with picked people, keep a custom order or pick a cover, and a member with a list cannot list active adults to share with because `GET /api/v1/users` needs the Users permission (`app/backend/internal/accounts/scopes.go:622`, `app/backend/internal/core/webserver/perms.go:48`).

### Purpose
Let list owners switch the Lists page between Rows and Covers, share a list with picked active adults, drag items into a saved order and choose a cover from the list.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ rg -n "lists\.view" app/backend/internal/accounts/saved_views.go || echo "no lists.view"
no lists.view
$ ls app/frontend/src/lib/requests/ListCover.svelte app/frontend/src/lib/requests/ListMenu.svelte app/frontend/src/lib/requests/ShareSheet.svelte app/frontend/src/lib/requests/EditOrder.svelte 2>&1
ls: app/frontend/src/lib/requests/EditOrder.svelte: No such file or directory
ls: app/frontend/src/lib/requests/ListCover.svelte: No such file or directory
ls: app/frontend/src/lib/requests/ListMenu.svelte: No such file or directory
ls: app/frontend/src/lib/requests/ShareSheet.svelte: No such file or directory
$ test -f app/backend/internal/requests/routes_my_lists.go && echo present || echo missing
missing
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `lists.view` to the allowed saved view names and the frontend `ViewName` type, with `rows` and `covers` as the two values.
- Add `GET /api/v1/my/lists/people` returning active adults except the caller with `id`, shown name in `display_name` and picture in `avatar_url`, never a sign-in name. Refuse it for Kids. Add the route to the closed list in `accounts/plugin_scopes.json`.
- Add `ListCard.svelte`, `ListCover.svelte`, `ListSection.svelte`, `ListMenu.svelte`, `ShareSheet.svelte` and `EditOrder.svelte` in `lib/requests`. `ListRow` keeps its phase 006 title row role.
- Update the Lists page with a Rows and Covers control saved per person, the heading "Personal lists" with "{n} lists", and on phone a heading that folds with a chevron. A cover tile is the wide backdrop of the cover title with the name, a "Private" (lock) or "Shared" badge, "{watched} of {total} watched" and a bar.
- Update the list page. Its "..." button opens a sheet with the list name and a close button: Add titles, Edit order, Rename (shows the name), Change cover, Sharing (shows "Shared" or "Private") and Delete list in red. The hero backdrop is the chosen cover.
- Add the Edit order page `/lists/[id]/order`, as the picture shows it: breadcrumb (phone header "Edit order" with back), the list name, "Drag to change the order. Removing a title keeps your watched mark.", "Done" (top right on desktop, full width at the bottom on phone), and rows with a red minus button, poster, name, the watched or movie line and a drag handle. There is no Save button: each drop and each removal is saved at once.
- Add the screen owner row for the new page, add it to `notAudited` in the phone audit and write its design system page (shared decisions section 7.63).
- Update `NewListSheet`: under "Name" the group "Who can see it" with "Private / Only you" and "Shared / People you pick, each with their own ticks", the people picker when Shared is chosen, and "Create list".
- The Sharing sheet, as the picture shows it: "Everyone sees their own ticks. Yours stay with you.", "Private / Only you" or "Shared / With the people you pick", one row per adult with picture, name, "Can see it and add titles" and a switch, one disabled row per Kid account with "Kid account, cannot see it", and "Save".
- Update messages, tests, design system page docs and screenshots, and the general page recipe.

### Out of Scope
- The Watchlist shelves and the Watchlist cover tiles on `/lists` - owned by `011-lists-page-shelves`.
- "Download what is missing" in the "..." sheet, shown in the picture, and Download on rows - owned by `010-watchlist-ui-and-download`.
- Watchlist read filtering, next episode and server state fields - owned by `009-watchlist-read-and-state`.
- Public lists, everyone-signed-in sharing, follow sharing and list copy - deferred to `specs/015-f10-public-profiles`. `POST /api/v1/my/lists/copy` is built by `015/public-lists-screen` per shared decisions section 6.20.
- New list tables or changed columns - owned by `002-list-tables-store`.
- Other list route methods beyond the people chooser - owned by `003-list-crud-api` and `004-list-items-api`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/ListCard.svelte` | Create | Summary row card for `/lists` with `ListCover`, name, shared badge and watched count, and Covers tile |
| `app/frontend/src/lib/requests/ListCover.svelte` | Create | Show the wide backdrop of the cover title |
| `app/frontend/src/lib/requests/ListSection.svelte` | Create | Section heading with count that folds on phone |
| `app/frontend/src/routes/lists/[id]/order/+page.svelte` | Create | Edit order page |
| `app/frontend/src/routes/lists/[id]/order/+page.ts` | Create | Route guard for the list id |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row `/lists/[id]/order` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add the page to `notAudited` |
| `design-system/pages/lists/[id]/order/` | Create | README and screenshots |
| `app/frontend/src/lib/requests/ListMenu.svelte` | Create | Owner menu with Add titles, Edit order, Rename, Change cover, Sharing and Delete list |
| `app/frontend/src/lib/requests/ShareSheet.svelte` | Create | Pick active adults for a list and save sharing |
| `app/frontend/src/lib/requests/EditOrder.svelte` | Create | Drag, touch and keyboard reorder view with remove buttons |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Modify | Apply saved order and show the owner menu trigger |
| `app/frontend/src/lib/requests/NewListSheet.svelte` | Modify | Add the sharing people picker after the name |
| `app/frontend/src/lib/requests/personal-lists.ts` | Modify | Add list, shares, order, cover, people and view helpers and types |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Modify | Add Vitest tests for view, reorder and cover helpers |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export the new list parts and helpers including `ListCard` and `ListCover` (shared decision 91) |
| `app/frontend/src/routes/lists/+page.svelte` | Modify | Add Rows and Covers control and cover tiles |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Modify | Add cover header, owner menu, sharing, order and cover sheets |
| `app/frontend/src/lib/core/views.svelte.ts` | Modify | Add `lists.view` to `ViewName` |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Add list view, sharing, order, cover and menu keys |
| `app/backend/internal/accounts/saved_views.go` | Modify | Add `lists.view` to `viewNames` |
| `app/backend/internal/accounts/saved_views_test.go` | Modify | Test saving, reading and clearing `lists.view` |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Register `GET /api/v1/my/lists/people` and refuse Kids |
| `app/backend/internal/requests/routes_my_lists_test.go` | Modify | Test adult-only people answer, no sign-in name, Kid refusal and access |
| `app/backend/internal/accounts/scopes_lists.go` | Modify | Permissions, read scope, Kid refusal rule and exported active-adult people helper |
| `app/backend/internal/accounts/scopes_lists_test.go` | Create | Tests for active adults only and no sign-in name |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add `GET /api/v1/my/lists/people` to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` for the people route |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate API contract for the people route |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate route table snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate API route doc |
| `app/tests/requests/personal-lists.spec.ts` | Modify | Add Playwright cases for Covers, sharing, order and cover |
| `design-system/pages/pages.json` | Modify | Keep `/lists` and `/lists/[id]` page entries in step |
| `design-system/pages/lists/README.md` | Modify | Document Rows and Covers states and rules |
| `design-system/pages/lists/[id]/README.md` | Modify | Document menu, sharing, order and cover states |
| `design-system/pages/lists/screenshots/` | Modify | Refresh `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` |
| `design-system/pages/lists/[id]/screenshots/` | Modify | Refresh `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Modify | Add the general lesson on a saved view name |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `lists.view` is an allowed saved view and `ViewName` carries it. | `rg -n '"lists\.view": true' app/backend/internal/accounts/saved_views.go` prints one line. `(go test ./app/backend/internal/accounts -run TestMyViews)` exits 0. |
| REQ-002 | The Lists page has a Rows and Covers control. Personal lists render with `ListCard.svelte` as rows or as cover tiles with the backdrop, name, "Private" or "Shared" badge, `X of Y watched` and a bar, under "Personal lists" with "{n} lists". Lists of kind `watchlist`, own and shared, stay as cards above that section until phase 011, are not counted in it, show the name from the message key and an item count without a bar. On phone the heading folds. Reload keeps the view choice through `/api/v1/my/views` key `lists.view`. | `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0 and the Covers case sees the badges, the count and the tiles after reload. |
| REQ-003 | `GET /api/v1/my/lists/people` returns in `people` the active adults except the caller with `id`, `display_name` and `avatar_url`, and in `kids` the Kid accounts with `display_name` and `avatar_url` only, without an id, so the sheet can show them as the picture does and nobody can pick them. It never returns a sign-in name (shared decisions section 6.21). It has permission `NeedSignedIn`, read scope, part owner `Media`, is in the closed list of `accounts/plugin_scopes.json`, and is refused for Kids with 403. | `(go test ./app/backend/internal/requests -run TestListPeople)` exits 0, `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0, `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0 and `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. |
| REQ-004 | `ShareSheet` and `NewListSheet` show the texts of the pictures and save picked people through `PUT /api/v1/my/lists/{id}/sharing` with body `{"user_ids":[ 2, 5]}`. Private sends an empty list. The picker never shows a sign-in name and uses a generic fallback word when `display_name` is empty. Kid rows are disabled. A picked person reads the list and its "..." sheet holds only Add titles (shared decisions section 7.50). | `(go test ./app/backend/internal/requests -run 'TestListSharing|TestListPeople')` exits 0. The Playwright sharing case sees the shared badge, the disabled Kid row and, for the picked person, a menu with Add titles only. |
| REQ-005 | The Edit order page saves drag, touch or keyboard order on each drop through `PUT /api/v1/my/lists/{id}/order` with the ids the owner can see, and removes a title at once with the red minus through `DELETE /api/v1/my/lists/{id}/items/{itemId}`. Positions stay contiguous from 1, hidden rows keep their places (shared decisions section 7.51), reload keeps the order, and a removed title keeps its watched mark. | `(go test ./app/backend/internal/requests -run TestListItemOrder)` exits 0. The Playwright order case sees the moved row after reload, removes a watched title, adds it again and sees it still watched. |
| REQ-006 | Change cover picks one item from the list and saves `{cover_kind, cover_tmdb_id, cover_ref}` through `PUT /api/v1/my/lists/{id}`. `ListCover` shows the backdrop of that title, else the backdrop of the first item that has one, else a plain placeholder. | The list answer also carries `first_item` (`{kind, tmdb_id, ref, title_id}` of the first item the caller can see, absent on an empty list), so `/lists` draws covers without reading each list. Vitest `moveItem` and `coverOf` cases pass in `(npm --prefix app/frontend run test)`. The Playwright cover case sees the new cover after reload. |
| REQ-011 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| REQ-007 | `ListMenu` shows Add titles, Edit order, Rename, Change cover, Sharing and Delete list to the owner, with the name beside Rename and "Shared" or "Private" beside Sharing, and no Download item yet. On the Watchlist it has no Rename and no Delete list. A picked person sees only Add titles. | `rg -n 'menuDownload' app/frontend/src/lib/requests/ListMenu.svelte` finds no menu item. The Playwright menu case passes. |
| REQ-008 | The Lists pages work in light and dark, on desktop and phone, and in right to left. English messages are in `messages/en/requests.json`. | `(npm --prefix app/frontend run check)` exits 0. `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-009 | The design system pages and screenshots match the new screens, and the general page recipe says where a saved view name is listed. | `(node design-system/scripts/check.mjs)` exits 0. `rg -n 'viewNames' sk-code--holyarrs/references/recipes/frontend/add-a-page.md` prints at least one line. |
| REQ-010 | A Kid sees no Sharing entry and no "Who can see it". "Shared" with nobody picked cannot be saved. When a new list is made but its sharing fails, a second press saves only the sharing and makes no second list. Order saves are sent one at a time, a refused save reloads the list and says it changed, and a removed title has an Undo that puts it back in its place with its import tag. | Vitest covers the single create and the Undo body. The Playwright cases route a failed sharing save and find one list, remove a title and press Undo, and make one stale order save. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `lists.view` saves and reads `rows` or `covers` for each person and survives reload.
- **SC-002**: An owner shares a list with picked active adults, and a picked person reads it with their own ticks and can only add titles.
- **SC-003**: A dragged order saves in one transaction, stays contiguous and survives reload.
- **SC-004**: A chosen cover saves and shows on the list header, row and Covers tile.
- **SC-005**: `(npm --prefix app/frontend run check)`, `(npm --prefix app/frontend run test)`, `(npm --prefix app/frontend run build)`, `(npm --prefix app/frontend run e2e -- --project=personal-lists)`, `(npm --prefix app/frontend run test:e2e:phone-audit)` and `(node design-system/scripts/check.mjs)` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/009-f04-watchlist-and-lists/007-add-titles-and-ticks/` | No Lists page or list view to build on | Start after phase 7. Keep all new code in new parts and use its `personal-lists.ts` types. |
| Dependency | `specs/009-f04-watchlist-and-lists/003-list-crud-api/` and `004-list-items-api/` | No sharing, order or cover routes | Wait for those phases. Read their answer fields from `specs/009-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md`. |
| Dependency | `specs/002-holyarrs-design-system/` | No page shape or screenshot script | Wait for the design system phases. Refresh only the two list page folders and keep their anchors. |
| Risk | `GET /api/v1/users` needs `NeedUsers` so a member with a list cannot list people (`accounts/scopes.go:622`) | Sharing picker is empty for members | Add `GET /api/v1/my/lists/people` with `NeedSignedIn` for non-Kid people, returning only `id`, shown name in `display_name` and `avatar_url` for active adults, never a sign-in name. Refuse Kids with 403 and test both. |
| Risk | Drag order on touch fights page scroll | Reordering is hard on phones | Drag only from the handle with pointer capture, move with the arrow keys when the handle has focus, save on drop. Test on phone viewport and in RTL. |
| Risk | Sharing replace and order replace can leave half-written rows | A failed request corrupts picks or positions | The phase 3 and 4 handlers write in one transaction. The UI sends the full set and reloads the list answer after save. |
| Risk | A newer HolyArrs release moves `saved_views.go`, `views.svelte.ts` or `requests.json` | Merge conflict on release move | Keep the backend edit to one map row, the type edit to one union member and the message edit to new keys only. Reapply the small edits and run the checks. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does a member with a list list people to share with? Decision: add `GET /api/v1/my/lists/people` with `NeedSignedIn`, refused for Kids, never a sign-in name, per shared decisions section 6.21.
- Why does the route return Kid accounts? Decision: the picture shows a Kid row that cannot be picked (shared decisions section 7.41, which wins over 6.21). The `kids` entries have no id, so they can never be picked. The owner may remove them.
- Is Edit order a sheet? Decision: no, a page, because the picture has a breadcrumb and no sheet.
- Where is the up and down control for keyboard users? Decision: the picture has only a handle, so the handle takes the arrow keys and says so in its aria label.
- What values does `lists.view` keep? Decision: `rows` and `covers`. A missing or unknown value opens `rows`.
- Is the Watchlist shareable like a personal list? Decision: yes, the same routes and picker work for any owned list. Watchlist row details come in phase 10.
- What happens when creating a list succeeds and saving its sharing fails? Decision: keep the new list, show the error in the sheet, and let the person retry sharing.

<!-- /ANCHOR:questions -->

---
