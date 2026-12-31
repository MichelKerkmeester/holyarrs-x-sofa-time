---
title: "Feature Specification: Poster grid view"
description: "The Watch page from phase 3 offers only a list, so a person cannot browse shows in progress as posters or keep that view choice on their account. People need a poster grid with the next episode, progress and server state on each card, plus a view switch that saves their pick."
trigger_phrases:
  - "poster grid view"
  - "watch poster cards"
  - "phase 4 poster grid view"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: poster-grid-view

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
| **Phase** | 4 of 11 |
| **Predecessor** | 003-watch-page-list-view |
| **Successor** | 005-split-days-setting |
| **Handoff Criteria** | The Watch page switches between list and poster grid, saves the view pick on the account, passes `watch-grid.spec.ts`, the `watch` project, the phone audit, the design system check and every Verify line in `tasks.md` |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Up next specification.

**Scope Boundary**: Add the poster grid view to the `/watch` page with `PosterCell`, extend `watch-view.ts` with saved view helpers, add `watch.view` to the backend saved view allowlist, add grid messages and a browser spec, and update design system and code skill docs. Do not change other backend behavior, add tables, add split groups, add Download or Ask to cards, or add a tick.

**Dependencies**:
- `specs/008-f03-up-next/003-watch-page-list-view/` for the `/watch` page, `watch-view.ts`, `UpNextRow.svelte`, sort helpers and `watch.view` in `ViewName`.
- `specs/008-f03-up-next/002-up-next-backend/` for the answer fields read by both views.
- `specs/001-holyarrs-code-skill/` for `references/recipes/frontend/add-ui-part.md` and `references/frontend/state-and-runes.md`.
- `specs/002-holyarrs-design-system/` for the Watch page folder, picture capture script and `check.mjs`.
- Existing calendar view pick pattern at `app/frontend/src/lib/discover/calendar.ts:209-235` and view switch at `app/frontend/src/routes/calendar/+page.svelte:461-490`.

**Deliverables**:
- `lib/mediafiles/PosterCell.svelte` poster card with next episode code, episodes left, progress and server state.
- View switch on `routes/watch/+page.svelte` with list and grid choices.
- `WatchView`, `readView`, `saveView`, `startView` and `viewFromAddress` in `watch-view.ts` with Vitest tests.
- Account-saved `watch.view` pick through `views.set('watch.view', value)`.
- Grid message keys in `messages/en/watch.json`.
- `app/tests/upnext/watch-grid.spec.ts` covered by the `watch` Playwright project.
- Updated design system Watch page doc and pictures, plus code skill part and state references in the same commit.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 3 the Watch page has one list view and the `watch.view` view name exists without a screen using it. A person who prefers posters cannot see shows in progress as cards with progress and server state. A view pick saved on the account is also missing.

### Purpose
Offer a poster grid beside the list on `/watch`, show the next episode, progress and server state on each card, and save the person's view choice to their account.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/mediafiles/PosterCell.svelte 2>&1
ls: app/frontend/src/lib/mediafiles/PosterCell.svelte: No such file or directory
$ rg -n "ViewName =|watch\.view|watch\.sort" app/frontend/src/lib/core/views.svelte.ts
5:export type ViewName = `library.view.${'all' | 'movie' | 'show' | 'artist'}` | 'library.title.open' | 'title.open' | 'library.import.view' | 'calendar.view' | 'calendar.follows' | 'calendar.date' | 'plugins.view' | 'plugins.sort' | 'welcome.seen';
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `lib/mediafiles/PosterCell.svelte` with poster art and a progress line along its bottom edge, show name link to `/library/{title_id}`, "S2 E4 +26 left", "9/36 aired" with a progress bar and server state. Below 768 px the grid has three columns and a card shows only the poster, its progress line and "S2 E4 +26", with the show name and "left" in its accessible name.
- Add a view switch to `routes/watch/+page.svelte` with choices `grid` and `list`, in this order. Below 768 px the switch is one icon button that shows the other view. List renders `UpNextRow`. Grid renders `PosterCell`. Both views use the same sorted show list.
- Add `WatchView` (`'list' | 'grid'`), `watchViewKey`, `viewFromAddress`, `readView`, `saveView`, `startView` and `defaultView` to `watch-view.ts`. The session storage read and write follow `readView` and `saveView` at `lib/discover/calendar.ts:209-235`. The account save is a separate `views.set('watch.view', value)` call, as `pickView` at `lib/discover/calendar-scroll.svelte.ts:331` does.
- Add `"watch.view": true` to `viewNames` in `accounts/saved_views.go:26` and a backend test in `saved_views_test.go` so PUT `/api/v1/my/views` keeps the `watch.view` key.
- Export `PosterCell` and the new view helpers from `lib/mediafiles/index.ts`.
- Add view switch and grid card message keys to `messages/en/watch.json`.
- Add `app/tests/upnext/watch-grid.spec.ts` for grid cards, view switch, saved pick on reload and in another browser context, and phone width.
- Update `design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/` and the code skill `references/recipes/frontend/add-ui-part.md` and `references/frontend/state-and-runes.md` in the same commit.

### Out of Scope
- Backend changes other than the saved view allowlist, new answer fields, new tables or migrations. The grid reads the phase 2 answer through the phase 3 helper.
- Changes to the list view layout, sort choices, Download button or empty states. Those stay as phase 3 built them.
- Download or Ask actions on cards. Phase `specs/008-f03-up-next/007-download-ask-and-panel/` adds those to rows, cards and the hero.
- Split groups, hero header and split days setting. Phases `specs/008-f03-up-next/005-split-days-setting/` and `specs/008-f03-up-next/006-watch-page-groups/` add those.
- Own marks in Up next. Phase `specs/008-f03-up-next/008-up-next-own-marks/` adds those.
- Tick on a card, row move and Undo. Phase `specs/008-f03-up-next/009-tick-moves-row/` adds the tick using feature 1 marking parts.
- View switches on other pages, new menu entries or new routes.
- The episode name on a card. The concept pictures show none.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Add view switch and poster grid rendering. |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Create | Poster card for one show in progress. |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | Add saved view types and helpers. |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Add view helper tests. |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export `PosterCell` and view helpers. |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | Add view switch and grid words. |
| `app/backend/internal/accounts/saved_views.go` | Modify | Add `watch.view` to `viewNames`. |
| `app/backend/internal/accounts/saved_views_test.go` | Modify | Test PUT `/api/v1/my/views` keeps `watch.view`. |
| `app/tests/upnext/watch-grid.spec.ts` | Create | Browser tests for the poster grid and saved view pick. |
| `design-system/pages/watch/README.md` | Modify | Record the poster grid screen and states. |
| `design-system/pages/watch/screenshots/` | Modify | Add or recapture real pictures showing the grid. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Record the `PosterCell` part example. |
| `sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record the saved watch view state rule. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Offer a list and poster grid view switch on `/watch`. From 768 px up the grid shows one `PosterCell` per show with poster, progress line, show name, next episode code and episodes left, a progress bar with `{watched}/{total} aired` as shared decisions section 6 item 34 asks, and server state. Below 768 px it shows three columns with poster, progress line and code with `+{n}`. | `(npm --prefix app/frontend run e2e -- --project=watch)` passes `watch-grid.spec.ts`, and `rg -n 'PosterCell' app/frontend/src/routes/watch/+page.svelte app/frontend/src/lib/mediafiles/index.ts` prints two lines. |
| REQ-002 | Save the view choice on the account as `watch.view` through `views.set('watch.view', value)`, as `pickView` at `calendar-scroll.svelte.ts:331` does, with a session fallback and `?view=list` or `?view=grid` address support. The backend allows `watch.view` in `viewNames`. The saved account pick wins over the session fallback. Default is `list`. | `(cd app/frontend && npx vitest run src/lib/mediafiles/watch-view.test.ts)` exits 0, `(go test ./app/backend/internal/accounts -run TestMyViews)` exits 0, and `watch-grid.spec.ts` sees the saved view on reload and in a second browser context. |
| REQ-003 | Work on desktop and phone, in light and dark, and in right to left layouts with no sideways scroll. Cover the grid in the phone audit and keep every card readable with keyboard and screen reader names. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0, and `(npm --prefix app/frontend run e2e -- --project=watch)` passes the phone part of `watch-grid.spec.ts`. |
| REQ-006 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-004 | Keep the frontend structure rules. Put the part in `lib/mediafiles`, export it through `index.ts`, keep tests beside the helper, and use message keys from `watch.json`. | `(npm --prefix app/frontend run test)` exits 0, including `lib/core/structure.test.ts`, and `(npm --prefix app/frontend run build)` exits 0 from a path without spaces. |
| REQ-005 | Update the design system Watch page folder and the code skill in the same commit. Record the grid screen, its states and controls, and add real pictures showing the grid. | `(node design-system/scripts/check.mjs)` exits 0, and `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=watch)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
- **SC-003**: `watch-grid.spec.ts` shows the poster grid with next episode, progress and server state, and the saved view survives a reload and a second browser context.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0 and the code skill contract check and citation checker exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/008-f03-up-next/003-watch-page-list-view/` page, helper, row and `watch.view` name | High | Build on the phase 3 page and helper without editing `views.svelte.ts`. Phase 3 adds `watch.sort` to `viewNames` and phase 4 adds `watch.view`. If either name is missing, repair before starting this phase. |
| Risk | PUT `/my/views` drops `watch.view` quietly because `saved_views.go:90-92` skips unknown names | High | Add `watch.view` to `viewNames` at `saved_views.go:26` and test PUT `/api/v1/my/views` keeps the key in `saved_views_test.go`. |
| Dependency | `specs/008-f03-up-next/002-up-next-backend/` answer fields | High | Read the same `UpNextShow` type from `watch-view.ts`. Change no field name. |
| Risk | A saved pick is not ready before the first draw and the page opens on the wrong view | Med | Read `views.get('watch.view')` in `readView` before the session fallback, as Calendar does at `lib/discover/calendar.ts:213-222`, and test account saved over session saved in `watch-view.test.ts`. |
| Risk | Grid cards duplicate list rules and drift in counts or state labels | Med | Share `sortShows`, `progressPercent`, `leftAfterNext`, `stateKey` and `watchCode` from `watch-view.ts`, and the phase 3 message keys. Pass one `show` object into `PosterCell`. |
| Risk | Grid breaks on phone width or in right to left | Med | Use logical CSS properties, mirror the row rules and rely on `ProgressBar` right to left handling at `lib/ui/ProgressBar.svelte`. Add a phone case in `watch-grid.spec.ts` and keep `/watch` in the phone audit. |
| Risk | A move to a newer release conflicts in an edited upstream file | Low | `lib/mediafiles/index.ts`, `accounts/saved_views.go` and `accounts/saved_views_test.go` are the upstream files edited in this phase. Reapply the export lines and the `watch.view` allowlist row, then rerun the frontend, Go and browser checks. New files and fork-owned docs do not conflict. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which view opens by default? Decision: `list` remains the default until a person picks `grid`. After a pick, the saved account value wins on every screen and browser.
- Does the view switch change the sort? Decision: no. The phase 3 sort pick sets the order in both list and grid.
- Does the grid show Download or Ask on cards in this phase? Decision: no. Phase `007-download-ask-and-panel` adds actions to rows, cards and the hero. The grid card shows the server state only.
- Does the phase add a tick to cards? Decision: no. Phase `009-tick-moves-row` adds the tick using feature 1 marking parts.
<!-- /ANCHOR:questions -->

---
