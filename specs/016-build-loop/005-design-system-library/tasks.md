---
title: "Tasks: Phase 5: The approved parts in the design system"
description: "One folder per approved part, with a README and pictures."
trigger_phrases:
  - "design system library tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: The approved parts in the design system

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:notation -->
## Task Notation
| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup
- [x] T001 Keep the approved Watch page 1:1 (pictures in `approved-designs/screens/watch-page/`, source in `approved-designs/source/watch-page/`). Verify: `shasum -a 256 -c SHA256SUMS` in that folder names no failure.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [x] T002 Give each approved part a folder with a README, pictures and a link to its code (`approved-designs/components/`). Verify: `find approved-designs/components -name README.md | wc -l` prints 23.
- [x] T003 Name the library in the design system (`design-system/README.md`, `approved-designs/parts-guide.md`). Verify: `node design-system/scripts/check-readme-shape.mjs` names no fault.
- [ ] T004 Add a folder after each next yes of the owner (`approved-designs/components/`). Verify: each form marked as chosen in `../001-graph/design/status.md` has a folder.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [ ] T005 Prove that no live page uses the library (`app/frontend/src/`). Verify: `git grep -n approved-designs/components -- app/frontend/src` finds nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria
- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] The shape check of the design system is green
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References
- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Mockups**: See `../001-graph/design/README.md`
<!-- /ANCHOR:cross-refs -->
