---
title: "Tasks: Phase 7: Change date, remove mark and rewatch"
description: "Ordered tasks for the green Watched menu: change date, watched again, removal with Undo, keys, tests and docs."
trigger_phrases:
  - "change watched date tasks"
  - "remove watched mark tasks"
  - "title page rewatch tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: change-watched-date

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel.

Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T015 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the phase 6 files and feature 1's shared plays parts exist (`app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleWatchedSheet.svelte`, `app/frontend/src/lib/mediafiles/plays.svelte.ts`, `app/frontend/src/lib/mediafiles/DateSheet.svelte`). Verify: `test -f app/frontend/src/lib/discover/TitleWatchedButton.svelte && test -f app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && test -f app/frontend/src/lib/mediafiles/DateSheet.svelte && echo ready` prints `ready`.
- [ ] T002 Confirm feature 1's date update route and dependency folders exist (`app/backend/tools/structurecheck/testdata/route-table.txt`, `specs/006-f01-watched-history/007-dates-and-month-api`, `specs/006-f01-watched-history/008-mark-controls-and-sheets`). Verify: `rg -q 'PUT /api/v1/my/plays/\{id\}' app/backend/tools/structurecheck/testdata/route-table.txt && test -d specs/006-f01-watched-history/007-dates-and-month-api && test -d specs/006-f01-watched-history/008-mark-controls-and-sheets && echo ready` prints `ready`.
- [ ] T003 Confirm the baseline title sheet and feature 1 plays helpers exist, no second client or store is added, and target docs exist (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`, `app/frontend/src/lib/mediafiles/plays.ts`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `test -f app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test -f app/frontend/src/lib/mediafiles/plays.ts && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Use feature 1's `updatePlayDate`, `addPlay`, `hidePlay`, `addRewatch`, `removeWatched` and `restoreWatched` and add no `my-plays.ts` client (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`). Verify: `test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && rg -q 'removeWatched' app/frontend/src/lib/discover/TitleWatchedSheet.svelte && rg -q 'restoreWatched' app/frontend/src/lib/discover/TitleWatchedSheet.svelte && echo ok` prints `ok`.
- [ ] T005 Add `Change date` for own and synced plays, movie and show, with `Undo`, the busy, part-saved and 404 cases, and with its tests (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`, `app/frontend/src/lib/discover/TitleWatchedSheet.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0.
- [ ] T006 Open the menu from the green button only for a watched movie or a fully watched show, with tests (`app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleWatchedButton.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedButton.test.ts)` exits 0.
- [ ] T007 Add `Watched again` and `Remove from watched` with the show question and Undo, as a menu on desktop and a sheet on phone (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`). The Undo of `restoreWatched` sends each `import_run_id` back. `Watched again` sends a show in batches and has its own Undo. Verify: `rg -q 'DateSheet' app/frontend/src/lib/discover/TitleWatchedSheet.svelte && rg -q 'titleWatched.again' app/frontend/src/lib/discover/TitleWatchedSheet.svelte && echo ok` prints `ok`.
- [ ] T008 Add the English action, question, toast and error keys (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -q 'discover.titleWatched.changeDate' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.titleWatched.again' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.titleWatched.remove' app/frontend/src/lib/core/i18n/messages/en/discover.json && echo ok` prints `ok`.
- [ ] T009 Extend the title page browser spec with the menu, date change, second watch, removal and Undo on desktop, phone, light, dark and right to left (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -q 'Change date' app/tests/discover/title-page-buttons.spec.ts && rg -q 'Watched again' app/tests/discover/title-page-buttons.spec.ts && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Update the design system title page README, screenshots and `pictures.json` and the code skill recipe in one task when this screen changes (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`, `design-system/pictures.json`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'Watched again' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'Watched again' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && test -f design-system/pictures.json && ls 'design-system/pages/title/[kind]/[tmdb]/screenshots'/*.png >/dev/null && echo ok` prints `ok`.
- [ ] T011 Run the frontend checks, unit tests and web build from the repository root. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo ok` prints `ok`.
- [ ] T012 Run the title page browser project from the repository root (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons) && echo ok` prints `ok`.
- [ ] T014 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Run the structure check, design system check and citation checker after the docs update (`sk-code--holyarrs`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck) && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
- [ ] T016 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The `titlebuttons` browser project, unit tests, `node design-system/scripts/check.mjs` and the structure check pass with the new docs in the same commit
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Dependencies**: `specs/007-f02-title-page-buttons/006-mark-watched-sheet/`, `specs/006-f01-watched-history/005-synced-join-and-dedupe/`, `006-episode-tick/`, `007-dates-and-month-api/`, `008-mark-controls-and-sheets/`, `004-personal-plays-api/`
<!-- /ANCHOR:cross-refs -->

---
