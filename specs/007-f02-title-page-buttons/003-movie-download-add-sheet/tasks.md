---
title: "Tasks: Movie Download button and add sheet"
description: "Ordered tasks to add the five-state movie Download button, one-tap add at once, the sheet with Quality, Start looking and Undo, Save to device and member Request."
trigger_phrases:
  - "movie download add sheet tasks"
  - "movie download button checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: movie-download-add-sheet

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable |
| B | Blocked |

**Task Format**: `T### Description (file path). Verify: command and expected output`. Run commands from the root of the repository. Each test command expects exit 0 unless it names a printed count.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T018 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the predecessor and the movie add dialog exist (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/requests/AddMovieDialog.svelte`). Verify: `ls app/frontend/src/lib/discover/TitleHeroActions.svelte app/frontend/src/lib/requests/AddMovieDialog.svelte` prints two paths.
- [ ] T002 Confirm the current dialog open and add functions and the owned file list (`app/frontend/src/lib/requests/AddMovieDialog.svelte`, `app/frontend/src/lib/discover/title-owned.svelte.ts`). Verify: `rg -n 'export async function open|async function add\(|const ownFiles =' app/frontend/src/lib/requests/AddMovieDialog.svelte app/frontend/src/lib/discover/title-owned.svelte.ts` prints lines 86, 185 and 92.
- [ ] T003 Confirm the `titlebuttons` project exists (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'titlebuttons'" app/frontend/playwright.config.ts` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the movie state helper and title button (`app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte`). Verify: `rg -n 'movieButtonState|saveHref' app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte` prints at least two lines.
- [ ] T005 Expose the first present file from the owned title store (`app/frontend/src/lib/discover/title-owned.svelte.ts`). Verify: `rg -n 'ownFile' app/frontend/src/lib/discover/title-owned.svelte.ts` prints at least two lines.
- [ ] T006 Add the `oneTap` mode that posts the movie at once with saved choices, opens the edit-mode sheet on the created title with Quality, Start looking and Undo, saves changes with `PUT /api/v1/titles/{id}`, offers Undo through `POST /api/v1/titles/{id}/delete` only while no file and no active download exists, reads the title again before removing, forces `release_gate` `released` for `Download when released`, opens the full form on a 409, and takes the optional `added` and `undone` callbacks without calling `onadded` (`app/frontend/src/lib/requests/AddMovieDialog.svelte`). Verify: `rg -n 'oneTap|pick_rules_id|release_gate|/delete' app/frontend/src/lib/requests/AddMovieDialog.svelte` prints matching lines and `! rg -q 'setTimeout|clearTimeout|cancelPending|pendingAdd' app/frontend/src/lib/requests/AddMovieDialog.svelte` exits 0.
- [ ] T007 Render the movie button and movie facts in the hero actions, keep member Request first, and pass `added` and `undone` from the page so it does not move to `/library/{id}` (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/TitleMovieFacts.svelte`). Verify: `rg -n 'TitleMovieDownloadButton|TitleMovieFacts|oneTap|askMovieDialog' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints matching lines and `rg -n 'undone' app/frontend/src/lib/discover/TitlePage.svelte` prints at least one line.
- [ ] T008 Add the new words to both message files and export the movie button (`app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/frontend/src/lib/core/i18n/messages/en/library.json`, `app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'discover.titlePage.lookingForRelease|library.movieAdd.undo' app/frontend/src/lib/core/i18n/messages/en/discover.json app/frontend/src/lib/core/i18n/messages/en/library.json` prints one line from each file.
- [ ] T009 Add the movie button unit tests covering all states, failed, gone and hands-off words (never `Looking for a release`), Save to device for a member with `save_files`, Kid hiding and member hiding (`app/frontend/src/lib/discover/TitleMovieDownloadButton.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/discover/TitleMovieDownloadButton.test.ts` exits 0.
- [ ] T010 Extend the Playwright title page spec with the five movie states, Save to device link, member Request, immediate one-tap POST, sheet Quality and Start looking saves through PUT, Undo shown only while no file or active download exists and refused after a second read, the unchanged address, `release_gate: 'released'` over a saved `announced`, the full form after a 409 and both movie fact cards (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n 'Download when released|Looking for a release|Save to device|oneTap|pick_rules_id|release_gate|/delete' app/tests/discover/title-page-buttons.spec.ts` prints at least six lines.
- [ ] T016 Make Undo take back only the follow the add made, and report a download that stayed (`app/frontend/src/lib/requests/AddMovieDialog.svelte`, `app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n '/follow|active_downloads' app/frontend/src/lib/requests/AddMovieDialog.svelte` prints at least two lines, and the `titlebuttons` spec sees `DELETE .../follow` before the delete for a movie not followed before, no such call for one followed before, one POST after a double press, and a failure toast with no sheet for a 409 that is not a storage choice.
- [ ] T011 Update the design-system title page README, four pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill in the same change as the movie states, one-tap add, sheet saves, Undo and Save to device rule (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/desktop-light.png`, `design-system/pictures.json`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `node design-system/scripts/check.mjs` exits 0 and `rg -n 'Looking for a release|Save to device' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints a line from each file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the frontend build, type check, lint and unit tests (`app/frontend/package.json`). Verify: `npm --prefix app/frontend run build` exits 0, `npm --prefix app/frontend run check` exits 0, `npm --prefix app/frontend run lint` exits 0 and `npm --prefix app/frontend run test` prints passing test files.
- [ ] T013 Run the title page Playwright project including the one-tap add, sheet save and Undo cases (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and prints a passing title page buttons spec.
- [ ] T014 Run the full structure check (`app/backend/tools/structurecheck`). Verify: `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T017 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T015 Run the design-system driver and citation check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0. From the root of the repository `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T019 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The five movie states, Save to device, member Request, one-tap add, sheet saves and Undo condition pass unit, e2e and design checks.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../002-download-labels-check-releases/spec.md`
- **Successor phase**: See `../004-season-cards-episode-rows/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
- **Design system**: See `../../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---
