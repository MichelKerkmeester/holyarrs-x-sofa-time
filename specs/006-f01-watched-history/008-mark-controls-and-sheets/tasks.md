---
title: "Tasks: Season tick and date sheets"
description: "Ordered tasks for the reusable season tick, date sheet and mark sheet parts, their Library mounts, message keys, tests and design and skill updates. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "mark controls and date sheets tasks"
  - "season tick and date sheets tasks"
  - "phase 8 mark controls and sheets tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Season tick and date sheets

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command. Boxes stay unticked until the phase build runs.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T031 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0.
- [ ] T001 Confirm the phase 6 plays store and phase 7 plays route exist (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `(test -e app/frontend/src/lib/mediafiles/plays.ts && test -e app/frontend/src/lib/mediafiles/PlayTick.svelte && test -e app/backend/internal/mediaservers/routes_plays.go && echo present)` prints `present`.
- [ ] T002 Confirm the new marking components do not exist yet (`app/frontend/src/lib/mediafiles/SeasonTick.svelte`). Verify: `(test ! -e app/frontend/src/lib/mediafiles/SeasonTick.svelte && test ! -e app/frontend/src/lib/mediafiles/DateSheet.svelte && test ! -e app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the season batch, number mapping, earlier-episode, date choice, date update API helper and rewatch helpers while reusing the phase 6 `PlayEpisode` and `PlayTarget` types (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `rg -n 'export function (seasonEpisodes|episodeNumbers|earlierUnwatched|dateChoiceToIso|rewatchAllowed|datedBody|updatePlay)' app/frontend/src/lib/mediafiles/plays.ts` prints seven lines and `! rg -q 'export (interface|type) (PlayEpisode|PlayTarget)' app/frontend/src/lib/mediafiles/plays.ts && echo clean` prints `clean`.
- [ ] T004 Add the season, episode, movie, date update, rewatch, remove, restore and Undo actions on the plays store (`app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `rg -n 'export (async )?function (markSeason|markEpisode|markMovie|addRewatch|undoCreated|removeWatched|restoreWatched|updatePlayDate)' app/frontend/src/lib/mediafiles/plays.svelte.ts` prints eight lines.
- [ ] T005 Create the date sheet of picture `k-date` with its month grid, `DayGrid.svelte` (`app/frontend/src/lib/mediafiles/DateSheet.svelte`). Verify: `rg -n "mediafiles[.]date[.](title|now|release|pick|save|unknown)" app/frontend/src/lib/mediafiles/DateSheet.svelte` prints at least three lines.
- [ ] T006 Create the mark played sheet with the earlier-episode question, date sheet and rewatch choice (`app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte`). Verify: `rg -n 'DateSheet|earlierUnwatched|rewatch' app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte` prints at least three lines.
- [ ] T007 Create the season tick control with none, some and all state (`app/frontend/src/lib/mediafiles/SeasonTick.svelte`). Verify: `rg -n 'MarkPlayedSheet|aria-pressed|SeasonTickState' app/frontend/src/lib/mediafiles/SeasonTick.svelte` prints at least three lines.
- [ ] T008 Re-export all plays helpers, the plays state and actions, and the three new components from the mediafiles barrel (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `(rg -o 'playsNow|loadPlays|episodeStateOf|tickEpisode|untickEpisode|markMovie|markSeason|markEpisode|addRewatch|undoCreated|removeWatched|restoreWatched|updatePlayDate|updatePlay|SeasonTick|DateSheet|MarkPlayedSheet' app/frontend/src/lib/mediafiles/index.ts | sort -u | wc -l | tr -d ' ')` prints `17`.
- [ ] T009 Mount the season tick and episode tick in the Library season cards (`app/frontend/src/lib/shows/SeasonFolds.svelte`). Verify: `rg -n 'SeasonTick|PlayTick' app/frontend/src/lib/shows/SeasonFolds.svelte` prints at least two lines.
- [ ] T010 Mount the season tick and episode tick in the fallback show page rows (`app/frontend/src/lib/shows/ShowPage.svelte`). Verify: `rg -n 'SeasonTick|PlayTick' app/frontend/src/lib/shows/ShowPage.svelte` prints at least two lines.
- [ ] T011 Add the English marking, date and rewatch keys (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `(rg -qF '"mediafiles.date.release"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && rg -qF '"mediafiles.mark.' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && echo ok)` prints `ok`.
- [ ] T022 Wire `PlayTick` to open `MarkPlayedSheet` in episode mode when an unticked episode has earlier unwatched aired episodes, sending `Mark {list}` as one episode batch, `Only this one` as one single episode and nothing on close, with the optional `episodes` and `inlineQuestion` props, while keeping readonly free of writes (`app/frontend/src/lib/mediafiles/PlayTick.svelte`). Verify: `rg -n 'MarkPlayedSheet|earlierUnwatched|readonly|inlineQuestion' app/frontend/src/lib/mediafiles/PlayTick.svelte` prints at least three lines.
- [ ] T023 Add the per air day season marks, the part-way failure path and the one-save guard with their tests (`app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0.
- [ ] T024 Add the keyboard, focus and screen reader rules of `plan.md` to the sheets and the grid (`app/frontend/src/lib/mediafiles/DayGrid.svelte`). Verify: `rg -n 'role="grid"|aria-current' app/frontend/src/lib/mediafiles/DayGrid.svelte` prints two lines.
- [ ] T012 Add unit tests for the season batch over 200, aired episodes, season removal with an Undo that keeps `import_run_id`, the passed and read episode list, the inline question, the `ontick` report, date choices, earlier question, updatePlay and updatePlayDate cache refresh, rewatch and number mapping (`app/frontend/src/lib/mediafiles/plays.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0.
- [ ] T013 Add browser cases for season tick, earlier question from PlayTick on a Library show card and on the title page and from MarkPlayedSheet, date sheet and rewatch (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T014 Update the design system planned list and page docs and the code skill state, accessibility and UI part recipe with the marking parts (`design-system/planned.json`, `design-system/planned.md`, `design-system/pages/library/[id]/README.md`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'SeasonTick' design-system/planned.md && rg -q 'SeasonTick' 'design-system/pages/library/[id]/README.md' && rg -q 'SeasonTick' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && echo ok` prints `ok`.
- [ ] T026 Create the floor, ceiling and clamp helpers with their tests (`app/frontend/src/lib/mediafiles/month-picker.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/month-picker.test.ts)` exits 0. Rollback: revert the phase commit.
- [ ] T027 Create the year and month picker and open it from the heading of `DayGrid.svelte` (`app/frontend/src/lib/mediafiles/MonthPicker.svelte`). Verify: `rg -n 'MonthPicker' app/frontend/src/lib/mediafiles/DayGrid.svelte` prints at least two lines. Rollback: revert the phase commit.
- [ ] T028 Add the picker keys and `mediafiles.rewatch.adds` (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `rg -c '"mediafiles\.(date\.(chooseMonth|years|months|backToDays|backToYears)|rewatch\.adds)"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` prints `6`. Rollback: revert the phase commit.
- [ ] T029 Add the browser cases for the picker by click, touch and keyboard, and for a play without a date (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0. Rollback: revert the phase commit.
- [ ] T030 Show a play without a date in the sheet and report a finished movie or season, with unit tests (`app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte`). Verify: `rg -n 'reportFinished' app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte` prints at least one line. Rollback: revert the phase commit.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the Svelte type check (`app/frontend/tsconfig.json`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T016 Run the frontend lint (`app/frontend/eslint.config.js`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T017 Run the whole frontend unit suite (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T018 Run the plays browser project (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T019 Check that no visible word sits in a page or component (`app/frontend/scripts/page-words.mjs`). Verify: `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found`.
- [ ] T025 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Run the design system check and the citation check of the code skill (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T021 Confirm the title page stays untouched (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing.
- [ ] T032 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The three marking parts are exported and mounted on Library show cards, the frontend checks and `plays` browser tests pass, and the design system check and citation check pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-watched-history/research/research.md`
- **Predecessor**: See `../007-dates-and-month-api/`
- **Successor**: See `../009-watched-history-page/`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
- **Title page consumer**: See `../../../007-f02-title-page-buttons/006-mark-watched-sheet/`
<!-- /ANCHOR:cross-refs -->

---
