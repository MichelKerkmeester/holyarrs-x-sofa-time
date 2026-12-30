---
title: "Tasks: Episode tick on show cards"
description: "Ordered tasks to build the plays module, rune state, PlayTick part, both show card mounts, messages, Vitest and Playwright tests, the plays project, design system notes and code skill updates, then verify the phase."
trigger_phrases:
  - "episode tick tasks"
  - "play tick tasks"
  - "phase 6 watched history tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Episode tick on show cards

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.

Shell variables: `R` is `.`, the root of the repository. `D` is `design-system`. `S` is `fork/sk-code--holyarrs`. Run web commands from a clone path without spaces.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T028 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0.
- [ ] T001 Confirm the two Library show card files exist (`app/frontend/src/lib/shows/SeasonFolds.svelte`, `ShowPage.svelte`). Verify: `test -f app/frontend/src/lib/shows/SeasonFolds.svelte && test -f app/frontend/src/lib/shows/ShowPage.svelte && echo ok` prints `ok`.
- [ ] T002 Confirm the design system and code skill folders exist (`design-system/planned.json`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `test -f design-system/planned.json && test -f fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the plays API helpers, key rule, number rule, the aired rule, payload builders and pure state updates (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `rg -n 'export function playTarget|export function targetPath|export function episodeNumbers|export function playBody' app/frontend/src/lib/mediafiles/plays.ts` prints four lines.
- [ ] T004 Create the Vitest tests for key choice, number remap, single-episode payload, toggle, hide, undo, the aired rule, matching on TMDB numbers, an untick with two plays and its Undo, the `import_run_id` sent by the Undo, the `pending`/`ontick`/`pressed` callback path and the `readonly` display path (`app/frontend/src/lib/mediafiles/plays.test.ts`). Verify: `(npm --prefix app/frontend run test -- plays.test.ts)` prints a passed summary and exits 0.
- [ ] T005 Create the shared rune cache with load, state read, tick, untick and sign-out reset (`app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `rg -n 'export const playsNow|export function (loadPlays|episodeStateOf|tickEpisode|untickEpisode)|onSignedOut' app/frontend/src/lib/mediafiles/plays.svelte.ts` prints at least six lines.
- [ ] T006 Create the accessible tick part with optional `pending`, `ontick`, `pressed` and `readonly` (`app/frontend/src/lib/mediafiles/PlayTick.svelte`). Verify: `rg -n 'play-tick|aria-pressed|inset-inline-end|--tap|pending|ontick|pressed|readonly' app/frontend/src/lib/mediafiles/PlayTick.svelte` prints at least five lines.
- [ ] T023 Add the one-write guard, the failure and `404` paths, the reread and `refreshWatched()`, with their tests (`app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `(npm --prefix app/frontend run test -- plays.test.ts)` exits 0.
- [ ] T007 Export the new part, all `plays.ts` helpers and types, and the `plays.svelte.ts` state and actions from the module border (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `(rg -o 'PlayTick|playTarget|targetPath|episodeNumbers|playBody|loadTitle|addPlay|removePlay|hidePlay|mergeEpisode|markCreated|markRemoved|isAired|playsNow|loadPlays|episodeStateOf|tickEpisode|untickEpisode' app/frontend/src/lib/mediafiles/index.ts | sort -u | wc -l | tr -d ' ')` prints `18`.
- [ ] T008 Mount `PlayTick` on each episode card in the season shelf using the card's `c.key` (`app/frontend/src/lib/shows/SeasonFolds.svelte`). Verify: `rg -n 'PlayTick|mediafiles/index|c\.key' app/frontend/src/lib/shows/SeasonFolds.svelte` prints at least two lines.
- [ ] T009 Mount `PlayTick` in the episode action snippet for the no-TMDB fallback (`app/frontend/src/lib/shows/ShowPage.svelte`). Verify: `rg -n 'PlayTick|playTarget|episodeNumbers' app/frontend/src/lib/shows/ShowPage.svelte` prints at least three lines.
- [ ] T010 Add the `mediafiles.plays.*` English messages (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `rg -c '"mediafiles\.plays\.' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` prints `15`.
- [ ] T011 Create the Playwright spec for the tick, reload, Undo, second person, off switch, synced hide, phone, dark and RTL (`app/tests/mediafiles/plays.spec.ts`). Verify: `rg -n 'play-tick|Undo|watch-history' app/tests/mediafiles/plays.spec.ts` prints at least three lines.
- [ ] T012 Add the `plays` project with its test match and setup dependency (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'plays'|mediafiles/plays.spec.ts" app/frontend/playwright.config.ts` prints two lines.
- [ ] T013 Run the local frontend checks after the implementation (`app/frontend/src/lib/mediafiles/`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T014 Update the design system planned list and regenerate the planned table (`design-system/planned.json`, `planned.md`). Verify: `rg -n 'play-tick' design-system/planned.json design-system/planned.md` prints at least two lines.
- [ ] T015 Update the two page READMEs with the episode tick rule (`design-system/pages/library/[id]/README.md`, `pages/title/[kind]/[tmdb]/README.md`). Verify: `rg -n 'tick' 'design-system/pages/library/[id]/README.md' 'design-system/pages/title/[kind]/[tmdb]/README.md'` prints at least two lines.
- [ ] T016 Update the code skill state, accessibility and test references for the new part and rule (`fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `ui-tokens-rtl-a11y.md`, `testing-and-checks.md`). Verify: `rg -n 'plays' fork/sk-code--holyarrs/references/frontend/state-and-runes.md fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints three lines.
- [ ] T025 Add `FinishedPlay`, `finishesSeason`, `loadSeasonEpisodes`, `onFinishedPlay` and `reportFinished`, raise the signal in `PlayTick` and export the names (`app/frontend/src/lib/mediafiles/plays.svelte.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 with the signal cases. Rollback: revert the phase commit.
- [ ] T026 Pass the season list as `episodes` to each `PlayTick` mount (`app/frontend/src/lib/shows/SeasonFolds.svelte`). Verify: `rg -n 'episodes=\{' app/frontend/src/lib/shows/SeasonFolds.svelte` prints at least one line. Rollback: revert the phase commit.
- [ ] T027 Keep `date_unknown` through untick and Undo, with its test (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `rg -n 'date_unknown' app/frontend/src/lib/mediafiles/plays.ts` prints at least one line. Rollback: revert the phase commit.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T017 Run the three frontend checks from `phases.json` (`app/frontend/src`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T018 Build the web app and run the `plays` e2e project (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=plays)` exits 0 and the Playwright list shows every test passed.
- [ ] T024 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Run the design system driver from the repository root (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Run the citation check of the code skill (`fork/sk-code--holyarrs/`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T021 Confirm the title page and backend are not edited by this phase (`app/frontend/src/lib/discover/TitlePage.svelte`, `app/backend`). Verify: `! rg -n 'PlayTick' app/frontend/src/lib/discover/TitlePage.svelte && echo clean` prints `clean`.
- [ ] T022 Check the new message keys have no banned word (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `! rg -n 'Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && echo clean` prints `clean`.
- [ ] T029 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Frontend checks, the `plays` e2e project, the design system driver and the citation check all pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../005-synced-join-and-dedupe/spec.md`
- **Next phase**: See `../007-dates-and-month-api/spec.md`
<!-- /ANCHOR:cross-refs -->

---
