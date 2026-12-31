---
title: "Tasks: Phase 10: aired-count-everywhere"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "aired count everywhere tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: aired-count-everywhere

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Run Verify lines from the root of the repository. `M` is `app/frontend/src/lib/mediafiles`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T015 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the fields of phase 005 (`app/backend/internal/shows/show_info.go`). Verify: `rg -q 'aired_in_library' app/backend/internal/shows/show_info.go && echo ready` prints `ready`.
- [ ] T002 List the readers of the old helper (`app/frontend/src`). Verify: `rg -n 'allEpisodes' app/frontend/src` prints only files of the scope table and their tests.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Count aired in the status and the helpers, with tests (`M/library-state.ts`, `M/library-state.test.ts`, `M/index.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/library-state.test.ts)` exits 0.
- [ ] T004 Change `progressOf`, with tests (`M/table.ts`, `M/table.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/table.test.ts)` exits 0.
- [ ] T005 Change the watched marks, with tests (`M/watched.ts`, `M/watched.test.ts`, `messages/en/mediafiles.json`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0.
- [ ] T006 [P] Change the show and season lines (`lib/shows/labels.ts`, `lib/shows/labels.test.ts`, `messages/en/shows.json`). Verify: `(npm --prefix app/frontend run test -- src/lib/shows/labels.test.ts)` exits 0.
- [ ] T007 [P] Change the title words and season rows (`lib/discover/title-library-words.ts`, `title-library-words.test.ts`, `TitleLibrary.svelte`, `messages/en/discover.json`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/title-library-words.test.ts)` exits 0.
- [ ] T008 [P] Use `aired_in_library` in the missing season names and the season card (`lib/discover/title-download-words.ts`, `title-download-words.test.ts`, `lib/shows/SeasonCard.svelte`, `SeasonCard.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts src/lib/shows/SeasonCard.test.ts)` exits 0.
- [ ] T009 Create the note and mount it (`M/AiredCountNote.svelte`, `M/AiredCountNote.test.ts`, `M/index.ts`, `src/routes/library/+page.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediafiles/AiredCountNote.test.ts)` exits 0 and `test "$(wc -l < app/frontend/src/routes/library/+page.svelte)" -le 800 && echo ok` prints `ok`.
- [ ] T010 Add the browser spec and project (`app/tests/shows/aired-count.spec.ts`, `app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=airedcount)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Write the rule in the Library page doc and the recipe and take the pictures (`design-system/pages/library/README.md`, `screenshots/*.png`, `design-system/pictures.json`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -qi 'aired' design-system/pages/library/README.md && rg -q 'aired_in_library' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
- [ ] T012 Run the design system `Refresh step` of `002/maintenance-release-gate` once (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Run the web checks (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo ok` prints `ok`.
- [ ] T014 Run the structure and citation checks. Verify: `(go test -tags structure ./app/backend/tools/structurecheck) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
- [ ] T016 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.

Rollback for every task: `git revert <phase commit>`, as `plan.md` section 7 says.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---



