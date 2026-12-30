---
title: "Tasks: Research: HolyArrs Git skill"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "research holyarrs git skill tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 1: research-holyarrs-git-skill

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

`R` is `research/research.md`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the folder that holds `fork` and `specs`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Read the rules and settings of HolyArrs and of our repository (`ref/.github`). Verify: `ls ref/.github/workflows | wc -l` prints `11`.
- [x] T002 Read the general Git skill and the repin script (`fork/repin.sh`). Verify: `rg -n '^BRANCH=sofa-time' fork/repin.sh` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Read commit titles and merged contributions (the repository root). Verify: `git log -1 --format=%s 8ecd2e336` prints `Downloads: a Usenet download stays while a Library file is a link to its files (#3467)`.
- [x] T004 Write the findings (`research/research.md`). Verify: the command of REQ-001 prints `14`.
- [x] T005 Design the phases (`phases.json`). Verify: the command of REQ-002 exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T006 Count the workflow rows (`research/research.md`). Verify: the command of REQ-003 prints `11`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] The two checks of REQ-001 and REQ-002 pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

