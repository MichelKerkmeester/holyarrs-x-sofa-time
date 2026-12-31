---
title: "Implementation Plan: Phase 8: Sharing, order and covers"
description: "Save the Lists page as Rows or Covers per person, add a signed-in people chooser, and add sharing, drag order and cover choice to the personal lists module."
trigger_phrases:
  - "sharing order and covers plan"
  - "personal lists sharing plan"
  - "list covers view plan"
  - "phase 8 sharing order covers plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: sharing-order-covers

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend with `net/http` handlers and SQLite. Svelte 5 runes and TypeScript on the frontend. |
| **Framework** | HolyArrs `requests` and `accounts` packages, SvelteKit routes, `lib/requests` module, shared `lib/ui` parts. |
| **Storage** | SQLite tables owned by phase 002: `user_lists`, `user_list_items`, `user_list_people`. Existing `user_views` for `lists.view`. No schema change. |
| **Testing** | Go tests, Vitest, Playwright `personal-lists` project, phone audit, and `(node design-system/scripts/check.mjs)`. |

### Overview
Add `lists.view` to the saved views allow list and the frontend view type, and add the signed-in `GET /api/v1/my/lists/people` route for sharing, refused for Kids. Add `ListCard`, `ListCover`, `ListSection`, `ListMenu`, `ShareSheet` and `EditOrder` parts and the page `lists/[id]/order`, and wire them into `/lists`, `/lists/[id]` and `NewListSheet`. Prove the result with Go sharing and order tests, Vitest helpers, the Playwright personal lists spec, the parts test, the phone audit and the design system check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 7 files exist: `(test -f app/frontend/src/routes/lists/+page.svelte && test -f app/frontend/src/lib/requests/ListItemsView.svelte && echo present)` prints `present`.
- [ ] List routes exist from phases 003 and 004: `(test -f app/backend/internal/requests/routes_my_lists.go && echo present)` prints `present`.
- [ ] The saved views handler exists: `(rg -n 'var viewNames' app/backend/internal/accounts/saved_views.go)` prints one line.
- [ ] The people chooser gap is recorded: `(rg -n '"GET /api/v1/users":' app/backend/internal/accounts/scopes.go)` prints one line.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/...)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0.
- [ ] `(npm --prefix app/frontend run check)` exits 0.
- [ ] `(npm --prefix app/frontend run lint)` exits 0.
- [ ] `(npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Svelte module with server-owned lists

### Key Components
- **`app/backend/internal/accounts/saved_views.go`**: adds `"lists.view": true` to `viewNames` at line 39. `cleanViewValue` already caps a value at 256 bytes and `putViews` drops unknown names (`saved_views.go:42-109`). The page checks that the value is `rows` or `covers`.
- **`app/backend/internal/requests/routes_my_lists.go`**: registers `GET /api/v1/my/lists/people` next to the list routes. It answers `{"people":[{"id":2,"display_name":"Ana","avatar_url":"/api/v1/users/2/avatar?v=abc"}],"kids":[{"display_name":"Lou","avatar_url":""}]}`. `avatar_url` is `""` when the person has no avatar. `display_name` is the shown name and is never the sign-in name. A Kid caller is refused with 403. It calls the exported accounts helper and holds no people SQL.
- **`app/backend/internal/accounts/scopes_lists.go`**: adds `GET /api/v1/my/lists/people` as `webserver.NeedSignedIn` to `RoutePerms` and `ReadRoutes`. It also exports `ListPeopleForPicking(ctx, q, viewerID)` which reads active adults (`state = 'active'`, `removed_at = ''`, `max_rating = ''`) other than the caller from `users`, `user_profiles` and `user_avatars`, ordered by shown name then `id`. It returns `id`, `display_name` from `user_profiles.display_name` (empty when unset, never `users.name`) and `avatar_url` from `user_avatars.etag`. It also returns the active Kid accounts (`max_rating <> ''`) with shown name and picture and no id.
- **`app/backend/internal/accounts/plugin_scopes.json`**: adds `GET /api/v1/my/lists/people` to `closed` per shared decisions section 6.11.
- **`app/backend/internal/core/parts/table_fork.go`**: adds `GET /api/v1/my/lists/people` to `routeOwners` as `Media`.
- **`app/frontend/src/lib/requests/ListCover.svelte`**: draws a wide cover. Props are `list` with `cover_kind`, `cover_tmdb_id`, `cover_ref`, optional `items` and `size`. It shows the backdrop of the chosen title. Without one it takes, on a page that holds the items, the first item that has a backdrop, and on `/lists` `list.first_item`. Else it shows a plain placeholder. The pictures come from `resolveListDisplay`, called once for the keys of all covers on the page.
- **`app/frontend/src/lib/requests/ListSection.svelte`**: a heading with title and count, a chevron on phone that folds the section, and a `children` snippet. Phase 011 uses it for the Watchlist section.
- **`app/frontend/src/lib/requests/ListMenu.svelte`**: a `Sheet` titled with the list name. Props are `open`, `list`, and callbacks `onadd`, `onorder`, `onrename`, `oncover`, `onshare`, `ondelete` and `onmissing?: () => void`. Entries: Add titles, Edit order, Rename (value: the name), Change cover, Sharing (value: "Shared" or "Private"), Delete list (red). When `list.owner_id` is above 0 only Add titles shows. On the Watchlist Rename and Delete list are absent. Phase 010 adds "Download what is missing" through `onmissing`.
- **`app/frontend/src/lib/requests/ShareSheet.svelte`**: sheet "Sharing" with a close button. Props are `open`, `list`, `people`, `kids` and `onsaved`. It shows `shareHint` ("Everyone sees their own ticks. Yours stay with you."), the radios "Private / Only you" and "Shared / With the people you pick", one row per person with `Avatar`, the shown `display_name` (fallback `peopleUnnamed`), "Can see it and add titles" and a switch, then a disabled row per Kid with "Kid account, cannot see it", and "Save". Save sends `PUT /api/v1/my/lists/{id}/sharing` with `{"user_ids":[ 2, 5]}`, or `{"user_ids":[]}` for Private.
- **`app/frontend/src/lib/requests/EditOrder.svelte`** and **`routes/lists/[id]/order/+page.svelte`, `+page.ts`**: the Edit order page. Breadcrumb or back, the list name, `orderHint`, "Done" back to the list. Each row has a red minus (`removeListItem`, at once), poster, name, "{seen} of {aired} watched", "Movie, {year}" or "Watched", and a drag handle with pointer capture that also takes the up and down arrow keys. The dragged row is highlighted. Each drop sends `PUT /api/v1/my/lists/{id}/order` with the visible ids, for example `{"item_ids":[ 12, 7, 5]}`, and restores the prior order on failure.
- **`app/frontend/src/lib/requests/personal-lists.ts`**: typed client and pure helpers. Types: `PersonalList`, `ListItem`, `ListPerson` with `id`, `display_name` and `avatar_url`, `ListAnswer`, `ListView = 'rows' | 'covers'`, `ListCoverChoice`. Functions: `listPeople`, `createList`, `updateList`, `setSharing`, `setOrder`, `removeListItem`, `setCover`, `readListView`, `moveItem`, `coverOf`, `reorderKey`. `readListView(value)` returns `'rows'` unless the value is `'covers'`. The server already leaves the caller out of the people, so the client filters nothing. `moveItem` returns a new array with one item moved.
- **`app/frontend/src/lib/requests/ListCard.svelte`**: new summary row card for `/lists` with `ListCover`, name, shared badge and `X of Y watched` with `ProgressBar`. In Covers view it renders as a cover tile with the same count. `ListRow.svelte` stays the title row from phase 006.
- **Watchlist lists**: every part names a list through `listName`, so a `watchlist` list, own or shared, shows the message key. `ListCard` shows its item count and no bar. Until phase 011 these cards stand above "Personal lists" and are not counted in "{n} lists".
- **`app/frontend/src/lib/requests/ListItemsView.svelte`**: keeps the phase 006 sort control. "Not watched first" shows unwatched rows in saved `position` order and then watched rows newest watched first; "List order" shows saved `position`. It passes the menu actions to `ListMenu`.
- **`app/frontend/src/lib/requests/NewListSheet.svelte`**: under the name field, "Who can see it" with the radios "Private / Only you" and "Shared / People you pick, each with their own ticks". Shared shows the same people rows as the Sharing sheet. "Create list" sends `POST /api/v1/my/lists`, then, when people are picked, `PUT /api/v1/my/lists/{id}/sharing`.
- **`app/frontend/src/routes/lists/+page.svelte`**: picks the saved value with `savedViews.get('lists.view')`, uses `ListCard` for each list row or cover tile under `ListSection` "Personal lists" with "{n} lists", shows a `SegmentedControl` for Rows and Covers, and writes the pick with `savedViews.set('lists.view', value)`.
- **`app/frontend/src/routes/lists/[id]/+page.svelte`**: adds the chosen cover as the hero backdrop, `ListMenu` behind the "..." button (it replaces the small menu of phases 006 and 007), `ShareSheet`, a link to the order page and a cover picker sheet that calls `setCover`.
- **`app/frontend/src/lib/core/views.svelte.ts`**: adds `'lists.view'` to the `ViewName` union at line 5.
- **`app/frontend/src/lib/core/i18n/messages/en/requests.json`**: adds flat keys under `requests.personalLists.*`: `requests.personalLists.rows`, `requests.personalLists.covers`, `requests.personalLists.menu`, `requests.personalLists.menuAdd`, `requests.personalLists.menuOrder`, `requests.personalLists.menuRename`, `requests.personalLists.menuCover`, `requests.personalLists.menuShare`, `requests.personalLists.menuDelete`, `requests.personalLists.shareTitle`, `requests.personalLists.shareHint`, `requests.personalLists.shareSave`, `requests.personalLists.shareEmpty`, `requests.personalLists.orderTitle`, `requests.personalLists.orderDone`, `requests.personalLists.orderHint`, `requests.personalLists.orderHandle`, `requests.personalLists.remove`, `requests.personalLists.shareCan`, `requests.personalLists.shareKid`, `requests.personalLists.shareNone`, `requests.personalLists.sharePicked`, `requests.personalLists.shareEach`, `requests.personalLists.whoCanSee`, `requests.personalLists.onlyYou`, `requests.personalLists.sectionPersonal`, `requests.personalLists.listCount`, `requests.personalLists.coverTitle`, `requests.personalLists.coverNone`, `requests.personalLists.coverSave`, `requests.personalLists.peopleUnnamed`, and the five keys under Controls and States. `shared`, `private` and `watchlist` exist since phase 006 and are not added again (shared decisions section 6.28). Every visible word uses one of these keys or an earlier one.

### Data Contract

Tables: none created or changed. The columns read and written come from phase 002 (`specs/009-f04-watchlist-and-lists/002-list-tables-store/`).

| Table | Column | Type and rule | This phase uses |
|-------|--------|---------------|-----------------|
| `user_lists` | `id` | INTEGER PRIMARY KEY | List id in a route |
| `user_lists` | `user_id` | INTEGER NOT NULL | Owner check |
| `user_lists` | `name` | TEXT NOT NULL | Rename |
| `user_lists` | `kind` | TEXT `'watchlist'` or `'personal'` | Menu and create |
| `user_lists` | `shared` | INTEGER 0 or 1 | Shared badge |
| `user_lists` | `cover_kind` | TEXT `''`, `'movie'` or `'show'` | Cover choice |
| `user_lists` | `cover_tmdb_id` | TEXT NOT NULL DEFAULT `''` | Cover choice |
| `user_lists` | `cover_ref` | TEXT NOT NULL DEFAULT `''` | Cover choice |
| `user_lists` | `sort` | INTEGER NOT NULL DEFAULT 0 | List order on the page |
| `user_list_items` | `id` | INTEGER PRIMARY KEY | Order request ids |
| `user_list_items` | `list_id` | INTEGER NOT NULL | List join |
| `user_list_items` | `kind` | TEXT `'movie'` or `'show'` | Cover key |
| `user_list_items` | `tmdb_id` | TEXT NOT NULL DEFAULT `''` | Cover key |
| `user_list_items` | `ref` | TEXT NOT NULL DEFAULT `''` | Cover key |
| `user_list_items` | `position` | INTEGER NOT NULL | Saved order |
| `user_list_people` | `list_id` | INTEGER NOT NULL | Sharing |
| `user_list_people` | `user_id` | INTEGER NOT NULL | Sharing |
| `user_list_people` | `added_at` | TEXT NOT NULL | Sharing audit |
| `user_list_people` | `added_by` | TEXT NOT NULL | Sharing audit |
| `user_views` | `user_id` | INTEGER NOT NULL | `lists.view` owner |
| `user_views` | `name` | TEXT NOT NULL | `lists.view` key |
| `user_views` | `value` | TEXT NOT NULL CHECK `json_valid(value)` | JSON `"rows"` or `"covers"` |

Route methods, request and answer fields:

| Method and path | Permission | Scope | Part owner | Request body | Answer |
|---|---|---|---|---|---|
| `GET /api/v1/my/lists/people` | `webserver.NeedSignedIn` | read | `Media` | none | `{"people":[{"id":2,"display_name":"Ana","avatar_url":"/api/v1/users/2/avatar?v=abc"}]}` |
| `GET /api/v1/my/views` | `webserver.NeedSignedIn` (`accounts/scopes.go:320`) | read | `Core` (`parts/table.go:309`) | none | map of view name to JSON value, now may hold `"lists.view": "rows"` or `"covers"` |
| `PUT /api/v1/my/views` | `webserver.NeedSignedIn` (`accounts/scopes.go:321`) | write | `Core` (`parts/table.go:310`) | `{"lists.view":"covers"}` | same map as GET |
| `GET /api/v1/my/lists` | `NeedSignedIn` | read | `Media` | none | `{"lists": [ List]}` |
| `GET /api/v1/my/lists/{id}` | `NeedSignedIn` | read | `Media` | none | `{"list": List, "items": [ Item]}` |
| `POST /api/v1/my/lists` | `NeedSignedIn` | write | `Media` | `{"name":"Rainy Sundays","kind":"personal"}` | bare `ListAnswer` |
| `PUT /api/v1/my/lists/{id}` | `NeedSignedIn` | write | `Media` | any of `{"name":"...","cover_kind":"movie","cover_tmdb_id":"603","cover_ref":""}` | bare `ListAnswer` |
| `PUT /api/v1/my/lists/{id}/sharing` | `NeedSignedIn` | write | `Media` | `{"user_ids":[ 2, 5]}` | bare `ListAnswer` |
| `PUT /api/v1/my/lists/{id}/order` | `NeedSignedIn` | write | `Media` | `{"item_ids":[ 12, 7, 5]}` | `{"list": List, "items": [ Item]}` |
| `DELETE /api/v1/my/lists/{id}` | `NeedSignedIn` | write | `Media` | none | 204 |

`List` fields: `id` integer, `name` string, `kind` `"watchlist"` or `"personal"`, `shared` boolean or 0/1, `sort` integer, `cover_kind` string, `cover_tmdb_id` string, `cover_ref` string, `owner_id` integer, `owner_display_name` string, `owner_avatar_url` string, `watched` integer, `total` integer, `items_count` integer, `next_episode` object or null, `server_state` string, `history_off` boolean, `server_count` integer, `not_out_count` integer, `missing_count` integer, `first_item` object or absent (added here). Fields from phase 009 are consumed when present and are null or zero in this phase.

`Item` fields used here: `id` integer, `kind` `"movie"` or `"show"`, `tmdb_id` string, `ref` string, `title_id` integer or null, `position` integer, `added_at` string, `watched` boolean, `seen_episodes` integer, `aired_episodes` integer.

Kid rule: all list routes use `NeedSignedIn`, so a Kid reaches them. The phase 005 handlers filter Library titles with `AllowedTitleIDs` and off-Library titles with `KidAllowed` (`mediafiles/kid.go:198`, `mediafiles/kid.go:372`). The people route is refused for Kids with 403 per shared decisions section 6.21. It returns only active adults other than the caller with `id`, `display_name` and `avatar_url`, and returns no sign-in name, permissions, ratings or email. The sharing write refuses the owner and any removed, inactive or Kid person.

### Frontend Components and Message Files
New components: `ListCard.svelte`, `ListCover.svelte`, `ListSection.svelte`, `ListMenu.svelte`, `ShareSheet.svelte`, `EditOrder.svelte` and the order page. Edited components: `ListItemsView.svelte`, `NewListSheet.svelte`. `ListRow.svelte` is not edited. Reused parts: `Sheet`, `Button`, `Avatar`, `ProgressBar`, `PosterCard`, `SegmentedControl`, `EmptyState`, `Words`. Message file: `app/frontend/src/lib/core/i18n/messages/en/requests.json`. No new file in `lib/ui`.

### Data Flow
1. The Lists page reads saved views with the session. It validates `lists.view` through `readListView` and shows Rows or Covers.
2. The owner opens a list. `GET /api/v1/my/lists/{id}` returns the list and items. The owner menu opens sheets for sharing, order and cover.
3. `ShareSheet` loads `GET /api/v1/my/lists/people` and saves the full picked set through `PUT /api/v1/my/lists/{id}/sharing`. The answer updates the list and the shared badge.
4. `EditOrder` reorders the local array and sends every visible item id in display order through `PUT /api/v1/my/lists/{id}/order`. The answer replaces the items and their positions.
5. The cover picker sends one item key through `PUT /api/v1/my/lists/{id}`. The answer replaces the cover fields.
6. A shared viewer opens `/lists` or `/lists/[id]`. The server returns the list because the viewer is in `user_list_people`. The viewer's menu holds only Add titles, and they see their own ticks and counts.

### Controls and States

- **Where the menu stands.** `ListCard` has no dots button, as the pictures show. This phase removes the row menu of phase 006 from `/lists`. Rename and Delete list are in the "..." sheet of the list page, and the phase 006 browser cases move there.
- **`first_item`.** `routes_my_lists.go` fills it from the rows phase 005 already loaded, after the Kid filter. No extra query.
- **Kid.** With `session.kid` the menu has no Sharing and `NewListSheet` has no "Who can see it" (the people route refuses a Kid).
- **Picked viewer.** The menu holds Add titles. The order page sends them back to `/lists/<id>`.
- **Menu sheet.** A row opens its own step and closes the menu sheet. Closing that step puts focus back on the "..." button. Edit order and Change cover are disabled on an empty list.
- **Name sheet.** Rename shows the name only, never "Who can see it".
- **Sharing sheet.** It opens with placeholders while the people load and shows `LoadError` with retry on failure. The switches start from `shared_with`, and `user_ids` is built from the rows shown only, so a removed or disabled person drops out. Switches show only under "Shared". "Shared" with no switch on disables Save and shows `shareNone`. With no other adult it shows `shareEmpty`. A failed save keeps the sheet and the switches and shows `saveFailed`.
- **Create with sharing.** `NewListSheet` keeps the id of the list it made. If the sharing save fails it shows `shareFailed`, and the next press sends only the sharing. Closing then opens the new list as private.
- **Cover sheet.** Title "Change cover". First the choice "Automatic", then one backdrop tile with name per item that has a picture, as a radio group (arrow keys move, the chosen one has a ring and a check). Three columns on desktop, two on phone, scrolling inside the sheet. "Save" is disabled until the choice differs. "Automatic" sends `cover_kind`, `cover_tmdb_id` and `cover_ref` all empty. A failure keeps the sheet and shows `saveFailed`.
- **Edit order.** The handle follows `lib/downloads/DlColumnPicker.svelte`: pointer events with `touch-action: none` (HTML5 drag does not work on touch), the page scrolls when the pointer is near its top or bottom edge, up and down arrows move the focused row, and `orderMoved` is spoken in a polite live region. One order save is in flight at a time, and the next one sends the newest order. A 400 means the list changed elsewhere: reload and show `orderChanged`. Another failure restores the last saved order and shows `saveFailed`. The minus removes at once, shows the toast `removed` with Undo, and moves focus to the next minus. Undo sends `POST /api/v1/my/lists/{id}/items` with the key, the old `position` and the old `import_run_id`. With no rows left the page shows `emptyListTitle` and "Done".

Screens that shaped this: Hypelist, inviting a collaborator (one sentence says what invited people can do). Netflix, removing from my list (Undo toast). Spotify, new playlist (name first, one button).

### English Texts

| Key under `requests.personalLists.` | Text |
|---|---|
| `rows`, `covers` | `Rows`, `Covers` |
| `menu` | `List actions` |
| `menuAdd`, `menuOrder`, `menuRename` | `Add titles`, `Edit order`, `Rename` |
| `menuCover`, `menuShare`, `menuDelete` | `Change cover`, `Sharing`, `Delete list` |
| `shareTitle`, `shareSave` | `Sharing`, `Save` |
| `shareHint` | `Everyone sees their own ticks. Yours stay with you.` |
| `onlyYou`, `sharePicked`, `shareEach` | `Only you`, `With the people you pick`, `People you pick, each with their own ticks` |
| `shareCan`, `shareKid` | `Can see it and add titles`, `Kid account, cannot see it` |
| `shareEmpty` | `There is nobody else to share with yet.` |
| `shareNone` | `Pick at least one person, or choose Private.` |
| `shareFailed` (new) | `The list is made, but sharing did not save. Press Create list to try again.` |
| `saveFailed` (new) | `Couldn't save. Try again.` |
| `whoCanSee`, `peopleUnnamed` | `Who can see it`, `Someone without a name` |
| `orderTitle`, `orderDone` | `Edit order`, `Done` |
| `orderHint` | `Drag to change the order. Removing a title keeps your watched mark.` |
| `orderHandle`, `remove` | `Move {name}. Use the up and down arrow keys.`, `Remove {name}` |
| `orderMoved` (new) | `{name} moved to place {n} of {total}` |
| `orderChanged` (new) | `The list changed. Here it is as it is now.` |
| `removed` (new) | `{name} removed from the list` |
| `sectionPersonal` | `Personal lists` |
| `listCount.one`, `listCount.other` | `1 list`, `{n} lists` |
| `coverTitle`, `coverNone`, `coverSave` | `Change cover`, `Automatic`, `Save` |

### Upstream Edits and Release Moves

| Upstream file | Edit | Conflict rule on a move to a newer release |
|---|---|---|
| `app/backend/internal/accounts/saved_views.go` | Add one row `"lists.view": true` at `saved_views.go:39` | Keep the row as one added map line. If upstream moves `viewNames`, insert the one row again and rerun `(go test ./app/backend/internal/accounts)`. |
| `app/backend/internal/accounts/plugin_scopes.json` | Add `GET /api/v1/my/lists/people` to `closed` | Re-add the one closed route string and rerun `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)`. |
| `app/backend/internal/accounts/saved_views_test.go` | Add one test `TestMyViewsKeepsListsView` | Keep the test appended at the end of the file. Reapply if the fixture helper moved. |
| `app/frontend/src/lib/core/views.svelte.ts` | Add `'lists.view'` to `ViewName` at line 5 | Reapply the union member. The frontend check catches a missing member. |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Add `requests.personalLists.*` keys | Keep new keys in one block at the end of the file. On conflict, re-add missing keys and run `(npm --prefix app/frontend run build)` to catch word or pack errors. |
| `app/backend/cmd/holyarrs/openapi.json` | Regenerate for the people route | Never hand merge. Run `(go generate ./app/backend/cmd/holyarrs)`. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Regenerate for the people route | Never hand merge. Run `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)`. |
| `docs/dev/api-routes.md` | Regenerate for the people route | Never hand merge. Run `(go run ./app/backend/tools/apidoc)`. |

New files hold the new routes SQL helper, components and tests, so a release move does not touch them. All other edited frontend route files are fork-created in phase 007, not upstream.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/lists/people`. Why: it only reads.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Lists page with the Rows and Covers control: rows, cover tiles, a tile without a picture.
- Sharing sheet and New list with Who can see it: private, shared with nobody picked, people picked, a Kid row that cannot be picked, failed save.
- Edit order page: idle, dragging, removed with Undo, the list changed message.
- Change cover, the list menu of the owner and of a picked person, Kid view.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Hypelist - Inviting a collaborator - 02.webp`: a searchable list of people with one button each.
- `context/inspiration/phone/Deezer - Creating a playlist - 03.webp`: name and private switch in one sheet.
- `context/inspiration/phone/Apple Music - Stopping collaboration - 04.webp`: who is in a shared list, owner first.
- `context/inspiration/phone/Letterboxd - Adding a film to list - 02.webp`: red minus and drag handle per row.
- `context/inspiration/phone/SoundCloud - Reordering a playlist - 03.webp`: an order page with Cancel and Save.
- `context/inspiration/phone/Fable - Bookshelf - 02.webp`: cover tiles two across with a count.
- `context/inspiration/desktop/TIDAL - Playlists - 02.webp`: cover tiles with owner and count on desktop.
- `context/inspiration/desktop/YouTube - Reordering videos - 01.webp`: drag handles beside the cover panel.
- `context/inspiration/desktop/YouTube - Creating a new playlist - 04.webp`: the choice of who sees it, with one line per choice.
- `context/inspiration/desktop/Spotify - Inviting to a blend playlist - 05.webp`: a shared list with its people.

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
| `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/...)` | exits 0, including `TestMyViewsKeepsListsView`, `TestListPeople`, `TestListSharing` and `TestListItemOrder` |
| `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` | exits 0 |
| `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` | exits 0 |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | exits 0 |
| `(npm --prefix app/frontend run check)` | exits 0 |
| `(npm --prefix app/frontend run lint)` | exits 0 |
| `(npm --prefix app/frontend run test)` | exits 0, including `personal-lists.test.ts` |
| `(npm --prefix app/frontend run build)` | exits 0, word check clean |
| `(npm --prefix app/frontend run e2e -- --project=personal-lists)` | exits 0 |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | exits 0 |
| `(node design-system/scripts/check.mjs)` | exits 0 |

The full Go suite runs with `make test` and has a 25 minute limit because Go stops at 10 minutes by itself. Run the full build from a clone path without a space, because `app/frontend/scripts/precompress.mjs` and `server-words` fail on encoded paths.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/007-add-titles-and-ticks/` for the base Lists and list pages plus `personal-lists.ts`.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for sharing and list update routes.
- `specs/009-f04-watchlist-and-lists/004-list-items-api/` for `PUT /api/v1/my/lists/{id}/order`.
- `specs/002-holyarrs-design-system/` for page docs, screenshots and `(node design-system/scripts/check.mjs)`.
- `specs/001-holyarrs-code-skill/` for the general page recipe.
- No new package. Uses existing `PosterCard`, `SegmentedControl`, `Sheet`, `ProgressBar` and `EmptyState`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: sharing exposes a list to the wrong person, order writes leave gaps or duplicates, or the cover or Covers view corrupts list rows. Revert the phase commit with `git revert HEAD`, then run `(npm --prefix app/frontend run build)` and `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/...)`. The saved `lists.view` value is ignored by older pages, so no data cleanup is needed. Sharing and cover rows stay in the list tables and can be cleared by the owner.
<!-- /ANCHOR:rollback -->

---
