---
title: "Tasks: Skill skeleton and modes"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "skill skeleton and modes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: skill-skeleton-and-modes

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

- [ ] T001 Confirm that nothing exists yet and `fork/` is no repository (`fork`). Verify: `test ! -e fork/sk-git--holyarrs && test ! -e fork/.git && echo ok` prints `ok`.
- [ ] T002 Confirm the dependency (`fork/AGENTS.md`). Verify: `test -f fork/AGENTS.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the ignore rules (`specs/.gitignore`, `fork/.gitignore`). Verify: `git check-ignore -q specs/z_personal/x && git check-ignore -q local/x && ! git check-ignore -q specs/README.md && echo ok` prints `ok`.
- [ ] T004 Write the contract (`fork/sk-git--holyarrs/SKILL.md`). Verify: `rg -n '^name: sk-git-holyarrs$' fork/sk-git--holyarrs/SKILL.md` prints one line.
- [ ] T005 Write the router (`fork/sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'fork|contribute' fork/sk-git--holyarrs/ROUTER.md` prints lines for both.
- [ ] T006 Write readme, metadata and changelog (`fork/sk-git--holyarrs/README.md`). Verify: `python3 -m json.tool fork/sk-git--holyarrs/graph-metadata.json >/dev/null && test -f fork/sk-git--holyarrs/changelog/v0.1.0.0.md && echo ok` prints `ok`.
- [ ] T007 Create the link (`.skilled/skills/local-sk-git--holyarrs`). Verify: `test -f .skilled/skills/local-sk-git--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T008 Write the shared functions and the stand-in repositories (`fork/sk-git--holyarrs/tests/lib.sh`). Verify: `bash -n fork/sk-git--holyarrs/tests/lib.sh && bash -n fork/sk-git--holyarrs/scripts/lib.sh && echo ok` prints `ok`.
- [ ] T009 Write the mode script and its test (`fork/sk-git--holyarrs/scripts/mode.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-mode.sh` prints `PASS`.
- [ ] T010 Write the preflight and its test (`fork/sk-git--holyarrs/scripts/preflight.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-preflight.sh` prints `PASS`.
- [ ] T014 Write the ignore check, its probes and its test (`fork/sk-git--holyarrs/scripts/check-ignored.sh`). Verify: `bash fork/sk-git--holyarrs/tests/test-check-ignored.sh` prints `PASS` and `bash fork/sk-git--holyarrs/scripts/check-ignored.sh .` prints `OK: check-ignored`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Run all tests (`fork/sk-git--holyarrs/tests/run-all.sh`). Verify: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
- [ ] T012 Confirm that no file of HolyArrs changed (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
- [ ] T013 Confirm that tests name no real remote (`fork/sk-git--holyarrs/tests`). Verify: `! rg -n 'https?://|git@' fork/sk-git--holyarrs/tests` exits 0.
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

