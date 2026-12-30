---
title: "Tasks: Phase 3: your-month-screen"
description: "Ordered tasks for the Viewing activity screen, from the state and grid part to registrations, tests, design system docs and code skill updates."
trigger_phrases:
  - "your month screen tasks"
  - "month grid page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: your-month-screen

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

**Task Format**: `T###`, optional `P`, description, `(file path)` and `Verify: <command>` with its expected output. This phase declares no Watch Set, so no commit tag is appended to a task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T032 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the month route exists (`app/backend/internal/mediaservers/routes_month.go`). Verify: `rg -n 'GET /api/v1/my/month' app/backend/internal/mediaservers/routes_month.go` prints two lines, the month and the day route. Rollback: none, it only reads.
- [ ] T002 Confirm the profile page and settings route exist (`app/frontend/src/lib/profile/ProfileView.svelte`). Verify: `test -f app/frontend/src/lib/profile/ProfileView.svelte && rg -q 'PUT /api/v1/my/profile-settings' app/backend/internal/mediafiles && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write types, state and month math (`app/frontend/src/lib/mediaservers/month.svelte.ts`). Verify: `rg -n 'export function monthGrid|export async function loadMonth' app/frontend/src/lib/mediaservers/month.svelte.ts` prints two lines.
- [ ] T004 Write the grid with counts, dots, three strengths, today and days to come (`app/frontend/src/lib/mediaservers/MonthGrid.svelte`). Verify: `rg -n 'color-mix|data-level|aria-label' app/frontend/src/lib/mediaservers/MonthGrid.svelte` prints at least three lines.
- [ ] T005 Write the block with panel, note and states, and the page with the trail (`ViewingActivity.svelte`, `app/frontend/src/routes/profile/viewing/+page.svelte`). Verify: `rg -n 'setTopCrumbs' app/frontend/src/routes/profile/viewing/+page.svelte` prints a line.
- [ ] T028 Add the day types, `loadDay` and `moveDay` (`app/frontend/src/lib/mediaservers/month.svelte.ts`). Verify: `rg -n 'export function moveDay|export async function loadDay' app/frontend/src/lib/mediaservers/month.svelte.ts` prints two lines. Rollback: remove the day code.
- [ ] T029 Make each tile a button with one tab stop and the day keys (`app/frontend/src/lib/mediaservers/MonthGrid.svelte`). Verify: `rg -n 'role="grid"|moveDay|aria-disabled|onday' app/frontend/src/lib/mediaservers/MonthGrid.svelte` prints at least four lines. Rollback: revert the file.
- [ ] T030 Write the day view with its rows, links, caps and states and mount it in the block (`app/frontend/src/lib/mediaservers/DayPlays.svelte`, `ViewingActivity.svelte`). Verify: `rg -n 'Sheet|detailPath|day\.empty|day\.noDate' app/frontend/src/lib/mediaservers/DayPlays.svelte` prints at least four lines, and `rg -n '<DayPlays' app/frontend/src/lib/mediaservers/ViewingActivity.svelte` prints one line. Rollback: delete `DayPlays.svelte` and its use.
- [ ] T025 Write the visibility read, write, menu and chip (`visibility.svelte.ts`, `app/frontend/src/lib/mediaservers/VisibleTo.svelte`). Verify: `rg -n 'my/profile-settings' app/frontend/src/lib/mediaservers/visibility.svelte.ts` prints a line.
- [ ] T026 Keep the month in the address and add the states table and the day labels (`ViewingActivity.svelte`, `app/frontend/src/lib/mediaservers/MonthGrid.svelte`). Verify: `rg -n 'replaceState' app/frontend/src/lib/mediaservers/ViewingActivity.svelte app/frontend/src/routes/profile/viewing/+page.svelte` prints a line, and `rg -n 'dayEmpty|dayAhead' app/frontend/src/lib/mediaservers/MonthGrid.svelte` prints two lines.
- [ ] T006 Export the parts (`app/frontend/src/lib/mediaservers/index.ts`). Verify: `rg -n 'ViewingActivity' app/frontend/src/lib/mediaservers/index.ts` prints one line.
- [ ] T007 Add the English keys (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`). Verify: `rg -c '"mediaservers\.month\.' app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` prints 40 or more.
- [ ] T008 Add the screen owner (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T009 Put the compact block and the link on the profile (`app/frontend/src/lib/profile/ProfileView.svelte`). Verify: `rg -n 'ViewingActivity|/profile/viewing' app/frontend/src/lib/profile/ProfileView.svelte` prints at least two lines.
- [ ] T011 Add the `month` Playwright project (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'month'" app/frontend/playwright.config.ts` prints one line.
- [ ] T012 Add the page to the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "'/profile/viewing'" app/tests/whole-app/phone-audit.spec.ts` prints one line.
- [ ] T013 Write the unit tests (`app/frontend/src/lib/mediaservers/month.test.ts`). Cover `moveDay` over week, month and year edges and right to left. Verify: `rg -n 'monthGrid|intensityLevel|moveDay' app/frontend/src/lib/mediaservers/month.test.ts` prints lines for all three.
- [ ] T014 Write the browser tests named in the plan, also: a settings change between read and save, a failed save, a failed settings read, no month request on desktop `/profile`, the day labels, Back after three arrow presses, and the day view cases of REQ-013 to REQ-017 (`app/tests/mediaservers/month.spec.ts`). Verify: `rg -n 'test\(' app/tests/mediaservers/month.spec.ts` prints one line per case.
- [ ] T015 Write the design system page and pictures, and add what the page teaches to the general recipe and references of the code skill (`design-system/pages/viewing-activity/README.md`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0, and `rg -l 'profile/viewing' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md fork/sk-code--holyarrs/references/frontend/routes-and-guards.md | wc -l | tr -d ' '` prints `2`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T031 Run the day view browser cases, whose names begin with `day view` (`app/tests/mediaservers/month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=month --grep "day view")` exits 0 and runs at least 8 cases. Rollback: none.
- [ ] T016 Run the frontend unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run test)` exits 0 and prints the passed test files including `src/lib/mediaservers/month.test.ts`.
- [ ] T017 Run Svelte and TypeScript checks (`app/frontend`). Verify: `(npm --prefix app/frontend run check)` exits 0 with no warnings.
- [ ] T018 Run the frontend linter (`app/frontend`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T019 Build the web app and run the word check (`app/frontend`). Verify: `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- [ ] T020 Run the month browser tests (`app/tests/mediaservers/month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=month)` exits 0.
- [ ] T021 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T027 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T022 Check the design system folder (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 Run the skill citation and wording check (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- [ ] T024 Check the new labels for banned words (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`). Verify: `rg -n '"mediaservers\.month\.[^"]*": ".*(Monitored|Activity|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Collections|Series)' app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` exits 1 and prints no lines.
- [ ] T033 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
