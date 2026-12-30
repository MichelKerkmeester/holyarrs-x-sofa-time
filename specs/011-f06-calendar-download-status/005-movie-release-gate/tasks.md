---
title: "Tasks: Movie release gate fields and words"
description: "Ordered build tasks for the movie release gate fields and localized Calendar words phase, each with a file and a Verify command."
trigger_phrases:
  - "movie release gate calendar tasks"
  - "calendar gate words tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Movie release gate fields and words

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`.

**Variables**: `S` is `specs/011-f06-calendar-download-status/005-movie-release-gate`. Verify commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T030 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0.
- [ ] T001 Confirm the phase 2 and phase 4 files exist (`app/frontend/src/lib/discover/calendar-status.ts`). Verify: `ls app/frontend/src/lib/discover/calendar-status.ts app/frontend/src/lib/discover/CalStatus.svelte app/frontend/src/lib/discover/CalMonth.svelte` prints those three paths.
- [ ] T002 Confirm the five Calendar gate JSON key names are already in the structure snapshot (`app/backend/tools/structurecheck/testdata/json-keys.txt`). Verify: `rg -n '^(gate_driver|gate_delay_days|gate_open|gate_opens_at|release_gate)$' app/backend/tools/structurecheck/testdata/json-keys.txt` prints five numbered lines.
- [ ] T003 Read the current Calendar entry struct and movie entry loop (`app/backend/internal/library/calendar.go`). Verify: `rg -n 'type CalendarEntry struct|e := CalendarEntry\{TitleID: ti.ID' app/backend/internal/library/calendar.go` prints two lines at lines 18 and 255.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the five gate fields to `CalendarEntry` and fill them from `mediafiles.Title` for movie dates in `library.Calendar`, with no `gate_reason` (`app/backend/internal/library/calendar.go`). Verify: `(go test ./app/backend/internal/library -run TestCalendarMovieDetails)` prints `ok`.
- [ ] T005 Add gate tests for each gate driver, `gate_open` before and after `gate_opens_at`, no `gate_reason` key in the Calendar answer, and a removed movie (`app/backend/internal/library/calendar_gate_test.go`). Verify: `(go test ./app/backend/internal/library -run TestCalendarMovieGate)` prints `ok`.
- [ ] T006 Extend movie date assertions with the five gate fields (`app/backend/internal/library/calendar_movie_dates_test.go`). Verify: `(go test ./app/backend/internal/library -run TestCalendarMovieDetails)` prints `ok`.
- [ ] T007 Add `gate_delay_days`, `gate_driver`, `gate_open`, `gate_opens_at` and `release_gate` to the `CalendarEntry` schema, with no `gate_reason` (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` prints `ok`.
- [ ] T008 Add the five optional gate fields to the `CalendarEntry` interface, with no `gate_reason` (`app/frontend/src/lib/core/types-system.ts`). Verify: `rg -n 'release_gate|gate_delay_days|gate_driver|gate_opens_at|gate_open' app/frontend/src/lib/core/types-system.ts` prints five lines.
- [ ] T009 Add the six `discover.calendar.gate*` English message keys and the three delay keys (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -n '"discover.calendar.gate(Announced|Cinema|Digital|Physical|CinemaPlus90|None)":' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints six lines and `rg -n 'discover.calendar.gate(Cinema|Home|CinemaPlus90)Delay' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints at least three lines.
- [ ] T010 Export the movie date kind check from `calendar.ts` for the status helper (`app/frontend/src/lib/discover/calendar.ts`). Verify: `rg -n 'isMovie' app/frontend/src/lib/discover/calendar.ts` prints the movie kind check line.
- [ ] T011 Add the `gate_driver` to message-key map and `gateWord` helper to the Calendar status module (`app/frontend/src/lib/discover/calendar-status.ts`). Verify: `rg -n 'gateWord|gateAnnounced' app/frontend/src/lib/discover/calendar-status.ts` prints at least two lines.
- [ ] T012 Add Vitest cases for all six drivers, a delay of 14 days, a home release row, a closed gate after the date with its Download and count (REQ-007), an unknown driver, a non-movie row and a `gate_reason` absence check (`app/frontend/src/lib/discover/calendar-status.test.ts`). Verify: `(npm --prefix app/frontend run test -- calendar-status calendar)` prints passing tests for `calendar-status.test.ts`.
- [ ] T013 Render the localized gate sentence for upcoming movie dates in the shared status part (`app/frontend/src/lib/discover/CalStatus.svelte`). Verify: `rg -n 'gateWord' app/frontend/src/lib/discover/CalStatus.svelte` prints a line.
- [ ] T014 Check that List rows and the Month agenda show the gate words through the status part (`app/frontend/src/lib/discover/CalListRows.svelte`). Verify: `rg -n 'CalStatus' app/frontend/src/lib/discover/CalListRows.svelte` prints at least two lines.
- [ ] T015 Show the gate words on Cards tiles (`app/frontend/src/lib/discover/CalTile.svelte`). Verify: `rg -n 'CalStatus' app/frontend/src/lib/discover/CalTile.svelte` prints a line.
- [ ] T016 Show the gate words in the details sheet and keep `gate_reason` out of the sheet (`app/frontend/src/lib/discover/CalWindow.svelte`). Verify: `rg -n 'gateWord' app/frontend/src/lib/discover/CalWindow.svelte` prints a line.
- [ ] T017 Put the gate words in the accessible name of a movie cell in Month, whose visible words stay `At home` with the icon (`app/frontend/src/lib/discover/CalMonth.svelte`). Verify: `rg -n 'gateWord' app/frontend/src/lib/discover/CalMonth.svelte` prints a line.
- [ ] T018 Add Playwright cases for the six gate drivers, visible gate words, no `gate_reason` in the API answer or page and role rules in List and Cards (`app/tests/discover/calendar-status.spec.ts`). Verify: `rg -n 'gate_driver|gate_reason' app/tests/discover/calendar-status.spec.ts` prints at least two lines.
- [ ] T019 Add Playwright cases for gate words in the Month agenda and cell names, with no `gate_reason` text (`app/tests/discover/calendar-month.spec.ts`). Verify: `rg -n 'gate_driver|gate_reason' app/tests/discover/calendar-month.spec.ts` prints at least two lines.
- [ ] T020 Update the Calendar design-system page, screenshots and pictures manifest and the code skill references for gate fields and words (`design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T032 Show the movie release gate (`gate_driver` and the date) on a movie date of `holyarrs-cli calendar`, and let its test know the five fields (shared decision 136) (`fork/holyarrs-cli/cmd_calendar.go`, `fork/holyarrs-cli/activity_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run TestCalendar)` prints `ok`.
- [ ] T031 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T021 Run the Go tests for the library, Calendar module and command checks. Verify: `(go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` prints `ok` for every package.
- [ ] T022 Run the structure checks with the build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T023 Build the web app and run the Calendar unit tests. Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 and prints passing tests.
- [ ] T024 Run the frontend type check and lint. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0 with no errors.
- [ ] T025 Run the Calendar browser projects. Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus && npm --prefix app/frontend run e2e -- --project=calendarmonth && npm --prefix app/frontend run e2e -- --project=calendartoday)` prints all tests passed.
- [ ] T026 Run the phone audit. Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` prints all tests passed.
- [ ] T029 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T027 Run the design-system check and the citation checker. Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T028 Confirm the Calendar API answer and no Calendar source file carries `gate_reason`. The title page keeps its own. Verify: `! rg -n 'GateReason|gate_reason' app/backend/internal/library/calendar.go app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/calendar-status.ts app/frontend/src/lib/discover/CalStatus.svelte app/frontend/src/lib/discover/CalListRows.svelte app/frontend/src/lib/discover/CalTile.svelte app/frontend/src/lib/discover/ComingSoon.svelte app/frontend/src/lib/discover/CalWindow.svelte app/frontend/src/lib/discover/CalMonth.svelte` exits 0 with no output.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` passes and each gate driver sentence renders in List, Cards, the Month agenda and the details sheet.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
