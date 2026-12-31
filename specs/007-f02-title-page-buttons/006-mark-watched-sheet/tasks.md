---
title: "Tasks: Phase 6: Mark watched menu, sheet and episode ticks"
description: "Ordered tasks to build the Mark watched button and sheet on feature 1's client, add the season entries and inline question, place TargetPlays, test and document."
trigger_phrases:
  - "mark watched sheet tasks"
  - "title page mark watched tasks"
  - "mark watched episode ticks tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: mark-watched-sheet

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

- [ ] T021 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the phase 5 files and feature 1 shared parts exist (`app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte`, `app/frontend/src/lib/mediafiles/plays.svelte.ts`, `app/frontend/src/lib/mediafiles/PlayTick.svelte`, `app/frontend/src/lib/mediafiles/DateSheet.svelte`, `app/frontend/src/lib/discover/TargetPlays.svelte`, `app/frontend/src/lib/shows/SeasonCard.svelte`, `app/frontend/src/lib/discover/TitleHeroActions.svelte`). Verify: `test -f app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && test -f app/frontend/src/lib/mediafiles/PlayTick.svelte && test -f app/frontend/src/lib/mediafiles/DateSheet.svelte && test -f app/frontend/src/lib/discover/TargetPlays.svelte && test -f app/frontend/src/lib/shows/SeasonCard.svelte && test -f app/frontend/src/lib/discover/TitleHeroActions.svelte && echo ready` prints `ready`.
- [ ] T002 Confirm feature 1's play routes and dependency folders exist (`app/backend/tools/structurecheck/testdata/route-table.txt`, `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `specs/006-f01-watched-history/004-personal-plays-api`, `specs/006-f01-watched-history/006-episode-tick`, `specs/006-f01-watched-history/008-mark-controls-and-sheets`, `specs/006-f01-watched-history/010-marks-outside-library`). Verify: `rg -n 'POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|PUT /api/v1/my/unwatched' app/backend/tools/structurecheck/testdata/route-table.txt | wc -l` prints `3` and `test -d specs/006-f01-watched-history/003-plays-and-hidden-tables && test -d specs/006-f01-watched-history/004-personal-plays-api && test -d specs/006-f01-watched-history/006-episode-tick && test -d specs/006-f01-watched-history/008-mark-controls-and-sheets && test -d specs/006-f01-watched-history/010-marks-outside-library && echo ready` prints `ready`.
- [ ] T003 Confirm the new parts are absent, no second client or store exists, and target docs exist (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `test ! -e app/frontend/src/lib/discover/TitleWatchedButton.svelte && test ! -e app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test ! -e app/frontend/src/lib/discover/CatchUpPrompt.svelte && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && test ! -e app/frontend/src/lib/mediafiles/EpisodeTick.svelte && test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f design-system/guides/controls.md && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Use feature 1's exported `plays.ts` and `plays.svelte.ts` through `app/frontend/src/lib/mediafiles/index.ts` and add no second play client or per-title store. Verify: `test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && rg -q 'plays\.svelte\.ts' app/frontend/src/lib/mediafiles/index.ts && echo shared` prints `shared`.
- [ ] T005 Create the Mark watched button and its tests (`app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleWatchedButton.test.ts`). Verify: `test -f app/frontend/src/lib/discover/TitleWatchedButton.svelte && test -f app/frontend/src/lib/discover/TitleWatchedButton.test.ts && rg -q 'ActionButton' app/frontend/src/lib/discover/TitleWatchedButton.svelte && echo present` prints `present`.
- [ ] T006 Create the popover and sheet with scope and date choices, batches of at most 200 and Undo, the busy, failed and part-saved states, the plays reload on open and the focus return, and its tests (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`, `app/frontend/src/lib/discover/TitleWatchedSheet.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0.
- [ ] T007 Wire feature 1's plays store, the toasts and `refreshWatched()` after mark and Undo, with no separate state file (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`). Verify: `rg -q 'refreshWatched' app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && echo ok` prints `ok`.
- [ ] T008 Mount `TitleWatchedButton` for every title, `TargetPlays` with `seasonsOnly` for a show outside the Library (one `Mark watched` control on the page) (update `title-page.test.ts` for the mount) and the facts `Watched` row, keeping `TitlePage.svelte` under 800 lines (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/TitleMovieFacts.svelte`, `app/frontend/src/lib/discover/title-page.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/title-page.test.ts)` exits 0 and `rg -q 'TitleWatchedButton' app/frontend/src/lib/discover/TitleHeroActions.svelte && rg -q 'TargetPlays' app/frontend/src/lib/discover/TitlePage.svelte && rg -q 'seasonsOnly' app/frontend/src/lib/discover/TitlePage.svelte && test "$(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)" -le 800 && echo ok` prints `ok`.
- [ ] T009 Pass `ontick`, `inlineQuestion` and `episodes` to feature 1's `PlayTick` on the unwatched title page rows, and save the chosen episodes with a toast and Undo. Do not edit `PlayTick.svelte` (`app/frontend/src/lib/shows/SeasonFolds.svelte`). `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). Here the page passes the loaded `episodes`. Verify: `rg -q 'inlineQuestion' app/frontend/src/lib/shows/SeasonFolds.svelte && rg -q 'ontick' app/frontend/src/lib/shows/SeasonFolds.svelte && echo ok` prints `ok`.
- [ ] T010 Add `Mark season watched` to the season dots menu and the opened season (`app/frontend/src/lib/shows/SeasonCard.svelte`, `app/frontend/src/lib/shows/SeasonFolds.svelte`). Verify: `rg -q 'titleWatched.markSeason' app/frontend/src/lib/shows/SeasonCard.svelte && echo ok` prints `ok`.
- [ ] T011 Export the new discover components (`app/frontend/src/lib/discover/index.ts`). Verify: `rg -q 'TitleWatchedButton' app/frontend/src/lib/discover/index.ts && rg -q 'TitleWatchedSheet' app/frontend/src/lib/discover/index.ts && echo ok` prints `ok`.
- [ ] T012 Add English Mark watched button and sheet keys to `app/frontend/src/lib/core/i18n/messages/en/discover.json` and reuse feature 1's mediafiles keys. Verify: `rg -q 'discover.titleWatched.mark' app/frontend/src/lib/core/i18n/messages/en/discover.json && rg -q 'discover.titleWatched.undo' app/frontend/src/lib/core/i18n/messages/en/discover.json && echo ok` prints `ok`.
- [ ] T013 Confirm the title page mark components call feature 1's plays store and make no direct play route call, and that no second client, store, tick or question host exists (`app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleWatchedSheet.svelte`). Verify: `! rg -q '/my/plays|/my/unwatched|/titles/.*/watched' app/frontend/src/lib/discover/TitleWatchedButton.svelte app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && test ! -e app/frontend/src/lib/mediafiles/EpisodeTick.svelte && test ! -e app/frontend/src/lib/discover/CatchUpPrompt.svelte && echo shared` prints `shared`.
- [ ] T014 Extend the title page browser spec for next episode, season, whole show and movie marks, inside and outside the Library, the toasts, Undo, the inline question with both buttons, the season entries and the Kid rule on desktop, phone, light, dark and right to left (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -q 'Mark watched' app/tests/discover/title-page-buttons.spec.ts && rg -q 'Only this one' app/tests/discover/title-page-buttons.spec.ts && echo ok` prints `ok`.
- [ ] T020 Answer `true` from `ontick` after a save, and call `reportFinished` from the sheet for a movie or a finishing episode, with `finishesSeason` of feature 1 (`app/frontend/src/lib/discover/TitleWatchedSheet.svelte`, `app/frontend/src/lib/shows/SeasonFolds.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Update the design system title page README, screenshots and `pictures.json`, `guides/controls.md` and the code skill recipe in one task when this screen and rule change (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`, `design-system/pictures.json`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'Mark watched|TitleWatchedButton' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'Mark watched|earlier' design-system/guides/controls.md && rg -q 'TitleWatchedButton|Mark watched' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && test -f design-system/pictures.json && ls 'design-system/pages/title/[kind]/[tmdb]/screenshots'/*.png >/dev/null && echo ok` prints `ok`.
- [ ] T016 Run the frontend checks, unit tests and web build from the repository root. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo ok` prints `ok`.
- [ ] T017 Run the title page, plays and Kid browser projects (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons && npm --prefix app/frontend run e2e -- --project=plays && npm --prefix app/frontend run e2e -- --project=kid) && echo ok` prints `ok`.
- [ ] T019 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T018 Run the structure check, design system check and citation checker after the docs update (`sk-code--holyarrs`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck) && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The `titlebuttons` and `kid` browser projects, unit tests, `node design-system/scripts/check.mjs` and the structure check pass with the new docs in the same commit
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Dependencies**: `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/`, `004-season-cards-episode-rows/`, `005-watched-progress-episode-ticks/`, `specs/006-f01-watched-history/003-plays-and-hidden-tables/`, `004-personal-plays-api/`, `006-episode-tick/`, `008-mark-controls-and-sheets/`, `010-marks-outside-library/`
<!-- /ANCHOR:cross-refs -->

---
