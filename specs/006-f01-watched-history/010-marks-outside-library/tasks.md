---
title: "Tasks: Marks outside the Library"
description: "Ordered tasks for the target plays part, ref key handling, backend ref validation and lookup, owner copy verification, browser tests, design docs and skill updates. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "marks outside library tasks"
  - "target plays tasks"
  - "phase 10 marks outside library tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Marks outside the Library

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

- [ ] T026 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0.
- [ ] T001 Confirm the play helpers, mark sheet, routes and store exist (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `(test -e app/frontend/src/lib/mediafiles/plays.ts && test -e app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte && test -e app/backend/internal/mediaservers/routes_plays.go && test -e app/backend/internal/mediaservers/store_plays.go && echo present)` prints `present`.
- [ ] T002 Confirm the new target part does not exist yet (`app/frontend/src/lib/discover/TargetPlays.svelte`). Verify: `(test ! -e app/frontend/src/lib/discover/TargetPlays.svelte && test ! -e app/frontend/src/lib/discover/title-page.test.ts && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the release date and target key helpers to the plays module (`app/frontend/src/lib/mediafiles/plays.ts`). Verify: `rg -n 'export function (releaseDateFromEpisode|hasReleaseDate|targetKeyOf)' app/frontend/src/lib/mediafiles/plays.ts` prints three lines.
- [ ] T004 Add unit tests for the `air_day` release date, ref order, copied TMDB guard and outside-Library keys (`app/frontend/src/lib/mediafiles/plays.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0.
- [ ] T005 Add ref format, source, movie key and Kid validation to the play routes (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go build ./app/backend/internal/mediaservers)` exits 0 and `rg -n 'validPlayRef|validRefSource|checkPlayKey' app/backend/internal/mediaservers/routes_plays.go` prints at least three lines.
- [ ] T006 Add the owner copy verification helper to the store tests (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `rg -n 'func verifyOwnerCopy' app/backend/internal/mediaservers/store_plays_test.go` prints one line.
- [ ] T007 Add route tests for good and bad refs, movie ref refusal, adult outside mark and Kid refusal (`app/backend/internal/mediaservers/routes_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestPlayRef' -count=1)` exits 0.
- [ ] T008 Add store tests for ref link, removed title, owner copy match and Kodi push source (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestVerifyOwnerCopy|TestOwnerCopyKodiPush|TestPlayRefLink|TestPlayRefRemovedTitle' -count=1)` exits 0.
- [ ] T009 Pass the play target to `PlayTick` and pass `tmdbId` and `ref` fields to `SeasonTick` on the show page (`app/frontend/src/lib/shows/ShowPage.svelte`). Verify: `rg -n 'playTarget|tmdbId|ref' app/frontend/src/lib/shows/ShowPage.svelte` prints at least four lines.
- [ ] T010 Create the target plays part with movie and show mark controls, the watched state with Change date, Watched again and Remove mark, aired episodes only, the `seasonsOnly` form and the release date rule (`app/frontend/src/lib/discover/TargetPlays.svelte`). Verify: `rg -n 'MarkPlayedSheet|DateSheet|playTarget|releaseDateFromEpisode' app/frontend/src/lib/discover/TargetPlays.svelte` prints at least four lines.
- [ ] T023 Add the loading, failed, empty and no-rights states of the target part (`app/frontend/src/lib/discover/TargetPlays.svelte`). Verify: `rg -n 'seasonReadFailed|noSeasons|loadingSeasons' app/frontend/src/lib/discover/TargetPlays.svelte` prints at least three lines.
- [ ] T011 Create the target part contract tests (`app/frontend/src/lib/discover/title-page.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/title-page.test.ts)` exits 0.
- [ ] T012 Add the target part English keys (`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`). Verify: `(rg -qF '"mediafiles.target.markWatched"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && rg -qF '"mediafiles.target.kidRefused"' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && echo ok)` prints `ok`.
- [ ] T013 Extend the plays browser tests with outside-Library marks, a ref show, unknown release date and a Kid refusal (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T014 Update the design system planned list and title page doc and the code skill state and testing references (`design-system/planned.json`, `design-system/planned.md`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -q 'target-plays' design-system/planned.json && rg -q 'TargetPlays' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'TargetPlays' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && rg -q 'outside' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md && echo ok` prints `ok`.
- [ ] T025 Show `Date unknown` for a title whose plays have no date, with its test (`app/frontend/src/lib/discover/TargetPlays.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/title-page.test.ts)` exits 0. Rollback: revert the phase commit.
- [ ] T028 Say in the reference which `ref` forms the three play routes take now (`tmdb`, `tvmaze`, `tvdb`, `imdb`) and test one `tmdb:` mark and one refused `ref` (`fork/holyarrs-cli/marks_test.go`, `fork/sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `(cd fork/holyarrs-cli && go test ./... -run 'TestMarks' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the mediaservers package tests including the owner copy and Kodi checks (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/...)` prints `ok` and exits 0.
- [ ] T016 Run the Svelte type check (`app/frontend/tsconfig.json`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T017 Run the frontend lint (`app/frontend/eslint.config.js`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T018 Run the whole frontend unit suite (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T019 Run the plays browser project (`app/tests/mediafiles/plays.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0.
- [ ] T020 Check that no visible word sits in a page or component (`app/frontend/scripts/page-words.mjs`). Verify: `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found`.
- [ ] T024 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Run the design system check and the citation check of the code skill (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T022 Confirm the title page stays untouched and no table is created in mediaservers (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing and `! rg -n 'CREATE TABLE' app/backend/internal/mediaservers && echo clean` prints `clean`.
- [ ] T027 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] TargetPlays and title-page tests exist, ref keys validate and link, owner copy matches watched_local and Kodi push still works, and the Go, frontend, browser, design system and citation checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-watched-history/research/research.md`
- **Predecessor**: See `../009-watched-history-page/`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
- **Title page owner**: See `../../../007-f02-title-page-buttons/`
<!-- /ANCHOR:cross-refs -->

---
