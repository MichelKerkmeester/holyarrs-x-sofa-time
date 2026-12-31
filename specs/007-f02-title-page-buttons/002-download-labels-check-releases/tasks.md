---
title: "Tasks: Labelled Download and visible Check releases"
description: "Ordered tasks to extract the hero action row, add missing-season and release labels, move Check releases beside Trailer, and verify the title page buttons."
trigger_phrases:
  - "download labels check releases tasks"
  - "title page buttons phase 2 checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: download-labels-check-releases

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

- [ ] T023 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the current title page size and action row (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `wc -l app/frontend/src/lib/discover/TitlePage.svelte` prints `794 app/frontend/src/lib/discover/TitlePage.svelte`.
- [ ] T002 Confirm the current Check releases and unowned movie code (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `rg -n 'checkItem|notOwnedMenu|addToLibrary' app/frontend/src/lib/discover/TitlePage.svelte` prints lines at 303, 310, 580, 582 and 595.
- [ ] T003 Confirm the design-system and code-skill dependencies exist (`design-system/pages/title/[kind]/[tmdb]/README.md`). Verify: `ls 'design-system/pages/title/[kind]/[tmdb]/README.md' app/frontend/playwright.config.ts` prints two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add missing season and movie release word helpers with tests (`app/frontend/src/lib/discover/title-download-words.ts`, `app/frontend/src/lib/discover/title-download-words.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts` prints `1 passed` and exits 0.
- [ ] T005 Create the extracted hero action row with its ask helpers (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitleHeroActions.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts` exits 0.
- [ ] T006 Replace the inline actions snippet in the title page with the new component, add the optional `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet` props with their exact render points, and keep the page under the cap (`app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/TitleHeroActions.svelte`). Render `firstScore('tiles')` first in the facts score row outside the `#ratings` anchor and `firstScore('list')` first in the About ratings card, also when no other score exists. Show the About ratings card when `allScores.length > 0 || firstScore`. Render `titleActions` once at the end of the hero action row through `TitleHeroActions.svelte` and `titleExtras` once directly after the `TitleHero` block. Verify: `test "$(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)" -le 800` exits 0, `rg -n "firstScore\?: Snippet|titleActions\?: Snippet|titleExtras\?: Snippet|firstScore\?\.\('tiles'\)|firstScore\?\.\('list'\)" app/frontend/src/lib/discover/TitlePage.svelte` prints the three prop signatures and both render calls, `rg -n 'allScores\.length \|\| firstScore' app/frontend/src/lib/discover/TitlePage.svelte` prints one line, and `npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts` exits 0.
- [ ] T007 Add owner show season requests and reload (`app/frontend/src/lib/discover/title-owned.svelte.ts`). Verify: `rg -n 'downloadSeasons' app/frontend/src/lib/discover/title-owned.svelte.ts` prints two lines.
- [ ] T008 Create the owned show Download button and its tests (`app/frontend/src/lib/discover/TitleDownloadButton.svelte`, `app/frontend/src/lib/discover/TitleDownloadButton.test.ts`). The tests cover: missing seasons while another downloads, failed show keeps `Retry`, never-add, a member, and a failure on the second of three seasons sending nothing for the third. Verify: `npm --prefix app/frontend run test -- src/lib/discover/TitleDownloadButton.test.ts` exits 0.
- [ ] T009 Label the unowned movie action Download or Download when released and show Check releases beside Trailer, removed from More (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `rg -n 'downloadWhenReleased|discover.titleOwned.checkReleases' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints at least two lines.
- [ ] T021 Remove `trailerFirst` from the title page and the hero, and fill the Download button with the accent (`app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/ui/TitleHero.svelte`, `app/frontend/src/lib/discover/TitleHeroActions.svelte`). Verify: `rg -n 'trailerFirst' app/frontend/src` prints no line, `rg -n 'title-download' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints at least one line, and the `titlebuttons` spec finds Download before Trailer for a manager on an unowned movie.
- [ ] T010 Update the tests that the move breaks: Check releases assertions, the title menu place and the Check releases e2e spec (`app/frontend/src/lib/discover/choose-release-button.test.ts`, `app/frontend/src/lib/mediafiles/leaving-badge-place.test.ts`, `app/tests/discover/check-releases.spec.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/discover/choose-release-button.test.ts src/lib/mediafiles/leaving-badge-place.test.ts` exits 0, `npm --prefix app/frontend run e2e -- --project=checkreleases` exits 0 and `npm --prefix app/frontend run e2e -- --project=checkreleases-phone` exits 0.
- [ ] T020 Draw the hero facts line, genre chips, score tiles and the action row with its divider (`app/frontend/src/lib/discover/title-facts.ts`, `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/ui/TitleHero.svelte`, `app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n 'afterTrailer' app/frontend/src/lib/ui/TitleHero.svelte` prints at least two lines and `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0.
- [ ] T011 Add the new words and public exports (`app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'discover.titlePage.downloadSeasonsRange' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints one line.
- [ ] T012 Register the `titlebuttons` Playwright project and add the title page buttons spec (`app/frontend/playwright.config.ts`, `app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n "name: 'titlebuttons'" app/frontend/playwright.config.ts` prints one line.
- [ ] T013 Update the design-system title page README, four pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill in the same change as the screen and rule change (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/desktop-light.png`, `design-system/pictures.json`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `node design-system/scripts/check.mjs` exits 0 and `rg -n 'Download season' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints a line from each file.
- [ ] T014 Update the frontend testing reference with the new project and commands (`sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -n 'titlebuttons|page-words' sk-code--holyarrs/references/frontend/testing-and-checks.md` prints at least two lines.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the frontend build, type check, lint and unit tests (`app/frontend/package.json`). Verify: `npm --prefix app/frontend run build` exits 0, `npm --prefix app/frontend run check` exits 0, `npm --prefix app/frontend run lint` exits 0 and `npm --prefix app/frontend run test` prints passing test files.
- [ ] T016 Run the title page Playwright project (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and prints a passing title page buttons spec.
- [ ] T017 Run the page words check (`app/frontend/scripts/page-words.mjs`). Verify: `(cd app/frontend && node scripts/page-words.mjs)` exits 0.
- [ ] T018 Run the structure file size check (`app/backend/tools/structurecheck`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap` exits 0.
- [ ] T022 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Run the design-system driver and citation check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0. From the root of the repository, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T024 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The owned show button reads the missing seasons, unowned movie reads Download or Download when released, Check releases sits beside Trailer and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../001-research-title-page-buttons/spec.md`
- **Successor phase**: See `../003-movie-download-add-sheet/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
- **Design system**: See `../../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---
