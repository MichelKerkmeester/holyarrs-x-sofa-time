---
title: "Tasks: Phase 11: aired-count-home-calendar"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "aired count home calendar tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: aired-count-home-calendar

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Run Verify lines from the root of the repository. `B` is `app/backend/internal`, `W` is `app/frontend/src`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T015 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm phase 010 (`W/lib/mediafiles/library-state.ts`). Verify: `rg -q 'airedInLibrary' app/frontend/src/lib/mediafiles/library-state.ts && echo ready` prints `ready`.
- [ ] T002 Confirm the old-app pin tests pass before any change (`B/arrapi`). Verify: `(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged')` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the home count and its tests (`B/discover/home_aired.go`, `home_aired_test.go`). Verify: `(go test ./app/backend/internal/discover -run 'TestHomeAired')` exits 0.
- [ ] T004 Add the two home fields and the call (`B/discover/home.go`). Verify: `(go test ./app/backend/internal/discover -run 'TestHome')` exits 0.
- [ ] T005 [P] Add the two calendar fields (`B/library/calendar.go`, `calendar_season_counts_test.go`). Verify: `(go test ./app/backend/internal/library -run 'TestSeasonCounts')` exits 0.
- [ ] T006 [P] Add the fields to the AI list (`B/ai/tools_lists.go`, `tools_lists_test.go`). Verify: `(go test ./app/backend/internal/ai -run 'TestListTools')` exits 0.
- [ ] T007 Show the aired tile (`W/routes/(home)/home.ts`, `home.test.ts`, `messages/en/home.json`). Verify: `(npm --prefix app/frontend run test -- 'src/routes/(home)/home.test.ts')` exits 0.
- [ ] T008 Show the calendar words (`W/lib/core/types-system.ts`, `lib/discover/calendar-captions.ts`, `calendar-captions.test.ts`, `messages/en/discover.json`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/calendar-captions.test.ts)` exits 0.
- [ ] T009 [P] Count complete seasons by aired files (`W/lib/requests/RequestWindow.svelte`, `ask-parts.ts`, `ask-parts.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/ask-parts.test.ts)` exits 0.
- [ ] T010 [P] Change the season tools line (`W/lib/shows/SeasonToolsSheet.svelte`, `messages/en/shows.json`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T017 Show `season_aired` and `season_aired_have` in the `calendar` command where they help and make its test know them (`fork/holyarrs-cli/cmd_calendar.go`, `fork/holyarrs-cli/activity_test.go`, `sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `(cd fork/holyarrs-cli && go test ./... -run 'TestCalendar' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Update the Home and Calendar page docs, pictures and the recipe (`design-system/pages/home`, `pages/calendar`, `design-system/pictures.json`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -qi 'aired' design-system/pages/home/README.md design-system/pages/calendar/README.md && echo ok` prints `ok`.
- [ ] T012 Run the design system `Refresh step` of `002/maintenance-release-gate` once (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Run all server and web checks. Verify: `(make test && go test -tags structure ./app/backend/tools/structurecheck && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo ok` prints `ok`.
- [ ] T014 Run the home browser project and the old-app tests again (`app/tests/whole-app/home.spec.ts`, `B/arrapi`). Verify: `(npm --prefix app/frontend run e2e -- --project=home && go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged') && echo ok` prints `ok`.
- [ ] T016 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.

Rollback for every task: `git revert <phase commit>`, as `plan.md` section 7 says.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---



