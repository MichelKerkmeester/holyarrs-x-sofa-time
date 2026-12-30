---
title: "Feature Specification: Month view, agenda and count"
description: "Month joins Cards and List on both widths with its own month pager. It draws the month grid and the agenda of the concept pictures from the filtered dates, loads a month that is not loaded yet, and counts the dates that download by themselves and the dates that wait."
trigger_phrases:
  - "month view count"
  - "calendar month grid and agenda"
  - "phase 4 month view count"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: month-view-count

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
| **Phase** | 4 of 6 |
| **Predecessor** | 003-waiting-shows-add-ask |
| **Successor** | 005-movie-release-gate |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Calendar with download status specification.

**Scope Boundary**: Add the Month view with its pager, grid, phone poster cells, legend, next 3 week count and day-grouped agenda, the count bar over List and Cards, and the Month button of the phone header. Add no backend route, table, migration or saved view key. Month asks `GET /api/v1/calendar` only when the shown month or the next 3 weeks are not loaded.

**Dependencies**:
- `specs/011-f06-calendar-download-status/002-calendar-status-actions/` for visible status words, `CalStatus` and safe actions.
- `specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/` for the waiting show Add or Ask link.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for state, runes, tokens, right-to-left and accessibility rules.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the Calendar page README and pictures.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `pictures.json` and the capture script.
- `specs/011-f06-calendar-download-status/001-research-calendar-download-status/` for the checked Month screen decisions.

**Deliverables**:
- `month` accepted by `CalendarView`, the view address helpers and the saved account view. Desktop shows it as the first choice of the view switch. Phones get the Month button in the header.
- A Month header with the month name, previous and next arrows and Today.
- `calendar-month.ts` with the count and next 3 week agenda helpers.
- `CalMonth.svelte` with a month grid, desktop cell text and phone poster cells with status markers, plus a legend.
- A wide layout with the count card and agenda beside the grid on desktop, and the grid, legend and agenda stacked on phone.
- A wide List and Cards count bar, no phone count bar, and no second `/api/v1/calendar` request when the month is already loaded.
- Unit tests, Playwright `calendarmonth` project, message keys, and design system and code skill updates in the same change.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Calendar has only Cards and List views. A month grid built from the MiniMonth dots shows kind colours, not what will happen to each date, and there is no count of dates that download by themselves and dates that wait for a press. The Calendar also has no way to move by month, and it loads only a year back and six weeks ahead.

### Purpose
Add Month beside Cards and List on both widths with a month pager, a month grid, a next 3 week agenda and count, a status legend and phone poster cells, from the filtered entries the page holds.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg --sort path -n -o "export type CalendarView = .*|label=\{t\('discover\.calendar\.cardsOrList'\)\}|value: 'cards'|value: 'list'|if view === 'cards'" app/frontend/src/lib/discover/calendar.ts app/frontend/src/routes/calendar/+page.svelte | tr -d '\073' && ls app/frontend/src/lib/discover/calendar-month.ts app/frontend/src/lib/discover/CalMonth.svelte 2>&1
app/frontend/src/lib/discover/calendar.ts:19:export type CalendarView = 'cards' | 'list'
app/frontend/src/routes/calendar/+page.svelte:463:label={t('discover.calendar.cardsOrList')}
app/frontend/src/routes/calendar/+page.svelte:468:value: 'cards'
app/frontend/src/routes/calendar/+page.svelte:469:value: 'list'
app/frontend/src/routes/calendar/+page.svelte:534:if view === 'cards'
ls: app/frontend/src/lib/discover/calendar-month.ts: No such file or directory
ls: app/frontend/src/lib/discover/CalMonth.svelte: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `month` to `CalendarView`, `viewFromAddress`, `readView`, `saveView`, `startView` and the view switch.
- **Header, desktop (`calendar-d`):** title, Month, Cards and List with icons, the follows menu, Today and `‹ December 2026 ›`. The arrows move by month. Today shows the month of today. The week heading, week arrows, small month and Search missing are not shown in Month. The kinds picker stays in the second row.
- **Header, phone (`cal-month-p`):** the Month button with a calendar icon takes the place of the day picker button and is filled while Month shows. Pressing it again goes back to Cards or List. The filter button and the view button stay. The body starts with `December 2026` and the two arrows.
- **Grid, desktop:** weekday heads `Mon` to `Sun` and six weeks, also the days of the next month and their dates. The first day of a month reads `1 Dec`. Past days are dim. Today is outlined with its number in a pill and the word `Today`. A date shows the title and, under it, `S3 E1` or `At home` (`In cinemas`, or the album name) with its status icon. Today's date box is tinted.
- **Grid, phone:** weekday letters `M T W T F S S` and the weeks of the month. A day with a date shows its poster over the whole cell, the day number on it and a round status icon. Today's cell is outlined.
- **Legend:** desktop reads `Downloads by itself when it comes out` and `Not kept up to date, Download offered` (without the last two words for members and Kids). Phone reads `Downloads by itself` and `Not kept up to date`.
- **Count card, desktop Month (`Next 3 weeks`):** two large numbers with `download by themselves` and `waits for your Download`.
- **Count bar, desktop List and Cards (`cal-list-d`, `cal-cards-d`):** one line above the dates, `5 download by themselves` and `1 waits for your Download`.
- **Agenda, desktop:** headings `Today, 22 Dec 2026`, `Tomorrow, 23 Dec 2026` or the weekday with the date. A card has the poster, title, second line and status words. Today's card is highlighted, reads `S3 E1. Not kept up to date` and has Download S3 E1 first and Keep up to date second. Cards of other days offer Download by the phase 002 rules and no Keep.
- **Agenda, phone:** heading `Today, 22 Dec`, the phone card of List with status words and Download, no Keep.
- **Clicks:** a date in the grid opens the details window. A phone cell with several titles opens a sheet with their rows.
- **Crowded days:** a desktop cell shows at most two titles, then `{n} more`, which opens a sheet with all rows of that day. A phone cell shows the poster of the first title and, with several, their number in its corner. The order is the List order. A title with several episodes counts once. A title that the Whole Library adds never makes a row of weeks taller.
- **Cell states:** every status has an icon, so colour is never the only sign: In the Library a tick, Downloading and Searching the download arrow, Needs attention the alert sign, Missing a clock, Not kept the hollow ring, Downloads by itself the circling arrow. A waiting show has no icon and reads `Not in the Library yet`.
- **Keyboard and screen reader:** a cell without dates takes no focus. Each title (desktop) or cell with dates (phone) is a button, in day order, named with the full date, title, episode code and status words, for example `Tuesday 22 December 2026, Wednesday, S3 E1, Not kept up to date`. The weekday heads are hidden from screen readers, since each name has its weekday. The month name is a polite live region, so an arrow press is heard. An arrow at its limit is disabled.
- **Count rules:** a count counts rows, one title on one day, so it matches the agenda. The bar over List and Cards is hidden when both numbers are 0, and while the days from today to today plus 20 are not all loaded (a linked month far off), so it never shows a partial number. The count card is hidden when the agenda is empty.
- **Moving:** when the shown month (six weeks on desktop) or today plus 20 days is not loaded, the page widens the loaded range and the normal `load()` reads it. The grid is drawn at once with `aria-busy` and fills when the answer comes. When it fails, the `Calendar could not be loaded` banner with its retry shows over the grid. The arrows stop at the months the page may load. Month has no endless loading and ignores the hidden small month choice. The arrows do not rewrite `?month=`, as the week arrows do not today.
- Add `calendar-month.ts` with the count, window, agenda, month weeks and cell helpers.
- Add the English keys, unit tests, a Playwright `calendarmonth` project, and the phone step of `calendar-today.spec.ts` that used the day picker button.
- Update the design system Calendar docs, pictures and code skill in the same change.

### Out of Scope
- Movie release gate fields and gate words on movie dates - owned by `specs/011-f06-calendar-download-status/005-movie-release-gate/`.
- Calendar user docs and the full desktop, phone, light, dark, right-to-left member and Kid acceptance pass - owned by `specs/011-f06-calendar-download-status/006-calendar-docs-acceptance/`.
- A server-side count route or a new saved view key - not needed because `calendar.view` already accepts any short JSON value in `accounts/saved_views.go:26-38`.
- The `Sample dates` words of the pictures - they mark mock data.
- The sidebar entries Watch, Lists and Profile - the features that add those pages add them.
- The phone tab bar of the pictures - it changes once, in `specs/013-f08-personal-profile/` phase `manage-into-profile`, to the tabs of shared decision 102.
- New tables, columns, migrations, routes, permissions, scopes or part owners - none are needed.
- A second episode-name translation wait for a month that is loaded - the grid reuses the loaded `shown` entries.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/calendar-month.ts` | Create | Count buckets, next 3 week window, agenda groups and phone cell helpers. |
| `app/frontend/src/lib/discover/calendar-month.test.ts` | Create | Unit tests for count buckets, window, agenda order and large fixtures. |
| `app/frontend/src/lib/discover/CalMonth.svelte` | Create | Month grid, desktop text cells, phone poster cells, status markers and legend. |
| `app/frontend/src/lib/discover/CalMonth.test.ts` | Create | Helpers and cell behavior tests used by `CalMonth.svelte`. |
| `app/frontend/src/lib/discover/calendar.ts` | Modify | Add `month` to `CalendarView` and the view address and storage helpers. |
| `app/frontend/src/lib/discover/calendar.test.ts` | Modify | Add Month view helper expectations. |
| `app/frontend/src/lib/discover/calendar-scroll.svelte.ts` | Modify | Accept `month` in `pickView`, stop `follow`, the anchor scroll, the endless loader and the small month fetch in Month, move by month and widen the range. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `CalMonth` and the Month helpers. |
| `app/frontend/src/lib/discover/CalListRows.svelte` | Modify | Add the compact side agenda mode. |
| `app/frontend/src/lib/discover/CalStatus.svelte` | Modify | Add the agenda variant: Download first, then Keep. |
| `app/frontend/src/routes/calendar/+page.svelte` | Modify | Month option and button, month header, render branch, side panel, count card and count bar. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add `discover.calendarMonth.*` and the Month view label keys. |
| `app/frontend/playwright.config.ts` | Modify | Add the `calendarmonth` project with an explicit `testMatch`. |
| `app/tests/discover/calendar-month.spec.ts` | Create | Desktop and phone Month grid, count, legend, agenda, saved view and request count tests. |
| `app/tests/discover/calendar-today.spec.ts` | Modify | The phone step opens the day sheet from the date button of the scrolled bar. |
| `design-system/pages/calendar/README.md` | Modify | Document Month view, count, legend, phone poster cells and view rules. |
| `design-system/pages/calendar/screenshots/` | Modify | Recapture Calendar pictures with Month desktop and phone. |
| `design-system/pictures.json` | Modify | Record the refreshed picture metadata and hashes. |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record the Calendar view state, the derived Month count pattern and the no second request rule. |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify | Record the Month grid, legend and right-to-left layout rules. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `CalendarView` includes `month`, and the address, session and saved account view accept it. Desktop offers Month, Cards and List. A phone has the Month button in the header. | `(npm --prefix app/frontend run test -- calendar-month calendar)` exits 0 with `viewFromAddress('month') === 'month'` and saved view cases. `rg -n "value: 'month'" app/frontend/src/routes/calendar/+page.svelte` prints one line. |
| REQ-002 | The Month grid uses the filtered `shown` entries. A view change to Month makes no extra `/api/v1/calendar` request when the month and the next 3 weeks are loaded, and no endless load starts in Month. | `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` records the request count, switches to Month on the month of today, waits and finds the same count. `rg -n 'api.get' app/frontend/src/lib/discover/CalMonth.svelte` prints no lines. |
| REQ-003 | The count follows the decided buckets: `upcoming` counts as download by itself, `missing` and `notkept` count as waits, `have` is outside both, `getting` shows outside the count and `problem` is outside both with its own line when present. | `calendar-month.test.ts` covers each status and a mix with `problem` and `getting`. `(npm --prefix app/frontend run test -- calendar-month calendar)` exits 0. |
| REQ-004 | Desktop Month shows the count card and the agenda for the next 3 weeks beside the grid. Phone Month shows grid, legend and agenda with no count. When the next 3 weeks hold no date the agenda reads `Nothing in the next 3 weeks`. | The Playwright desktop case finds the count card and agenda beside the grid, with Download before Keep on today's card. The phone case finds legend and agenda, no count and no Keep. |
| REQ-005 | Grid cells, header and legend match `calendar-d` and `cal-month-p` as In Scope lists them. | `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0 with desktop and phone screenshots and checks of six weeks, `1 Dec`, the Today pill, poster cells and both legends. |
| REQ-006 | Desktop List and Cards show the next 3 week count bar with singular and plural words. Phone List and Cards hide it. | The Playwright cases find `5 download by themselves` and `1 waits for your Download` at desktop width and no bar at phone width. |
| REQ-013 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Month works in light and dark, at desktop and phone width, in right-to-left layout, and keeps Kid, personal view and watch-history-off filtering from `shown`. | The Playwright project covers both themes, both widths and right-to-left with `noSidewaysScroll`, and a Kid and a personal-view fixture match the List filter. |
| REQ-008 | A large fixture renders the Month grid and count without an extra request or heavy per-day work. | `calendar-month.test.ts` includes a 2000 entry fixture and exits 0. The Playwright case uses a loaded fixture with no extra request. |
| REQ-011 | Counts follow the count rules of In Scope. | `calendar-month.test.ts` covers two episodes of one show on one day counted once, the `one` and `other` forms and both zero. The Playwright case opens `/calendar?view=list&month=` a month far back and finds no bar. |
| REQ-012 | Crowded cells, icons, keyboard order and accessible names follow In Scope. | The Playwright case draws a day with five titles, finds two and `3 more` on desktop and a count on phone, opens the day by keyboard and reads one full accessible name. |
| REQ-009 | New English lines exist and the design system Calendar docs and code skill update in the same change. | `(go test ./app/backend/cmd/holyarrs)` exits 0, `(node design-system/scripts/check.mjs)` exits 0, and `rg -n 'Month' design-system/pages/calendar/README.md fork/sk-code--holyarrs/references/frontend/state-and-runes.md` finds both files. |
| REQ-010 | The month arrows and Today move the grid and the month name. A month outside the loaded range is loaded and shows its dates. | The Playwright case presses next for the following month, then for a month more than six weeks ahead, finds its fixture date and the request for it, and presses Today to return. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test -- calendar-month calendar)` exits 0.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0 on desktop and phone with no extra calendar request for loaded days.
- **SC-003**: `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/011-f06-calendar-download-status/002-calendar-status-actions/` and `specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/` | High | Reuse `CalStatus` and `CalListRows` from those phases. Do not copy a second status component. |
| Dependency | `specs/002-holyarrs-design-system/011-page-docs-main/` and the capture script from `.../005-capture-screenshots/` | Med | Update the Calendar README, pictures and `pictures.json` in the same change. |
| Risk | The endless loader under the short grid keeps loading until a year ahead | High | Do not draw the sentinel in Month and make `more()` return. Skip the small month fetch too. Assert the request count in Playwright. |
| Risk | Phone grid with a poster in every day is slow on a large library | Med | Draw one poster per day, lazy, from loaded entries, use existing image sizing and test a 2000 entry fixture. |
| Risk | A Kid or personal-view member sees dates in Month that List hides | High | Pass the page `shown` list directly to `CalMonth` and the agenda. Never read raw API entries or a second cache. |
| Risk | Movie gate words are missing before phase 005 | Med | Movie `upcoming` dates use the phase 002 `downloadsWhenReleased` words. Phase 005 replaces them from `gate_driver`. |
| Risk | Upstream Calendar page and view helper edits conflict on repin | Med | Keep grid, count and cell logic in new `calendar-month.ts` and `CalMonth.svelte`. Keep page edits small. After repin re-run all checks and recapture pictures. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which dates do the counts cover? Decision: the next 3 weeks from today, matching the `Next 3 weeks` panel in the concept shot. The same helper feeds the wide List and Cards bar and the Month side panel.
- Does phone Month show the count? Decision: no. Phone Month shows the poster grid, legend and agenda, as the phone screen shows.
- Where does the phone day picker go? Decision: the Month view is the day picker the pictures show, so the header button becomes the Month button. The day sheet stays reachable from the date button of the bar that appears on scrolling.
- How do movie dates read before phase 005? Decision: `Downloads by itself when out`, as `calendar-d` shows for a home release.
- What do members read in the count? Decision: `waits for Download`, without `your`, since they have no Download.
- Do waiting shows count as downloads by themselves? Decision: no. A waiting show has no Library slot and stays outside both count buckets because it needs Add or Ask.
<!-- /ANCHOR:questions -->

---
