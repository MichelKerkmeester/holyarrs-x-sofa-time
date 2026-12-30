---
title: "Tasks: Contribute mode"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "contribute mode tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: contribute-mode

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

- [ ] T001 Confirm the rule files of the reference copy (`ref/.github/CONTRIBUTING.md`). Verify: `test -f ref/.github/CONTRIBUTING.md && rg -n "Refs #" ref/.github/PULL_REQUEST_TEMPLATE.md` prints a line.
- [ ] T002 Confirm the earlier tests (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the mode rules (`fork/sk-git--holyarrs/references/mode-contribute.md`). Verify: `rg -n '14 days' fork/sk-git--holyarrs/references/mode-contribute.md` prints a line.
- [ ] T004 Write the four recipes (`fork/sk-git--holyarrs/references/recipes/prepare-pull-request.md`). Verify: `ls fork/sk-git--holyarrs/references/recipes | wc -l` prints `9`.
- [ ] T005 Write the rules check and lock (`fork/sk-git--holyarrs/scripts/check-upstream-rules.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-upstream-rules.sh` prints `PASS`.
- [ ] T006 Write the start script (`fork/sk-git--holyarrs/scripts/start-contribution.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-take-over.sh` prints `PASS`.
- [ ] T007 Write the contribution check and markers (`fork/sk-git--holyarrs/scripts/check-contribution.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-contribution.sh` prints `PASS`.
- [ ] T008 Write the text check (`fork/sk-git--holyarrs/scripts/check-text.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-text.sh` prints `PASS`.
- [ ] T009 Route the jobs and note the change (`fork/sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'take-over-a-fix|prepare-issue|prepare-pull-request|answer-review' fork/sk-git--holyarrs/ROUTER.md` prints four or more lines and `test -f fork/sk-git--holyarrs/changelog/v0.4.0.0.md` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run all tests (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
- [ ] T011 Compare the pinned sums with the release (`fork/sk-git--holyarrs/assets/upstream-rules.lock`). Verify: the command of REQ-006 matches for each line.
- [ ] T012 Confirm that no file of HolyArrs changed (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

