---
title: "Implementation Summary"
description: "Fork mode: built on sofa-time. The push gate, the workflow and settings checks, the rules and recipes, and four test files on stand-ins. All seven goal criteria exit 0."
trigger_phrases:
  - "fork mode implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "004-holyarrs-git-skill/004-fork-mode"
    last_updated_at: "2026-12-30T05:40:36Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-004-fork-mode"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 004-fork-mode |
| **Completed** | Built on `sofa-time`. All seven goal criteria exit 0 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

Fork mode is built in `sk-git--holyarrs`. The rules stand in `references/mode-fork.md` and four recipes carry the jobs: start work, commit, push and repin.

`scripts/push-check.sh <repo-dir> <branch>` is the gate before a push. It finds the release tag below the branch, runs the preflight, the ignore check, the private check on every commit of ours (`<release tag>..<branch>`), a signature check on each of them and the workflow check. Only when all pass does it print the command: `PUSH (needs the word of the owner):` for a fast-forward push, `FORCED PUSH, only the owner runs this:` with `--force-with-lease=<branch>:<old id>` for a rewritten branch. The printed command quotes the folder with `printf %q`, so a path with a space stays one word. It never runs a push and changes nothing. A missing private check or any exit code outside 0, 1 and 2 stops the push.

`scripts/check-workflows.sh <repo-dir> [--live <owner/repo>]` stops with `STOP: new workflow <file>` when a file in `.github/workflows` has no row in `assets/workflows.tsv`. With `--live` it reads the workflow states with `?per_page=100` and prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`. The workflows GitHub itself runs stand under `dynamic/` and are meant to be on, so they are not listed. It stops when the answer holds no workflows list and when `total_count` is larger than the entries read.

`scripts/check-repo-settings.sh <owner/repo>` reads `repos/<owner>/<repo>`, the actions permissions, the fork pull request approval, the workflow permissions and the ruleset list with GET calls only. The list holds only id, name, target, source_type, source and enforcement, so the check takes the id of the ruleset from the list and reads that one ruleset. It compares the ruleset whole with `assets/ruleset-main-protection.json`: its conditions, its bypass actors and the parameters of each rule. Fields the answer adds and the asset does not name are ignored. It prints `DIFF: <setting>` for each difference, and each difference of the ruleset names the rule it belongs to. It stops with exit 2 when it cannot read. No row is left for a check by hand.

The assets hold the workflow table (eleven rows), the ruleset and the settings list. The ruleset and the settings list hold the real values of the repository, given in the review round. `SKILL.md` and `ROUTER.md` gained one appended block each, with no other line touched. `fork/repin.sh` needed no edit: it already works on the root of the repository.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `sk-git--holyarrs/references/mode-fork.md` | Create | Rules of fork mode |
| `sk-git--holyarrs/references/recipes/start-work.md` | Create | Start work |
| `sk-git--holyarrs/references/recipes/commit.md` | Create | Commit |
| `sk-git--holyarrs/references/recipes/push.md` | Create | Push, also the first one |
| `sk-git--holyarrs/references/recipes/repin.md` | Create | Repin and forced push |
| `sk-git--holyarrs/scripts/push-check.sh` | Create | Checks before a push |
| `sk-git--holyarrs/scripts/check-workflows.sh` | Create | Workflows stay off |
| `sk-git--holyarrs/scripts/check-repo-settings.sh` | Create | Read settings back |
| `sk-git--holyarrs/assets/workflows.tsv` | Create | File, trigger, effect, off |
| `sk-git--holyarrs/assets/ruleset-main-protection.json` | Create | Copy of the ruleset |
| `sk-git--holyarrs/assets/repo-settings.md` | Create | The other settings |
| `sk-git--holyarrs/tests/standin-gh` | Create | Stand-in `gh` with recorded answers |
| `sk-git--holyarrs/tests/test-push-check.sh` | Create | Push cases |
| `sk-git--holyarrs/tests/test-repin.sh` | Create | Repin on stand-ins |
| `sk-git--holyarrs/tests/test-workflows.sh` | Create | Workflow cases |
| `sk-git--holyarrs/tests/test-repo-settings.sh` | Create | Settings cases |
| `sk-git--holyarrs/SKILL.md` | Modify | Fork mode rules, one appended block |
| `sk-git--holyarrs/ROUTER.md` | Modify | Route the jobs, one appended block |
| `sk-git--holyarrs/changelog/v0.3.0.0.md` | Create | Notes |
| `fork/repin.sh` | None | Already works on the root, no edit needed |
| `specs/004-holyarrs-git-skill/004-fork-mode/tasks.md` | Modify | Marks and evidence |
| `specs/004-holyarrs-git-skill/004-fork-mode/implementation-summary.md` | Modify | This file |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`, and each Verify command ran after its task. The evidence stands next to each task in `tasks.md`.

Every test runs on stand-in repositories in the system temp folder, with its own `HOME` and `GIT_CONFIG_GLOBAL`, and never reaches a network. The private check of phase 003 is not built in this copy, so each test that needs it copies the skill scripts into its own temporary folder and puts a small stand-in with the same contract next to them. The stand-in proves all three answers of the contract (exit 0 clean, exit 1 finding, exit 2 STOP), one other exit code and the missing script. `push-check.sh` itself was never run against a real remote.

The signature check reads `%G?` of each commit of ours. G and U pass. B, X, Y and R stop the push. N or E mean the machine cannot verify locally, so the commit itself is read and a `gpgsig` header counts as signed. Without that fallback a correctly signed commit would stop the push on any machine that has no allowed signers file, because git answers N there.

All seven completion criteria of `goal.md` were run from the repository root with bash and exited 0, again after the review round. The whole test run takes about 55 seconds on bash 3.2.57, under the one minute budget.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| `--live` reads `repos/<owner>/<repo>/actions/workflows?per_page=100` instead of `gh workflow list --all` | The spec asks for `ON: <file>` per workflow. The list command prints workflow names, not file names, and the eleven files of HolyArrs carry names like `HolyArrs - Build`, so the file cannot be derived from it. The GET answer carries `path` and `state` per workflow. The read looks only at paths under `.github/workflows/`, because the workflows GitHub itself runs under `dynamic/` are meant to be on. It stops when the answer holds no workflows list and when `total_count` is larger than the entries read. The deviation is named here and in the phase answer |
| The ruleset is read by its id from the list, then compared whole | The list answer holds only id, name, target, source_type, source and enforcement. The conditions, the bypass actors and the rule parameters stand only in the single ruleset. The comparison follows the asset, so fields the answer adds and the asset does not name are ignored, and each difference names the rule it belongs to |
| The settings rows name their answer and their path inside it | The settings stand in four different GET answers, so one answer cannot carry them all. The first word of a row names the answer, and the rest is the path inside it |
| `push-check.sh` stops when no `origin` remote exists | The printed command pushes to `origin`. Without the remote there is no command to print. The owner adds the remote, as the preflight already says for `upstream` |
| The private check is called with `--range <release tag>..<branch>` from the tag below the branch, every time | A repin replays all our commits, so a range from the old remote state would hold commits of HolyArrs |
| Each test file builds its own temporary skill copy for the stand-in private check | The dispatch instruction says the test files may share nothing, because a later `run-all.sh` runs them side by side |
| `SKILL.md` and `ROUTER.md` gained appended blocks only | Three phases change both files at the same time. Appended blocks with untouched version lines keep the merges clean |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| Criterion 1: `test-push-check.sh \| rg -q PASS` with pipefail | Exit 0 |
| Criterion 2: `test-repin.sh \| rg -q PASS` with pipefail | Exit 0 |
| Criterion 3: `test-workflows.sh \| rg -q PASS` and `check-workflows.sh . \| rg -q '^OK: check-workflows'` | Exit 0 |
| Criterion 4: `test-repo-settings.sh \| rg -q PASS` with pipefail | Exit 0 |
| Criterion 5: the words `sofa-time`, `force-with-lease`, `--tags`, `Dependabot` in `mode-fork.md` | Exit 0 |
| Criterion 6: `bash sk-git--holyarrs/tests/run-all.sh` | Exit 0, seven test files, 60 cases |
| Criterion 7: no change under `app`, `docs`, `deploy` and `AGENTS.md` against `1.4.26` | Exit 0 |
| Repair round: each code point failed its new or corrected test against the present script before the repair, and passed after it | push-check quoting: FAIL then PASS, 13 cases. `--live` read: FAIL then PASS, 7 cases. Settings read-back: FAIL then PASS, 10 cases |
| Task verifies T002 to T014 | All pass, except the two named below |
| Comment hygiene patterns on the new `.sh` files | No hit: no date, no `#` number, no em dash, no tool name |
| Machine paths, real names and network references in the new files | None found |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **T001 is skipped.** Phase 003 is not built in this copy, so `scripts/check-private.sh` and `tests/test-check-private.sh` do not exist here. The dispatch instruction says to skip that Verify line and name it in the answer. `push-check.sh` calls the check exactly per its written contract and stops on a missing script, and the tests prove the contract with a stand-in. When phase 003 lands, T001 and its Verify can run.
2. **The assets hold the real values, written by hand.** `ref/github` is not present in this copy, so `assets/ruleset-main-protection.json` and `assets/repo-settings.md` were not copied. The review round compared the phase with the real answers of GitHub and gave the real ruleset and the real settings, and both files now hold them. No sentence calls a value made up or unknown.
3. **T014 could not print base `1.4.26`.** This copy has no `upstream` remote, so `bash fork/repin.sh status` says so and stops with `STOP: could not reach GitHub`, exit 1. That is the fallback the task names. The repin itself is proven on stand-ins by `test-repin.sh`.
4. **T004's listing cannot show `check-private.md`.** That recipe belongs to phase 003 and does not exist in this copy.
5. **bash 5 was not available on this machine.** Everything ran on bash 3.2.57. The scripts use no construct that bash 4 added, but a run under bash 5 is UNKNOWN here.
6. **The live reads are untested against real GitHub.** The `--live` read and the settings GET calls were proven only against the stand-in `gh`, as the rules require. Their answer shapes follow the review round, which compared them with the real answers of GitHub.
7. **`spec.md` still describes two behaviors the review round changed.** It lists the first time contributor approval as `BY HAND`, and it has `--live` print `ON:` for each workflow that is not `disabled_manually`. The round reads the approval with a GET call and looks only at `.github/workflows/`. `spec.md` is not in the files this phase may change, so it was left as it is.
<!-- /ANCHOR:limitations -->

---
