---
title: "Tasks: Phase 2: Review of the skills and the design system"
description: "Five review rounds and one report."
trigger_phrases:
  - "review holyarrs fork skills tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: Review of the skills and the design system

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
- [x] T001 Check that the standards can be read (`.skilled`). Verify: `ls .skilled/skills/sk-doc/SKILL.md` lists it.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [x] T002 Round 1, correctness (`review/iterations/iteration-001.md`). Verify: the file exists.
- [x] T003 Round 2, security (`review/iterations/iteration-002.md`). Verify: the file exists.
- [x] T004 Round 3, traceability (`review/iterations/iteration-003.md`). Verify: the file exists.
- [x] T005 Round 4, maintainability (`review/iterations/iteration-004.md`). Verify: the file exists.
- [x] T006 Round 5, all parts the first four left out (`review/iterations/iteration-005.md`). Verify: the file exists.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [x] T007 Read the lines of each serious finding again. Verify: section 1 of `review/review-report.md` states the result.
- [x] T008 Write the report (`review/review-report.md`). Verify: `rg -c '^### R' review/review-report.md` prints 31.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria
- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] The report states the count for each severity
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References
- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Repairs**: See `../003-repair-review-findings/spec.md`
<!-- /ANCHOR:cross-refs -->

---
