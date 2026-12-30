---
title: "Tasks: Month view, agenda and count"
description: "Ordered tasks to add the Month view, phone poster cells, legend, next 3 week count and agenda, tests, design system docs and code skill updates."
trigger_phrases:
  - "month view count tasks"
  - "calendar month grid tasks"
  - "phase 4 month view count checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: month-view-count

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Variables**: `S` is `fork/sk-code--holyarrs`.

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T033 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0.
- [ ] T001 Confirm the existing grid and view helpers (`app/frontend/src/lib/discover/calendar.ts`). Verify: `rg -n 'export function monthRange|export function monthGrid|export function dayMarks|export type CalendarView' app/frontend/src/lib/discover/calendar.ts` prints four lines.
- [ ] T002 Confirm the existing view controls and render branch (`app/frontend/src/routes/calendar/+page.svelte`). Verify: `rg -n 'cardsOrList|value: .cards.|value: .list.|if view === .cards.' app/frontend/src/routes/calendar/+page.svelte` finds four lines.
- [ ] T003 Confirm the phase 002 and 003 status parts and tests exist (`app/frontend/src/lib/discover/CalStatus.svelte`, `calendar-status.ts`). Verify: `test -f app/frontend/src/lib/discover/CalStatus.svelte && test -f app/frontend/src/lib/discover/calendar-status.ts && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the Month helper file (`app/frontend/src/lib/discover/calendar-month.ts`). It exports `nextThreeWeeks`, `calendarCounts`, `monthAgenda`, `monthWeeks`, `monthNeeds`, `cellMarks` and `cellPoster` with no API calls. Verify: `rg -n 'export function nextThreeWeeks|export function calendarCounts|export function monthAgenda|export function monthWeeks|export function monthNeeds|export function cellMarks|export function cellPoster' app/frontend/src/lib/discover/calendar-month.ts | wc -l` prints `7`.
- [ ] T005 Add unit tests for count buckets, rows counted once, the 21 day window, agenda order, six weeks for December 2026 reaching 10 January, the days a month needs, waiting shows outside the buckets and a 2000 entry fixture (`app/frontend/src/lib/discover/calendar-month.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-month)` exits 0.
- [ ] T006 Create the Month grid component (`app/frontend/src/lib/discover/CalMonth.svelte`) as `calendar-d` and `cal-month-p`: `monthWeeks`, desktop text cells, phone poster cells, Today pill, both legends, no API client and no `data-day`. Verify: `rg -n 'monthWeeks|data-testid="cal-month-grid"|data-testid="cal-month-legend"' app/frontend/src/lib/discover/CalMonth.svelte` finds all three and `rg -n 'api\.get|fetch\(|data-day' app/frontend/src/lib/discover/CalMonth.svelte` prints no lines.
- [ ] T007 Add component helper tests for cells and poster choice (`app/frontend/src/lib/discover/CalMonth.test.ts`). Verify: `test -f app/frontend/src/lib/discover/CalMonth.test.ts && (npm --prefix app/frontend run test -- CalMonth)` exits 0.
- [ ] T008 Add `month` to `CalendarView` and the view address and storage helpers (`app/frontend/src/lib/discover/calendar.ts`). `viewFromAddress`, `readView` and `saveView` accept it and `startView` still defaults to `cards`. Verify: `rg -n "month'" app/frontend/src/lib/discover/calendar.ts` prints at least four lines.
- [ ] T009 Update the view helper tests for `month` (`app/frontend/src/lib/discover/calendar.test.ts`). Add cases for `viewFromAddress('month')`, `readView` with saved `month` and `startView`. Verify: `(npm --prefix app/frontend run test -- calendar)` exits 0.
- [ ] T010 Update the Calendar scroll state for Month (`app/frontend/src/lib/discover/calendar-scroll.svelte.ts`). `pickView` accepts `month`; `follow`, `checkToday`, `atToday`, `more` and the small month fetch return early in Month; `pickMonthView` moves by month and widens `start` or `end`; Today sets the month of today. Verify: `rg -n 'pickMonthView|monthNeeds' app/frontend/src/lib/discover/calendar-scroll.svelte.ts` prints at least two lines.
- [ ] T011 Export `CalMonth` and the Month helpers through the module entry (`app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'CalMonth|calendar-month' app/frontend/src/lib/discover/index.ts` finds both names.
- [ ] T012 Add the `side` agenda layout to List rows and the `agenda` variant of the status part (`app/frontend/src/lib/discover/CalListRows.svelte`, `CalStatus.svelte`). Verify: `rg -n 'side' app/frontend/src/lib/discover/CalListRows.svelte` prints at least two lines and `rg -n 'agenda' app/frontend/src/lib/discover/CalStatus.svelte` prints at least one line.
- [ ] T013 Add the Month choice, the phone Month button in place of the day picker button, the month header with arrows and Today, and the render branch without the endless sentinel (`app/frontend/src/routes/calendar/+page.svelte`). Verify: `rg -n "value: 'month'" app/frontend/src/routes/calendar/+page.svelte` prints one line and `rg -n 'cal-month-button' app/frontend/src/routes/calendar/+page.svelte` prints one line.
- [ ] T014 Add the wide Month layout with the count card and side agenda, and the phone stacked grid, legend and agenda (`app/frontend/src/routes/calendar/+page.svelte`). Both use `shown` and `calendarCounts(shown, todayKey)` and `monthAgenda(shown, todayKey)`. Verify: `rg -n 'calendarCounts|monthAgenda|CalMonth' app/frontend/src/routes/calendar/+page.svelte` finds all three names.
- [ ] T015 Add the wide List and Cards count bar (`data-testid="cal-count-bar"`) and hide it on phone (`app/frontend/src/routes/calendar/+page.svelte`, `app/frontend/src/lib/discover/CalListRows.svelte`). Verify: `rg -n 'cal-count-bar' app/frontend/src/routes/calendar/+page.svelte` prints at least one line.
- [ ] T030 Hide the count bar when both numbers are 0 or the next 3 weeks are not all loaded (`app/frontend/src/routes/calendar/+page.svelte`, `calendar-month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0 with the REQ-011 cases.
- [ ] T031 Crowded days, the icon of every status, button names, the live month name and disabled arrows (`app/frontend/src/lib/discover/CalMonth.svelte`, `calendar-month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0 with the REQ-012 cases.
- [ ] T016 Add the Month and count English lines (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -q 'discover.calendar.month' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.calendarMonth.nextThreeWeeks' app/frontend/src/lib/core/i18n/messages/en/discover.json && echo ok` prints `ok`.
- [ ] T017 Add the `calendarmonth` Playwright project with an explicit `testMatch` (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'calendarmonth'" app/frontend/playwright.config.ts` prints one line.
- [ ] T018 Create the desktop and phone Month browser spec (`app/tests/discover/calendar-month.spec.ts`). Cover no extra `/api/v1/calendar` request for loaded days, month arrows and Today, a month beyond six weeks, count buckets, legend, poster cells, side and stacked agenda, saved view, no phone count, light and dark, right to left and filter parity. Change the phone step of `calendar-today.spec.ts` to open the day sheet from the date button of the scrolled bar. Verify: `test -f app/tests/discover/calendar-month.spec.ts && echo present` prints `present`.
- [ ] T019 Update the design system folder and the code skill in the same change for the Month screen, count, legend and view rules (`design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -q 'Month' design-system/pages/calendar/README.md && rg -q 'Month' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && rg -q 'Month' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && echo ok` prints `ok`.
- [ ] T034 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T020 Run the unit tests for Month and Calendar helpers (`app/frontend/src/lib/discover/calendar-month.test.ts`, `calendar.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-month calendar)` exits 0.
- [ ] T021 Run Svelte checks and lint (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0.
- [ ] T022 Build the web app (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T023 Run the Month browser project (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0.
- [ ] T024 Run the existing Calendar Today browser project (`app/tests/discover/calendar-today.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendartoday --project=history)` exits 0.
- [ ] T025 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T026 Run the Go banned-word test and structure check (`app/backend/cmd/holyarrs/words_test.go`, `app/backend/tools/structurecheck`). Verify: `(go test ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T032 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T027 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T028 Check the citations of the code skill (`fork/sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T029 Confirm no filler text remains in the phase files (`specs/011-f06-calendar-download-status/004-month-view-count`). Verify: `rg -n 'TBD|TODO' specs/011-f06-calendar-download-status/004-month-view-count/spec.md specs/011-f06-calendar-download-status/004-month-view-count/plan.md specs/011-f06-calendar-download-status/004-month-view-count/tasks.md` prints no lines.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Month, its pager, count, legend and agenda match `calendar-d` and `cal-month-p`, loaded days cause no second request, and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../003-waiting-shows-add-ask/spec.md`
- **Successor phase**: See `../005-movie-release-gate/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
