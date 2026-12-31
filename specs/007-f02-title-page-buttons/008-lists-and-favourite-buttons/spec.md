---
title: "Feature Specification: Phase 8: lists-and-favourite-buttons"
description: "Add the title page lists button and favourite heart on top of feature 4 lists and feature 8 favourites. A watched title is hidden by the Watchlist read and the title page deletes nothing by itself."
trigger_phrases:
  - "lists and favourite buttons"
  - "title page lists and heart"
  - "watched movie off watchlist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: lists-and-favourite-buttons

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
| **Predecessor** | 007-change-watched-date |
| **Successor** | 009-phone-bar-and-polish |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `TitleListButton.test.ts` and `TitleFavouriteButton.test.ts` pass, `node design-system/scripts/check.mjs` exits 0, and no table or route is defined here. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Add only the title page lists button, the favourite heart and what the page shows when a watched title drops off the Watchlist. The list tables, list routes, favourites table and favourites routes belong to feature 4 and feature 8. This phase defines no table, migration, permission or backend route, and marking a title watched deletes no list item. It also shows Dropped on a show, with Drop show and Bring back (shared decision 106), through the client of `008/dropped-and-rewatched-shows`.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for `GET /api/v1/my/lists/{id}`, `POST /api/v1/my/lists` and the Watchlist that is made at the first read of a person's lists.
- `specs/009-f04-watchlist-and-lists/004-list-items-api/` for `GET /api/v1/my/lists/for-title`, `POST /api/v1/my/lists/{id}/items` and `DELETE /api/v1/my/lists/{id}/items/{itemId}`.
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the movie facts card whose `Your lists` row this phase fills.
- `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` for the Watchlist read rule that drops watched items.
- `specs/013-f08-personal-profile/` phase `favourites-api-store` for `GET`, `PUT` and `DELETE /api/v1/my/favourites` and the shared frontend store in `app/frontend/src/lib/mediafiles/favourites.svelte.ts`.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the extracted `TitleHeroActions.svelte` and the labelled action row.
- `specs/007-f02-title-page-buttons/006-mark-watched-sheet/` for the movie play write and Undo flow that this phase observes.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's shared `plays.ts` and `plays.svelte.ts` movie play state.

- `specs/008-f03-up-next/011-dropped-and-rewatched-shows/` for `dropped_titles`, `GET /api/v1/my/dropped`, `PUT` and `DELETE /api/v1/my/dropped/{kind}/{key}`, the client `loadDropped`, `dropTitle` and `bringBack` and the `watch.drop.*` and `watch.dropped.*` words.

**Deliverables**:
- `TitleDropped.svelte` with its unit test.
- `TitleListButton.svelte` with its unit test.
- A `bookmark` icon in `Icon.svelte`.
- `TitleFavouriteButton.svelte` with its unit test.
- Title page wiring in `TitleHeroActions.svelte`, `TitlePage.svelte`, `title-marks.svelte.ts`, `TitleMovieFacts.svelte` and `discover/index.ts`, and the Watchlist toast wording in `TitleWatchedButton.svelte` and `TitleWatchedSheet.svelte`.
- Extension of `app/tests/discover/title-page-buttons.spec.ts` for lists, New list, favourite and the watched movie off the Watchlist.
- Updated design system title page docs and code skill UI part recipe in the same commit.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A signed-in person cannot put a title on any of their lists, tick which lists it belongs on, or mark it as a favourite from the title page. When a movie is marked watched, nothing on the title page says that it left the Watchlist. Feature 4 and feature 8 own the list and favourite data and routes, so the title page can show these controls without defining any table of its own.

### Purpose
Put a lists count button and a favourite heart on every title page, keep both in step with feature 4 and feature 8, and show that a watched movie left the Watchlist, with Undo still working.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (rg -n 'TitleListButton|TitleFavouriteButton|/my/lists|/my/favourites' app/frontend/src/lib/discover app/frontend/src/lib/mediafiles app/backend/tools/structurecheck/testdata/route-table.txt || echo "rg exit 1")
rg exit 1
$ (rg -n -o 'data-testid="hero-library"|FollowButton' app/frontend/src/lib/discover/TitlePage.svelte)
13:FollowButton
13:FollowButton
567:data-testid="hero-library"
594:FollowButton
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `TitleListButton.svelte`, a pill button with a `bookmark` icon. It reads `Add to list` when the title is on no list, `1 list` for one and `N lists` for more, and the icon is filled from one list up.
- The button opens a picker, a popover on desktop and a sheet on phone. The picker shows the title `Your lists`, the line `{title} is on {count} lists` (`is on 1 list`), one checkbox row per list with its name and size, and a `+ New list` row. The phone sheet also shows the poster, a close X and a `Done` button. The rows are the own lists and the lists shared with the person (`for-title` of `009/list-items-api`). A list shared with the person shows `owner_display_name` (`owner_id` above 0). A tick adds the title there and its toast has no Undo, and a row that is already ticked cannot be unticked, because only the owner removes titles (shared decisions section 7.50).
- A row reads the list size as `{n} shows` when every item on it is a show, else `{n} titles`. The sizes and kinds come from `GET /api/v1/my/lists/{id}`, read when the picker opens. A row ticked in this opening reads `{n}, just added` and is highlighted green.
- `+ New list` opens a name field in the picker, sends `POST /api/v1/my/lists` with `{name}` and then adds the title to the new list.
- Each tick and untick updates the row, the button and that list's size at once and shows a toast with `Undo`. Undo of an untick adds the item again with the `position` and `import_run_id` it had, read from `GET /api/v1/my/lists/{id}`, so an undo of the import still removes it (shared decisions sections 5 and 7.74).
- The Watchlist row and the button text use message keys for the name `Watchlist`, never the stored name. The Watchlist exists without any action here: feature 4 makes it at the first read of a person's lists.
- When the title is on the Watchlist and not watched, the text `On your Watchlist` stands beside the buttons.
- A watched title (a movie with a play, a show with every aired episode outside specials watched) is hidden by the Watchlist read. The button does not count the Watchlist for it, the `On your Watchlist` text goes away and the picker shows the Watchlist row unticked and disabled with `Watched titles are not shown on your Watchlist`. The stored item stays, so Undo of the play brings everything back.
- When marking a movie watched takes it off the Watchlist, the toast of phase 006 reads `Marked watched and taken off your Watchlist` on desktop and `Watched, off your Watchlist` on phone, with `Undo`.
- On a movie that is not out yet, fill the `Your lists` row of the facts card with the list names, or `None`.
- Add `TitleFavouriteButton.svelte`, a round heart button that toggles the title in feature 8 favourites through the shared `favourites.svelte.ts` store and `PUT` or `DELETE /api/v1/my/favourites`. The pressed heart is filled red.
- Place both controls in `TitleHeroActions.svelte` after Trailer and Mark watched, in the order Lists then Favourite, and pass the title key `kind`, `tmdb_id`, `ref` and `title_id` from `TitlePage.svelte`. List membership lives in a new `title-marks.svelte.ts`, keyed by that title key, not in `title-owned.svelte.ts`: that store is the Library copy, it is empty for a title outside the Library, and the Watch tab of `008/watch-tab-and-movies` mounts these two buttons with no title page at all. Both addresses, `/title/...` and `/library/{id}`, draw them.
- Hide each control when its feature API is absent. Do not render a disabled stub. A Kid asking for a title outside the limit or with unknown rating gets 404 from the for-title route and sees no lists control.
- Show on a show title page a line with `Dropped {date}` and `Bring back` while the show is dropped, and a quiet button `Drop show` while it is not and the person watched at least one episode (shared decision 106). It stands in `TitleHeroActions.svelte` between the progress panel and the action row, on both title addresses, desktop and phone, in and out of the Library. A movie has neither. The calls, the words and the rules are those of `008/dropped-and-rewatched-shows`. This phase adds no message key and no route.

### Out of Scope
- `user_lists`, `user_list_items`, `user_list_people`, `favourites`, `profile_settings` and their migrations - owned by feature 4 in `specs/009-f04-watchlist-and-lists/002-list-tables-store/` and feature 8 in `specs/013-f08-personal-profile/`.
- List CRUD, sharing, order, cover choice, the `/lists` page, the `/profile` page and Favourites page - owned by feature 4 and feature 8.
- Reusing `media_favourites`, `plex_watchlist_*` or Wetrakr tables - they describe media server sync or external watchlists, not a person's own favourites or lists.
- New backend routes, permissions, scopes, part owner entries or Kid rules - feature 4 and feature 8 own them.
- Deleting a Watchlist item because a title was watched - feature 4 only hides it, so a person loses nothing.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitleListButton.svelte` | Create | Lists pill, membership load, picker, New list and list tick toggles. |
| `app/frontend/src/lib/ui/Icon.svelte` | Modify | Add the `bookmark` icon. |
| `design-system/assets/icons.md` | Modify | Add `bookmark` inside the index markers. |
| `app/frontend/src/lib/discover/TitleMovieFacts.svelte` | Modify | Fill the `Your lists` row. |
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | Modify | Say in the toast that the movie left the Watchlist. |
| `app/frontend/src/lib/discover/TitleWatchedSheet.svelte` | Modify | The same toast for a save from the sheet. |
| `app/frontend/src/lib/discover/TitleListButton.test.ts` | Create | Unit tests for count, ticks, New list, failure revert and the watched Watchlist rule. |
| `app/frontend/src/lib/discover/TitleFavouriteButton.svelte` | Create | Heart button bound to the shared favourites store. |
| `app/frontend/src/lib/discover/TitleFavouriteButton.test.ts` | Create | Unit tests for toggle, pressed state and failure revert. |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Mount Lists and Favourite after Mark watched. |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Pass title key and watched state from the loaded title. |
| `app/frontend/src/lib/discover/title-marks.svelte.ts` | Create | List membership per title key, shared by every place that shows it. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export the two new controls. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Messages for the lists pill, picker, heart and failure toasts. |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Playwright coverage for lists, New list, favourite and the watched movie off the Watchlist. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the two controls, the picker and the watched Watchlist rule. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture the title page with the lists pill and heart. |
| `design-system/pictures.json` | Modify | Update the title page picture entries. |
| `design-system/guides/controls.md` | Modify | Add the lists pill and heart control rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the lists pill and heart patterns to the UI part recipe. |
| `app/frontend/src/lib/discover/TitleDropped.svelte` | Create | Dropped line, Bring back and Drop show |
| `app/frontend/src/lib/discover/TitleDropped.test.ts` | Create | Every state of the line |

<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `TitleListButton` shows `Add to list` when the title is on no list, `1 list` for one and `N lists` for more, with a filled bookmark from one up. It reads membership from `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` which answers `{list_id, name, kind, present, item_id, owner_id, owner_display_name}` per own list, so `kind` tells the Watchlist. For a Kid, a title outside the limit or with unknown rating answers 404 from for-title and the lists control stays hidden. | `TitleListButton.test.ts` proves the three labels and the `POST /api/v1/my/lists/{id}/items` and `DELETE /api/v1/my/lists/{id}/items/{itemId}` calls. The button goes from `1 list` to `2 lists` after a second tick. A 404 for-title answer hides the control. |
| REQ-002 | The picker shows `Your lists`, the `is on N lists` line, a row per list with its size, `+ New list`, and on phone the poster, a close X and `Done`. A tick updates the row and button at once and shows a toast with `Undo`. A failed call reverts the row and count and shows a failure toast. | `TitleListButton.test.ts` creates a list through `POST /api/v1/my/lists` and sees the title added to it, presses Undo and sees the tick gone, unticks an imported item and sees Undo send its `position` and `import_run_id`, then fails the POST and sees the old count and checkbox restored. |
| REQ-003 | `TitleFavouriteButton` is a round heart that toggles the title through the shared favourites store and `PUT` or `DELETE /api/v1/my/favourites` with `{kind, tmdb_id, ref}`. Its pressed state is exposed as `aria-pressed`. | `TitleFavouriteButton.test.ts` proves false to true to false, the request body and the `aria-pressed` value. |
| REQ-004 | Both controls sit in `TitleHeroActions.svelte` after Trailer and Mark watched. The order is Download, Check releases, Trailer, Mark watched, Lists, Favourite. Each control is hidden with no error when its dependency answers 404. | `rg -n 'TitleListButton|TitleFavouriteButton' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints the two imports and the two mounts. `TitlePage.svelte` is under 800 lines. |
| REQ-005 | Marking a title watched sends no list delete. For a watched title the Watchlist is not counted and its row is unticked and disabled. A movie that was on the Watchlist gets the toast `Marked watched and taken off your Watchlist` (phone `Watched, off your Watchlist`), and Undo of the play brings the count and the `On your Watchlist` text back. | `TitleListButton.test.ts -t Watchlist` proves that no `DELETE` is sent on save or on Undo, the count without and with the Watchlist, and the toast text. |
| REQ-012 | The picker also shows the lists shared with the person. A list shared with the person shows `owner_display_name` (`owner_id` above 0). A tick adds the title there and its toast has no Undo, and a row that is already ticked cannot be unticked, because only the owner removes titles (shared decisions section 7.50). | `TitleListButton.test.ts` covers a shared list with its owner name, an add without Undo and a ticked row that is disabled. |
| REQ-014 | On a show the person dropped, the page shows `Dropped {date}` and `Bring back`. The press removes the line, shows the toast `{name} is back` with Undo, and Undo restores the drop with its old date and `import_run_id`. A movie and a show outside the answer show no line. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleDropped.test.ts)` exits 0. |
| REQ-015 | On a show that is not dropped and has at least one watched episode, `Drop show` drops it, shows `{name} dropped` with Undo and then the Dropped line. A failed save shows `Could not drop {name}` or `Could not bring back {name}` and leaves the page true to the server. While the reads run nothing is drawn. A failed read, or 404 for a title a Kid may not see, draws nothing. A Kid may drop and bring back a show they may see. | The same test file, and `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0. |
| REQ-016 | After a tick or Mark watched on the title page the page reads the dropped state again, so a show a mark brought back no longer reads Dropped. Playback on a linked server is not watched for. | `TitleDropped.test.ts` covers a play saved while the line shows. |
| REQ-017 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-013 | The picker shows skeleton rows while it loads and a retry line when a read fails. Rows are checkboxes with the list name and size as their name. A busy row ignores presses. A delete that answers 404 because another tab removed the item counts as done. `+ New list` trims the name, saves on Enter, cancels on Escape and keeps the typed name when saving fails. Escape and X close the picker and focus returns to the lists button. A new open reads the lists again. | `TitleListButton.test.ts` covers loading, retry, a double press, the 404 and a failed new list. |
| REQ-006 | Messages added to `discover.json` avoid banned app words and the web build passes the word checks. | `(npm --prefix app/frontend run build)` exits 0. |
| REQ-007 | The design system title page docs, pictures, controls guide and the code skill UI part recipe change in the same commit as the screen. | `(node design-system/scripts/check.mjs)` exits 0 and the recipe names both new controls. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: Ticking a second list moves the lists pill from `1 list` to `2 lists` and a reload keeps both ticks. `TitleListButton.test.ts` passes and `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0.
- **SC-002**: Pressing the heart toggles `aria-pressed` from false to true, reload keeps the heart filled, and a failed call restores the old state. `TitleFavouriteButton.test.ts` passes.
- **SC-003**: Marking a movie watched takes it off the Watchlist page and the lists count, Undo brings it back, and the list item is never deleted. The e2e spec in `app/tests/discover/title-page-buttons.spec.ts` proves it.
- **SC-004**: `npm --prefix app/frontend run check`, `lint`, `test`, `go test -tags structure ./app/backend/tools/structurecheck` and `node design-system/scripts/check.mjs` exit 0 from the repository root.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 4 lists API in `specs/009-f04-watchlist-and-lists/004-list-items-api/` and the Watchlist read rule in `009-watchlist-read-and-state/` | The lists button cannot load or save membership, and the Watchlist read filter is missing. | The button stays hidden when the route answers 404. Build this phase after feature 4 phases 004 and 009. |
| Dependency | Feature 8 favourites API and store in `specs/013-f08-personal-profile/` | The heart cannot show or save a favourite. | The heart stays hidden when the route answers 404. Import the store through `#lib/mediafiles/index.ts`. |
| Risk | Shared list and hero controls drift after a tick or a movie mark. | Medium | Keep list membership in `title-marks.svelte.ts` and use the shared feature 8 favourites store. Unit tests cover both state paths. |
| Risk | `for-title` still reports the stored Watchlist item of a watched title. | Medium | The button drops the Watchlist from its count and row from the movie play state of feature 1, the same rule the Watchlist read of feature 4 phase 009 applies. |
| Risk | `TitlePage.svelte` grows past the 800-line cap. | Low | Put all controls in `TitleListButton.svelte` and `TitleFavouriteButton.svelte`. `TitlePage.svelte` only passes the title key and state. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does the lists picker use a popover on desktop and a sheet on phone? Decision: yes, it follows the Mark watched pattern, with `Popover` on desktop and `Sheet` on phone. Both share one `TitleListButton` markup block.
- How is the Watchlist identified? Decision: by `kind` in the `for-title` answer of `009/list-items-api`.
- Does the picker show lists that others shared with the person? Decision: yes (shared decisions section 7.50). `009/list-items-api` answers own and shared lists, with `owner_id` and `owner_display_name`.
- Is New list built inside the picker? Decision: yes, the concept picture shows it. It asks for a name only.
- Where does Dropped stand, as no picture draws it? Decision: one line under the progress panel, so the action row keeps the order of the concept page.
<!-- /ANCHOR:questions -->

---
