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
- [ ] T002 Confirm the app word list exists (`app/backend/cmd/holyarrs/words_test.go`). Verify: `rg -n 'var bannedWords' app/backend/cmd/holyarrs/words_test.go | wc -l | tr -d ' '` prints `1`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the shape, link and banned-word checker with `--root` and path arguments (`design-system/scripts/check-readme-shape.mjs`). Verify: `node --check design-system/scripts/check-readme-shape.mjs && echo ok` prints `ok`.
- [ ] T004 Write the fixture tests for every shape limit, section list, front matter key, dead link and banned word (`design-system/scripts/test_check_readme_shape.mjs`). Verify: `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- [ ] T005 Write the ordered driver with one `STEPS` array and the final success line (`design-system/scripts/check.mjs`). Verify: `node --check design-system/scripts/check.mjs && echo ok` prints `ok`.
- [ ] T006 Document the commands, shape limits, exact section lists and driver order in the script README (`design-system/scripts/README.md`). Verify: `rg -n 'check\\.mjs' design-system/scripts/README.md && rg -n 'What you can do' design-system/scripts/README.md && rg -n 'When to use it' design-system/scripts/README.md && rg -n 'Change it safely' design-system/scripts/README.md` prints at least one line for each search.
- [ ] T007 Update the design system folder and the code skill when a shape or check rule changes (`design-system/scripts/README.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -l 'check\\.mjs' design-system/scripts/README.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints two paths.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Run the shape checker tests (`design-system/scripts/test_check_readme_shape.mjs`). Verify: `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- [ ] T009 Run the shape checker on the design system tree (`design-system/scripts/check-readme-shape.mjs`). Verify: `node design-system/scripts/check-readme-shape.mjs` prints a summary line ending `with faults 0 issues 0` and exits 0.
- [ ] T010 Run the one driver check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
- [ ] T011 Confirm the driver lists the seven steps in order (`design-system/scripts/check.mjs`). Verify: `rg -n 'tokens-export|build-manifest|component-pages|capture-screenshots|component-links|check-pages|check-readme-shape' design-system/scripts/check.mjs` prints seven lines in that order.
- [ ] T012 Prove no existing upstream file changed (`app/backend`, `app/frontend`, `docs/dev`). Verify: `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`.
- [ ] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the shape check and the driver`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The shape checker, its tests and `node design-system/scripts/check.mjs` pass, and no upstream file changes.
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
