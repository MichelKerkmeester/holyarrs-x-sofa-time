---
title: "Feature Specification: Phase 6: full-guided-page"
description: "Finish the guided import page with part switches, live run progress, result summary, Undo and the match placeholder."
trigger_phrases:
  - "full guided page"
  - "phase 6 full guided page"
  - "import history page progress"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: full-guided-page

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
| **Phase** | 6 of 11 |
| **Predecessor** | 005-confirmed-import-job |
| **Successor** | 007-sofa-time-reader |
| **Handoff Criteria** | Every Verify line in `specs/010-f05-import-history/006-full-guided-page/tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase completes the guided page over the finished preview and run APIs. It adds the part switches, starts a run, shows per-part progress, shows what came across and what did not, offers Undo, and shows a placeholder for ambiguous matches. It adds no route, no table and no Sofa Time upload.

**Dependencies**:
- `specs/010-f05-import-history/003-guided-preview-shell` for the route shell, source pick, sign-in step, message file, settings entry, structure graph entry, Playwright project and phone audit entry.
- `specs/010-f05-import-history/005-confirmed-import-job` for the three run routes and the `ImportRun` answer shape.
- `specs/010-f05-import-history/002-preview-api` for the preview routes and answer shape.
- `specs/002-holyarrs-design-system/012-page-docs-settings` for the Settings page docs pattern, screenshots and `pictures.json`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes` for the general frontend recipes and references.
- `specs/008-f03-up-next/003-watch-page-list-view` for the page `/watch` that Go to Up next opens.

**Deliverables**:
- `PreviewStep.svelte`, `RunProgress.svelte`, `DoneUndo.svelte` and `MatchPlaceholder.svelte` in `lib/historyimport/`.
- Typed client calls and URL step helpers in `historyimport.ts`.
- Complete message keys in `messages/en/historyimport.json`.
- Unit tests in `historyimport.test.ts` and full browser coverage in `app/tests/import-history/import-history.spec.ts`.
- Updated design-system page docs and screenshots, and updated general recipe and references of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After Phase 5 the backend can run a confirmed import, but the import page only covers the source pick, sign-in and a read-only preview. A person cannot choose parts, start the run, watch progress, see what came across or undo it. Leaving the page would lose any progress state.

### Purpose
A person completes the guided import on desktop and phone as the concept page draws it: the check step with a switch per part, one overall percent and a row per part while it runs, and a done view with Go to Up next and Undo.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/historyimport/PreviewStep.svelte app/frontend/src/lib/historyimport/RunProgress.svelte app/frontend/src/lib/historyimport/DoneUndo.svelte
ls: app/frontend/src/lib/historyimport/DoneUndo.svelte: No such file or directory
ls: app/frontend/src/lib/historyimport/PreviewStep.svelte: No such file or directory
ls: app/frontend/src/lib/historyimport/RunProgress.svelte: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Check step as in `import-d2.jpg` and `import-p2.jpg`: `STEP 2 OF 2`, `Found on {source}`, `Switch off anything you would rather leave behind.`, the note `Titles that are not on your server count too.` and a switch with a count for Watched episodes, Watched movies, Watchlist (`{shows} shows, {movies} movies`), Ratings (`Your own scores`) and Lists (the list names), and, when the preview has them, Favourites and Dropped shows (`They leave Up next.`). On desktop a card `Ready to bring in` repeats the chosen parts and counts (`Watchlist, as a list`), says `Nothing downloads. Your watchlist stays a list until you choose.`, holds `Bring in history` and says `HolyArrs keeps checking {source} for what you watch next.` (not for a file). On a phone the order is episodes, movies, ratings, lists, with no card, no Watchlist switch and the button fixed to the bottom.
- Start a run from the chosen switches and keep the run id in the URL.
- Run view as in `i-run-d.jpg` and `i-run-p.jpg`: `Bringing in your history` (phone title `Bringing in history`), one percent and bar over all chosen parts, `You can leave this page. It carries on, and you get a message when it is done.`, then rows Movies, Episodes, Ratings, Lists and Watchlist, and when chosen Favourites and Dropped shows, with `{n} read` and a tick, `{n} of {total} read` and `Now`, or `{n} to go`.
- Done view as in `i-done-d.jpg` and `i-done-p.jpg`: `Your history is in` (phone title `History is in`), `Up next starts where you left off. Nothing was downloaded.`, tiles `{n} of {total} episodes`, `{n} of {total} movies`, `{n} ratings`, `{n} lists`, `{n} on your Watchlist`, when chosen `{n} favourites` and `{n} dropped shows`, then `Go to Up next`, which opens `/watch`, and `Undo import` with a yes or no question.
- A `failed` run says so: heading `Your history could not be brought in`, the run and part errors, `Try again`, and tiles and `Undo import` only when something was imported.
- Show the card `{n} titles need your help`, `HolyArrs found more than one match.` and `Choose matches` when phase 009 passes a count. Show `MatchPlaceholder` when unmatched items exist and there is no count.
- Make the bell show the `history_import` message of phase 005 with a title of its own and open `/settings/import-history`.
- Handle clear states for a blocked account, watch history off (Simkl and Trakt only), source error, poll loss and expired run id. Use message keys only for all visible words.
- Update the design-system page docs and screenshots, and the general recipe and references of the code skill, for the new screens and rules.

### Out of Scope
- The `Stop` button on the run view and the block `Your watchlist` with its two choices on the check step - added by `specs/010-f05-import-history/011-run-control-and-missing`, which completes those pictures.
- Sofa Time file picker screen - owned by `specs/010-f05-import-history/008-sofa-time-file-picker`.
- Match chooser screen and routes - owned by `specs/010-f05-import-history/009-match-chooser`.
- Sending missing titles to download or request - owned by `specs/010-f05-import-history/010-optional-download`.
- Backend preview, run or ledger code - owned by `specs/010-f05-import-history/002-preview-api`, `specs/010-f05-import-history/004-import-run-ledger` and `specs/010-f05-import-history/005-confirmed-import-job`.
- Source pick and sign-in screens - owned by `specs/010-f05-import-history/003-guided-preview-shell`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Modify | Own steps, URL query, polling and component wiring |
| `app/frontend/src/lib/historyimport/index.ts` | Modify | Export new components, types and helpers |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Modify | Typed run client, step URL helpers and display helpers |
| `app/frontend/src/lib/historyimport/PreviewStep.svelte` | Create | Part switches, counts and start action |
| `app/frontend/src/lib/historyimport/PreviewSummary.svelte` | Delete | `PreviewStep.svelte` takes its place |
| `app/frontend/src/lib/historyimport/RunProgress.svelte` | Create | Per-part progress while the job runs |
| `app/frontend/src/lib/historyimport/DoneUndo.svelte` | Create | Result counts, Undo confirm and undone state |
| `app/frontend/src/lib/historyimport/MatchPlaceholder.svelte` | Create | Unavailable match chooser note for unmatched items |
| `app/frontend/src/routes/(frame)/bell-words.ts` | Modify | Title for the `history_import` message |
| `app/frontend/src/routes/(frame)/bell-feeds.svelte.ts` | Modify | A click on that message opens the import page |
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | Modify | Key `frame.bell.historyImport` |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Modify | Unit tests for types, steps, progress and undo rules |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Modify | Add all new English messages under `historyimport` keys |
| `app/tests/import-history/import-history.spec.ts` | Modify | Full flow, errors, light/dark, phone, RTL and axe checks |
| `design-system/pages/pages.json` | Modify | Keep the import page entry and new screen notes current |
| `design-system/pages/settings/import-history/README.md` | Modify | Document the full flow screens and states |
| `design-system/pages/settings/import-history/screenshots/` | Modify | Add the four PNG files per page that the design system names |
| `design-system/pictures.json` | Modify | Record the new picture files and hashes |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the guided flow teaches to the general page recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the import page route, step query and guard notes |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Add the `historyimport` message file and key rule |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the import-history project and phone audit checks |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `PreviewStep.svelte` shows the check step of the pictures with one switch and count per available part, the Watchlist split, the list names, the summary card on desktop and `Bring in history`. It starts a run through `startRun(source, choices, signal, uploadToken?)`. A part marked unavailable has no active switch. | With a fake preview answer the rows show their counts, favourites and dropped shows only when available, the button sends `source` and the seven `with_` booleans, `upload_token` only when it is passed, and no start occurs when no part is on. At 390 wide there is no summary card and no Watchlist switch, and `with_watchlist` is true. |
| REQ-002 | `RunProgress.svelte` shows one percent and bar, the leave sentence and the four rows. The percent is the processed items (`imported + skipped + unmatched + failed`) of all chosen parts over their totals. A chosen favourites or dropped part has its own row. The page polls `GET /api/v1/my/import/runs/{id}` every 1000 ms with `createFollower` and resumes from `?step=run&run=N` after reload. | A fixture with 186 of 186 movies and 809 of 1,204 episodes shows the tick, `Now`, the right texts and the computed percent. Reloading continues polling. The page moves to done when the run reaches `done` or `failed`. |
| REQ-003 | `DoneUndo.svelte` shows the tiles, `Go to Up next` and `Undo import`. An episode or movie tile shows `imported + skipped` of `total`. Undo asks with `ask()` of `lib/ui/ask.svelte.ts` and calls the undo route once. It takes optional props `openMatches?: number` and `onchoose?: () => void`; with `openMatches` above zero it shows the help card with `Choose matches`. A failed part shows its error under the tiles. | The tiles show the fixture numbers, `Go to Up next` leads to `/watch`, a double click sends one undo, the undone state hides Undo, and the help card appears only with `openMatches` above zero. |
| REQ-004 | `MatchPlaceholder.svelte` appears on the done step when any part has `unmatched > 0`. It explains that choosing matches comes in a later update and offers no match or download action. | With unmatched counts the placeholder text is visible and has no buttons that call add, search, download or Request routes. With zero unmatched counts it is absent. |
| REQ-005 | All visible text is keyed in `messages/en/historyimport.json`. The page works in light and dark, desktop and phone, and right-to-left without sideways scroll. Controls are keyboard reachable and have accessible names. | `npm --prefix app/frontend run test` passes `page-words` and the word check passes. The import-history Playwright project and phone audit pass. Axe finds no serious or critical issue. |
| REQ-006 | The page never calls a search, add-to-Library, download or Request route. The only backend writes are start and Undo on the import run routes. | The Playwright test records requests and asserts no request path matches add, search, download or request routes. |
| REQ-014 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-013 | When the parts have an `undated` sum above zero, the done view says how many came across without a date. | Unit tests cover 0, 1 and 2. |
| REQ-009 | A `history_import` message in the bell has its own title and opens the import page. | `(npm --prefix app/frontend run test)` passes a `bell-words` test for that kind. |
| REQ-010 | A `failed` run never shows `Your history is in`. It shows the failed heading, the errors and `Try again`. With nothing imported it shows no tiles and no Undo. | The Playwright test covers a failed run with and without imported rows. |
| REQ-011 | A start answered 409 with `run_id` opens that run. With no `run_id` the check step shows the server's words. | The Playwright test starts while a run is active and lands on its progress. |
| REQ-012 | Counted lines use the plural forms (`tn`), so no language shows `1 lists`. Switches are real checkboxes with `role="switch"`, focus moves to the step heading, and the live region speaks on state changes only, never on each percent. | Unit tests cover counts 1 and 2. The Playwright test reaches every switch by keyboard. |
| REQ-007 | `historyimport.test.ts` covers part availability, switch defaults, step URL parsing and building, run total and percent, finished states, undo availability and status text. | `npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts` prints `passed`. |
| REQ-008 | The design-system folder and the code skill are updated in the same piece of work as the new screens and rules. | `node design-system/scripts/check.mjs` exits 0. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check)` and `npm --prefix app/frontend run lint` exit 0 with no warnings or errors.
- **SC-002**: `(npm --prefix app/frontend run test)` exits 0 and includes the `historyimport.test.ts` cases.
- **SC-003**: `(npm --prefix app/frontend run build)` prints `word check: clean` after the build completes.
- **SC-004**: `(npm --prefix app/frontend run e2e -- --project=import-history)` passes the full start, progress, done and Undo flow, including reload resume and the match placeholder.
- **SC-005**: `(npm --prefix app/frontend run test:e2e:phone-audit)` passes for `/settings/import-history` at 360 and 390 wide.
- **SC-006**: `(node design-system/scripts/check.mjs)` exits 0 and the code skill citation check exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Preview and run answer field names from `specs/010-f05-import-history/002-preview-api` and `specs/010-f05-import-history/005-confirmed-import-job` | UI reads empty or wrong counts | Keep all response mapping in `historyimport.ts` types and adapter functions. Add unit tests with the exact 005 run JSON. Update the adapter if a field name differs before build. |
| Dependency | Settings shell and Playwright setup from `specs/010-f05-import-history/003-guided-preview-shell` | Route or test project missing | Block this phase until 003 passes. 006 does not edit settings route maps or Playwright config again. |
| Dependency | Design-system page docs from `specs/002-holyarrs-design-system/012-page-docs-settings` and skill references from `specs/001-holyarrs-code-skill/007-frontend-recipes` | Docs or skill check cannot update | Block the doc task until both folders exist. Do not invent alternate paths. |
| Risk | Long run or lost network leaves the page blank | Person thinks the import stopped | Keep the run id in the URL, use `createFollower` with backoff, show a soft retry note, and resume on reload. |
| Risk | A future edit adds a download button to the done view | Import could start a download by accident | Keep Download in Phase 10 only. Add the no-download request assertion to the Playwright test. |
| Risk | Web build fails on a checkout path with a space | Build and checks fail for reasons unrelated to the page | Run the build and browser checks from a clone path with no spaces, as noted in the review notes. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Step names are fixed as `source`, `check`, `file`, `run`, `done` and `matches` in the `step` query value. The sign-in is a sheet, not a step. `source` carries `simkl`, `trakt` or `sofa_time` where the step needs it. The run id sits in the `run` query value. `stepFromUrl(url)` reads `step`, `source` and `run`, and `stepUrl(step, runId?, source?)` builds any listed step. Phase 008 adds the `file` step and phase 009 adds the `matches` step through these same helpers. Decision: 006 renames the `preview` step of 003 to `check` in one place in `historyimport.ts` and deletes `PreviewSummary.svelte`. No alias stays, because 003 was never released.
- Preview availability: 006 reads a part as available when `parts[part].available` is true in the shared preview answer from `010/preview-api`. `count` and `library_matches` come from the same `parts` entry, and the five top-level counts still come from `counts`. This mapping lives in one adapter function.
- Poll interval is 1000 ms with the `createFollower` default backoff of 2, 4 and 10 seconds on failure. Decision: pause polling when the browser tab is hidden to avoid needless calls. Resume and poll at once when it becomes visible.
- Undo is offered for states `done` and `failed`. Decision: it is disabled with an explanation for `queued`, `running` and `undone`. A run with some failed parts stays in state `done`, and the page works out a partly done run from the part states.
- The match placeholder is read-only in this phase. Decision: Phase 9 removes it and passes the count that shows the help card.
- Recorded choice: the done sentence ends with `Nothing was downloaded.` unless the run has `download_missing`, which phase 011 handles.
- Recorded choice: `Import something else` stays as a small link under the two buttons, because the page opens on the latest run from phase 011 on and a person needs a way to start again.
<!-- /ANCHOR:questions -->
---
