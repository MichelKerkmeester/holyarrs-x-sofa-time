---
title: "Tasks: Phase 5: watched progress and server progress"
description: "Ordered tasks for the watched and server progress panel, the next episode and watched dates."
trigger_phrases:
  - "watched progress episode ticks tasks"
  - "title page watched progress tasks"
  - "watched and server progress tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: watched-progress-episode-ticks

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
- [ ] T001 Confirm the predecessor phase 4 files and feature 1's shared play parts exist (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/shows/SeasonCard.svelte`, `app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `test -f app/frontend/src/lib/discover/TitleHeroActions.svelte && test -f app/frontend/src/lib/shows/SeasonCard.svelte && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && echo ready` prints `ready`.
- [ ] T002 Confirm feature 1's per-title read route and dependency folders exist (`app/backend/tools/structurecheck/testdata/route-table.txt`, `specs/006-f01-watched-history/004-personal-plays-api`, `specs/006-f01-watched-history/005-synced-join-and-dedupe`, `specs/006-f01-watched-history/006-episode-tick`). Verify: `rg -q 'GET /api/v1/my/watched/\{kind\}/\{key\}' app/backend/tools/structurecheck/testdata/route-table.txt && test -d specs/006-f01-watched-history/004-personal-plays-api && test -d specs/006-f01-watched-history/005-synced-join-and-dedupe && test -d specs/006-f01-watched-history/006-episode-tick && echo ready` prints `ready`.
- [ ] T003 Confirm the design system title page doc and code skill recipe exist and the new progress parts do not (`design-system/pages/title/[kind]/[tmdb]/README.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && test ! -e app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte && test ! -e app/frontend/src/lib/discover/TitleServerProgress.svelte && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T019 Pin the old-app counts before any change (`app/backend/internal/arrapi/aired_unchanged_test.go`). Verify: `(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged')` exits 0.
- [ ] T020 Add the aired counts to the show answers with their tests (`app/backend/internal/shows/show_info.go`, `show_info_batch.go`, `episode_order.go`, `aired_count_test.go`, `mediafiles/store_show_batch.go`, `library/store_episode_lists.go`, `cmd/holyarrs/openapi.json`, `app/frontend/src/lib/core/types.ts`). Verify: `(go test ./app/backend/internal/shows ./app/backend/internal/arrapi ./app/backend/cmd/holyarrs)` exits 0.
- [ ] T004 Add `titleWatchedTotals` and `nextEpisode` with their tests (`app/frontend/src/lib/mediafiles/watched.ts`, `app/frontend/src/lib/mediafiles/watched.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0.
- [ ] T005 Create the server part with season segments and its tests (`app/frontend/src/lib/discover/TitleServerProgress.svelte`, `app/frontend/src/lib/discover/TitleServerProgress.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleServerProgress.test.ts)` exits 0.
- [ ] T006 Confirm feature 1's plays store is exported and add no second store or play client (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -q 'plays\.svelte\.ts' app/frontend/src/lib/mediafiles/index.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && echo shared` prints `shared`.
- [ ] T007 Add `next up` to the season card, the phone heading and the episode row, and the watched date to rows (`app/frontend/src/lib/shows/SeasonCard.svelte`, `app/frontend/src/lib/shows/SeasonFolds.svelte`, `app/frontend/src/lib/shows/EpisodeList.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts)` exits 0.
- [ ] T008 Create the watched part and its unit tests (`app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte`, `app/frontend/src/lib/mediafiles/TitleWatchedProgress.test.ts`). Include the loading row and the unowned show case (no season request with nothing watched, at most 4 at a time). Verify: `rg -q 'loadPlays|playsNow' app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte && echo present` prints `present`.
- [ ] T009 Export the watched part and both helpers (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -q 'TitleWatchedProgress' app/frontend/src/lib/mediafiles/index.ts && rg -q 'titleWatchedTotals' app/frontend/src/lib/mediafiles/index.ts && echo ok` prints `ok`.
- [ ] T010 Mount both progress parts above the action row and pass kind, TMDB id and season facts (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `rg -q 'TitleWatchedProgress' app/frontend/src/lib/discover/TitleHeroActions.svelte && rg -q 'TitleServerProgress' app/frontend/src/lib/discover/TitleHeroActions.svelte && test "$(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)" -le 800 && echo ok` prints `ok`.
- [ ] T011 Run feature 1's plays project against the changed rows (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T012 Add the progress, next and watched date keys (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T013 Extend the title page browser spec with the panel, `next up`, watched dates, phone, light, dark, right to left, watch history off and a 404 answer (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0.
- [ ] T023 Show `aired` and `aired_in_library` of a show and its seasons in the `title` command and make its test know them (`fork/holyarrs-cli/cmd_library.go`, `fork/holyarrs-cli/library_test.go`, `sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Update the design system title page README, screenshots and `pictures.json` and the code skill recipe in the same commit, when this screen changes (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`, `design-system/pictures.json`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'TitleWatchedProgress|watched progress' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'watched progress' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && test -f design-system/pictures.json && ls 'design-system/pages/title/[kind]/[tmdb]/screenshots'/*.png >/dev/null && echo ok` prints `ok`.
- [ ] T015 Run the frontend checks, unit tests and web build from the repository root (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo ok` prints `ok`.
- [ ] T016 Run the title page browser project from the repository root (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons) && echo ok` prints `ok`.
- [ ] T018 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Run the structure check, design system check and citation checker after the docs update (`sk-code--holyarrs`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck) && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `node design-system/scripts/check.mjs`, the title page browser project and the unit tests pass with the new docs in the same commit
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Dependencies**: `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/`, `specs/006-f01-watched-history/004-personal-plays-api/`, `specs/006-f01-watched-history/005-synced-join-and-dedupe/`, `specs/006-f01-watched-history/006-episode-tick/`
<!-- /ANCHOR:cross-refs -->

---
