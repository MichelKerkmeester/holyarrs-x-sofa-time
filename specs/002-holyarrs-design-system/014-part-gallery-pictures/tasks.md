---
title: "Tasks: Phase 14: part-gallery-pictures"
description: "Ordered tasks to build the part preview, its fixtures and the 91 gallery pictures."
trigger_phrases:
  - "part gallery pictures tasks"
  - "phase 14 part gallery pictures tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 14: part-gallery-pictures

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Every command runs from the root of the repository. `spec.md` declares no Watch Set.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 5 pictures are current (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 356 ok`.
- [ ] T002 Confirm the part manifest (`design-system/components.json`). Verify: `node -e "console.log(require('./design-system/components.json').components.length)"` prints `91`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the three `$app` stubs (`design-system/preview/stubs/app-navigation.ts`, `app-state.ts`, `app-paths.ts`). Verify: `ls design-system/preview/stubs | wc -l | tr -d ' '` prints `3`.
- [ ] T004 Write the preview server, page and mount file (`design-system/scripts/part-preview.mjs`, `preview/index.html`, `preview/main.ts`). Verify: `node --check design-system/scripts/part-preview.mjs && echo ok` prints `ok`.
- [ ] T005 [P] Write the atom fixtures (`design-system/preview/fixtures/atoms.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer atoms` prints `parts 26 fixtures 26`.
- [ ] T006 [P] Write the molecule fixtures (`design-system/preview/fixtures/molecules.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer molecules` prints `parts 28 fixtures 28`.
- [ ] T007 [P] Write the organism fixtures, with sample answers for server calls (`design-system/preview/fixtures/organisms.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer organisms` prints `parts 27 fixtures 27`.
- [ ] T008 [P] Write the skeleton fixtures (`design-system/preview/fixtures/skeletons.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer skeletons` prints `parts 10 fixtures 10`.
- [ ] T009 Add part galleries, `--parts` and part names for `--only` (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --only Button && node design-system/scripts/capture-screenshots.mjs --only Button --check` ends with `pictures 1 ok`.
- [ ] T010 Write the preview tests and add the part cases, with a missing and an unknown entry, to the capture tests (`design-system/scripts/test_part_preview.mjs`, `test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [ ] T011 Capture all 91 galleries (`design-system/components/<layer>/<part>/<gallery>.png`, `design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --parts && node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='part').length, p.pictures.length)"` ends with `91 447`.
- [ ] T012 Document the preview, fixture rule and gallery layout (`design-system/scripts/README.md`, `fork/sk-code--holyarrs/references/browser-tests.md`). Verify: `rg -l 'part-preview' design-system/scripts/README.md fork/sk-code--holyarrs/references/browser-tests.md | wc -l | tr -d ' '` prints `2`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the coverage list (`design-system/scripts/part-preview.mjs`). Verify: `node design-system/scripts/part-preview.mjs --list` prints `parts 91 fixtures 91`.
- [ ] T014 Run the full hash check (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 447 ok`.
- [ ] T015 Look at all 91 galleries once and fix any fixture that shows a cropped, empty or unstyled part (`design-system/components`). Verify: `find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' '` prints `91`, and `implementation-summary.md` records the look.
- [ ] T016 Confirm no app file changed (`app`). Verify: `git status --porcelain -- app` prints no line.
- [ ] T017 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add pictures of all parts`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] All 91 part folders hold their gallery, and `--check` prints `pictures 447 ok`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor phase**: See `../005-capture-screenshots/spec.md`
- **Next phase**: See `../006-links-and-pages/spec.md`
<!-- /ANCHOR:cross-refs -->

---
