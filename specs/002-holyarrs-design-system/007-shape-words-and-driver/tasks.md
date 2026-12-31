---
title: "Tasks: Phase 7: Shape, words and one driver check"
description: "Ordered tasks to add the README shape checker with banned words and links, its fixture tests and the ordered check.mjs driver."
trigger_phrases:
  - "shape words and driver tasks"
  - "holyarrs design check checklist"
  - "phase 7 shape words and driver tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: Shape, words and one driver check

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the earlier check scripts exist (`design-system/scripts`). Verify: `ls design-system/scripts/tokens-export.mjs design-system/scripts/build-manifest.mjs design-system/scripts/component-pages.mjs design-system/scripts/capture-screenshots.mjs design-system/scripts/component-links.mjs design-system/scripts/check-pages.mjs | wc -l | tr -d ' '` prints `6`.
  Blocked. Three of the six scripts belong to phases 005 and 006. Those phases are still being built in other copies, so the verify prints 3 here. The scripts of phases 003 and 004 exist. The driver fails at the first missing script, which is the behavior the plan asks for.
- [x] T002 Confirm the app word list exists (`app/backend/cmd/holyarrs/words_test.go`). Verify: `rg -n 'var bannedWords' app/backend/cmd/holyarrs/words_test.go | wc -l | tr -d ' '` prints `1`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the shape, link and banned-word checker with `--root` and path arguments (`design-system/scripts/check-readme-shape.mjs`). Verify: `node --check design-system/scripts/check-readme-shape.mjs && echo ok` prints `ok`.
- [x] T004 Write the fixture tests for every shape limit, section list, front matter key, dead link and banned word (`design-system/scripts/test_check_readme_shape.mjs`). Verify: `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- [x] T005 Write the ordered driver with one `STEPS` array and the final success line (`design-system/scripts/check.mjs`). Verify: `node --check design-system/scripts/check.mjs && echo ok` prints `ok`.
- [x] T006 Document the commands, shape limits, exact section lists and driver order in the script README (`design-system/scripts/README.md`). Verify: `rg -n 'check\\.mjs' design-system/scripts/README.md && rg -n 'What you can do' design-system/scripts/README.md && rg -n 'When to use it' design-system/scripts/README.md && rg -n 'Change it safely' design-system/scripts/README.md` prints at least one line for each search.
- [x] T007 Update the design system folder and the code skill when a shape or check rule changes (`design-system/scripts/README.md`, `sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -l 'check\\.mjs' design-system/scripts/README.md sk-code--holyarrs/references/frontend/testing-and-checks.md` prints two paths.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T008 Run the shape checker tests (`design-system/scripts/test_check_readme_shape.mjs`). Verify: `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- [ ] T009 Run the shape checker on the design system tree (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints a summary line ending `with faults 0 issues 0` and exits 0.
  Blocked by files this phase must not touch. The checker runs over all 106 documents and reports 100 issues. Every one stands in `design-system/components`: 91 picture targets that phase 005 has not captured yet, and 9 intro sentences over 22 words that the part doc phases own. Every fault outside `components/` is repaired. The full list stands in `implementation-summary.md`.
- [ ] T010 Run the one driver check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
  Blocked by phases 005 and 006. The driver runs the steps in order and stops at `pictures`, the first missing script. It names the step and exits 1. The driver is proven green and red in a temporary folder with stand-in scripts. The proof stands in `implementation-summary.md`.
- [x] T011 Confirm the driver lists the seven steps in order (`design-system/scripts/check.mjs`). Verify: `rg -n 'tokens-export|build-manifest|component-pages|capture-screenshots|component-links|check-pages|check-readme-shape' design-system/scripts/check.mjs` prints seven lines in that order.
- [x] T012 Confirm no existing upstream file changed (`app/backend`, `app/frontend`, `docs/dev`). Verify: `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`.
- [x] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the shape check and the driver`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  The commit title follows the dispatch rule `type(scope): summary`, so it reads `feat(design-system): add the shape check and the driver`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The shape checker, its tests and `node design-system/scripts/check.mjs` pass, and no upstream file changes.

Three tasks stay open in this copy. T001, T009 and T010 wait for phases 005 and 006 and for the part doc phases, which are being built elsewhere. Every verify was run. The tests, the step order, the skill pointer and the upstream-clean check pass. The tree check and the driver stay red for the reasons named above. The evidence stands in `implementation-summary.md`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../006-links-and-pages/spec.md`
- **Successor phase**: See `../008-part-docs-atoms/spec.md`
- **Research**: See `../001-research-holyarrs-design-system/research/research.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
