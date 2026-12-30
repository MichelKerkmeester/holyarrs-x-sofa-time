---
title: "Tasks: Fork mode"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "fork mode tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: fork-mode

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

- [ ] T001 Confirm the check of phase 003 (`fork/sk-git--holyarrs/scripts/check-private.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`.
- [ ] T002 Read the workflow files again (`.github/workflows`). Verify: `ls .github/workflows | wc -l` prints `11`, or the new files get a row.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the mode rules (`fork/sk-git--holyarrs/references/mode-fork.md`). Verify: `rg -n 'sofa-time|force-with-lease' fork/sk-git--holyarrs/references/mode-fork.md` prints lines.
- [ ] T004 Write the four recipes (`fork/sk-git--holyarrs/references/recipes/push.md`). Verify: `ls fork/sk-git--holyarrs/references/recipes` lists `start-work.md`, `commit.md`, `push.md`, `repin.md` and `check-private.md`.
- [ ] T005 Copy the settings (`fork/sk-git--holyarrs/assets/ruleset-main-protection.json`). Verify: `python3 -m json.tool fork/sk-git--holyarrs/assets/ruleset-main-protection.json >/dev/null && test -s fork/sk-git--holyarrs/assets/repo-settings.md && echo ok` prints `ok`.
- [ ] T006 Write the workflow table and check (`fork/sk-git--holyarrs/scripts/check-workflows.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-workflows.sh` prints `PASS`.
- [ ] T007 Write the push check (`fork/sk-git--holyarrs/scripts/push-check.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-push-check.sh` prints `PASS`.
- [ ] T008 Write the repin test (`fork/sk-git--holyarrs/tests/test-repin.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-repin.sh` prints `PASS`.
- [ ] T009 Write the settings check and the stand-in gh (`fork/sk-git--holyarrs/scripts/check-repo-settings.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-repo-settings.sh` prints `PASS`.
- [ ] T010 Route the jobs and note the change (`fork/sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'start-work|commit|push|repin' fork/sk-git--holyarrs/ROUTER.md` prints lines and `test -f fork/sk-git--holyarrs/changelog/v0.3.0.0.md` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Set `fork/repin.sh` to the root of the repository when it still points elsewhere (`fork/repin.sh`). Verify: `bash -n fork/repin.sh` exits 0 and `bash fork/repin.sh status` prints base `1.4.26`. Without `upstream` say so and stop.
- [ ] T011 Run all tests (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
- [ ] T012 Check the real workflow list (`fork/sk-git--holyarrs/assets/workflows.tsv`). Verify: `bash fork/sk-git--holyarrs/scripts/check-workflows.sh .` prints `OK: check-workflows`.
- [ ] T013 Prove that no script pushes or writes (`fork/sk-git--holyarrs/scripts`). Verify: `bash fork/sk-git--holyarrs/tests/test-push-check.sh` prints `PASS`, with no `push` and no write call recorded.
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

