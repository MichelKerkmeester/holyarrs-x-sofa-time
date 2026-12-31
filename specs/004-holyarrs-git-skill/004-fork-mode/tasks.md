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

`S` is `sk-git--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the check of phase 003 (`sk-git--holyarrs/scripts/check-private.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`.
  Evidence: skipped by the dispatch instruction for this phase. Phase 003 is not built in this copy, so `scripts/check-private.sh` and `tests/test-check-private.sh` do not exist here and the Verify command cannot run. The contract was read from `specs/004-holyarrs-git-skill/003-private-details-check` (goal.md, spec.md, tasks.md): `check-private.sh <repo-dir>` with one of `--range <a>..<b>`, `--all`, `--staged` or `--text <file>`, exit 0 clean, exit 1 a finding, exit 2 `STOP:`. `push-check.sh` calls it exactly so with `--range <release tag>..<branch>` and treats a missing script or any other exit code as STOP. The tests of this phase put a stand-in with the same contract in their temporary skill copy and prove all three answers, one other exit code and the missing script. Named in the phase answer.
- [x] T002 Read the workflow files again (`.github/workflows`). Verify: `ls .github/workflows | wc -l` prints `11`, or the new files get a row.
  Evidence: the command printed `11`. The files are `build.yml`, `cla.yml`, `codeql.yml`, `desk.yml`, `linux.yml`, `lock.yml`, `release.yml`, `scorecard.yml`, `sign.yml`, `synology.yml` and `updates.yml`. Each one has a row in `assets/workflows.tsv`, and `bash sk-git--holyarrs/scripts/check-workflows.sh .` prints `OK: check-workflows` with exit 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the mode rules (`sk-git--holyarrs/references/mode-fork.md`). Verify: `rg -n 'sofa-time|force-with-lease' sk-git--holyarrs/references/mode-fork.md` prints lines.
  Evidence: the command printed lines, among them the branch rule and the tag rule. The file also carries the literal words `force-with-lease`, `--tags` and `Dependabot`, which the goal criterion reads.
- [x] T004 Write the four recipes (`sk-git--holyarrs/references/recipes/push.md`). Verify: `ls sk-git--holyarrs/references/recipes` lists `start-work.md`, `commit.md`, `push.md`, `repin.md` and `check-private.md`.
  Evidence: the command listed `commit.md`, `push.md`, `repin.md` and `start-work.md`. `check-private.md` is the recipe of phase 003 and does not exist in this copy, so the listing cannot show it here. The four recipes of this phase exist and are named in `SKILL.md` and `ROUTER.md`.
- [x] T005 Copy the settings (`sk-git--holyarrs/assets/ruleset-main-protection.json`). Verify: `python3 -m json.tool sk-git--holyarrs/assets/ruleset-main-protection.json >/dev/null && test -s sk-git--holyarrs/assets/repo-settings.md && echo ok` prints `ok`.
  Evidence: the command printed `ok`. `ref/github` is not present in this copy, so both files were written by hand instead of copied. A review round replaced the ruleset with the real one of the repository and rewrote the settings list. No sentence calls a value made up or unknown any more, and no row is left for a check by hand.
- [x] T006 Write the workflow table and check (`sk-git--holyarrs/scripts/check-workflows.sh`). Verify: `bash sk-git--holyarrs/tests/test-workflows.sh` prints `PASS`.
  Evidence: the test printed `PASS test-workflows (7 cases)` and exited 0 on bash 3.2.57: the eleven files pass, a file without a row stops with `STOP: new workflow zz-new.yml`, `--live` prints no `ON:` line when all are `disabled_manually` and ignores the workflows GitHub itself runs under `dynamic/`, prints `ON: build.yml` when one is active, and stops when the stand-in `gh` cannot answer, when the answer holds no workflows list and when `total_count` is larger than the entries read. The live read asks for `?per_page=100`.
- [x] T007 Write the push check (`sk-git--holyarrs/scripts/push-check.sh`). Verify: `bash sk-git--holyarrs/tests/test-push-check.sh` prints `PASS`.
  Evidence: the test printed `PASS test-push-check (13 cases)` and exited 0 on bash 3.2.57. The cases cover a fast-forward push, a first push, a rewritten branch with the lease on the old id, an unsigned commit, a failed preflight, a new workflow file, the private check answering clean, finding, STOP, exit 3 and missing, and a folder with a space in its path on both the push line and the forced push line. The printed command quotes the folder with `printf %q`. Every case runs under a git and a gh wrapper that record each call, and compares the refs of both bare repositories before and after.
- [x] T008 Write the repin test (`sk-git--holyarrs/tests/test-repin.sh`). Verify: `bash sk-git--holyarrs/tests/test-repin.sh` prints `PASS`.
  Evidence: the test printed `PASS test-repin (5 cases)` and exited 0 on bash 3.2.57. It adds a stand-in release `1.4.27` with an unsigned merge, runs `fork/repin.sh 1.4.27` from inside the stand-in clone, and finds all four commits of ours on the new base, each with a good signature, the commits in `app/`, `fork/` and `specs/` among them, the forced push line with `--force-with-lease=sofa-time:<old id>`, and no changed ref on either bare repository.
- [x] T009 Write the settings check and the stand-in gh (`sk-git--holyarrs/scripts/check-repo-settings.sh`). Verify: `bash sk-git--holyarrs/tests/test-repo-settings.sh` prints `PASS`.
  Evidence: the test printed `PASS test-repo-settings (10 cases)` and exited 0 on bash 3.2.57. A matching repository passes, and each difference is named with `DIFF:`: two settings, a lower approval count, a different CodeQL threshold, different conditions, a different bypass actor, a missing rule, an extra rule and a missing ruleset. The ruleset list answer holds only id, name, target, source_type, source and enforcement, like the real answer. The check takes the id from the list, reads the single ruleset and compares it whole. The call record holds six READ calls and no WRITE call and no method flag. A `gh` that cannot answer stops with exit 2.
- [x] T010 Route the jobs and note the change (`sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'start-work|commit|push|repin' sk-git--holyarrs/ROUTER.md` prints lines and `test -f sk-git--holyarrs/changelog/v0.3.0.0.md` exits 0.
  Evidence: the command printed the rows of the new fork mode jobs section and the changelog file exists. `ROUTER.md` gained one appended section and `SKILL.md` one appended section. Both diffs are append-only, 28 insertions and no deletion, and the version lines are unchanged.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T014 Set `fork/repin.sh` to the root of the repository when it still points elsewhere (`fork/repin.sh`). Verify: `bash -n fork/repin.sh` exits 0 and `bash fork/repin.sh status` prints base `1.4.26`. Without `upstream` say so and stop.
  Evidence: no edit was needed. The script already takes the root from its own location (`REPO` is the parent of `fork/`), so it works on the root of the repository. `bash -n fork/repin.sh` exited 0. This copy has no `upstream` remote, so `bash fork/repin.sh status` could not print base `1.4.26`: the script said so and stopped with `STOP: could not reach GitHub` and exit 1, which is the fallback this task names. The repin itself is proven on stand-ins by `test-repin.sh`, where the script moves a clone from `1.4.26` to `1.4.27`.
- [x] T011 Run all tests (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
  Evidence: the runner ran all seven test files, printed `PASS` for each and exited 0 on bash 3.2.57, with 60 cases in total. The whole run took about 55 seconds on this machine, under the one minute budget. `run-all.sh` was not touched.
- [x] T012 Check the real workflow list (`sk-git--holyarrs/assets/workflows.tsv`). Verify: `bash sk-git--holyarrs/scripts/check-workflows.sh .` prints `OK: check-workflows`.
  Evidence: the command printed `OK: check-workflows` and exited 0 on this repository, whose `.github/workflows` holds the eleven files of the table.
- [x] T013 Prove that no script pushes or writes (`sk-git--holyarrs/scripts`). Verify: `bash sk-git--holyarrs/tests/test-push-check.sh` prints `PASS`, with no `push` and no write call recorded.
  Evidence: the test printed `PASS test-push-check (13 cases)`. Every case runs the script with a git wrapper and the stand-in `gh` in front, records each call, and fails on a `push` in the git record or a WRITE in the gh record. The every-script case runs all six scripts of the skill under the same wrappers. `test-repin.sh` proves the same for `fork/repin.sh` and the push check after a repin. No record held a push or a write call.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
  Evidence: T001 is not marked. Its Verify needs the real `check-private.sh` of phase 003, which is not built in this copy. The dispatch instruction for this phase says to skip that Verify line and name it in the answer. Every other task is marked and carries its evidence.
- [x] No `[B]` blocked tasks remaining
- [x] `bash sk-git--holyarrs/tests/run-all.sh` exits 0
  Evidence: exited 0 on bash 3.2.57, with `PASS` for each of the seven test files.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
