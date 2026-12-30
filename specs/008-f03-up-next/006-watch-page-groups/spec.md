---
title: "Feature Specification: Watch page groups"
description: "The Watch page lists shows without saying which were watched recently and which were left long ago, and it has no header or full Up next page. This phase adds the header, the recent and away groups, the Up next page with filter and search, and the owner split days control."
trigger_phrases:
  - "watch page groups"
  - "up next split groups"
  - "phase 6 watch page groups"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: watch-page-groups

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
| **Predecessor** | 005-split-days-setting |
| **Successor** | 007-download-ask-and-panel |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the web check, lint, unit tests, build, watch e2e, phone audit, design check and skill contract check exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Up next specification.

**Scope Boundary**: Show the most recent show as `UpNextHero` on the desktop Watch page, split shows into Watching recently and Haven't watched in a while, add the page `/watch/up-next` with filter and search, and put `SplitDaysControl` for the owner on it. Do not add Download or Ask actions, the tick, a new backend route or a new module.

**Dependencies**:
- `specs/008-f03-up-next/005-split-days-setting/` supplies the saved days and `GET` and `PUT /api/v1/settings/up-next`.
- `specs/008-f03-up-next/003-watch-page-list-view/` supplies `/watch`, the list rows, the `watch-view.ts` helper and `watch.json`.
- `specs/008-f03-up-next/004-poster-grid-view/` supplies `PosterCell.svelte` and the view switch.
- `specs/002-holyarrs-design-system/` supplies `design-system/pages/watch/README.md` and the capture script.
- `specs/001-holyarrs-code-skill/` supplies the frontend state recipe and test reference.

**Deliverables**:
- `splitWatch` and `parseSplitDays` in `watch-view.ts` with unit tests.
- `UpNextHero.svelte`, `UpNextFilter.svelte` and `SplitDaysControl.svelte` exported through `lib/mediafiles/index.ts`.
- The desktop grid on `/watch` shows the two groups. The list and the phone page stay flat, as the pictures show.
- The page `/watch/up-next` with sort, filter, groups with counts and, on phones, a search field at the bottom.
- `watch.json` keys, `watch-groups.spec.ts`, design system page docs and screenshots, and two skill notes.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Watch page lists shows in one flat order, so a person cannot see which shows were watched recently and which were left for a while. The saved split days have no control on the page, and the most recently watched show is buried in the list.

### Purpose
Split the Watch page shows into recent and away groups by the saved days, put the newest show at the top as a header and let the owner change the split days on the spot.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/watch app/frontend/src/lib/mediafiles/UpNextHero.svelte app/frontend/src/lib/mediafiles/SplitDaysControl.svelte app/frontend/src/lib/core/i18n/messages/en/watch.json 2>&1
ls: app/frontend/src/lib/core/i18n/messages/en/watch.json: No such file or directory
ls: app/frontend/src/lib/mediafiles/SplitDaysControl.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/UpNextHero.svelte: No such file or directory
ls: app/frontend/src/routes/watch: No such file or directory
$ rg -n "calendar\.view" app/frontend/src/lib/core/views.svelte.ts app/frontend/src/lib/discover/calendar-scroll.svelte.ts
app/frontend/src/lib/discover/calendar-scroll.svelte.ts:331:		views.set('calendar.view', v);
app/frontend/src/lib/core/views.svelte.ts:5:export type ViewName = `library.view.${'all' | 'movie' | 'show' | 'artist'}` | 'library.title.open' | 'title.open' | 'library.import.view' | 'calendar.view' | 'calendar.follows' | 'calendar.date' | 'plugins.view' | 'plugins.sort' | 'welcome.seen';
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `splitWatch(shows, days, now)` in `watch-view.ts` returning `{hero, recent, away}`. The hero is the show with the newest `last_watched_at` and stays in its group. A show joins `recent` when its parsed `last_watched_at` is at or after `now - days` days. Shows that are older, missing a date or have an invalid date join `away`. Input order is kept inside each group.
- Add `parseSplitDays(value)` in `watch-view.ts` accepting only a whole number from 1 to 3650 and returning `null` for anything else.
- Add `filterShows(shows, {query, server, genre, listNames})` in `watch-view.ts`. `query` matches name, genre, year or, when the optional `listNames` map is given, a list name. `server` is `all`, `on_server` or `not_on_server`.
- Add `UpNextHero.svelte`, shown from 768 px up only: the label "Up next for you", the title logo or the name over the backdrop, "S2 E4 +26 left", "9 of 36 aired watched" with a progress bar and "S2 E4 on server" or "not on server". It takes three optional snippets, `status`, `actions` and `more`, for phases 007, 009 and 010. When `backdrop` is empty it reads `GET /api/v1/metadata/show/{tmdb_id}` once. The hero show is chosen on the first read of a visit and stays for the visit. Later reads update its data. It is chosen again only when that show leaves the answer.
- On `/watch`, make the heading "Up next {n} shows" a link to `/watch/up-next`. Below 768 px add "View all ({n})". Show the two group headings with counts only in the desktop grid view.
- Add the page `routes/watch/up-next/+page.svelte` with crumbs "Watch, Up next", the heading "Up next {n} shows", the sort pill, a Filter button (a popover on desktop, a sheet on phones) with server state and genre, the two groups with counts and a grid of `PosterCell`. On phones the header reads "Up next ({n})" with the sort pick under it, the filter icon and a "…" button, with its own back button because the top bar is hidden on phones. Groups fold on phones, the grid has four columns, a missing show reads "Not on server" and a search field "Title, genre, year, list" stands at the bottom.
- Add `SplitDaysControl.svelte` with a read-only days line for people who are not the owner and a number input and Save button for the owner. It stands inside the Filter popover on desktop and in the "…" sheet on phones. Save calls `PUT /api/v1/settings/up-next` with `{"days": n}` and regroups at once.
- Add `"/watch/up-next": Media` to `Screens()`, add the page to the phone audit, add message keys, `watch-groups.spec.ts`, the design system pages and two skill notes.

### Out of Scope
- Download, Ask or the Downloading panel - phase `007-download-ask-and-panel` owns those actions.
- Tick, Undo and row move - phase `009-tick-moves-row` owns that behavior.
- Backend setting routes and range checks - phase `005-split-days-setting` owns them.
- The `/watch` route, nav entry, message file and view choice - phases `003-watch-page-list-view` and `004-poster-grid-view` own them.
- Own plays and hidden plays - phase `008-up-next-own-marks` owns that read.
- Matching list names in the search and filter - phase `010-watch-tab-and-movies` passes the list names, after feature 4 has built the lists.
- The "2 next episodes are not on your server" banner on the Up next page - phase `007-download-ask-and-panel` owns it.
- New tables, backend routes, modules, tokens or dependencies - none are needed.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Render the hero, the heading link, "View all" and the groups of the desktop grid. |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Create | The full Up next page. |
| `app/frontend/src/lib/mediafiles/UpNextFilter.svelte` | Create | Server state and genre filter. |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Modify | Short "Not on server" text for the Up next page on phones. |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/watch/up-next": Media`. |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/watch/up-next`. |
| `design-system/pages/watch/up-next/README.md` | Create | Doc for the Up next page. |
| `design-system/pages/watch/up-next/screenshots/` | Create | Four pictures of the page. |
| `design-system/pages/watch/up-next/code/` | Create | Code links. |
| `design-system/pages/pages.json` | Modify | Add the `/watch/up-next` entry. |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | Create | Header for the most recently watched show. |
| `app/frontend/src/lib/mediafiles/SplitDaysControl.svelte` | Create | Owner control for the split days with a read-only line for others. |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | Add `splitWatch` and `parseSplitDays` beside the existing helpers. |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Unit tests for grouping, hero choice, date edge cases and split days parsing. |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export the two components and the two helpers. |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | Add the group, hero, filter and split control keys. |
| `app/tests/upnext/watch-groups.spec.ts` | Create | End-to-end test for the groups, the hero and the owner save. |
| `design-system/pages/watch/README.md` | Modify | Document the hero, split control and group states. |
| `design-system/pages/watch/screenshots/` | Modify | Refresh `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`. |
| `fork/sk-code--holyarrs/recipes/frontend/add-state.md` | Modify | Record the pure helper with an injected `now` and page state from an API answer. |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the `watch` project and route interception for Up next. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `splitWatch` groups shows by the saved days. The hero is the show with the newest `last_watched_at` and stays in its group. | `(npm --prefix app/frontend run test -- watch-view.test.ts)` passes cases for recent, away, exact cutoff, missing date and hero choice. |
| REQ-002 | The desktop grid on `/watch` and the Up next page render Watching recently and Haven't watched in a while headings with counts, only when the group has shows. The list view and the phone Watch page have no groups. | `watch-groups.spec.ts` passes at desktop and phone widths and hides an empty group. |
| REQ-003 | From 768 px up `UpNextHero` shows the most recent show with backdrop, logo or name, next episode code, episodes left, aired episode counts worded with `aired`, server state and a link to `/library/{title_id}`. Below 768 px there is no header. | `watch-groups.spec.ts` finds the hero by `data-testid="watch-hero"` and its link href is `/library/<id>`, and checks the aired count wording. |
| REQ-004 | `SplitDaysControl` lets only the owner edit and save days from 1 to 3650 with `PUT /api/v1/settings/up-next` body `{"days": n}`. Others see the days read-only. | `watch-groups.spec.ts` saves 7 as owner, sees the groups change, and checks a member sees no save button. |
| REQ-005 | The page starts from `answer.days` with 30 as fallback. Invalid input shows the range message and keeps the old days. A failed save keeps the old days. | `watch-view.test.ts` checks `parseSplitDays` for `1`, `3650`, `0`, `3651`, `1.5`, `x` and summary cases cover the save error. |
| REQ-006 | All new text uses keys in `messages/en/watch.json` with no literal English in Svelte files, and the existing nav, view and message checks stay green. | `(npm --prefix app/frontend run test)` exits 0, including `page-words.test.ts`, `i18n.test.ts` and `nav.test.ts`. |
| REQ-010 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The design system page doc, its four screenshots and the code skill notes change together in one commit. | `(node design-system/scripts/check.mjs)` prints `design check: ok` and `rg -n "splitWatch|watch-groups" fork/sk-code--holyarrs/recipes/frontend/add-state.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints lines in both files. |
| REQ-009 | `/watch/up-next` shows sort, filter, both groups and, below 768 px, the search field. Filter and search narrow the grid and the counts, and a search with no match says so. The screen belongs to `Media`. | `watch-groups.spec.ts` filters by server state and genre and searches by name and year, and `(go test ./app/backend/internal/core/parts)` exits 0. |
| REQ-008 | The page works in light and dark on desktop and phone and right to left, with no sideways scroll at 360 and 390 wide. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `watch-groups.spec.ts` covers phone and desktop. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test -- watch-view.test.ts)` exits 0.
- **SC-002**: `(npm --prefix app/frontend run check)`, `(npm --prefix app/frontend run lint)`, `(npm --prefix app/frontend run test)` and `(npm --prefix app/frontend run build)` exit 0.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0 and `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` prints `design check: ok`.
- **SC-005**: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/008-f03-up-next/005-split-days-setting/` supplies `GET` and `PUT /api/v1/settings/up-next` and `days` in the Up next answer. | The save button cannot save and groups stay at 30. | Wait for phase 5. The grouping helper still works with 30. Hide the save button until the routes exist. |
| Dependency | `specs/008-f03-up-next/003-watch-page-list-view/` and `004-poster-grid-view/` supply the page, helper and components. | No page or rows to group. | Wait for both phases. Keep all changes in their files and do not create a second `/watch` page. |
| Risk | The owner check uses the settings permission and lets an admin see a save button that gets 403. | Wrong control for admins. | Use `session.can('owner')` only, matching `NeedOwner` on the route. Test an admin or member in `watch-groups.spec.ts`. |
| Risk | Literal English text in the new components fails `page-words.test.ts`. | Unit test fails and build words check fails. | Put every visible word and aria label in `watch.json` and use `t()`. |
| Risk | Layout changes leave the design system screenshots stale. | Design check fails on picture hashes. | Capture fresh pictures with the design system script and run `node design-system/scripts/check.mjs`. |
| Risk | A newer release adds its own `watch` path or changes `lib/mediafiles/index.ts`. | Rebase conflict on a move to a newer release. | Keep the folder new and upstream free. Rebase and keep both export sets in `index.ts`. Rerun the frontend checks. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does the hero show appear again in its group? Decision: yes. The list stays complete and the hero only highlights the newest show.
- Where does a show with no `last_watched_at` go? Decision: the away group.
- How is the cutoff edge counted? Decision: a show exactly `days` old counts as recent.
- Who may save the split days? Decision: the owner only, through `session.can('owner')`.
- Where does the split days control stand? Decision: inside the Filter popover and the phone "…" sheet of the Up next page. The pictures show no control on the Watch page itself.
- Is the filter saved? Decision: no. Only the sort and the view are saved.
<!-- /ANCHOR:questions -->

---
