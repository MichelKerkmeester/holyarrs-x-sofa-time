---
title: "Tasks: Phase 6: full-guided-page"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "full guided page tasks"
  - "import history page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: full-guided-page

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked P may run beside other tasks. A task marked B waits on a named dependency. When `spec.md` declares a Watch Set, a completed task also names the commit and digest used for verification.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T020 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0.
- [ ] T001 Confirm the Phase 3 page and message file exist (`app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `test -f app/frontend/src/routes/settings/import-history/+page.svelte && test -f app/frontend/src/lib/historyimport/historyimport.ts && test -f app/frontend/src/lib/core/i18n/messages/en/historyimport.json && echo ready` prints `ready`.
- [ ] T002 Confirm the Phase 5 run routes are registered (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n "my/import/runs" app/backend/internal/requests/routes_my_import.go` prints three lines.
- [ ] T003 Read the preview field names from `specs/010-f05-import-history/002-preview-api/plan.md` and the run JSON fields from `specs/010-f05-import-history/005-confirmed-import-job/plan.md` before editing the client (`app/frontend/src/lib/historyimport/historyimport.ts`). Verify: `test -f app/frontend/src/lib/historyimport/historyimport.ts && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the `ImportRun`, `PartRun`, `PreviewAnswer`, `RunChoice` and `StepName` types with all six step values, the preview, start, read and undo client functions with `startRun(source, choices, signal, uploadToken?)`, the step URL helpers `stepFromUrl(url)` and `stepUrl(step, runId?, source?)` and the count helpers to `historyimport.ts` and export them from `index.ts` (`app/frontend/src/lib/historyimport/historyimport.ts`). Verify: `rg -n "export (async )?function (previewFor|startRun|readRun|undoRun)" app/frontend/src/lib/historyimport/historyimport.ts` prints four lines.
- [ ] T005 Add unit tests for part availability, switch defaults, URL step helpers for all six steps, optional `upload_token` in `startRun`, run percent, run rows, done tiles and undo availability using exact 005 run fixtures (`app/frontend/src/lib/historyimport/historyimport.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts` prints `Test Files  1 passed`.
- [ ] T006 Create `PreviewStep.svelte` with the seven part switches, favourites and dropped only when available, counts and sub-lines, unavailable state, watch-history-off warning, the summary card and the start button (`app/frontend/src/lib/historyimport/PreviewStep.svelte`). Verify: `rg -n "historyimport.check.start|historyimport.check.nothingDownloads|import-ready" app/frontend/src/lib/historyimport/PreviewStep.svelte` prints at least three lines.
- [ ] T007 Create `RunProgress.svelte` with the percent, `ProgressBar`, the four rows and the leave-page note (`app/frontend/src/lib/historyimport/RunProgress.svelte`). Verify: `rg -n "historyimport.run.leave|ProgressBar|import-part-row" app/frontend/src/lib/historyimport/RunProgress.svelte` prints at least three lines.
- [ ] T008 Create `DoneUndo.svelte` with the tiles, the help card, Go to Up next, Undo confirm sheet, double-click guard, undone state and optional `openMatches` and `onchoose` props for the Choose matches button, and create `MatchPlaceholder.svelte` with the read-only later-update note (`app/frontend/src/lib/historyimport/DoneUndo.svelte`, `app/frontend/src/lib/historyimport/MatchPlaceholder.svelte`). Verify: `rg -n "historyimport.done.undoQuestion" app/frontend/src/lib/historyimport/DoneUndo.svelte && rg -n "onchoose" app/frontend/src/lib/historyimport/DoneUndo.svelte && rg -n "historyimport.matches.soon" app/frontend/src/lib/historyimport/MatchPlaceholder.svelte` prints three lines.
- [ ] T009 Wire the check, run and done steps in `+page.svelte` with the shared step URL helpers covering all six step values, URL state, `createFollower` polling, hidden-tab pause, resume on reload, 404 gone state and blocked-account state, and export the new parts from `index.ts` (`app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `npm --prefix app/frontend run check` exits 0.
- [ ] T010 Add all new English keys for the check, run, done, part state and match placeholder screens to the message file (`app/frontend/src/lib/core/i18n/messages/en/historyimport.json`). Verify: `rg -n "historyimport.check.nothingDownloads|historyimport.run.reconnecting|historyimport.done.undone|historyimport.matches.soon" app/frontend/src/lib/core/i18n/messages/en/historyimport.json` prints four lines.
- [ ] T017 Show the `history_import` message in the bell and open the import page from it (`app/frontend/src/routes/(frame)/bell-words.ts`, `app/frontend/src/routes/(frame)/bell-feeds.svelte.ts`, `app/frontend/src/lib/core/i18n/messages/en/frame.json`). Verify: `rg -n 'history_import' 'app/frontend/src/routes/(frame)/bell-words.ts' 'app/frontend/src/routes/(frame)/bell-feeds.svelte.ts'` prints at least two lines and `npm --prefix app/frontend run test` exits 0.
- [ ] T011 Extend the browser spec for the full flow, reload resume, gone run, double-click Undo guard, match placeholder, watch-history-off warning, 403 state, no-download request check, light and dark, desktop and phone, right-to-left sideways-scroll check and axe scans (`app/tests/import-history/import-history.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=import-history --list` exits 0 and lists the new tests.
- [ ] T012 Update the design-system page entry, README and pictures, and update the general page recipe and the route, i18n and test references of the code skill for the new screens and rules (`design-system/pages/settings/import-history/README.md`, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Capture the four PNG files per page that the design system names into `design-system/pages/settings/import-history/screenshots/` and record them in `design-system/pictures.json`. Verify: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T018 Delete `PreviewSummary.svelte` and add the failed run view, the 409 join, the plural lines and the bell branch, with their tests (`app/tests/import-history/import-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0 and `! test -f app/frontend/src/lib/historyimport/PreviewSummary.svelte` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run type check and lint (`app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint` exits 0.
- [ ] T014 Run the unit tests and the web build from a path with no space (`app/frontend`). Verify: `npm --prefix app/frontend run test && npm --prefix app/frontend run build` prints `word check: clean`.
- [ ] T015 Run the import-history browser project and the phone audit (`app/tests/import-history/import-history.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T019 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T016 Run the design-system check and the code skill citation check again after all doc and screenshot edits (`design-system/pages/settings/import-history/README.md`). Verify: `node design-system/scripts/check.mjs` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0.
- [ ] T021 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The import page completes a run with Undo, shows the match placeholder, never starts a download, and passes the unit, browser, phone, design-system and skill checks.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->
---
