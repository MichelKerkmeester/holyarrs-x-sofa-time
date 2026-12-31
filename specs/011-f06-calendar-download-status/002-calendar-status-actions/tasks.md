---
title: "Tasks: Visible calendar words and safe actions"
description: "Ordered tasks to add visible calendar status words, safe Download and Keep actions, tests, design system docs and code skill updates."
trigger_phrases:
  - "visible calendar words tasks"
  - "calendar download keep tasks"
  - "phase 2 calendar status actions checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: calendar-status-actions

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

**Variables**: `S` is `sk-code--holyarrs`.

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T032 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0.
- [ ] T001 Confirm the Calendar source and read the three keep routes first (`app/frontend/src/lib/discover/calendar.ts`, `app/backend/internal/shows/routes_episodes.go`, `internal/music/routes_library.go`, `internal/library/edit.go`). Verify: `rg -n 'PUT /api/v1/(episodes|albums)/\{id\}' app/backend/internal/shows/routes_episodes.go app/backend/internal/music/routes_library.go` prints two lines.
- [ ] T002 Confirm shared parts and the English message file exist (`app/frontend/src/lib/ui/Button.svelte`, `Icon.svelte`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `ls app/frontend/src/lib/ui/Button.svelte app/frontend/src/lib/ui/Icon.svelte app/frontend/src/lib/core/i18n/messages/en/discover.json | wc -l` prints `3`.
- [ ] T003 Confirm the design system and code skill folders exist (`design-system/scripts/check.mjs`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `test -f design-system/scripts/check.mjs && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the pure status and action helper (`app/frontend/src/lib/discover/calendar-status.ts`). It exports `entryStatus`, `statusKey`, `statusWord`, `actionEntries`, `keepEntries`, `canManageCalendar`, the short episode code and action label helpers. Verify: `rg -n 'export function statusKey|export function statusWord|export function actionEntries|export function keepEntries|export function canManageCalendar' app/frontend/src/lib/discover/calendar-status.ts | wc -l` prints `5`.
- [ ] T005 Add unit tests for every dot, `searching`, a mixed group, waiting word, group label, the keep route of each kind and manager, member and Kid eligibility (`app/frontend/src/lib/discover/calendar-status.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-status)` exits 0.
- [ ] T006 Create the discover-local visible status and action part (`app/frontend/src/lib/discover/CalStatus.svelte`). It uses `Button` and `Icon`, sends search and keep requests only when allowed, uses the episode, album or title route by kind, calls `onchanged` after Keep and has `data-testid="cal-status-line"` (`cal-status` is taken by the details sheet). Verify: `rg -q 'data-testid="cal-status-line"' app/frontend/src/lib/discover/CalStatus.svelte && rg -q '/episodes/' app/frontend/src/lib/discover/CalStatus.svelte && rg -q '/albums/' app/frontend/src/lib/discover/CalStatus.svelte && echo ok` prints `ok`.
- [ ] T029 After the episode Keep calls, read the title and send the title `PUT` only when no version is kept (`app/frontend/src/lib/discover/CalStatus.svelte`, `app/tests/discover/calendar-status.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 with the two REQ-012 cases.
- [ ] T030 Busy, focus, overlay and failure behaviour of the two buttons (`app/frontend/src/lib/discover/CalStatus.svelte`, `CalListRows.svelte`, `CalTile.svelte`, `calendar-status.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 with the REQ-013 cases.
- [ ] T028 Show the download percentage on a getting date (`app/frontend/src/lib/discover/calendar-progress.svelte.ts`, `calendar-status.ts`, `CalStatus.svelte`, `CalWindow.svelte`, `app/frontend/src/routes/calendar/+page.svelte`, `messages/en/discover.json`, `calendar-status.test.ts`). Add `downloadProgress`, read the rows only while a date is getting, and cover movie, episode, album and no match. Verify: `rg -n 'downloads/view' app/frontend/src/lib/discover/calendar-progress.svelte.ts` prints one line and `(npm --prefix app/frontend run test -- calendar-status)` exits 0.
- [ ] T007 Record the status contract in the main helper and caption files (`app/frontend/src/lib/discover/calendar.ts`, `calendar-captions.ts`). Verify: `rg -n 'calendar-status' app/frontend/src/lib/discover/calendar.ts && rg -n 'status line' app/frontend/src/lib/discover/calendar-captions.ts` finds both files.
- [ ] T008 Draw List rows as `cal-list-d` and `calendar-p1`: day headings, no month dividers, poster thumbnail, second line, `CalStatus`, today tint, no Keep on phones, matching placeholder height (`app/frontend/src/lib/discover/CalListRows.svelte`, `CalThumb.svelte`). Verify: `rg -n 'CalStatus' app/frontend/src/lib/discover/CalListRows.svelte` prints at least two lines.
- [ ] T009 Draw Cards as `cal-cards-d` and `calendar-p2`: poster tiles in day columns, `CalStatus` after the caption button (never inside it), no Keep, `Will download` on phones, and placeholders of the new tile size (`app/frontend/src/lib/discover/CalTile.svelte`, `ComingSoon.svelte`, `calendar-scroll.svelte.ts`). Verify: `rg -n 'CalStatus' app/frontend/src/lib/discover/CalTile.svelte` prints at least two lines and `rg -n 'aspect-ratio: 16 / 9' app/frontend/src/lib/discover/ComingSoon.svelte` prints no lines.
- [ ] T010 Use the shared status words in the details sheet (`app/frontend/src/lib/discover/CalWindow.svelte`). Verify: `rg -n 'calendar-status' app/frontend/src/lib/discover/CalWindow.svelte` prints one line.
- [ ] T011 Export the new component and helpers through the module entry (`app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'CalStatus|calendar-status' app/frontend/src/lib/discover/index.ts` prints at least one line.
- [ ] T012 Draw the desktop and phone header of the pictures, keep the HolyArrs extras in the second row on wide screens, use the shared manager rule and pass `load` as `onchanged` (`app/frontend/src/routes/calendar/+page.svelte`). Verify: `rg -n 'canManageCalendar' app/frontend/src/routes/calendar/+page.svelte` prints at least two lines and `rg -n 'cal-today-head' app/frontend/src/routes/calendar/+page.svelte` prints one line.
- [ ] T013 Add the `discover.calendarStatus.*` English lines (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -q 'discover.calendarStatus.keepUpToDate' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.calendarStatus.notInLibrary' app/frontend/src/lib/core/i18n/messages/en/discover.json && echo ok` prints `ok`.
- [ ] T014 Add the `calendarstatus` Playwright project with an explicit `testMatch` (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'calendarstatus'" app/frontend/playwright.config.ts` prints one line.
- [ ] T015 Create the desktop and phone Calendar status spec (`app/tests/discover/calendar-status.spec.ts`) with manager, member, Kid, List and Cards cases, the layout points of REQ-009 and a kept show with a not kept season. Change the phone step of `app/tests/downloads/history.spec.ts` (the `List` radio in its phone width test) to use the `Show as a list` button. Verify: `test -f app/tests/discover/calendar-status.spec.ts && echo present` prints `present`.
- [ ] T016 Update the design system folder and the code skill in the same change for the new layout, status words, action row and quiet Keep rule (`design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`, `add-messages.md`, `sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -q 'CalStatus' design-system/pages/calendar/README.md && rg -q 'CalStatus' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -q 'Keep up to date' design-system/guides/controls.md && echo ok` prints `ok`.
- [ ] T033 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T017 Run the unit tests for the status helper and Calendar (`app/frontend/src/lib/discover/calendar-status.test.ts`, `calendar.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0.
- [ ] T018 Run Svelte type checks and lint (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0.
- [ ] T019 Build the web app (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T020 Run the new Calendar status browser project (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0.
- [ ] T021 Run the existing Calendar Today project (`app/tests/discover/calendar-today.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendartoday)` exits 0.
- [ ] T022 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T023 Run the Go banned-word and OpenAPI checks (`app/backend/cmd/holyarrs/words_test.go`). Verify: `(go test ./app/backend/cmd/holyarrs)` exits 0.
- [ ] T031 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T024 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T025 Check the citations of the code skill (`sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T026 Confirm no filler text remains in the phase files (`specs/011-f06-calendar-download-status/002-calendar-status-actions`). Verify: `rg -n 'TBD|TODO' specs/011-f06-calendar-download-status/002-calendar-status-actions/spec.md specs/011-f06-calendar-download-status/002-calendar-status-actions/plan.md specs/011-f06-calendar-download-status/002-calendar-status-actions/tasks.md` prints no lines.
- [ ] T027 Run the other browser specs that use Calendar test ids (`app/tests/downloads/history.spec.ts`, `shows/show-organise.spec.ts`, `music/music-organise.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=history --project=showorganise --project=musicorganise)` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] List, Cards and the header match the four pictures with visible status words, manager-only Download and a quiet Keep on desktop List rows, and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../001-research-calendar-download-status/spec.md`
- **Successor phase**: See `../003-waiting-shows-add-ask/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
