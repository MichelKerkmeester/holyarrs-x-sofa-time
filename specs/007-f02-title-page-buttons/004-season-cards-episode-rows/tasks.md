---
title: "Tasks: Season cards, dots menu and episode rows"
description: "Ordered tasks to build the season card, dots menu, season and episode downloads, Save to device sheet, member Request and verification."
trigger_phrases:
  - "season cards episode rows tasks"
  - "season dots menu checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: season-cards-episode-rows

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

- [ ] T024 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the current season section and Snippet slots (`app/frontend/src/lib/shows/SeasonFolds.svelte`, `app/frontend/src/lib/shows/EpisodeList.svelte`). Verify: `rg -n 'role="group"|<Shelf|action\?: Snippet|status\?: Snippet' app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/EpisodeList.svelte` prints lines 85 and 96, plus EpisodeList lines 34 and 35.
- [ ] T002 Confirm the title page passes only metadata seasons today (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `rg -n 'SeasonFolds tmdb' app/frontend/src/lib/discover/TitlePage.svelte` prints one line at 666.
- [ ] T003 Confirm the shows e2e project and the `titlebuttons` project exist (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: '(shows|titlebuttons)'" app/frontend/playwright.config.ts` prints two lines.
- [ ] T004 Confirm `SeasonSummary` has the server facts used for cards (`app/backend/internal/shows/show_info.go`, `app/frontend/src/lib/core/types.ts`). Verify: `rg -n 'type SeasonSummary|interface SeasonSummary' app/backend/internal/shows/show_info.go app/frontend/src/lib/core/types.ts` prints two lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Create `SeasonCard.svelte` with `seasonState`, `seasonReleaseScope`, the card layout and the manager dots menu (`app/frontend/src/lib/shows/SeasonCard.svelte`). Verify: `rg -n 'seasonState|seasonReleaseScope|shows.seasonCard.download|shows.seasonCard.checkReleases|shows.seasonCard.saveToDevice' app/frontend/src/lib/shows/SeasonCard.svelte` prints at least five lines.
- [ ] T006 Add `SeasonCard.test.ts` for every state, manager and member menus, Kid hiding, missing title id and release scope (`app/frontend/src/lib/shows/SeasonCard.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts` exits 0.
- [ ] T007 Add the optional tick snippet and row action end layout to `EpisodeList.svelte` without changing existing callers (`app/frontend/src/lib/shows/EpisodeList.svelte`). Verify: `rg -n 'tick\?: Snippet|@render tick' app/frontend/src/lib/shows/EpisodeList.svelte` prints at least two lines.
- [ ] T008 Rework `SeasonFolds.svelte` to render `SeasonCard` stacks, load all episodes of an owned show once from `/titles/{id}/episodes?files=1`, keep the metadata fallback, keep `PlayTick` in the row `tick` slot and `SeasonTick` on the card, wire Download season, Check releases, episode Download, member Request and the Save to device sheet (`app/frontend/src/lib/shows/SeasonFolds.svelte`). `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). Verify: `rg -n 'SeasonCard|/episodes\\?files=1|item_id|keep_up_to_date: true|saveHref|EpisodeList' app/frontend/src/lib/shows/SeasonFolds.svelte` prints at least six lines.
- [ ] T020 Add the `compact` rows to `EpisodeList.svelte` and the `accent` menu entry to `Menu.svelte` (`app/frontend/src/lib/shows/EpisodeList.svelte`, `app/frontend/src/lib/ui/Menu.svelte`). Verify: `rg -n 'compact\?: boolean' app/frontend/src/lib/shows/EpisodeList.svelte` and `rg -n 'accent\?: boolean' app/frontend/src/lib/ui/Menu.svelte` print one line each.
- [ ] T021 Create the one read of this title's downloads with tests for the per-season and title percentage (`app/frontend/src/lib/discover/title-downloads.svelte.ts`, `app/frontend/src/lib/discover/title-downloads.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/discover/title-downloads.test.ts` exits 0.
- [ ] T009 Pass server seasons, title id, permissions, the reload callback and the season ReleaseSheet into the title page (`app/frontend/src/lib/discover/TitlePage.svelte`). Show the heading line, the card percentage from `/downloads/view` and the card `Download` for an unowned show. Verify: `rg -n 'serverSeasons|seasonReleaseScope|ReleaseSheet|SeasonFolds' app/frontend/src/lib/discover/TitlePage.svelte` prints at least four lines.
- [ ] T010 Forward the shared reload callback in the hero actions and export the new component and helpers (`app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/lib/shows/index.ts`, `app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'SeasonCard|seasonReleaseScope' app/frontend/src/lib/shows/index.ts app/frontend/src/lib/discover/index.ts` prints at least three lines.
- [ ] T011 Add the new words to both message files (`app/frontend/src/lib/core/i18n/messages/en/shows.json`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -n 'shows.seasonCard.onServer|discover.titlePage.seasonDownloadStarted' app/frontend/src/lib/core/i18n/messages/en/shows.json app/frontend/src/lib/core/i18n/messages/en/discover.json` prints one line from each file.
- [ ] T012 Extend the title page e2e spec with season cards, dots menu, Download season route bodies, Check releases scope, Save to device sheet, episode Download `item_id` and member Request (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n 'season-card|Download season|Check releases|Save to device|item_id' app/tests/discover/title-page-buttons.spec.ts` prints at least five lines.
- [ ] T022 Move the live refresh season test to the season card (`app/tests/whole-app/live-refresh.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=liverefresh` exits 0.
- [ ] T013 Update the design-system title page README, four pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill in the same change as the season cards, dots menu and episode rows (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/desktop-light.png`, `design-system/pictures.json`, `design-system/guides/controls.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `node design-system/scripts/check.mjs` exits 0 and `rg -n 'season card|dots menu|Download season' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints matching lines in both files.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the frontend build, type check, lint and unit tests (`app/frontend/package.json`). Verify: `npm --prefix app/frontend run build` exits 0, `npm --prefix app/frontend run check` exits 0, `npm --prefix app/frontend run lint` exits 0 and `npm --prefix app/frontend run test` prints passing test files.
- [ ] T015 Run the shows Playwright project (`app/tests/shows/shows.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=shows` exits 0 and prints a passing shows spec.
- [ ] T016 Run the title page Playwright project (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and prints a passing title page buttons spec.
- [ ] T017 Run the full structure check (`app/backend/tools/structurecheck`). Verify: `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T019 Run feature 1's plays project against the new season cards (`app/frontend/playwright.config.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=plays` exits 0.
- [ ] T023 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T018 Run the design-system driver and citation check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0. From the root of the repository `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T025 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Season cards show server facts and the dots menu, Download season and episode Download send the right bodies, member Request works and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../003-movie-download-add-sheet/spec.md`
- **Successor phase**: See `../005-watched-progress-episode-ticks/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
- **Design system**: See `../../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---
