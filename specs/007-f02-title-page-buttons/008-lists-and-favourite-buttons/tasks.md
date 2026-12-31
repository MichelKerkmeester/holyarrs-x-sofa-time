---
title: "Tasks: Phase 8: lists-and-favourite-buttons"
description: "Task Format: T### P? Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "lists and favourite buttons tasks"
  - "title page lists heart tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: lists-and-favourite-buttons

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

**Task Format**: `T### P? Description (file path). Verify: <command> prints <expected output>`. A checked task appends the verified commit and digest when a Watch Set is declared. This packet declares no Watch Set.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T028 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm feature 4 and feature 8 routes exist before wiring (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `rg -n '/api/v1/my/lists/for-title|/api/v1/my/lists/\{id\}/items|/api/v1/my/favourites' app/backend/tools/structurecheck/testdata/route-table.txt` prints one line for for-title, two item lines and three favourites lines.
- [ ] T002 Confirm the design system title page docs and code skill recipe exist (`design-system/pages/title/[kind]/[tmdb]/README.md`). Verify: `ls 'design-system/pages/title/[kind]/[tmdb]/README.md' design-system/guides/controls.md sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints the three paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the lists pill with membership load, picker, New list, tick toggles with Undo, failure revert and the watched Watchlist rule, and add the `bookmark` icon (`app/frontend/src/lib/ui/Icon.svelte`) (`app/frontend/src/lib/discover/TitleListButton.svelte`). A list shared with the person shows `owner_display_name` (`owner_id` above 0). A tick adds the title there and its toast has no Undo, and a row that is already ticked cannot be unticked, because only the owner removes titles (shared decisions section 7.50). Verify: `rg -n 'for-title|/items|discover\.titleList' app/frontend/src/lib/discover/TitleListButton.svelte` prints lines naming for-title, the item routes and the message keys, and `rg -n 'bookmark' app/frontend/src/lib/ui/Icon.svelte` prints the new path. Also add `bookmark` inside the index markers of `design-system/assets/icons.md`, then `(node design-system/scripts/check-icons.mjs)` exits 0.
- [ ] T004 Add unit tests for the lists pill count, ticks, New list, failure revert and the watched Watchlist rule (`app/frontend/src/lib/discover/TitleListButton.test.ts`). Cover a shared list with its owner name, an add without Undo and a disabled ticked row. Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleListButton.test.ts)` exits 0 and prints `Test Files  1 passed`.
- [ ] T005 Create the round favourite heart bound to the shared favourites store (`app/frontend/src/lib/discover/TitleFavouriteButton.svelte`). Verify: `rg -n 'favourites|pressed|heart' app/frontend/src/lib/discover/TitleFavouriteButton.svelte` prints lines naming the store, the pressed state and the heart icon.
- [ ] T006 Add unit tests for the heart toggle, request body, aria-pressed and failure revert (`app/frontend/src/lib/discover/TitleFavouriteButton.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleFavouriteButton.test.ts)` exits 0 and prints `Test Files  1 passed`.
- [ ] T007 Add the list membership store, fill the `Your lists` facts row and word the movie watched toast (`app/frontend/src/lib/discover/title-marks.svelte.ts`, `app/frontend/src/lib/discover/TitleMovieFacts.svelte`, `app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleWatchedSheet.svelte`). Verify: `rg -n 'listMembership|loadMembership' app/frontend/src/lib/discover/title-marks.svelte.ts` prints lines naming both and `rg -l 'listMembership' app/frontend/src/lib/discover/TitleMovieFacts.svelte app/frontend/src/lib/discover/TitleWatchedButton.svelte app/frontend/src/lib/discover/TitleWatchedSheet.svelte` prints three paths.
- [ ] T008 Mount Lists and Favourite in the hero action row, pass the title key from the page and export both controls (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'TitleListButton|TitleFavouriteButton' app/frontend/src/lib/discover/TitleHeroActions.svelte app/frontend/src/lib/discover/index.ts` prints six lines: two imports, two mounts and two exports.
- [ ] T026 Create the Dropped line with Drop show and Bring back, with its tests, mount it in the hero actions and export it (`app/frontend/src/lib/discover/TitleDropped.svelte`, `TitleDropped.test.ts`, `TitleHeroActions.svelte`, `index.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleDropped.test.ts)` exits 0.
- [ ] T027 Add the drop, bring back and Undo cases to the title page browser spec, desktop and phone, in and out of the Library, with a mocked dropped answer (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0.
- [ ] T009 Add the lists, picker, Watchlist and favourite messages to the title page message file (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -n '"discover\.titleList\.(add|title|newList|done|watchlist|onWatchlist)"|"discover\.titleFavourite\.(add|remove)"' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints eight lines.
- [ ] T010 Extend the title page button e2e spec with list ticks, New list, heart reload and the watched movie off the Watchlist (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n 'lists|favourite|Watchlist' app/tests/discover/title-page-buttons.spec.ts` prints lines naming all three cases.
- [ ] T011 Update the design system title page README, screenshots, pictures manifest, controls guide and the code skill recipe in the same commit (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'TitleListButton|TitleFavouriteButton' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md)` exits 0 and prints two recipe lines naming both controls.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Verify REQ-001 lists count and tick routes (`app/frontend/src/lib/discover/TitleListButton.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleListButton.test.ts)` exits 0 and prints `Test Files  1 passed` with the 1 list to 2 lists case.
- [ ] T013 Verify REQ-002 picker, New list, Undo and failure revert (`app/frontend/src/lib/discover/TitleListButton.svelte`). Verify: `rg -n 'discover\.titleList\.(done|newList)' app/frontend/src/lib/discover/TitleListButton.svelte` prints two lines.
- [ ] T014 Verify REQ-003 heart toggle and aria-pressed (`app/frontend/src/lib/discover/TitleFavouriteButton.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleFavouriteButton.test.ts)` exits 0 and prints `Test Files  1 passed` with the aria-pressed case.
- [ ] T015 Verify REQ-004 hero order (`app/frontend/src/lib/discover/TitleHeroActions.svelte`). Verify: `rg -n 'TitleListButton|TitleFavouriteButton' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints four lines: two imports and two mounts after Mark watched.
- [ ] T016 Verify REQ-004 line cap (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `(wc -l app/frontend/src/lib/discover/TitlePage.svelte | awk '{print $1}')` prints a number below 800.
- [ ] T017 Verify REQ-005 that a watched movie is dropped from the count, nothing is deleted and Undo brings it back (`app/frontend/src/lib/discover/TitleListButton.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleListButton.test.ts -t Watchlist)` exits 0 and prints `Test Files  1 passed`.
- [ ] T018 Verify REQ-006 word checks and build (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `(npm --prefix app/frontend run build)` exits 0 and prints the vite build summary with no word check failure.
- [ ] T025 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Verify REQ-007 design system and code skill sync (`design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'TitleListButton|TitleFavouriteButton' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md)` exits 0 and prints two recipe lines.
- [ ] T020 Run type check, lint and unit suite (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0 and prints `Test Files` passed.
- [ ] T021 Run the title page buttons e2e project (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0 and prints passed tests.
- [ ] T022 Verify the lists pill and heart cases in the title page buttons e2e project (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -q 'lists|favourite|Watchlist' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons) && echo ok` prints `ok`.
- [ ] T023 Run the structure check with the structure tag (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- [ ] T024 Run the citation checker from the root of the repository (`specs/007-f02-title-page-buttons/008-lists-and-favourite-buttons`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T029 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No B blocked tasks remaining
- [ ] Manual verification passed
- [ ] `TitleListButton.test.ts`, `TitleFavouriteButton.test.ts`, the `titlebuttons` e2e project, `node design-system/scripts/check.mjs` and `go test -tags structure ./app/backend/tools/structurecheck` pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
