---
title: "Tasks: Your score tile and rating sheet"
description: "Task Format: T### Description (file path). Verify: command prints expected output"
trigger_phrases:
  - "your score tile tasks"
  - "rating sheet tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: score-tile-and-sheet

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0.
- [ ] T001 Confirm the title page `firstScore` place from `007/download-labels-check-releases` exists and is called with `tiles` (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `(rg -q "firstScore\?*\.?\('tiles'\)" app/frontend/src/lib/discover/TitlePage.svelte && echo ok)` prints `ok`.
- [ ] T002 Confirm the phase 003 routes exist and the new frontend files do not (`app/backend/internal/requests/routes_ratings.go`). Verify: `(rg -c 'api/v1/my/ratings' app/backend/internal/requests/routes_ratings.go && test ! -e app/frontend/src/lib/requests/YourScore.svelte && echo absent)` prints `4` and `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add rating types, limits, URL builder, row selectors (`ratingAt`, `tileRating`) and fetch helpers for the phase 003 routes (`app/frontend/src/lib/requests/ratings.ts`). Verify: `(rg -n 'RATING_NOTE_MAX = 280|export function ratingUrl|export async function saveRating' app/frontend/src/lib/requests/ratings.ts)` prints three lines.
- [ ] T004 Add the shared keyed reactive store with `saveWithUndo`, which keeps the `import_run_id` of the previous row, signed-out no-call behavior and sign-out cleanup (`app/frontend/src/lib/requests/ratings.svelte.ts`). Verify: `(rg -n 'export function createRatings|export const ratings' app/frontend/src/lib/requests/ratings.svelte.ts)` prints two lines.
- [ ] T005 Add unit tests for fetch helpers, row selection, keyed store caching, save, delete, Undo with and without `import_run_id`, Undo after Delete, one Undo per score, a stale read, signed-out no call and sign-out clear (`app/frontend/src/lib/requests/ratings.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/ratings.test.ts)` prints a passed test file for `ratings.test.ts`.
- [ ] T006 Add the score and note sheet built on `Sheet` with `size="sm"` and `placement="auto"`: score words, season choice, lock line `Only you see it`, Save, Delete with Undo, Cancel, fresh read before Save, `keepTyped` and error text (`app/frontend/src/lib/requests/RatingSheet.svelte`). Verify: `(rg -n 'size="sm"' app/frontend/src/lib/requests/RatingSheet.svelte)` prints one line.
- [ ] T007 Add the Your score tile with the `?` and `Rate` state, the `You` state, the heart mark, all four variant values, row load and sheet trigger (`app/frontend/src/lib/requests/YourScore.svelte`). Verify: `(rg -n 'data-testid="your-score"' app/frontend/src/lib/requests/YourScore.svelte)` prints one line.
- [ ] T008 Export the new components, store and helpers from the requests module (`app/frontend/src/lib/requests/index.ts`). Verify: `(rg -n "default as (YourScore|RatingSheet)" app/frontend/src/lib/requests/index.ts)` prints two lines.
- [ ] T009 Confirm `TitleScores.svelte` stays unchanged, because the tile comes through the place of feature 2 (`app/frontend/src/lib/discover/TitleScores.svelte`). Verify: `(! rg -q 'YourScore' app/frontend/src/lib/discover/TitleScores.svelte && echo clean)` prints `clean`.
- [ ] T010 Pass a `firstScore` snippet with `YourScore` through the optional `firstScore` place from shared decisions section 6 items 24 and 40 and `007/download-labels-check-releases` from both route pages without editing `TitlePage.svelte` (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` and `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`, which this task creates and `+page.svelte` calls in place of `TitlePage`, shared decision 97). Verify: `(rg -q '<YourScore' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q '<YourScore' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte' && rg -q 'LibraryTitlePage' 'app/frontend/src/routes/library/[id]/+page.svelte' && ! rg -q 'YourScore|RatingSheet' app/frontend/src/lib/discover/TitlePage.svelte && echo ok)` prints `ok`.
- [ ] T011 Add the tile, sheet, score word and toast words to `requests.json` (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -n '"requests\.rating\.you"|"requests\.ratingSheet\.word8"|"requests\.ratingSheet\.savedPhone"' app/frontend/src/lib/core/i18n/messages/en/requests.json)` prints three lines.
- [ ] T012 Add the `ratings` Playwright project with its spec `testMatch` and the browser spec for the signed-out redirect, desktop dialog, phone bottom sheet, save, Undo, reload, delete, a season row on the tile, the no-other-score About card, a tile press that stays on the page without following the `#ratings` link, and right-to-left scroll (`app/frontend/playwright.config.ts` and `app/tests/requests/ratings.spec.ts`). Verify: `(rg -n "name: 'ratings'" app/frontend/playwright.config.ts)` prints one line.
- [ ] T013 Update the design system folder and the code skill in one task, in one commit, when the title page screen and control rules change: the title page README, title page screenshots, `pictures.json`, `guides/controls.md`, `recipes/frontend/add-state.md`, `references/frontend/state-and-runes.md` and `references/frontend/testing-and-checks.md` (`design-system` and `fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs >/dev/null && rg -q 'createRatings' fork/sk-code--holyarrs/recipes/frontend/add-state.md && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
- [ ] T022 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the web build with its word check. Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T015 Run the type check and lint. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0.
- [ ] T016 Run the full Vitest suite including structure, ui usage and i18n tests. Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T017 Run the ratings Playwright project for desktop, phone and right-to-left checks. Verify: `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0.
- [ ] T018 Run the Go file size cap check for the edited title page files. Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` prints `ok`.
- [ ] T020 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Run the design system check and the skill contract check after all updates. Verify: `(node design-system/scripts/check.mjs >/dev/null && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Your score renders first on the title page, saves and clears through the rating API, works on desktop and phone, and the design system, code skill and test checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../003-ratings-api/spec.md`
- **Next phase**: See `../005-still-to-rate/spec.md`
<!-- /ANCHOR:cross-refs -->

---
