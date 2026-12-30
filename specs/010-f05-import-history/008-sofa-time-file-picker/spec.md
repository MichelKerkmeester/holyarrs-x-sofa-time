---
title: "Feature Specification: Sofa Time file picker screen"
description: "Let a signed-in person choose a Sofa Time export ZIP on the import page, see what is in it and what is left out before anything is saved, and get clear errors for a file that cannot be used."
trigger_phrases:
  - "sofa time file picker"
  - "upload sofa time export"
  - "import history from a sofa time file"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Sofa Time file picker screen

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
| **Phase** | 8 of 11 |
| **Predecessor** | 007-sofa-time-reader |
| **Successor** | 009-match-chooser |
| **Handoff Criteria** | Every Verify line in tasks.md passes and a chosen Sofa Time export lands in the shared preview on desktop and phone |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase adds the Sofa Time file choice screen, its upload wiring and the notes about the file on the check step. The upload route, size limit, parser and temporary file cleanup belong to `specs/010-f05-import-history/007-sofa-time-reader`. The shared preview shell and the done view belong to `specs/010-f05-import-history/003-guided-preview-shell` and `specs/010-f05-import-history/006-full-guided-page`.

**Dependencies**:
- `specs/010-f05-import-history/007-sofa-time-reader` provides `POST /api/v1/my/import/sofa-time`, the limits and the `notes` of the upload answer.
- `specs/010-f05-import-history/context/sofa-time-format.md`: the export is one small ZIP.
- `specs/010-f05-import-history/006-full-guided-page` provides the page step state, the preview step and the done view.
- `specs/010-f05-import-history/003-guided-preview-shell` provides the source picker, the message file and the account and watch history states.
- `design-system` and `fork/sk-code--holyarrs` hold the page docs and code skill this phase updates.

**Deliverables**:
- `FilePick.svelte`, the sheet `Import from Sofa Time` with a drop zone, a choose file button, a busy state and clear errors.
- The block `About your file` on the check step, from `notes`.
- Sofa Time card wired through `SourcePick.svelte` and the import page so the upload answer opens the shared preview.
- Message keys, Vitest tests, Playwright flow, design-system page docs and screenshots, and updates to the general recipe and references of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The import page can sign in to Simkl or Trakt, but a person whose history lives in Sofa Time has no way to hand over an export. Without a file step, the upload route from `007-sofa-time-reader` has no screen and a wrong, malformed or oversized file fails without a clear message.

### Purpose
A signed-in adult chooses a Sofa Time export on the import page, sees it land in the same checked preview, and gets a plain message when the file cannot be used.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (ls app/frontend/src/lib/historyimport/FilePick.svelte app/frontend/src/routes/settings/import-history/+page.svelte 2>&1; rg -l 'ondrop' app/frontend/src/lib/accounts/ThemeAddSheet.svelte app/frontend/src/lib/downloads/AddTorrents.svelte)
ls: app/frontend/src/lib/historyimport/FilePick.svelte: No such file or directory
ls: app/frontend/src/routes/settings/import-history/+page.svelte: No such file or directory
app/frontend/src/lib/downloads/AddTorrents.svelte
app/frontend/src/lib/accounts/ThemeAddSheet.svelte
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `FilePick.svelte` as in `i-file-d.jpg` and `i-file-p.jpg`: a window on desktop and a bottom sheet on a phone, titled `Import from Sofa Time`, with a close button, `Export your data in Sofa Time first.` (phone `Export your data in Sofa Time first, then choose the file here.`), a drop zone `Drop your export file here` (phone `Your export file`), `You see what was found before anything is saved.` (phone `You see what was found before it is saved.`), `Cancel` and `Choose file`. The upload starts as soon as a file is chosen or dropped. While it runs the sheet shows a busy state and takes no second file. An error shows in the sheet and the person can choose again.
- Add the Sofa Time card to `SourcePick.svelte` as in `import-d1.jpg` and `import-p1.jpg`: first of the three, `Export your data in Sofa Time, then choose the file here.`, on a phone `Choose the file you exported there.`. With it selected the button reads `Continue`. Set the hint to `Choose your Sofa Time export file, or sign in to Simkl or Trakt.`. The card stays usable while the owner watch history switch is off, because that switch does not concern a file. `SourcePick.svelte` gains the prop `onpickfile: () => void`. `ImportSource` becomes `'simkl' | 'trakt' | 'sofa_time'`. Continue on the Sofa Time card calls `onpickfile`, which sets `step=file&source=sofa_time` through the shared step helpers and opens the sheet over step 1.
- The file input accepts `.zip`. Send the chosen file as `multipart/form-data` with field `file` to `POST /api/v1/my/import/sofa-time` and store its shared preview answer fields, `upload_token` and `notes`. Pass the preview fields into the shared preview step and keep `upload_token` for confirming a Sofa Time run through `startRun(source, choices, signal, uploadToken)`.
- Show the block `About your file` on the check step: titles watched without a date, earlier plays without a date, scores left out, entries that could not be read, and the names of skipped files and fields. It shows only the lines that have something to say.
- The seven part switches, the run view, the result and Undo come from `006-full-guided-page`. For a file all seven parts are available, among them Favourites and Dropped shows.
- Map wrong type, malformed file, oversized file, too much content, forbidden account and network failures to localized messages in `historyimport.json`.
- Add Vitest tests, a Playwright flow, design-system page docs and screenshots, and updates to the general recipe and references of the code skill.

### Out of Scope
- The upload route, size limit, content checks, parser and temporary file cleanup - owned by `specs/010-f05-import-history/007-sofa-time-reader`.
- The match chooser and optional download - owned by `009-match-chooser` and `010-optional-download`.
- Simkl and Trakt sign-in screens - built by `003-guided-preview-shell` and left unchanged.
- Reading or storing the export in the browser - the browser sends the file directly as form data.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/historyimport/FilePick.svelte` | Create | The `Import from Sofa Time` sheet with drop zone, upload and error states |
| `app/frontend/src/lib/historyimport/FileNotes.svelte` | Create | The block `About your file` |
| `app/frontend/src/lib/historyimport/PreviewStep.svelte` | Modify | Place `FileNotes` under the part switches |
| `app/frontend/src/lib/historyimport/SourcePick.svelte` | Modify | Add the Sofa Time card, the full hint, `onpickfile` and the wider `ImportSource` |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Modify | Add the upload helper, size constant and status mapping |
| `app/frontend/src/lib/historyimport/index.ts` | Modify | Export the file picker and upload helper |
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Modify | Hold the uploaded preview and open the preview step |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Modify | Add Sofa Time file words and error messages |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Modify | Test upload fields, size check and status messages |
| `app/tests/import-history/import-history.spec.ts` | Modify | Test choosing, uploading and failing a Sofa Time file |
| `design-system/pages/pages.json` | Modify | Record the Sofa Time file screen coverage |
| `design-system/pages/settings/import-history/README.md` | Modify | Describe the Sofa Time file step with real pictures |
| `design-system/pages/settings/import-history/screenshots/` | Modify | The four PNG files per page that the design system names |
| `design-system/pictures.json` | Modify | List the new page pictures |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the file upload step teaches to the general page recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the file step guard and preview handoff |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Record the Sofa Time error message keys |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the upload and error checks |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `SourcePick.svelte` shows the Sofa Time card first, gains `onpickfile: () => void` and `ImportSource = 'simkl' \| 'trakt' \| 'sofa_time'`. Continue on that card reads `Continue`, calls `onpickfile` and sets `step=file&source=sofa_time` through `stepUrl` and `stepFromUrl`. The card works while watch history is off. An account that may not import sees the not-allowed state of phase 003 and no card. | The `import-history` Playwright project shows the card for an allowed account, opens the sheet on Continue, keeps the card usable with `watch_history_on:false` while Simkl and Trakt are disabled, and shows no card with `allowed:false`. `historyimport.test.ts` covers the `file` step. |
| REQ-002 | Upload the chosen file to `POST /api/v1/my/import/sofa-time` as `multipart/form-data` with field `file`, store the shared preview answer fields and `upload_token`, then show the returned preview counts in the check step and pass `upload_token` to `startRun(source, choices, signal, uploadToken)` when confirming a Sofa Time run. | `historyimport.test.ts` sends a File through the helper, asserts one form field named `file`, and proves `startRun` sends `upload_token` only when the fourth argument is given for `sofa_time`. The Playwright flow shows the preview counts from the upload answer fields, and the run confirm request includes `upload_token`. `npm --prefix app/frontend run test` exits 0. |
| REQ-003 | Show a clear localized message for wrong type, malformed file, oversized file, too much content, forbidden account and network failure. | `historyimport.test.ts` covers HTTP 400, 403, 413, 415 and a rejected fetch, each maps to its message key in `historyimport.json`, and no raw server text is shown. `npm --prefix app/frontend run test` exits 0. |
| REQ-004 | Keep the screen usable in light and dark, on desktop and phone, and in right to left layout with no sideways scroll and named controls. | The phone audit and the `import-history` project pass, and the sheet, file input, `Choose file` and close button have accessible names. `npm --prefix app/frontend run test:e2e:phone-audit` exits 0. |
| REQ-005 | Update the design-system page docs, page list, pictures and the code skill for the new Sofa Time file screen. | `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0. |
| REQ-013 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The check step of a file shows `About your file` with each line of `notes` that is above zero or not empty, with plural forms, and nothing when the notes are empty. A long list of names shows the first 5 and `and {n} more`. | `historyimport.test.ts` covers full, empty and long notes. The Playwright test reads the undated line, a skipped file name and the unknown field. |
| REQ-011 | For a file the check step, the run view and the result show Favourites and Dropped shows with their counts, and the start request sends `with_favourites` and `with_dropped`. | The Playwright test switches Dropped shows off and reads `with_dropped: false`, and the result shows a favourites tile. |
| REQ-012 | An export with 50,000 episodes shows its counts without breaking the layout, and the file is not read in the browser. | The Playwright test answers the upload with 50,000 episodes on a phone width and finds no sideways scroll. |
| REQ-008 | A reload on `step=check&source=sofa_time`, or a start answered 410, leads back to a file choice with `Choose your Sofa Time file again.` and never to an empty check step. | The Playwright test reloads the check step and answers one start with 410. |
| REQ-009 | A file dropped on the sheet outside the zone does not leave the page, and the same file can be chosen twice in a row. | The Playwright test drops beside the zone and chooses one file twice. |
| REQ-006 | Take no second file while an upload is in flight and reject an oversized file before upload with the same limit that `007-sofa-time-reader` enforces. | `historyimport.test.ts` proves a second choice during a pending upload sends one request and a file over `SOFA_TIME_MAX_BYTES` returns the too large message without calling fetch. `npm --prefix app/frontend run test` exits 0. |
| REQ-007 | Let the person choose another file after an error and keep the previous preview untouched on a failed upload. | The Playwright flow submits a bad file, sees the error, chooses a valid file, and reaches the preview with the new counts. `npm --prefix app/frontend run e2e -- --project=import-history` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The `import-history` Playwright project exits 0 and covers choosing a Sofa Time file, seeing preview counts and seeing a clear bad file error.
- **SC-002**: `npm --prefix app/frontend run test` exits 0 with tests for the form field, size limit, double submit and every error status.
- **SC-003**: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build && npm --prefix app/frontend run test:e2e:phone-audit` exits 0 from a clone path without spaces.
- **SC-004**: `node design-system/scripts/check.mjs` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/010-f05-import-history/007-sofa-time-reader` upload route | Phase cannot finish before the route exists | Keep the call in one helper `uploadSofaTime` in `historyimport.ts` and test with made-up answers and a fake fetch. |
| Dependency | `specs/010-f05-import-history/006-full-guided-page` preview step and URL step state | The upload result may not open the existing preview | Use the exported step state and preview props from the full guided page and cover the handoff in the Playwright flow. |
| Risk | Client size limit drifts from the server limit in `007-sofa-time-reader` | A file passes the browser check and fails on the server or the reverse | Keep `SOFA_TIME_MAX_BYTES` in one place, test the boundary, and always show the server 413 message if the limit changes. |
| Risk | A failed upload leaves a temporary file or previewed run | Disk use grows and the page shows stale data | The client sends no automatic retry, keeps the old preview untouched, and `007-sofa-time-reader` owns cleanup tests for failed uploads. |
| Risk | Banned words slip into messages or page docs | The frontend build fails `check-words` | Use plain words such as Import history and run `npm --prefix app/frontend run build` in verification. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The file limit is 16 MiB, set by `007-sofa-time-reader`. `SOFA_TIME_MAX_BYTES` holds the same value. A 413 from the server can also mean too much content, so it has its own words.
- The export is a ZIP. The input accepts `.zip`. A dropped file of another kind goes to the server, which answers 400.
- What does the page show while watch history is off? Decision: Simkl and Trakt are disabled as in phase 003 and the Sofa Time card works, because the switch does not concern a file.
- How are wrong type and malformed files told apart? Decision: map HTTP 415 to the wrong type message and HTTP 400 to the malformed file message, with the exact parser status owned by `007-sofa-time-reader`.
<!-- /ANCHOR:questions -->

---
