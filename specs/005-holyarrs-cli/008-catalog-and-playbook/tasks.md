---
title: "Tasks: Phase 8: catalog-and-playbook"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "catalog and playbook tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: catalog-and-playbook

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Read the model scenario (`ref/transcriber-cli/manual-testing-playbook/conversations/status.md`). Verify: `rg -c '^## ' ref/transcriber-cli/manual-testing-playbook/conversations/status.md` prints a number above 2.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the catalog (`fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md`). Verify: `ls fork/sk-cli--holyarrs/feature-catalog/*/*.md | wc -l` prints `10`.
- [ ] T003 Write the playbook and its scenarios (`fork/sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `ls fork/sk-cli--holyarrs/manual-testing-playbook/*/*.md | wc -l` prints `9`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T004 Run the name check (`fork/sk-cli--holyarrs/scripts/check_names.sh`). Verify: `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
- [ ] T005 Run HA-002, HA-004, HA-005, HA-007 and HA-008 and record the verdicts (`fork/sk-cli--holyarrs/manual-testing-playbook`). Verify: manual: five PASS verdicts with one line of reason each.
- [ ] T006 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/sk-cli--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-cli--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The five safety scenarios passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Research**: See `../001-research-holyarrs-cli/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`, decision 116
<!-- /ANCHOR:cross-refs -->

---
