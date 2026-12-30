---
title: "Tasks: Private details check"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "private details check tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: private-details-check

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

`C` is `fork/sk-git--holyarrs/scripts/check-private.sh`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the dependencies (`fork/sk-git--holyarrs/tests/lib.sh`). Verify: `test -f fork/sk-git--holyarrs/tests/lib.sh && gitleaks version` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the lists (`fork/sk-git--holyarrs/assets/private-patterns.tsv`). Verify: `test -s fork/sk-git--holyarrs/assets/private-patterns.tsv && test -s fork/sk-git--holyarrs/assets/forbidden-paths.txt && echo ok` prints `ok`.
- [ ] T003 Write the check (`fork/sk-git--holyarrs/scripts/check-private.sh`). Verify: `bash -n fork/sk-git--holyarrs/scripts/check-private.sh` exits 0.
- [ ] T004 Write the tests (`fork/sk-git--holyarrs/tests/test-check-private.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`.
- [ ] T005 Write the recipe and the route (`fork/sk-git--holyarrs/references/recipes/check-private.md`). Verify: `rg -n 'private-words.txt' fork/sk-git--holyarrs/references/recipes/check-private.md` prints a line and `rg -n 'check-private' fork/sk-git--holyarrs/ROUTER.md` prints a line.
- [ ] T006 Update contract and changelog (`fork/sk-git--holyarrs/SKILL.md`). Verify: `rg -n 'check-private' fork/sk-git--holyarrs/SKILL.md` prints a line and `test -f fork/sk-git--holyarrs/changelog/v0.2.0.0.md` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run all tests (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
- [ ] T008 Run the check on the skill itself before its commit (`fork/sk-git--holyarrs`). Verify: `git add fork/sk-git--holyarrs && bash fork/sk-git--holyarrs/scripts/check-private.sh . --staged` prints `OK: check-private`.
- [ ] T009 Show the owner one full run over all our commits (`.`). Verify: `bash fork/sk-git--holyarrs/scripts/check-private.sh . --all` exits 0 or 1, and the counts per rule are written below this list.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] `bash fork/sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

