---
title: "Tasks: Watched history page"
description: "Ordered tasks for the Watched history page route, day and entry components, entry menu, settings registration, browser tests, page docs and skill updates. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "watched history page tasks"
  - "settings watched history tasks"
  - "phase 9 watched history page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Watched history page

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
- [ ] T001 Confirm the phase 7 month route and phase 8 date sheet exist (`app/frontend/src/lib/mediafiles/DateSheet.svelte`). Verify: `(test -e app/frontend/src/lib/mediafiles/DateSheet.svelte && test -e app/backend/internal/mediaservers/routes_plays.go && rg -q 'GET /api/v1/my/plays' app/backend/internal/mediaservers/routes_plays.go && echo present)` prints `present`.
- [ ] T002 Confirm the watched history route does not exist yet (`app/frontend/src/routes/settings/watched-history`). Verify: `(test ! -e app/frontend/src/routes/settings/watched-history && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the English history, source, menu, empty and toast keys (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `(rg -qF '"mediafiles.history.settingsLabel"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && rg -qF '"mediafiles.history.removedSynced"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && rg -qF '"mediafiles.history.source.trakt"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && echo ok)` prints `ok`.
- [ ] T004 Add the profile section row for the watched history page (`app/frontend/src/lib/core/settings.ts`). Verify: `rg -n "href: '/settings/watched-history'.*group: 'profile'.*need: 'self'" app/frontend/src/lib/core/settings.ts` prints one line.
- [ ] T005 Register the screen owner as `Core` (`app/backend/internal/core/parts/table_screens.go`). Verify: `rg -n '"/settings/watched-history": *Core' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] T006 Map the route to the mediafiles module (`app/frontend/src/structure-graph.ts`). Verify: `rg -n 'settings/watched-history' app/frontend/src/structure-graph.ts` prints one line.
- [ ] T007 Add the page to the phone audit list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "'/settings/watched-history'" app/tests/whole-app/phone-audit.spec.ts` prints one line.
- [ ] T008 Add the watched history spec to the `plays` Playwright project (`app/frontend/playwright.config.ts`). Verify: `rg -nF 'watched-history.spec.ts' app/frontend/playwright.config.ts` prints one line.
- [ ] T009 Create the day group component (`app/frontend/src/lib/mediafiles/HistoryDay.svelte`). Verify: `rg -n 'HistoryEntry|entries|onchanged' app/frontend/src/lib/mediafiles/HistoryDay.svelte` prints at least three lines.
- [ ] T010 Create the history entry row with source label and dots button (`app/frontend/src/lib/mediafiles/HistoryEntry.svelte`). Verify: `rg -n 'mediafiles[.]history[.]source|EntryMenu|title_id' app/frontend/src/lib/mediafiles/HistoryEntry.svelte` prints at least three lines.
- [ ] T024 Add the month read and watched flag API helpers to `plays.ts` with `HistoryEntryView`, and the history month state and loader with sign-out reset to `plays.svelte.ts` (`app/frontend/src/lib/mediafiles/plays.ts`, `plays.svelte.ts`). Verify: `rg -n 'export function (loadMonthPlays|loadWatchedFlags)' app/frontend/src/lib/mediafiles/plays.ts` prints two lines and `rg -n 'export const historyNow|export function loadHistoryMonth|onSignedOut' app/frontend/src/lib/mediafiles/plays.svelte.ts` prints three lines.
- [ ] T011 Create the entry menu with Change date, Watched again and Remove from my history through the exported plays helpers (`app/frontend/src/lib/mediafiles/EntryMenu.svelte`). Verify: `rg -n 'mediafiles[.]history[.](changeDate|addRewatch|remove|staysIn)|DateSheet|Menu[.]svelte|updatePlayDate|addRewatch|addPlay|removeWatched|hidePlay' app/frontend/src/lib/mediafiles/EntryMenu.svelte` prints at least four lines and `! rg -q '/my/plays|/my/unwatched' app/frontend/src/lib/mediafiles/EntryMenu.svelte && echo clean` prints `clean`.
- [ ] T012 Export the history components, the entry type, the month read helpers and the history state from the mediafiles barrel (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `(rg -o 'HistoryDay|HistoryEntry|EntryMenu|HistoryShowPanel|HistoryEntryView|historyNow|loadHistoryMonth|loadMonthPlays|loadWatchedFlags' app/frontend/src/lib/mediafiles/index.ts | sort -u | wc -l | tr -d ' ')` prints `9`.
- [ ] T013 Create the watched history page route with month state, day groups and empty states (`app/frontend/src/routes/settings/watched-history/+page.svelte`). Verify: `rg -n 'historyNow|loadHistoryMonth|mediafiles[.]history[.]empty|HistoryDay' app/frontend/src/routes/settings/watched-history/+page.svelte` prints at least four lines and `! rg -q '/my/plays|/my/watched' app/frontend/src/routes/settings/watched-history/+page.svelte && echo clean` prints `clean`.
- [ ] T025 Create the pure helpers for local day groups, counts, the first days shown, the next episode and season totals, with their tests (`app/frontend/src/lib/mediafiles/history.ts`, `history.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/history.test.ts)` exits 0.
- [ ] T026 Create the show progress panel with every part of picture `k-hist-d` (`app/frontend/src/lib/mediafiles/HistoryShowPanel.svelte`). Verify: `rg -n 'SeasonTick|PlayTick|mediafiles[.]history[.]panel[.](next|mark|downloading|downloadRange)' app/frontend/src/lib/mediafiles/HistoryShowPanel.svelte` prints at least five lines.
- [ ] T027 Add the loading, failed and stale-answer states, Undo of a date change and focus after a row leaves (`app/frontend/src/lib/mediafiles/EntryMenu.svelte`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T014 Create the watched history browser spec for list, local days, counts, filter, Show earlier, panel, sources, month switch, menu actions and empty states (`app/tests/mediafiles/watched-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T015 Update the design system page entry, page doc, four named screenshots and planned list and the code skill route, message and test references (`design-system/pages/pages.json`, `design-system/pages/settings/watched-history/README.md`, `design-system/pages/settings/watched-history/screenshots/`, `design-system/planned.json`, `design-system/planned.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -q 'settings/watched-history' design-system/pages/pages.json && test -f design-system/pages/settings/watched-history/README.md && test "$(ls design-system/pages/settings/watched-history/screenshots/*.png | wc -l | tr -d ' ')" = 4 && rg -q 'watched-history' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && rg -q 'watched-history' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md && echo ok` prints `ok`.
- [ ] T029 Add the `Date unknown` button, its rows and states, with the keys `mediafiles.history.undated` and `mediafiles.history.undatedMore` (`app/frontend/src/routes/settings/watched-history/+page.svelte`). Verify: `rg -n 'mediafiles[.]history[.]undated' 'app/frontend/src/routes/settings/watched-history/+page.svelte'` prints at least one line. Rollback: revert the phase commit.
- [ ] T030 Add the browser case for plays without a date (`app/tests/mediafiles/watched-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0. Rollback: revert the phase commit.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Run the Svelte type check (`app/frontend/tsconfig.json`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T017 Run the frontend lint (`app/frontend/eslint.config.js`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T018 Run the whole frontend unit suite (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T019 Run the plays browser project (`app/tests/mediafiles/watched-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T020 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T021 Run the backend screen owner tests (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts/...)` prints `ok` and exits 0.
- [ ] T022 Check that no visible word sits in a page or component (`app/frontend/scripts/page-words.mjs`). Verify: `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found`.
- [ ] T028 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 Run the design system check and the citation check of the code skill (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T032 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/settings/watched-history` opens from the profile Settings group with day groups, source labels, entry actions and empty states, and the frontend, phone audit, Go parts, design system and citation checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-watched-history/research/research.md`
- **Predecessor**: See `../008-mark-controls-and-sheets/`
- **Successor**: See `../010-marks-outside-library/`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
