---
title: "Feature Specification: Fork mode"
description: "Recipes and checks for our own repository: start work, signed commits, push, repin with the forced push of the owner, workflows of HolyArrs that stay off and the settings of the public repository."
trigger_phrases:
  - "fork mode"
  - "git skill phase 4"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: fork-mode

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 4 of 6 |
| **Predecessor** | 003-private-details-check |
| **Successor** | 005-contribute-mode |
| **Handoff Criteria** | All fork tests pass and no test changed a ref of a stand-in remote except where the test itself pushed. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the HolyArrs Git skill specification.

**Scope Boundary**: Recipes, read-only checks and the settings files. No script runs `git push`, `gh workflow disable` or any write on GitHub.

**Dependencies**:
- `004/private-details-check` for the check before a push.
- `fork/repin.sh`. It works on the root of the repository and on `sofa-time`.
- `ref/github` for the settings, copied into the skill because `ref/` is never published.

**Deliverables**:
- `references/mode-fork.md` and the recipes start work, commit, push and repin.
- `push-check.sh`, `check-workflows.sh`, `check-repo-settings.sh`.
- The workflow table, the ruleset and the settings list.
- `fork/repin.sh` set to the root of the repository, when no earlier step did it.
- Tests.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A push needs checks that nothing runs today. A repin rewrites our commits and breaks the ruleset. The clone brings eleven workflow files of HolyArrs that must not run or publish from our repository. Commit signing is off.

### Purpose
The owner gets one checked command to push, and every risky step stays in the owner hand.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ git remote -v | wc -l
       0
$ git config --get commit.gpgsign
false
$ git ls-files .github/workflows | wc -l
      11
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `mode-fork.md`: one repository that holds code, tools and specs, one branch `sofa-time` as default and no `main`, linear history by fast-forward only, signed commits, a push takes all of it together, no merge on GitHub, no merge of a Dependabot pull request, own tags `sofa-time-<base>-<n>` only when the owner asks, never `git push --tags` or a tag `X.Y.Z`, no GitHub release, and the steps the owner does once to make the public repository.
- Recipe start work: run `mode.sh` and `preflight.sh`, ask the workspace question of `sk-git`, and end on `sofa-time` by fast-forward.
- Recipe commit: one small commit per step of a phase. The title is `Area: what changes`, also for tools and specs (`Fork:`, `Specs:`), and the body is plain sentences without any trailer. Code and the skill or design system that describe it may stand in one commit. Each commit is signed.
- `push-check.sh <repo-dir> <branch>` runs preflight, `check-ignored.sh`, the private check on every commit of ours (`<release tag>..<branch>`), a signature check on each of them and the workflow check, then prints `PUSH (needs the word of the owner): <command>` and `OK: push-check`. It reads all our commits each time, because a repin replays all of them and a range from the old remote state would hold commits of HolyArrs. When the remote branch is not an ancestor it prints `FORCED PUSH, only the owner runs this:` with `--force-with-lease=<branch>:<old sha>` and the old id. It never runs a push.
- Recipe repin: `bash fork/repin.sh <tag>`, which replays all our commits, the specs included, then `node fork/write-tool-rules.cjs` with a commit for the changed copies, the HolyArrs checks, `push-check.sh`, the printed command, rollback by `repin.sh undo` before the push and by the old id after it.
- `check-workflows.sh <repo-dir> [--live <owner/repo>]`: each file in `.github/workflows` has a row in `workflows.tsv`, else `STOP: new workflow <file>`. With `--live` it reads `gh workflow list --all` and prints `ON: <file>` for each that is not `disabled_manually`.
- `check-repo-settings.sh <owner/repo>` reads the repository with `gh api` GET calls only and prints `DIFF: <setting>` for each difference to the settings files. The approval for first time contributors is listed as `BY HAND`.

### Out of Scope
- Creating the repository, pushing, changing any setting, turning a workflow off - the owner does these, after the word for each.
- Signing keys.
- Any change to a file of HolyArrs. In `fork/repin.sh` only the folder it works on changes.
- Contributions - phase 005.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/sk-git--holyarrs/references/mode-fork.md` | Create | Rules of fork mode |
| `fork/sk-git--holyarrs/references/recipes/start-work.md` | Create | Start work |
| `fork/sk-git--holyarrs/references/recipes/commit.md` | Create | Commit |
| `fork/sk-git--holyarrs/references/recipes/push.md` | Create | Push, also the first one |
| `fork/sk-git--holyarrs/references/recipes/repin.md` | Create | Repin and forced push |
| `fork/sk-git--holyarrs/scripts/push-check.sh` | Create | Checks before a push |
| `fork/sk-git--holyarrs/scripts/check-workflows.sh` | Create | Workflows stay off |
| `fork/sk-git--holyarrs/scripts/check-repo-settings.sh` | Create | Read settings back |
| `fork/sk-git--holyarrs/assets/workflows.tsv` | Create | File, trigger, effect, off |
| `fork/sk-git--holyarrs/assets/ruleset-main-protection.json` | Create | Copy of the ruleset |
| `fork/sk-git--holyarrs/assets/repo-settings.md` | Create | The other settings |
| `fork/sk-git--holyarrs/tests/standin-gh` | Create | Stand-in `gh` with recorded answers |
| `fork/sk-git--holyarrs/tests/test-push-check.sh` | Create | Push cases |
| `fork/sk-git--holyarrs/tests/test-repin.sh` | Create | Repin on stand-ins |
| `fork/sk-git--holyarrs/tests/test-workflows.sh` | Create | Workflow cases |
| `fork/sk-git--holyarrs/tests/test-repo-settings.sh` | Create | Settings cases |
| `fork/sk-git--holyarrs/SKILL.md` | Modify | Fork mode rules |
| `fork/sk-git--holyarrs/ROUTER.md` | Modify | Route the jobs |
| `fork/sk-git--holyarrs/changelog/v0.3.0.0.md` | Create | Notes |
| `fork/repin.sh` | Modify | Work on the root of the repository |

### Workflows

The table of `research.md` section 7 is the content of `workflows.tsv`: `build.yml`, `cla.yml`, `codeql.yml`, `desk.yml`, `linux.yml`, `lock.yml`, `release.yml`, `scorecard.yml`, `sign.yml`, `synology.yml`, `updates.yml`. All are turned off one by one with `gh workflow disable`, which the owner runs. No file is edited or deleted. The CodeQL default setup is not a file and stays on.

### First publication, done by the owner

1. Fork HolyArrs on GitHub as `holyarrs-x-sofa-time` and clone it. Add `upstream` for fetching only and switch pushing to it off.
2. Put `fork/`, `design-system/` and `specs/` there, with `specs/.gitignore`, `fork/.gitignore` and `.git/info/exclude` in place before the first `git add`.
3. `check-ignored.sh`, and read its `IGNORED:` lines. Then commit.
4. `push-check.sh`, then push `sofa-time` before any ruleset exists.
5. Make `sofa-time` the default branch and delete `main` in our repository.
6. Turn off each workflow of the table.
7. Apply the settings and the ruleset.
8. `check-repo-settings.sh` and `check-workflows.sh --live`.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | `push-check.sh` never changes a remote and prints the command only after every check passed. | `bash fork/sk-git--holyarrs/tests/test-push-check.sh` compares the refs of the bare repository before and after each case. |
| REQ-002 | It stops on a private finding, an unsigned commit of ours, a failed preflight and a new workflow file. | Four test cases expect `STOP:` or `PRIVATE` and no `PUSH` line. |
| REQ-003 | A repin replays all our commits, the ones for tools and specs too, and then prints the forced push with a lease on the old id. Our rebased commits are signed. | `bash fork/sk-git--holyarrs/tests/test-repin.sh` adds a stand-in release with an unsigned merge, runs `fork/repin.sh` from inside a stand-in clone that holds commits in `app/`, `fork/` and `specs/`, and expects all of them on the new base, `FORCED PUSH` and a signature on each. |
| REQ-004 | No script of the skill runs a push or a write on GitHub. | `test-push-check.sh` runs every script with a `git` and a `gh` wrapper that record each call, and finds no `push` and no write call in the record. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-005 | `check-workflows.sh` covers the eleven files and finds an enabled one. | `bash fork/sk-git--holyarrs/tests/test-workflows.sh` passes, and `bash fork/sk-git--holyarrs/scripts/check-workflows.sh .` prints `OK: check-workflows`. |
| REQ-006 | `check-repo-settings.sh` uses read calls only and names each difference. | `bash fork/sk-git--holyarrs/tests/test-repo-settings.sh` passes: the record of the stand-in `gh` holds only GET calls. |
| REQ-007 | The recipes name every rule of mode fork in the scope. | `rg -n 'sofa-time|force-with-lease|--tags|Dependabot' fork/sk-git--holyarrs/references/mode-fork.md` prints a line for each. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A repin on stand-ins ends with a printed forced push and an unchanged remote.
- **SC-002**: `git status --porcelain -- app docs deploy` prints nothing.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | The ruleset does not stop an AI that uses the sign-in of the owner | A forced push could destroy history | The skill never runs it. Scripts only print. The owner keeps the old id. |
| Risk | A new release adds a workflow | It runs or publishes from our repository | The list check stops the push until the file has a row. |
| Dependency | Signing set up by the owner | Preflight stops | The recipe says the two settings and where the public key goes. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The address of the public repository is not set. The recipes use the remote that the owner adds.
<!-- /ANCHOR:questions -->

---

