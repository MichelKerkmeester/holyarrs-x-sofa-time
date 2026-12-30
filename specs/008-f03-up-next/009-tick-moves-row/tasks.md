---
title: "Tasks: Phase 9: tick-moves-row"
description: "Ordered tasks to add the optimistic tick, mark and Undo calls, messages, tests, design system page update and code skill update for the Watch page."
trigger_phrases:
  - "tick moves row tasks"
  - "watch tick tasks"
  - "phase 9 tick moves row tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: tick-moves-row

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

Shell variables: `R` is `.`, the root of the repository. `S` is `fork/sk-code--holyarrs`. `D` is `design-system` inside `R`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T030 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the Watch page, row, poster card, view helper and messages exist from phases 003 to 007 (`app/frontend/src/routes/watch/+page.svelte`, `app/frontend/src/lib/mediafiles/UpNextRow.svelte`, `PosterCell.svelte`, `watch-view.ts`, `app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `test -f app/frontend/src/routes/watch/+page.svelte && test -f app/frontend/src/lib/mediafiles/UpNextRow.svelte && test -f app/frontend/src/lib/mediafiles/PosterCell.svelte && test -f app/frontend/src/lib/mediafiles/watch-view.ts && test -f app/frontend/src/lib/core/i18n/messages/en/watch.json && echo ok` prints `ok`.
- [ ] T002 Confirm the shared tick part, feature 1 plays files, watch e2e project and design system Watch page exist (`app/frontend/src/lib/mediafiles/PlayTick.svelte`, `app/frontend/src/lib/mediafiles/plays.ts`, `app/frontend/src/lib/mediafiles/plays.svelte.ts`, `app/backend/internal/mediaservers/routes_plays.go`, `app/frontend/playwright.config.ts`, `design-system/pages/watch/README.md`). Verify: `test -f app/frontend/src/lib/mediafiles/PlayTick.svelte && test -f app/frontend/src/lib/mediafiles/plays.ts && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && test -f app/backend/internal/mediaservers/routes_plays.go && rg -q "name: 'watch'" app/frontend/playwright.config.ts && test -f design-system/pages/watch/README.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the tick types and pure optimistic helpers, with `markEpisodes` and `unmarkAll` given `addPlay` and `removePlay`, defining no second plays client (`app/frontend/src/lib/mediafiles/watch-tick.ts`). Verify: `rg -q 'TickSnapshot' app/frontend/src/lib/mediafiles/watch-tick.ts && ! rg -q '/my/plays' app/frontend/src/lib/mediafiles/watch-tick.ts && rg -q 'markEpisodes' app/frontend/src/lib/mediafiles/watch-tick.ts && echo ok` prints `ok`.
- [ ] T004 Add `tickShow`, `replaceTick`, `restoreTick` and `canTick` with pending rows, snapshot row and index, top move under Last watched, drop on no next and exact restore (`app/frontend/src/lib/mediafiles/watch-tick.ts`). Verify: `rg -q 'tickShow' app/frontend/src/lib/mediafiles/watch-tick.ts && rg -q 'restoreTick' app/frontend/src/lib/mediafiles/watch-tick.ts && rg -q 'snapshot' app/frontend/src/lib/mediafiles/watch-tick.ts && echo ok` prints `ok`.
- [ ] T005 Add the `rawEpisode` and `moveRowToTop` helpers (`app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `rg -q 'tmdb_season' app/frontend/src/lib/mediafiles/watch-view.ts && rg -q 'moveRowToTop' app/frontend/src/lib/mediafiles/watch-view.ts && echo ok` prints `ok`.
- [ ] T006 Add the eight tick keys to the English Watch messages (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `test "$(rg -c '"watch\.tick\.' app/frontend/src/lib/core/i18n/messages/en/watch.json | tr -d ' ')" = "8" && echo ok` prints `ok`.
- [ ] T007 Place the shared `PlayTick` part on the list row and pass `kind`, `target`, `season`, `episode`, `displaySeason`, `displayEpisode`, `name`, `pressed={false}`, `pending` and `ontick`, with no `episodes` prop because `PlayTick` reads them itself (`app/frontend/src/lib/mediafiles/UpNextRow.svelte`). `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). Verify: `rg -q 'PlayTick' app/frontend/src/lib/mediafiles/UpNextRow.svelte && rg -q 'ontick' app/frontend/src/lib/mediafiles/UpNextRow.svelte && rg -q 'displaySeason' app/frontend/src/lib/mediafiles/UpNextRow.svelte && echo ok` prints `ok`.
- [ ] T008 Place the same `PlayTick` part on the poster card from 768 px up and on the header with the same props and callback (`app/frontend/src/lib/mediafiles/PosterCell.svelte`, `UpNextHero.svelte`). Verify: `rg -q 'PlayTick' app/frontend/src/lib/mediafiles/PosterCell.svelte && rg -q 'ontick' app/frontend/src/lib/mediafiles/PosterCell.svelte && rg -q 'displaySeason' app/frontend/src/lib/mediafiles/PosterCell.svelte && rg -q 'PlayTick' app/frontend/src/lib/mediafiles/UpNextHero.svelte && echo ok` prints `ok`.
- [ ] T009 Export the new `watch-tick.ts` helpers and types and the extended `watch-view.ts` helpers through the module index (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -q 'watch-tick' app/frontend/src/lib/mediafiles/index.ts && rg -q 'moveRowToTop' app/frontend/src/lib/mediafiles/index.ts && echo ok` prints `ok`.
- [ ] T010 Wire `runTick`, `runUndo`, the request counter, refresh after mark and Undo, the toast with Undo and rollback on failure into both Watch routes using feature 1 `addPlay` and `removePlay` (`app/frontend/src/routes/watch/+page.svelte`, `routes/watch/up-next/+page.svelte`). Verify: `rg -q 'addPlay' app/frontend/src/routes/watch/+page.svelte && rg -q 'removePlay' app/frontend/src/routes/watch/+page.svelte && rg -q 'watch.tick.undo' app/frontend/src/routes/watch/+page.svelte && rg -q 'restoreTick' app/frontend/src/routes/watch/+page.svelte && rg -q 'markEpisodes' app/frontend/src/routes/watch/up-next/+page.svelte && echo ok` prints `ok`.
- [ ] T011 Write Vitest tests for `tickShow`, `replaceTick`, `restoreTick`, `markEpisodes` with several episodes and with a failure half way, `unmarkAll`, the pending guard, raw episode mapping and request counter ordering (`app/frontend/src/lib/mediafiles/watch-tick.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts && echo ok` prints `ok`.
- [ ] T012 Extend the view tests for typed raw fields, `rawEpisode` fallback and `moveRowToTop` under Last watched and under another order (`app/frontend/src/lib/mediafiles/watch-view.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts && echo ok` prints `ok`.
- [ ] T013 Add the Playwright spec with the test titles "tick control sits on row, poster card and header", "tick moves row to the top with next episode", "tick undo restores the previous row", "tick failure restores the previous state", "kid tick marks only its own row", "tick asks about earlier episodes" and "tick focus stays with the row" (a moved row, a dropped row, a failed read after a saved mark, and the toast for several episodes) (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=watch --grep "tick" && echo ok` prints `ok`.
- [ ] T014 Capture the after-tick Watch page pictures, update the Watch page README and the two state files in the code skill when the screen and rule change (`design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `fork/sk-code--holyarrs/recipes/frontend/add-state.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`). Verify: `test -f design-system/pages/watch/screenshots/desktop-light.png && test -f design-system/pages/watch/screenshots/desktop-dark.png && test -f design-system/pages/watch/screenshots/phone-light.png && test -f design-system/pages/watch/screenshots/phone-dark.png && rg -q 'tick' design-system/pages/watch/README.md && rg -q 'tick|snapshot|rollback' fork/sk-code--holyarrs/recipes/frontend/add-state.md && rg -q 'pending|snapshot|refresh' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && echo ok` prints `ok`.
- [ ] T029 Make the `ontick` callback answer `true` after a save and `false` after a failure (`app/frontend/src/routes/watch/+page.svelte`, `app/frontend/src/lib/mediafiles/watch-tick.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Verify REQ-001 the tick control sits on the list row, poster cell and header and is disabled while pending (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=watch --grep "tick control" && echo ok` prints `ok`.
- [ ] T016 Verify REQ-002 optimistic counts, last date and top move (`app/frontend/src/lib/mediafiles/watch-tick.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts && echo ok` prints `ok`.
- [ ] T017 Verify REQ-003 mark refresh advances the row to the next episode and shows the watched toast with Undo (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=watch --grep "tick moves row" && echo ok` prints `ok`.
- [ ] T018 Verify REQ-004 Undo deletes the created play, restores the previous row and handles a failed delete (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=watch --grep "tick undo" && echo ok` prints `ok`.
- [ ] T019 Verify REQ-005 a failed mark restores the previous episode, counts, date and order and shows the failure toast (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=watch --grep "tick failure" && echo ok` prints `ok`.
- [ ] T020 Verify REQ-006 the tick passes raw season and episode numbers and every chosen episode to `addPlay`, a Kid can tick its own row, and a later episode asks about earlier ones (`app/frontend/src/lib/mediafiles/watch-tick.test.ts`, `app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts && npm --prefix app/frontend run e2e -- --project=watch --grep "kid tick|tick asks" && echo ok` prints `ok`.
- [ ] T021 Verify REQ-007 all tick text lives in `watch.json` and no page words are typed in pages (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `npm --prefix app/frontend run test -- src/lib/core/i18n/page-words.test.ts && test "$(rg -c '"watch\.tick\.' app/frontend/src/lib/core/i18n/messages/en/watch.json | tr -d ' ')" = "8" && echo ok` prints `ok`.
- [ ] T028 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T022 Verify REQ-008 the Watch design system page names tick, Undo and rollback and the design system checks pass (`design-system/pages/watch/README.md`). Verify: `node design-system/scripts/check.mjs && test "$(rg -n 'tick|Undo|rollback' design-system/pages/watch/README.md | wc -l | tr -d ' ')" -ge 3 && echo ok` prints `ok`.
- [ ] T023 Verify REQ-009 no backend route or table is added, the page uses feature 1 `addPlay` and `removePlay`, and `watch-tick.ts` builds no second play client (`app/frontend/src/lib/mediafiles/watch-tick.ts`). Verify: `rg -q 'addPlay' app/frontend/src/routes/watch/+page.svelte && ! rg -q '/my/plays' app/frontend/src/lib/mediafiles/watch-tick.ts && ! rg -q 'watch-tick' app/backend && echo ok` prints `ok`.
- [ ] T024 Verify REQ-010 the code skill state recipe and reference carry the tick, snapshot, pending and refresh rules (`fork/sk-code--holyarrs/recipes/frontend/add-state.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`). Verify: `rg -q 'tick|snapshot|rollback' fork/sk-code--holyarrs/recipes/frontend/add-state.md && test "$(rg -n 'pending|snapshot|refresh' fork/sk-code--holyarrs/references/frontend/state-and-runes.md | wc -l | tr -d ' ')" -ge 2 && echo ok` prints `ok`.
- [ ] T025 Run the frontend check, lint, unit tests and build (`app/frontend/`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && echo ok` prints `ok`.
- [ ] T026 Run the watch e2e project and the phone audit (`app/tests/upnext/watch-tick.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=watch && npm --prefix app/frontend run test:e2e:phone-audit && echo ok` prints `ok`.
- [ ] T027 Run the design system driver, the skill contract check and the citation checker (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `node design-system/scripts/check.mjs && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
- [ ] T031 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Unit tests for `watch-tick.ts` and `watch-view.ts`, the watch e2e project, the phone audit and `node design-system/scripts/check.mjs` all pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: See `../008-up-next-own-marks/spec.md`
- **Up next backend**: See `../002-up-next-backend/spec.md`
- **Watch list page**: See `../003-watch-page-list-view/spec.md`
- **Feature 1 mark routes**: See `../../006-f01-watched-history/004-personal-plays-api/spec.md`
<!-- /ANCHOR:cross-refs -->

---
