---
title: "Tasks: Waiting shows get Add or Ask, never Search"
description: "Ordered tasks to stop waiting show search requests, add one Add or Ask show page link, and update tests and docs."
trigger_phrases:
  - "waiting shows add ask tasks"
  - "calendar waiting show path tasks"
  - "phase 3 waiting shows add ask checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: waiting-shows-add-ask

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

- [ ] T025 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0.
- [ ] T001 Confirm waiting rows set a TMDB id and leave `TitleID` at zero (`app/backend/internal/discover/calendar_waiting.go`, `app/backend/internal/library/calendar.go`). Verify: `rg -n 'TMDB: id,' app/backend/internal/discover/calendar_waiting.go && rg -n 'TitleID int64' app/backend/internal/library/calendar.go` finds both lines.
- [ ] T002 Confirm the current search paths (`app/frontend/src/lib/discover/calendar.ts`, `CalWindow.svelte`, `app/frontend/src/routes/calendar/+page.svelte`). Verify: `rg -n 'export function canSearch|titles/\$\{x.title_id\}/search|titles/\$\{e.title_id\}/search' app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/CalWindow.svelte app/frontend/src/routes/calendar/+page.svelte` finds three lines.
- [ ] T003 Confirm the phase 002 helper and part exist (`app/frontend/src/lib/discover/calendar-status.ts`, `CalStatus.svelte`, `calendar-status.test.ts`). Verify: `ls app/frontend/src/lib/discover/calendar-status.ts app/frontend/src/lib/discover/CalStatus.svelte app/frontend/src/lib/discover/calendar-status.test.ts | wc -l` prints `3`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add `isWaitingShow` and `waitingAction` to the status helper (`app/frontend/src/lib/discover/calendar-status.ts`). `isWaitingShow` checks an episode with no `title_id` and a `tmdb` id, and `waitingAction` picks Add, Ask or null. Verify: `rg -n 'export function isWaitingShow|export function waitingAction' app/frontend/src/lib/discover/calendar-status.ts | wc -l` prints `2`.
- [ ] T005 Add waiting show unit cases to the status and calendar tests (`app/frontend/src/lib/discover/calendar-status.test.ts`). Cover a waiting row with zero `title_id`, a removed show with a TMDB follow, a manager, an asker, a member without ask and a Kid. Verify: `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0.
- [ ] T006 Guard search helpers against entries without a real title (`app/frontend/src/lib/discover/calendar.ts`). `canSearch` returns false and `missingToSearch` skips the entry. Add the case to `calendar.test.ts`. Verify: `rg -n 'title_id > 0|!e.title_id' app/frontend/src/lib/discover/calendar.ts` prints at least two lines.
- [ ] T007 Show one Add or Ask show page link for a waiting show in the status part (`app/frontend/src/lib/discover/CalStatus.svelte`). The link goes to `to(entryHref(lead))` and never shows Download, Keep or Search. Verify: `rg -n 'waitingAction|entryHref' app/frontend/src/lib/discover/CalStatus.svelte` prints at least two lines.
- [ ] T008 Export the waiting helpers through the module entry (`app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'isWaitingShow|waitingAction' app/frontend/src/lib/discover/index.ts` prints two lines.
- [ ] T009 Exclude waiting rows from Search now in the details sheet and show the single Add or Ask link instead (`app/frontend/src/lib/discover/CalWindow.svelte`). Verify: `rg -n 'canSearch|waitingAction' app/frontend/src/lib/discover/CalWindow.svelte` prints at least two lines.
- [ ] T010 Check that the week batch needs no page edit: `missingInWeek` comes from `missingToSearch` (`app/frontend/src/routes/calendar/+page.svelte`, `calendar.test.ts`). Verify: `rg -n 'missingToSearch\(' app/frontend/src/routes/calendar/+page.svelte` prints one line and `(npm --prefix app/frontend run test -- calendar)` exits 0.
- [ ] T011 Add the Add and Ask English lines (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -q 'discover.calendarStatus.add' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.calendarStatus.ask' app/frontend/src/lib/core/i18n/messages/en/discover.json && echo ok` prints `ok`.
- [ ] T012 Add waiting show browser cases to the status spec (`app/tests/discover/calendar-status.spec.ts`). The cases assert the link names `Add {name}` or `Ask for {name}`, no details window on a link press, no Search button, no `/titles/0/search` request, a `/title/show/<tmdb>` link, and manager, asker, member and Kid views. Verify: `rg -n 'titles/0/search|title/show' app/tests/discover/calendar-status.spec.ts` finds both terms.
- [ ] T013 Update the design system folder and the code skill in the same change for the waiting show state and guard rules (`design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -q 'waiting show' design-system/pages/calendar/README.md && rg -q 'waiting show' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && rg -q 'title 0' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ok` prints `ok`.
- [ ] T026 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the unit tests for the status helper and Calendar (`app/frontend/src/lib/discover/calendar-status.test.ts`, `calendar.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0.
- [ ] T015 Run Svelte checks and lint (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0.
- [ ] T016 Build the web app (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T017 Run the Calendar status browser project (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0.
- [ ] T018 Run the Calendar Today browser project (`app/tests/discover/calendar-today.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=calendartoday)` exits 0.
- [ ] T019 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T020 Run the Go discover tests and banned-word test (`app/backend/internal/discover/calendar_waiting_test.go`, `app/backend/cmd/holyarrs/words_test.go`). Verify: `(go test ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` exits 0.
- [ ] T024 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T022 Check the citations of the code skill (`fork/sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T023 Confirm no filler text remains in the phase files (`specs/011-f06-calendar-download-status/003-waiting-shows-add-ask`). Verify: `rg -n 'TBD|TODO' specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/spec.md specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/plan.md specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/tasks.md` prints no lines.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Waiting shows send no `/titles/0/search` request and show one Add or Ask link to `/title/show/<tmdb>` while protected views show only words.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../002-calendar-status-actions/spec.md`
- **Successor phase**: See `../004-month-view-count/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
