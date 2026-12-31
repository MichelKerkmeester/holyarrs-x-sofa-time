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

`S` is `sk-git--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm that nothing exists yet and `fork/` is no repository (`fork`). Verify: `test ! -e sk-git--holyarrs && test ! -e fork/.git && echo ok` prints `ok`.
  Evidence: both paths were missing before the first file was written. The verify command printed `ok` and exited 0.
- [x] T002 Confirm the dependency (`fork/AGENTS.md`). Verify: `test -f fork/AGENTS.md && echo ok` prints `ok`.
  Evidence: `fork/AGENTS.md` exists. The verify command printed `ok` and exited 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the ignore rules (`specs/.gitignore`, `fork/.gitignore`). Verify: `git check-ignore -q specs/z_personal/x && git check-ignore -q local/x && ! git check-ignore -q specs/README.md && echo ok` prints `ok`.
  Evidence: the verify command printed `ok` and exited 0. `specs/z_personal/x` is ignored by `specs/.gitignore`, `local/x` by the new `/local` line in `.git/info/exclude`, and `specs/README.md` is not ignored. `*.out` and `*.log` were added to both ignore files, because the spec names them. A scan with `git ls-files -z | tr '\0' '\n' | git check-ignore --no-index -v --stdin` found no tracked file that a positive pattern of the two files ignores. `.git/info/exclude` also gained `/ref`, and it is not a tracked file.
- [x] T004 Write the contract (`sk-git--holyarrs/SKILL.md`). Verify: `rg -n '^name: sk-git-holyarrs$' sk-git--holyarrs/SKILL.md` prints one line.
  Evidence: the verify command printed one line, line 2 `name: sk-git-holyarrs`. The contract names both modes, says they never mix, lists what `sk-git` owns and links `./ROUTER.md`.
- [x] T005 Write the router (`sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'fork|contribute' sk-git--holyarrs/ROUTER.md` prints lines for both.
  Evidence: the verify command printed lines for both modes, among them the two mode table rows and the job table.
- [x] T006 Write readme, metadata and changelog (`sk-git--holyarrs/README.md`). Verify: `python3 -m json.tool sk-git--holyarrs/graph-metadata.json >/dev/null && test -f sk-git--holyarrs/changelog/v0.1.0.0.md && echo ok` prints `ok`.
  Evidence: `python3 -m json.tool` exited 0 on `graph-metadata.json`, the changelog file exists, and the command printed `ok`. The metadata carries `family: sk-util` like `sk-git`.
- [x] T007 Create the link (`.skilled/skills/local-sk-git--holyarrs`). Verify: `test -f .skilled/skills/local-sk-git--holyarrs/SKILL.md && echo ok` prints `ok`.
  Evidence: the link is a symlink to `../../sk-git--holyarrs` and resolves to its `SKILL.md`. The verify command printed `ok`. The link stays untracked, because `.git/info/exclude` ignores `/.skilled`.
- [x] T008 Write the shared functions and the stand-in repositories (`sk-git--holyarrs/tests/lib.sh`). Verify: `bash -n sk-git--holyarrs/tests/lib.sh && bash -n sk-git--holyarrs/scripts/lib.sh && echo ok` prints `ok`.
  Evidence: `bash -n` exited 0 on both files and the command printed `ok`. `tests/lib.sh` builds a bare `HolyArrs/HolyArrs.git` with the tag `1.4.26`, a bare `owner/skilled_app_holyarrs-x-sofatime.git`, a work clone on `sofa-time` with a commit of ours in `fork/` and `specs/`, a throwaway SSH key, a made-up word list, its own `HOME` and `GIT_CONFIG_GLOBAL`, and a stand-in `gh` that records its calls.
- [x] T009 Write the mode script and its test (`sk-git--holyarrs/scripts/mode.sh`). Verify: `bash sk-git--holyarrs/tests/test-mode.sh` prints `PASS`.
  Evidence: 10 of 10 cases passed, one per row of the mode table, both directions of the disagree row and both variants of the contribute row. Each case compared `git for-each-ref` and the local config before and after the run. The test printed `PASS test-mode (10 cases)` and exited 0 on bash 3.2.57.
- [x] T010 Write the preflight and its test (`sk-git--holyarrs/scripts/preflight.sh`). Verify: `bash sk-git--holyarrs/tests/test-preflight.sh` prints `PASS`.
  Evidence: 10 of 10 cases passed: one per stop of the table, both signing sub-cases, the mode condition of the specs stop, and a complete clone that passes in both modes. The test printed `PASS test-preflight (10 cases)` and exited 0. Every refusal was produced by a real stand-in repository, never by a mock of the script.
- [x] T014 Write the ignore check, its probes and its test (`sk-git--holyarrs/scripts/check-ignored.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-ignored.sh` prints `PASS` and `bash sk-git--holyarrs/scripts/check-ignored.sh .` prints `OK: check-ignored`.
  Evidence: 5 of 5 cases passed: a passing clone, a keep path that git ignores, an ignore path that git does not ignore, a tracked file that matches `*.out`, and the `IGNORED:` listing. The test printed `PASS test-check-ignored (5 cases)` and exited 0. `check-ignored.sh .` on this repository printed `OK: check-ignored` and exited 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T011 Run all tests (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
  Evidence: the runner ran all three test files, printed `PASS` for each and exited 0 on bash 3.2.57.
- [x] T012 Confirm that no file of HolyArrs changed (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
  Evidence: the status command printed nothing and the diff against `1.4.26` was empty, before the work and after it.
- [x] T013 Confirm that tests name no real remote (`sk-git--holyarrs/tests`). Verify: `! rg -n 'https?://|git@' sk-git--holyarrs/tests` exits 0.
  Evidence: `rg` found no match, so the negated command exited 0. Every stand-in remote is a local path in a temporary folder.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] `bash sk-git--holyarrs/tests/run-all.sh` exits 0
  Evidence: exited 0 on bash 3.2.57, with `PASS` for each of the three test files.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

