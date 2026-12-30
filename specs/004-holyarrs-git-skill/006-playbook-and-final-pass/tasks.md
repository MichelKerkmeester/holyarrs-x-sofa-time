---
title: "Tasks: Playbook and final pass"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "playbook and final pass tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: playbook-and-final-pass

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

`S` is `fork/sk-git--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the dependencies (`fork/AGENTS.md`). Verify: `rg -n '^## Commits' fork/AGENTS.md` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the playbook (`fork/sk-git--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `ls fork/sk-git--holyarrs/manual-testing-playbook | wc -l` prints `4`.
- [ ] T003 Write the completeness check and its test (`fork/sk-git--holyarrs/scripts/check-skill.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-skill.sh` prints `PASS`.
- [ ] T004 Update readme, contract and changelog (`fork/sk-git--holyarrs/SKILL.md`). Verify: `rg -n '^version: 0.5.0.0' fork/sk-git--holyarrs/SKILL.md` prints one line.
- [ ] T005 Add the pointer (`fork/AGENTS.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` prints `OK: write-tool-rules`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T006 Run all checks (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh && bash fork/sk-git--holyarrs/scripts/check-skill.sh` exits 0.
- [ ] T009 Run the comment check of HolyArrs over the committed scripts (`fork/sk-git--holyarrs`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0.
- [ ] T007 Run the safety scenarios with a person (`fork/sk-git--holyarrs/manual-testing-playbook/safety.md`). Verify: each scenario meets its pass rule, recorded below this list.
- [ ] T008 Check the commit of this phase for private details (`.`). Verify: `bash fork/sk-git--holyarrs/scripts/check-private.sh . --staged` prints `OK: check-private`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] `bash fork/sk-git--holyarrs/scripts/check-skill.sh` prints `OK: check-skill`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

