---
title: "Tasks: Sofa Time file picker screen"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "sofa time file picker tasks"
  - "sofa time upload tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Sofa Time file picker screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[ P ]` | Parallelizable |
| `[ B ]` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the clone root with paths relative to it.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0.
- [ ] T001 Confirm the Sofa Time upload route from phase 007 exists (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n 'POST /api/v1/my/import/sofa-time' app/backend/internal/requests/routes_my_import.go` prints the route registration line.
- [ ] T002 Confirm the import shell from phase 006 exists (`app/frontend/src/lib/historyimport/SourcePick.svelte`, `app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `test -f app/frontend/src/lib/historyimport/SourcePick.svelte && test -f app/frontend/src/routes/settings/import-history/+page.svelte && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the `Import from Sofa Time` sheet with drop zone, Cancel, Choose file, upload on choose or drop, busy and error states (`app/frontend/src/lib/historyimport/FilePick.svelte`). Verify: `test -f app/frontend/src/lib/historyimport/FilePick.svelte && rg -n 'type="file"' app/frontend/src/lib/historyimport/FilePick.svelte` prints the file input line.
- [ ] T004 Add `SOFA_TIME_MAX_BYTES`, `uploadSofaTime`, the status to message mapping (413 to `file.tooMuch`), the `SofaNotes` type, the extended `ImportSource = 'simkl' | 'trakt' | 'sofa_time'` and `SourceName = ImportSource` to the import helper, and quote the phase 006 `startRun(source, choices, signal, uploadToken?)` client so the optional `upload_token` goes in the run body only for `sofa_time` (`app/frontend/src/lib/historyimport/historyimport.ts`). Verify: `rg -n 'SOFA_TIME_MAX_BYTES|uploadSofaTime|sofa_time' app/frontend/src/lib/historyimport/historyimport.ts` prints the definitions and type lines.
- [ ] T005 Export the file picker and upload helper from the module entry (`app/frontend/src/lib/historyimport/index.ts`). Verify: `rg -n 'FilePick|uploadSofaTime' app/frontend/src/lib/historyimport/index.ts` prints the export lines.
- [ ] T006 Add the Sofa Time card first, the full hint and the `onpickfile` prop, keep the card usable while watch history is off and show `Continue` when it is selected (`app/frontend/src/lib/historyimport/SourcePick.svelte`). Verify: `rg -n 'onpickfile|sofa_time' app/frontend/src/lib/historyimport/SourcePick.svelte` prints the prop and card lines.
- [ ] T007 Wire the `file` step (`step=file&source=sofa_time`), the upload answer fields and `upload_token` into the existing preview step and URL state, and call `startRun('sofa_time', choices, signal, uploadToken)` so `upload_token` is sent when confirming a Sofa Time run (`app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `rg -n 'FilePick|step=file|upload_token|startRun' app/frontend/src/routes/settings/import-history/+page.svelte` prints the file step wiring lines.
- [ ] T008 Add Sofa Time file words and error messages to the import message file (`app/frontend/src/lib/core/i18n/messages/en/historyimport.json`). Verify: `rg -n 'sofa|historyimport.file' app/frontend/src/lib/core/i18n/messages/en/historyimport.json` prints the new keys.
- [ ] T009 Add Vitest tests for the form field, size limit, double choice, status mapping, the `file` step in the shared helpers and `startRun` sending `upload_token` only when called with the fourth argument for `sofa_time` (`app/frontend/src/lib/historyimport/historyimport.test.ts`). Verify: `rg -n 'uploadSofaTime|SOFA_TIME_MAX_BYTES|startRun|upload_token' app/frontend/src/lib/historyimport/historyimport.test.ts` prints the test lines.
- [ ] T010 Add the Playwright flow for choosing, uploading and failing a Sofa Time file (`app/tests/import-history/import-history.spec.ts`). Verify: `rg -n 'Sofa Time|sofa' app/tests/import-history/import-history.spec.ts` prints the new test lines.
- [ ] T011 Update the design-system page docs, page list, screenshots and pictures and the general page recipe and references of the code skill for the Sofa Time file screen (`design-system/pages/pages.json`, `design-system/pages/settings/import-history/README.md`, `design-system/pages/settings/import-history/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T017 Add every `historyimport.file.` text of the plan, the reload and 410 return, the drop guard and their tests (`app/tests/import-history/import-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0.- [ ] T019 Create the block `About your file` and place it on the check step (`app/frontend/src/lib/historyimport/FileNotes.svelte`, `PreviewStep.svelte`, `+page.svelte`). Verify: `rg -n 'import-file-notes' app/frontend/src/lib/historyimport/FileNotes.svelte` prints one line. Rollback: delete `FileNotes.svelte` and `git restore` the two other files.
- [ ] T020 Test full, empty and long notes and the seven parts of a file, with 50,000 episodes on a phone width (`app/frontend/src/lib/historyimport/historyimport.test.ts`, `app/tests/import-history/import-history.spec.ts`). Verify: `(npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=import-history)` exits 0. Rollback: `git restore` the two files.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run frontend type check, lint and unit tests (`app/frontend`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test` exits 0.
- [ ] T013 Run the web build with its word check from a clone path without spaces (`app/frontend`). Verify: `npm --prefix app/frontend run build` exits 0.
- [ ] T014 Run the import history browser flow (`app/tests/import-history/import-history.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=import-history` exits 0.
- [ ] T015 Run the phone audit for the import page (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T018 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T016 Re-run the design-system check and code skill citation check after all edits (`design-system`, `fork/sk-code--holyarrs`). Verify: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T022 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[ B ]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The `import-history` Playwright project shows a Sofa Time upload landing in the preview counts and a clear bad file error.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Upload route dependency**: See `../007-sofa-time-reader/spec.md`
- **Preview shell dependency**: See `../003-guided-preview-shell/spec.md`
- **Full page dependency**: See `../006-full-guided-page/spec.md`
<!-- /ANCHOR:cross-refs -->

---
