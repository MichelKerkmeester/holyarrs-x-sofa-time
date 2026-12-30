---
title: "Feature Specification: Watch page list view"
description: "HolyArrs has no Watch page and no Your stuff entry that shows what a person is partway through. After the Up next read route exists, a signed-in person still has no screen with the next episode, progress, server state, sort and a Download action for permitted people."
trigger_phrases:
  - "watch page list view"
  - "watch route list"
  - "phase 3 watch page list view"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: watch-page-list-view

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
| **Phase** | 3 of 11 |
| **Predecessor** | 002-up-next-backend |
| **Successor** | 004-poster-grid-view |
| **Handoff Criteria** | The `/watch` list page opens from Your stuff, passes its helper tests and browser tests, is covered by the phone audit, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Up next specification.

**Scope Boundary**: Build the `/watch` route with its list view, row component, helper module, account-saved sort, Your stuff menu entry, message files, screen part row, browser and phone audit coverage, and design system and code skill updates. Do not build the poster grid, split groups, split days settings, Ask action, Downloads panel or tick.

**Dependencies**:
- `specs/008-f03-up-next/002-up-next-backend/` for `GET /api/v1/my/up-next` fields and states.
- `specs/001-holyarrs-code-skill/` for the code skill recipes and references this phase updates.
- `specs/002-holyarrs-design-system/` for the design system page folder, `pages/pages.json`, page README shape, capture script and `check.mjs`.
- Existing frontend helpers and parts in HolyArrs 1.4.26: `lib/discover/calendar.ts` view picks, `lib/discover/index.ts:110` `searchBody`, `lib/core/views.svelte.ts:5` `ViewName`, `lib/mediafiles/index.ts`, `lib/ui` parts and `messages/en/frame.json`.
- Other topics own the Lists and profile menu entries. They add their entries in their own phases after this Up next entry.

**Deliverables**:
- `routes/watch/+page.svelte` list page with a heading "Up next {n} shows", loading, error, watch history off note and empty state, not linked, empty and list states. The list renders whenever `shows` is not empty, also when `enabled` is false.
- `lib/mediafiles/watch-view.ts` with API types, sort helpers, progress and server state helpers, and tests beside it.
- `lib/mediafiles/UpNextRow.svelte` row part with next episode code, episodes left, counts with a progress bar, server state and Download button when permitted.
- `frame.nav.watch` menu entry under Your stuff, ordered before Calendar and Requests, with the label `Watch` and a new `watch` icon in `lib/ui/Icon.svelte`.
- `messages/en/watch.json` page words and `messages/en/frame.json` menu word.
- `watch` Playwright project, `app/tests/upnext/watch-list.spec.ts`, `/watch` phone audit coverage, `/watch` screen part owner and the two watch view names in `ViewName`.
- Updated design system page docs, pictures, code links and code skill recipes in the same commit.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no `/watch` route folder, no Watch entry under Your stuff and no page that reads `GET /api/v1/my/up-next`. A person must open shows one by one or scan the Calendar to find the next episode and whether it is on the server. Once phase 2 serves the route, the missing page is the only screen that turns that answer into a list with progress, sort and Download.

### Purpose
Give every signed-in person a `/watch` list page from Your stuff with the next episode, watched and left counts, server state, last watched sort and Download for missing episodes where they may search.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/watch 2>&1
ls: app/frontend/src/routes/watch: No such file or directory
$ rg -n "href: '/(calendar|requests|watch)'" 'app/frontend/src/routes/(frame)/nav.ts'
102:				{ href: '/calendar', label: t('frame.nav.calendar'), icon: 'calendar', need: null },
104:				{ href: '/requests', label: t('frame.nav.requests'), icon: 'requests', need: 'wishlist', ...(approver ? { badge: input.waitingAsks, badgeLabel: t('frame.nav.waiting', { n: input.waitingAsks }) } : { badge: input.unread, badgeLabel: t('frame.nav.new', { n: input.unread }) }) }
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `app/frontend/src/routes/watch/+page.svelte` with the list view from `GET /api/v1/my/up-next`, a `PageHeader` titled "Watch", the heading "Up next {n} shows", a sort pill, loading placeholder, `LoadError` retry and empty states.
- Add `lib/mediafiles/watch-view.ts` with `UpNextAnswer`, `UpNextShow`, `UpNextEpisode`, `WatchSort`, `sortShows`, `readSort`, `saveSort`, `startSort`, `nextKind`, `stateKey`, `onServer`, `isMissingNext`, `progressPercent`, `leftAfterNext` and `watchCode`, with `watch-view.test.ts` beside it.
- Add `lib/mediafiles/UpNextRow.svelte` with poster, show name link, next episode code and episodes left ("S2 E4 +26 left", or "E3 +2 left" when `single_season`), counts ("9/36 aired") with a progress bar, server state and Download button. The desktop list is one card with dividers between rows and has no groups.
- Show Download only when the person may search (`session.can('manage_library') && !session.kid`, as `routes/calendar/+page.svelte:103` does) and the next episode is missing. Call `POST /api/v1/titles/{id}/search` with `searchBody` from `lib/discover/index.ts:110`.
- Add `frame.nav.watch` in `messages/en/frame.json` with the word `Watch`, and add the `/watch` row first under Your stuff in `routes/(frame)/nav.ts` before Calendar and Requests, with icon `watch` (a monitor, added to `lib/ui/Icon.svelte`) and `need: null`.
- Add page words in `messages/en/watch.json`, including the heading, sort, aired count wording, server state, Download, errors, the watch history off note and empty state, and the not linked state.
- Add `'watch.view'` and `'watch.sort'` to `ViewName` in `lib/core/views.svelte.ts:5` and save the sort pick through `views.set('watch.sort', value)`.
- Add `"watch.sort": true` to `viewNames` in `accounts/saved_views.go:26` and a backend test in `saved_views_test.go` so PUT `/api/v1/my/views` keeps the `watch.sort` key.
- Add `"/watch": Media` to `Screens()` in `app/backend/internal/core/parts/table_screens.go` beside `"/calendar": Media` at line 51, and update the three Your stuff arrays in `routes/(frame)/nav.test.ts` at lines 23, 41 and 49.
- Add a `watch` project to `app/frontend/playwright.config.ts`, a new `app/tests/upnext/watch-list.spec.ts` and `'/watch'` in the `pages` array of `app/tests/whole-app/phone-audit.spec.ts`.
- Update `design-system/pages/pages.json`, `design-system/pages/README.md`, `design-system/pages/watch/README.md`, its `screenshots/` and `code/` folders, and the code skill frontend recipes and references.
- Export the new helper functions and `UpNextRow` from `lib/mediafiles/index.ts`.

### Out of Scope
- Poster grid view, view switch and `PosterCell`. Phase `specs/008-f03-up-next/004-poster-grid-view/` adds those.
- Split days setting routes. Phase `specs/008-f03-up-next/005-split-days-setting/` adds those.
- Watching recently split, hero header, "View all", the Up next page and owner split days control. Phase `specs/008-f03-up-next/006-watch-page-groups/` adds those.
- Ask button for people who may not search, bulk download banner and Downloading panel. Phase `specs/008-f03-up-next/007-download-ask-and-panel/` adds those.
- Own marks in Up next. Phase `specs/008-f03-up-next/008-up-next-own-marks/` adds those.
- Tick on a row, row move to top and Undo. Marking parts belong to feature 1 and phase `specs/008-f03-up-next/009-tick-moves-row/` adds the row tick. This phase has no tick.
- New backend routes, tables or migrations. This phase reads the phase 2 route and calls the existing search route.
- Menu entries for Lists and profile entries. Other topics add those later.
- The "TV shows" and "Movies" sections, the phone tab bar, the Movies to watch panel and the header buttons. Phase `specs/008-f03-up-next/010-watch-tab-and-movies/` adds those.
- The episode name and the last watched date on a row. The concept pictures show neither.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Create | Watch list page. |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Create | API types, sort and display helpers. |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Create | Vitest tests beside the helper. |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | Create | List row part. |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export helper functions and `UpNextRow`. |
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | Modify | Add `frame.nav.watch`. |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Create | Watch page words. |
| `app/frontend/src/lib/core/views.svelte.ts` | Modify | Add `watch.view` and `watch.sort` to `ViewName`. |
| `app/backend/internal/accounts/saved_views.go` | Modify | Add `watch.sort` to `viewNames`. |
| `app/backend/internal/accounts/saved_views_test.go` | Modify | Test PUT `/api/v1/my/views` keeps `watch.sort`. |
| `app/frontend/src/routes/(frame)/nav.ts` | Modify | Add the Watch row under Your stuff. |
| `app/frontend/src/lib/ui/Icon.svelte` | Modify | Add the `watch` icon. |
| `design-system/assets/icons.md` | Modify | Add `watch` inside the index markers. |
| `app/frontend/src/routes/(frame)/nav.test.ts` | Modify | Update your stuff expected arrays at lines 23, 41 and 49. |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/watch": Media`. |
| `app/frontend/playwright.config.ts` | Modify | Add the `watch` project. |
| `app/tests/upnext/watch-list.spec.ts` | Create | Browser tests for the list page. |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/watch` to the audited pages. |
| `design-system/pages/pages.json` | Modify | Add the `/watch` page entry. |
| `design-system/pages/README.md` | Modify | List `/watch` in the page index. |
| `design-system/pages/watch/README.md` | Create | Watch page doc for the list view. |
| `design-system/pages/watch/screenshots/` | Create | Four real page pictures for the list screen. |
| `design-system/pages/watch/code/` | Create | Code links to the page and parts. |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add the `/watch` page example. |
| `fork/sk-code--holyarrs/recipes/frontend/add-messages.md` | Modify | Add the `watch.json` message file example. |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the watch project, routes and phone audit rules. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Open `/watch` from a new Your stuff row labeled `Watch` with icon `watch`, placed before Calendar and Requests. Mark `/watch` as part `Media` in `table_screens.go` and add it to `pages` in `phone-audit.spec.ts`. | `(npm --prefix app/frontend run test -- src/routes/'(frame)'/nav.test.ts)` exits 0, `(go test ./app/backend/internal/core/parts/...)` exits 0, and `(npm --prefix app/frontend run e2e -- --project=watch)` opens `/watch` from the sidebar. |
| REQ-002 | Show a list of shows from `GET /api/v1/my/up-next` under the heading "Up next {n} shows", with poster, name, next episode code and episodes left, watched and total counts of aired episodes worded `{watched}/{total} aired` with a progress bar, and server state. Default sort is last watched newest first with null dates last. The sort pill opens a menu with Last watched and Name, choosing the current one again turns the order round, and the chosen sort is saved on the account as `watch.sort`, which the backend allows in `viewNames`. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts)` exits 0, `(go test ./app/backend/internal/accounts -run TestMyViews)` exits 0, and `watch-list.spec.ts` checks the row text including `aired` and the order. |
| REQ-003 | Show clear empty and error states. Render the list whenever `shows` is not empty, also when `enabled` is false, because own marks can return rows while watch history is off. When `enabled` is false over a non-empty list show the `watch.watchHistoryOffText` line above the list with no `EmptyState`. When `shows` is empty and `enabled` is false show an `EmptyState` that explains the owner turned off watch history. When `shows` is empty, `enabled` is true and `linked` is false show an `EmptyState` that explains no media server account, Trakt or Simkl is linked. When `shows` is empty, `enabled` is true and `linked` is true show an `EmptyState` that explains shows in progress appear after a later episode airs. A failed read shows `LoadError` with retry. | `watch-list.spec.ts` asserts the three empty states, a mocked answer with `enabled:false` and one show row, and the retry path, and `rg -n 'watch.watchHistoryOffTitle|watch.notLinkedTitle|watch.emptyTitle' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints three lines. |
| REQ-004 | Show Download only when `nextKind(next.state)` is `missing` and the person may search (`session.can('manage_library') && !session.kid`). An episode that is searching, waiting, downloading, stalled or importing shows that state word and no button. A Download press calls `POST /api/v1/titles/{title_id}/search` with the item id from `searchBody`. An answer that queued nothing says so, a queued search turns that button into "Searching", and an error shows the server's message. People who may not search see no Download button. | `watch-list.spec.ts` shows Download for an owner with a missing next episode, hides it for a member and shows none when the next episode is on the server. `rg -n 'searchBody' app/frontend/src/routes/watch/+page.svelte` prints at least one line. |
| REQ-005 | Work on desktop and phone, in light and dark, and in right to left layouts with no sideways scroll. Cover `/watch` in the phone audit and pass the new `watch` Playwright project. | `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0 and `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-009 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | Keep the frontend structure rules. Put tests beside the lib helper, not under `routes/watch/`. Export through `lib/mediafiles/index.ts`. Import modules in the page only through their `index.ts`. Keep `watch.view` and `watch.sort` in `ViewName`. | `(npm --prefix app/frontend run test)` exits 0, including `lib/core/structure.test.ts`, and `(npm --prefix app/frontend run check)` exits 0. |
| REQ-008 | Keep the list current without a reload by hand. Read again on the live events `title`, `slot`, `import` and `resync` and when the tab becomes visible, at most once every 2 seconds. Only the newest reply is used. A failed refresh keeps the list on screen. | `watch-list.spec.ts` changes the mocked answer, shows the tab again and sees the new row, then fails the next read and still sees the list. |
| REQ-007 | Update the design system page folder and the code skill in the same commit. Record the list screen, its states, controls and two concept screen names. Add four real pictures and code links. | `(node design-system/scripts/check.mjs)` exits 0, and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=watch)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
- **SC-003**: `(go test ./app/backend/internal/core/parts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0 and the code skill contract check and citation checker exit 0.
- **SC-005**: `/watch` appears under Your stuff in the sidebar and the page shows the next episode for a mocked answer on desktop and phone.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/008-f03-up-next/002-up-next-backend/` route shape | High | Type the answer in `watch-view.ts` from the phase 2 answer fields and test the sort and display helpers beside it. Update the types in one file if phase 2 changes a field. |
| Dependency | Design system scripts and page rules from `specs/002-holyarrs-design-system/` and code skill files from `specs/001-holyarrs-code-skill/` | Med | Use the page README shape, capture script and check driver from those phases. Update docs and pointers in one task with the code. |
| Risk | Menu arrays in `nav.test.ts` and the screen part test fail unless every expected list and table row is updated | High | Update lines 23, 41 and 49 of `nav.test.ts` and add `"/watch": Media` at `table_screens.go:51`. Run the tests. |
| Risk | PUT `/my/views` drops `watch.sort` quietly because `saved_views.go:90-92` skips unknown names | High | Add `watch.sort` to `viewNames` at `saved_views.go:26` and test PUT `/api/v1/my/views` keeps the key in `saved_views_test.go`. |
| Risk | Download button appears for a member and the search route refuses it with a 403 | Med | Use the same `session.can('manage_library') && !session.kid` rule as `routes/calendar/+page.svelte:103` and the write-scope `POST /api/v1/titles/{id}/search` permission at `accounts/scopes.go:442`. Add a member test in `watch-list.spec.ts`. |
| Risk | A test file under `routes/watch/` breaks the structure test | High | Put all Vitest tests in `lib/mediafiles/watch-view.test.ts`. `lib/core/structure.test.ts:5` allows route tests only in `(home)`, `(frame)` and `settings/(home)`. |
| Risk | A move to a newer release conflicts in edited upstream files | Med | Keep edits to one row or one file export. Reapply beside Calendar in `nav.ts:102`, `table_screens.go:51`, `viewNames` at `saved_views.go:26`, and add the `watch` project to the project list. Rerun the frontend, Go and e2e checks. |
| Risk | The page shows Download on an episode whose state is `better_wanted` | Low | Treat `in_library` and `better_wanted` as on the server in `nextKind`. Test every Slot state in `watch-view.test.ts`. |
| Risk | The page hides rows when `enabled` is false and drops own marks that phase 008 returns | High | Render the list whenever `shows` is not empty, also when `enabled` is false, and show `EmptyState` only when `shows` is empty. Test rows with `enabled:false` in `watch-list.spec.ts`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What is the menu label? Decision: `Watch` in `frame.nav.watch`, as the menu order in `specs/context/decisions/shared-decisions.md` and the concept pictures say. The page heading is `Watch`, the route stays `/watch`, and the entry sits first under Your stuff before Calendar and Requests.
- Does the list have a tick? Decision: no. The approved phase list for this child omits the tick, shared decisions give marking parts to feature 1, and phase `009-tick-moves-row` adds the row tick.
- Which sorts does the list offer? Decision: `Last watched` as the default and `Name`, each in both directions. The pick is saved on the account as `watch.sort` with `last`, `last-asc`, `name` or `name-desc`.
- What counts as missing for Download? Decision: a state that is neither on the server (`in_library`, `better_wanted`) nor already being fetched (`searching`, `held`, `chosen`, `downloading`, `stalled`, `importing`). `nextKind` is the one place that says so. Download shows only when the person may search and has no Kid limit.
<!-- /ANCHOR:questions -->

---
