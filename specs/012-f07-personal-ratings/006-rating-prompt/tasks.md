---
title: "Tasks: Phase 6: rating-prompt"
description: "Ordered tasks to add the score question after a tick and at the next visit, the memory under ratings.skipped, tests, docs and skill updates."
trigger_phrases:
  - "rating prompt tasks"
  - "finished season prompt checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: rating-prompt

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Run every command from the root of the repository. Build and test the web app from a path without spaces.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T031 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0.
- [ ] T001 Confirm the still route from `005-still-to-rate` exists (`app/backend/internal/requests/routes_ratings.go`). Verify: `(rg -n 'GET /api/v1/my/ratings/still' app/backend/internal/requests/routes_ratings.go | wc -l)` prints `1`.
- [ ] T002 Confirm the rating sheet and client from `004-score-tile-and-sheet` exist (`app/frontend/src/lib/requests/RatingSheet.svelte`, `app/frontend/src/lib/requests/ratings.ts`). Verify: `(test -f app/frontend/src/lib/requests/RatingSheet.svelte && test -f app/frontend/src/lib/requests/ratings.ts && echo ok)` prints `ok`.
- [ ] T003 Confirm the view allowlist and 256-byte cap exist (`app/backend/internal/accounts/saved_views.go`). Verify: `(rg -n 'viewValueMax = 256|var viewNames' app/backend/internal/accounts/saved_views.go | wc -l)` prints `2`.
- [ ] T004 Confirm the plain `Snippet` `titleExtras` place from `007/download-labels-check-releases`, the title page docs and the controls guide exist (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/guides/controls.md`). Verify: `(rg -q 'titleExtras' app/frontend/src/lib/discover/TitlePage.svelte && test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f design-system/guides/controls.md && echo ok)` prints `ok`.
- [ ] T026 Confirm the finished-play signal of feature 1 exists and is raised (`app/frontend/src/lib/mediafiles/index.ts`, `app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte`). Verify: `(rg -q 'onFinishedPlay' app/frontend/src/lib/mediafiles/index.ts && rg -q 'reportFinished' app/frontend/src/lib/mediafiles/PlayTick.svelte && rg -q 'reportFinished' app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte && echo ok)` prints `ok`. Rollback: none, read only.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Add `"ratings.skipped": true` to `viewNames`, give that name a cap of 8192 bytes and update the comments (`app/backend/internal/accounts/saved_views.go`). Verify: `(rg -n '"ratings\.skipped": +(true|8192)' app/backend/internal/accounts/saved_views.go | wc -l)` prints `2`.
- [ ] T006 Write the Go tests for save, read, clear, per-person, a long value kept, over-cap drop and the 256 cap of other names (`app/backend/internal/accounts/saved_views_ratings_test.go`). Verify: `(go test ./app/backend/internal/accounts -run 'View|Rating' -count=1 >/dev/null && echo ok)` prints `ok`.
- [ ] T007 Add key helpers, the 8192-byte ring, load and save calls and the newest-item picker with its 30-day window (`app/frontend/src/lib/requests/ratings.ts`). Verify: `(rg -q 'cleanSkipRing' app/frontend/src/lib/requests/ratings.ts && rg -q 'pickPromptItem' app/frontend/src/lib/requests/ratings.ts && echo ok)` prints `ok`.
- [ ] T008 Add prompt and skip state with a signed-out guard and reset on sign-out (`app/frontend/src/lib/requests/ratings.svelte.ts`). Verify: `(rg -q 'onSignedOut' app/frontend/src/lib/requests/ratings.svelte.ts && echo ok)` prints `ok`.
- [ ] T009 Create `RatingPrompt.svelte` and add the question form to `RatingSheet`: poster, finished line, question, close button, Skip and Save score (`app/frontend/src/lib/requests/RatingPrompt.svelte`, `app/frontend/src/lib/requests/RatingSheet.svelte`). The sheet also takes `onclose` and `beforeSave`. Save goes through `saveWithUndo`, whose Undo sends the previous `import_run_id` back. Verify: `(test -f app/frontend/src/lib/requests/RatingPrompt.svelte && rg -q 'promptSkip' app/frontend/src/lib/requests/RatingSheet.svelte && echo ok)` prints `ok`.
- [ ] T027 Create the question from a signal, the waiting line and the unmarked check (`app/frontend/src/lib/requests/rating-question.ts`). Verify: `(rg -c 'export function (toQuestion|createQuestionLine|unmarked)' app/frontend/src/lib/requests/rating-question.ts)` prints `3`. Rollback: revert the phase commit.
- [ ] T028 Write the Vitest tests for tick order, repeats, no TMDB id, a failed or 404 title read, an existing score, a stored key, failed key read, the 60 second drop, and Undo while open and before Save (`app/frontend/src/lib/requests/rating-question.test.ts`). Verify: `(npm --prefix app/frontend run test -- rating-question.test.ts >/dev/null && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T029 Create the host that listens with `onFinishedPlay` and runs the steps of `plan.md` (`app/frontend/src/lib/requests/RatingQuestionHost.svelte`). Verify: `(rg -q 'onFinishedPlay' app/frontend/src/lib/requests/RatingQuestionHost.svelte && rg -q 'beforeSave' app/frontend/src/lib/requests/RatingQuestionHost.svelte && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T030 Mount the host beside `AskHost` for a signed-in person (`app/frontend/src/routes/+layout.svelte`). Verify: `(rg -c '<RatingQuestionHost' app/frontend/src/routes/+layout.svelte && test $(wc -l < app/frontend/src/routes/+layout.svelte) -le 800 && echo ok)` prints `1` and `ok`. Rollback: remove the import and the line.
- [ ] T010 Export `RatingPrompt` and `RatingQuestionHost` through the module root (`app/frontend/src/lib/requests/index.ts`). Verify: `(rg -q 'RatingPrompt' app/frontend/src/lib/requests/index.ts && rg -q 'RatingQuestionHost' app/frontend/src/lib/requests/index.ts && echo ok)` prints `ok`.
- [ ] T011 Pass the prompt through the plain `Snippet` `titleExtras` place from both route pages without editing `TitlePage.svelte` (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `(rg -q 'titleExtras' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q 'titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte' && rg -q '<RatingPrompt' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && ! rg -q 'RatingPrompt' app/frontend/src/lib/discover/TitlePage.svelte && echo ok)` prints `ok`.
- [ ] T012 Add the English prompt strings under `requests.ratings.*` (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -q 'requests\.ratings\.promptSkip' app/frontend/src/lib/core/i18n/messages/en/requests.json && echo ok)` prints `ok`.
- [ ] T033 Add the `Score question` switch: the name `ratings.ask` in the allowlist and in `ViewName`, the row in the Preferences card, its two strings and `questionOff`, checked by the host and the prompt before they store a key (`app/backend/internal/accounts/saved_views.go`, `app/frontend/src/lib/core/views.svelte.ts`, `app/frontend/src/lib/accounts/Account.svelte`, `app/frontend/src/lib/core/i18n/messages/en/accounts.json`, `app/frontend/src/lib/requests/ratings.ts`, `RatingQuestionHost.svelte`, `RatingPrompt.svelte`). Verify: `(rg -q '"ratings\.ask": +true' app/backend/internal/accounts/saved_views.go && rg -q "'ratings\.ask'" app/frontend/src/lib/accounts/Account.svelte && rg -q 'questionOff' app/frontend/src/lib/requests/RatingQuestionHost.svelte app/frontend/src/lib/requests/RatingPrompt.svelte && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T034 Test the switch: save, read, clear and per person in Go, `off` gives no question and no key in both Vitest files, and a Playwright case titled `Score question off` that turns it off in Settings, sees no question after a tick or at the next visit, still sees Still to rate and the tile, and turns it on again (`app/backend/internal/accounts/saved_views_ratings_test.go`, `app/frontend/src/lib/requests/rating-question.test.ts`, `rating-prompt.test.ts`, `app/tests/requests/rating-prompt.spec.ts`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings requests/rating-prompt.spec.ts -g 'Score question off')` exits 0.
- [ ] T013 Write the Vitest tests for the ring cap, key format, newest item, `from_server` false, imported-only item, the 30-day window and an undated item, signed-out guard (`app/frontend/src/lib/requests/rating-prompt.test.ts`). Verify: `(npm --prefix app/frontend run test -- rating-prompt.test.ts >/dev/null && echo ok)` prints `ok`.
- [ ] T014 Write the Playwright spec (the person needs a linked media server account or `linked` is false) for the dialog and the bottom sheet, a tick of a movie and of a last episode as an unlinked person with watch history off, no question after a season mark or a middle episode, two ticks in a row, the Undo of the tick while open, a second context, a Kid, the next visit after a seeded server play and none after a season mark, Skip, close, asked once, no next-visit question for an item of 31 days ago, save then tile, reload, edit and delete, and add it to the `ratings` project (`app/tests/requests/rating-prompt.spec.ts`, `app/frontend/playwright.config.ts`). Verify: `(test -f app/tests/requests/rating-prompt.spec.ts && rg -q 'rating-prompt.spec.ts' app/frontend/playwright.config.ts && echo ok)` prints `ok`.
- [ ] T015 Update the title page design system README, four pictures, picture hashes, controls guide and code skill in the same commit (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`, `design-system/pages/settings/home-explore/README.md` and its pictures, `design-system/pictures.json`, `design-system/guides/controls.md`, `fork/sk-code--holyarrs/recipes/frontend/add-state.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs >/dev/null && rg -q 'Skip' design-system/guides/controls.md && rg -q 'ratings.skipped' fork/sk-code--holyarrs/recipes/frontend/add-state.md && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
- [ ] T032 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Run the account view tests for `ratings.skipped` (`app/backend/internal/accounts/saved_views_ratings_test.go`). Verify: `(go test ./app/backend/internal/accounts -run 'View|Rating' -count=1 >/dev/null && echo ok)` prints `ok`.
- [ ] T017 Run the file size cap test (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap >/dev/null && echo ok)` prints `ok`.
- [ ] T018 Build the web app and run its word check (`app/frontend`). Verify: `(npm --prefix app/frontend run build >/dev/null && echo ok)` prints `ok`.
- [ ] T019 Run the Svelte type check (`app/frontend`). Verify: `(npm --prefix app/frontend run check >/dev/null && echo ok)` prints `ok`.
- [ ] T020 Run ESLint (`app/frontend`). Verify: `(npm --prefix app/frontend run lint >/dev/null && echo ok)` prints `ok`.
- [ ] T021 Run Vitest (`app/frontend`). Verify: `(npm --prefix app/frontend run test >/dev/null && echo ok)` prints `ok`.
- [ ] T022 Run the ratings Playwright project (`app/tests/requests/rating-prompt.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=ratings >/dev/null && echo ok)` prints `ok`.
- [ ] T025 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs >/dev/null && echo ok)` prints `ok`.
- [ ] T024 Check the code skill contract (`fork/sk-code--holyarrs/SKILL.md`). Verify: `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/accounts -run 'View|Rating')` exits 0 and `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 with the prompt, Skip and hidden-state cases covered.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../005-still-to-rate/spec.md`
- **Watched source phase**: See `../../../006-f01-watched-history/005-synced-join-and-dedupe/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
