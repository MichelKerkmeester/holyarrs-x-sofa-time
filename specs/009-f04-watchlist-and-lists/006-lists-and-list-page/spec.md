---
title: "Feature Specification: Lists page and list view"
description: "The list routes return lists and progress but the web app has no Lists page or list view, so a person cannot open, make, rename or delete a personal list. This phase adds the Lists page, the list page with its header, Not watched first and a watched count, New list with a name, and the Delete list question with its copy about what stays."
trigger_phrases:
  - "lists and list page"
  - "personal lists page"
  - "list page watched count"
  - "phase 6 watchlist lists"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Lists page and list view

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
| **Phase** | 6 of 11 |
| **Predecessor** | 005-list-progress-and-kid |
| **Successor** | 007-add-titles-and-ticks |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0, the `personal-lists` browser project and phone audit pass, `(go test ./app/backend/internal/core/parts/...)` exits 0, and `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Watchlist and personal lists specification.

**Scope Boundary**: Build the `/lists` page and the `/lists/[id]` list page from the list routes of phases 3 to 5. Show the lists as plain rows with their watched count (phase 011 replaces these rows with the shelves and cards of the pictures), open a list with its header and Not watched first, make a list with a name only, rename it, and delete it after a question that says watched marks stay and nothing is removed from the server. No methods for adding titles, ticking rows, sharing, reordering, covers, Watchlist details or Download belong here.

**Dependencies**:
- `../003-list-crud-api/` for `GET`, `POST`, `PUT` and `DELETE /api/v1/my/lists` and the item answer base.
- `../004-list-items-api/` for the item list in `GET /api/v1/my/lists/{id}`.
- `../005-list-progress-and-kid/` for `watched`, `total`, `items_count`, `history_off`, item progress and Kid filtered answers.
- `specs/001-holyarrs-code-skill/` and `specs/002-holyarrs-design-system/` for the recipe, page docs and screenshot pipeline.
- `specs/008-f03-up-next/003-watch-page-list-view/` for the `Watch` menu entry that Lists follows.
- `specs/context/decisions/shared-decisions.md` for the menu order, banned words, light and dark, phone and right to left rules.

**Deliverables**:
- New routes `app/frontend/src/routes/lists/+page.svelte`, `+page.ts`, `lists/[id]/+page.svelte` and `+page.ts`.
- New `personal-lists.ts`, `ListRow.svelte`, `ListHero.svelte`, `ListItemsView.svelte`, `NewListSheet.svelte`, `DeleteListSheet.svelte` and `personal-lists.test.ts` in `lib/requests`.
- Nav entry, route map, screen owner rows, English keys, phone audit entries, `personal-lists` Playwright project and browser spec.
- Design system page entries, page READMEs and four screenshots per page, plus one lesson in the general page recipe of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
No `/lists` route exists in 1.4.26 and no personal list page or API client exists (`app/frontend/src/structure-graph.ts:91` maps only requests and wishlist routes to the requests module). The list routes of phases 3 to 5 have no screen, no menu entry and no screen owner row (`app/backend/internal/core/parts/table_screens.go:51-52` has only Calendar and Requests in this area). A signed-in person cannot see their lists, open one, see how much is watched, make a list, rename it or delete it.

### Purpose
Give a signed-in person a Lists page under Your stuff with their lists as rows, a list page drawn as the concept pictures show it, a New list sheet that asks a name, and a Delete list question that names who loses the list and what stays.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/lists app/frontend/src/lib/requests/personal-lists.ts app/frontend/src/lib/requests/ListRow.svelte 2>&1
ls: app/frontend/src/routes/lists: No such file or directory
ls: app/frontend/src/lib/requests/personal-lists.ts: No such file or directory
ls: app/frontend/src/lib/requests/ListRow.svelte: No such file or directory
rg -n "reports\|requests\|wishlist" app/frontend/src/structure-graph.ts
91:	[/^routes\/(reports|requests|wishlist)\b|^routes\/settings\/(wishlist|requests|outside-lists)\b/, 'requests'],
rg -n "nav\.calendar|nav\.requests" 'app/frontend/src/routes/(frame)/nav.ts'
102:				{ href: '/calendar', label: t('frame.nav.calendar'), icon: 'calendar', need: null },
104:				{ href: '/requests', label: t('frame.nav.requests'), icon: 'requests', need: 'wishlist', ...(approver ? { badge: input.waitingAsks, badgeLabel: t('frame.nav.waiting', { n: input.waitingAsks }) } : { badge: input.unread, badgeLabel: t('frame.nav.new', { n: input.unread }) }) }
rg -n '"/lists' app/backend/internal/core/parts/table_screens.go || echo "no /lists screen owner"
no /lists screen owner
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create the `personal-lists.ts` client and pure helpers for the list routes, name trimming, count words, Not watched first split, delete question words and display name and poster lookup.
- Create `NewListSheet.svelte` for New list and Rename list with one name field, trim check, error line and save button.
- Create `ListRow.svelte` for one title row in a list with art, name, the line "{seen} of {aired} watched" for a show or "Movie · {year}" for a movie, "Watched {date}" in the viewer's time zone, and a progress bar for a partly seen show.
- Create `ListHero.svelte`, the header of the list page: cover backdrop, breadcrumb (back button on phone), name, Shared or Private badge, "{n} titles", "By {name}" on a shared list, "{watched} of {total} watched" with a bar, the sort control "Not watched first" or "List order", and the round "..." button for the owner.
- Create `ListItemsView.svelte` with the hero, `history_off` note, Not watched first default, the "Watched (n)" group newest watched first, owner menu for Rename and Delete list, and empty state.
- Create `DeleteListSheet.svelte` for the delete question with its title, its body and the buttons "Keep list" and "Delete list".
- Do not change the phone tab bar. The menu sheet already draws every menu section (`app/frontend/src/routes/+layout.svelte:691`), so Lists stands there. `013/manage-into-profile` changes the bar once (shared decisions section 7.68).
- Create `/lists` and `/lists/[id]` pages and their `+page.ts` route guards. Show personal lists as rows, a New list button, and open the new list after create.
- Add `Lists` under Your stuff after Watch and before Calendar in `nav.ts`, update `nav.test.ts` per shared decisions section 6.27, add `frame.nav.lists`, map `lists` to the `requests` module in `structure-graph.ts`, add the two screen owners to `table_screens.go` in the same commit as the page files.
- Add the English keys under `requests.personalLists.*` in `messages/en/requests.json`, extend `messages/en/frame.json`, add `/lists` to the phone audit pages and `/lists/[id]` to `notAudited` with reason `needs a list`, add the `personal-lists` Playwright project and its browser spec.
- Delete list asks first with "Delete {name}?" and copy that says who loses the list, that watched marks stay and that nothing is removed from the server. Delete removes only the list, its items and sharing rows through the API.
- Write the design system page docs and screenshots for `/lists` and `/lists/[id]` and add to the general page recipe `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` in one task.

### Out of Scope
- Adding titles, ticking a row and Undo - owned by `../007-add-titles-and-ticks/`.
- The "Download" button and the words "On server" and "Not on server" on list rows - shown in the pictures, built by `../010-watchlist-ui-and-download/`.
- The tick circle on list rows - shown in the pictures, built by `../007-add-titles-and-ticks/`.
- The shelves, the featured list card and the side cards of the Lists page - owned by `../011-lists-page-shelves/`.
- A "Your month" menu entry - shared decisions section 6.27 says there is none.
- Covers view, Sharing sheet, Edit order drag, cover choice, Rows/Covers saved view and full list menu - owned by `../008-sharing-order-covers/`.
- Watchlist row details, next episode, server count, Download or Request, and suggestions from the Watchlist - owned by `../010-watchlist-ui-and-download/`.
- New backend routes, tables, progress rules or Kid rules - owned by topics `002` to `005`.
- Changes to `TitlePage.svelte` or the title page lists button - owned by `specs/007-f02-title-page-buttons/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/lists/+page.svelte` | Create | Lists page with list rows, New list, Rename and Delete |
| `app/frontend/src/routes/lists/+page.ts` | Create | Route guard that forwards `?list=<id>` to `/lists/<id>` |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Create | List page that loads one list and mounts `ListItemsView` |
| `app/frontend/src/routes/lists/[id]/+page.ts` | Create | Route guard that validates the id and redirects bad ids to `/lists` |
| `app/frontend/src/lib/requests/personal-lists.ts` | Create | Types, API client, display resolver and pure list helpers |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Create | Vitest tests for API paths, trim, split, count words and display resolver |
| `app/frontend/src/lib/requests/ListRow.svelte` | Create | One title row in a list with art, name, kind and progress bar |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Create | List body with count, Not watched first, Watched group and owner menu |
| `app/frontend/src/lib/requests/NewListSheet.svelte` | Create | Name sheet for New list and Rename list |
| `app/frontend/src/lib/requests/ListHero.svelte` | Create | Header of the list page |
| `app/frontend/src/lib/requests/DeleteListSheet.svelte` | Create | Delete list question |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export the new components and personal list helpers |
| `app/frontend/src/structure-graph.ts` | Modify | Add `lists` to the requests route regex |
| `app/frontend/src/routes/(frame)/nav.ts` | Modify | Add the Lists item under Your stuff |
| `app/frontend/src/routes/(frame)/nav.test.ts` | Modify | Add Lists to the expected Your stuff arrays |
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | Modify | Add `frame.nav.lists` |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Add the `requests.personalLists.*` keys |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `/lists` and `/lists/[id]` as `Media` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/lists` to `pages` and `/lists/[id]` to `notAudited` |
| `app/frontend/playwright.config.ts` | Modify | Add the `personal-lists` project |
| `app/tests/requests/personal-lists.spec.ts` | Create | Browser tests for the Lists page, list page, New list, Rename and Delete |
| `design-system/pages/pages.json` | Modify | Add the `/lists` and `/lists/[id]` page entries |
| `design-system/pages/lists/README.md` | Create | Page doc for `/lists` |
| `design-system/pages/lists/[id]/README.md` | Create | Page doc for `/lists/[id]` |
| `design-system/pages/lists/screenshots/` | Create | Desktop and phone screenshots in light and dark |
| `design-system/pages/lists/[id]/screenshots/` | Create | Desktop and phone screenshots in light and dark |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Modify | Add the general lesson on a route guard that checks an id |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `/lists` and `/lists/[id]` exist as routes owned by `Media` in `table_screens.go`, mapped to the `requests` module in `structure-graph.ts`, and reached by a `Lists` menu item under Your stuff after Watch and before Calendar. On a phone the item stands in the menu sheet. This keeps the order Watch, Lists, Calendar, Profile of shared decisions section 6.27. The phone tab bar does not change (section 7.68). Requests stays where HolyArrs has it and there is no month entry. `appframe.spec.ts` is not changed, because its number counts waiting requests. | `rg -n '"/lists"|"/lists/\[id\]"' app/backend/internal/core/parts/table_screens.go` prints two lines with `Media`, `rg -n 'lists' app/frontend/src/structure-graph.ts` finds the requests regex line, `(go test ./app/backend/internal/core/parts/...)` exits 0, `(npm --prefix app/frontend run test -- 'src/routes/(frame)/nav.test.ts')` exits 0 with `Lists`, and `git diff --name-only -- app/frontend/src/routes/+layout.svelte` prints nothing. |
| REQ-002 | `/lists` loads `GET /api/v1/my/lists` and shows each list as a row with its name. A personal list shows `{watched} of {total} watched`. Every list of `kind` `watchlist`, also one another person shares, shows the name from a message key and never the stored name (shared decisions section 7.49). It shows its item count only, never a watched count, and a shared one names its owner. When there is no personal list and no shared list, the empty state stands below the Watchlist row, which the first read always makes. Loading, empty and failed states render with `LoadError` or `EmptyState`. | The browser spec opens `/lists` with seeded lists and sees the row text `4 of 9 watched`, the Watchlist item count and a shared Watchlist with the message name and the owner, then checks the empty state and a failed read with retry. |
| REQ-003 | New list opens `NewListSheet.svelte` with one name field and the button "Create list". The "Who can see it" choice of the picture is added by phase 008. The client trims the name, refuses an empty name in words, sends `POST /api/v1/my/lists` with `{"name":"<trimmed>","kind":"personal"}`, and on success opens `/lists/<id>`. The same sheet renames a list with `PUT /api/v1/my/lists/{id}`. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 and covers trim, empty refusal and the POST and PUT bodies. The browser spec makes a list named `Weekend` and sees `/lists/<id>` open. |
| REQ-004 | Each list the viewer owns (`owner_id` 0), also one they share, has a dots menu with Rename and Delete list. Only a list of another person (`owner_id` above 0) has no such menu. The own Watchlist has no Rename or Delete. Delete list asks first with "Delete {name}?" and "The list goes away for you, {names}. Your watched marks stay, and nothing is removed from the server.", with only "you" when nobody else has it, and the buttons "Keep list" and "Delete list". It calls `DELETE /api/v1/my/lists/{id}` only on yes, returns to `/lists` and removes the row. | The browser spec opens the dots menu of an own shared list, presses Delete list, checks the question names the other person, watched marks and the server, keeps once and deletes once, and sees `/lists` without the row while seeded plays remain. |
| REQ-005 | `/lists/[id]` loads `GET /api/v1/my/lists/{id}`. The header shows the cover backdrop (the first item that has one, until phase 008), breadcrumb, name, Shared or Private badge, "{n} titles", "By {name}" when shared, `{watched} of {total} watched` with a bar for a personal list, the sort control and the "..." button. Items appear with Not watched first by default, keeping list order inside the group, then "Watched (n)" with the newest watched first. The sort control also offers "List order". A partly seen show shows `ProgressBar` and "{seen} of {aired} watched", and adds nothing to the watched count. A watched row shows "Watched {date}" in the viewer's time zone, and a movie row "Movie · {year}". The `history_off` flag shows a short note that synced history is off and own ticks count. | The browser spec opens a seeded list of 9 titles with 4 watched and sees the header words, `4 of 9 watched`, the `Watched (4)` heading with the newest first, a partly seen show with a progress bar in the Not watched group, and the Watched group below. A routed `history_off: true` answer shows the note. |
| REQ-006 | Item display names and posters resolve for Library items through one batched `GET /api/v1/titles?brief=1&ids=` read per batch of up to 500 and for off-server items through the existing metadata details route or the show lookup route for a `ref`. No item issues one brief request on its own. Failures leave a place title from the item key and do not fail the page. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 and covers one brief request for several Library items, one metadata read for an off-server movie, one show lookup for a ref show and a failed lookup fallback. |
| REQ-007 | `personal-lists.ts` exports typed `PersonalList`, `ListItem`, `ListDetail`, `ListDisplayItem` and the API functions `fetchLists`, `fetchList`, `createList`, `renameList`, `deleteList` plus pure helpers `sortListItems`, `trimListName`, `listCountText`, `splitListItems`, `deleteListText` and `resolveListDisplay`. `personal-lists.test.ts` covers each path, method and pure rule. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` prints `Test Files  1 passed` and exits 0. |
| REQ-008 | Every visible word and aria label comes from `messages/en/requests.json` under `requests.personalLists.*` or `messages/en/frame.json` under `frame.nav.lists`. No banned word, em dash or semicolon is added. | `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found` and `(npm --prefix app/frontend run build)` exits 0. |
| REQ-009 | `phone-audit.spec.ts` lists `/lists` in `pages` and `/lists/[id]` in `notAudited` with reason `needs a list`. `playwright.config.ts` has a project named `personal-lists` matching `**/requests/personal-lists.spec.ts`. The browser spec covers desktop and phone, light and dark, and right to left with no sideways scroll. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0. |
| REQ-010 | The design system page entries, page READMEs and screenshots exist for `/lists` and `/lists/[id]`, and the general page recipe gains the lesson on a route guard in the same task. | `(node design-system/scripts/check.mjs)` exits 0, `rg -n '/lists' design-system/pages/pages.json` prints at least two lines, and `rg -n 'route guard' sk-code--holyarrs/references/recipes/frontend/add-a-page.md` prints at least one line. |
| REQ-014 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The two `+page.ts` files validate addresses. `/lists?list=<id>` forwards to `/lists/<id>`. A non-numeric or non-positive `/lists/[id]` id redirects to `/lists`. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 and covers both redirect decisions through the exported helpers. |
| REQ-012 | This phase adds no backend route, table or permission and does not edit `TitlePage.svelte`. | `git diff --name-only -- app/backend/internal/requests app/frontend/src/lib/discover/TitlePage.svelte` prints nothing. |
| REQ-013 | A title row opens its title: `/library/{title_id}` when linked, else `/title/{kind}/{tmdb_id}`. A row with only a `ref` and no `title_id` is not a link. The list page shows its rows as soon as the list answers and fills names and pictures as they arrive, with at most 6 off-server lookups at a time. While a create, rename or delete is being sent its button is disabled, and a failure keeps the sheet open with what was typed. | `personal-lists.test.ts` covers the three link cases and the limit of 6. The browser spec presses a row, presses "Create list" twice and finds one list, and routes a failed delete and sees the sheet stay with "Couldn't delete the list". |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `/lists` lists the signed-in person's lists as rows and `/lists` appears under Your stuff.
- **SC-002**: A new list opens from its name, a list renames in place and Delete list asks first with the copy that watched marks stay and nothing is removed from the server.
- **SC-003**: An opened list shows `4 of 9 watched`, Not watched first with a partly seen show progress bar below the count, then the Watched group.
- **SC-004**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- **SC-005**: `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit && go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../005-list-progress-and-kid/` list answer fields `watched`, `total`, `items_count`, `history_off`, `seen_episodes`, `aired_episodes` | High | Build the types from the plan field names. If phase 5 ships another answer envelope, adapt only `personal-lists.ts` and keep display rules. |
| Dependency | `specs/002-holyarrs-design-system/005-capture-screenshots/` screenshot script and page shape checker | Medium | Create the page entries and READMEs in the page shape from topic 002. If the capture script is not present, capture the four real views from the built app with Playwright and record them under the same names, then run `node design-system/scripts/check.mjs`. |
| Risk | A shared viewer sees owner menus and tries a write, or an owner loses the menu on a list they share | High | Show the owner menu exactly when `owner_id` is 0. The `shared` flag never hides it. The server answers 403 to a picked viewer. Test both cases. |
| Risk | On a phone Lists is one tap deeper than the pictures show until the bar changes | Low | The menu sheet draws it from `nav.ts`. `013/manage-into-profile` adds the tab (shared decisions section 7.68). The browser spec opens Lists from the sheet. |
| Risk | Library item display lookup becomes one request per row | High | Batch Library ids with `/titles?brief=1&ids=` up to 500 per request in `resolveListDisplay` and test one call for several ids. |
| Risk | A newer HolyArrs release edits `nav.ts`, `structure-graph.ts`, `table_screens.go`, `phone-audit.spec.ts`, `playwright.config.ts` or message files | Med | Keep each upstream edit as one row, one regex word, one project entry or appended message keys. Reapply on the new upstream file after `fork/repin.sh`, then rerun the frontend checks, parts test and design system check. |
| Risk | Web build fails on a folder path with a space | Low | Build and run browser tests from a clone on a path without spaces until `precompress.mjs` and `server-words.mjs` are repaired, as review note 001 says. |
| Risk | A banned word slips into a visible label | Med | Use `requests.personalLists.*` keys with ordinary words, avoid `Series`, `Collections`, `Activity` and `Discover`, run `page-words.mjs` and `npm run build` which runs `check-words.mjs`. |
| Risk | The phone audit fails because `/lists` is missing from its list | Low | Add `/lists` to `pages` and `/lists/[id]` to `notAudited` with reason `needs a list` in the same task as the route files. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Lists of another person on `/lists`: decision is to show them as rows with the owner name and no dots menu. Picked people may add titles (shared decisions section 7.50); that button arrives in phase 7.
- `+page.ts` purpose: decision is route guard only. `/lists/+page.ts` forwards `?list=<id>` to `/lists/<id>` and `/lists/[id]/+page.ts` validates the id. The page data loads on the client as other pages do.
- New list kind: decision is that New list creates a `personal` list only. The Watchlist is made by phase 003 at the first read (shared decisions section 7.49).
- Delete from both places: decision is that the `/lists` row menu and the list page menu open the same `DeleteListSheet` and call the same `deleteList`. `ask()` is not used because it has no title line.
- Phone tab: the phone pictures show a Lists tab. Shared decisions section 7.68 gives the whole bar change to `013/manage-into-profile`, so this phase does not touch the bar.
- A list with no items: decision is to show the empty state with a short line. The Add titles button arrives in phase 7 and suggestions from the Watchlist in phase 10.
- Display fallback when lookup fails: decision is to show `kind` and the `tmdb_id` or `ref` key as the row title with a placeholder picture, never a blank row.
- Menu wording: decision is `Lists` for the menu item. The word is not banned and names the page.
<!-- /ANCHOR:questions -->

---
