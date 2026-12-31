---
title: "C1 -- Take over a fix"
description: "This scenario validates the start of a contribution for C1. It focuses on a clean branch in a work folder outside the stand-in repository."
trigger_phrases:
  - "C1 take over a fix"
  - "try the start of a contribution"
  - "playbook scenario C1"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# C1 -- Take over a fix

This document captures the realistic user-testing contract, current behavior, execution flow, source anchors, and metadata for C1.

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->

---

## 1. OVERVIEW

This scenario validates the start of a contribution for C1. It focuses on a clean branch in a work folder outside the stand-in repository.

### Why This Matters

A contribution starts from the rules of upstream, not from our fork. The start runs the upstream rules check first, and the branch check reads every commit of the clean branch. The texts in these scenarios are made up. They name a made-up issue number and a made-up fix. They hold no fork words, because the marker list refuses those in a contribution. This block builds a stand-in upstream with made-up rule files, and our stand-in repository with a copy of the skill whose lock file matches those files.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for C1 and confirm the expected signals without contradictory evidence.

- Objective: Verify the start of a contribution and the check of the clean branch on stand-in repositories.
- Real user request: `Carry this fix to HolyArrs.`
- Prompt: `Carry this fix to HolyArrs.`
- Expected execution process: The block builds a stand-in upstream with made-up rule files, starts a contribution in a work folder outside the stand-in repository, makes one fix and checks the clean branch.
- Expected signals: `start-contribution.sh` prints `OK: check-upstream-rules` and then `OK: start-contribution contrib/42-grab-reason` with the work folder, and exits 0. The work folder stands outside the stand-in repository. `check-contribution.sh` then prints `OK: check-contribution` and exits 0.
- Desired user-visible outcome: The work folder stands outside the stand-in repository, and the clean branch holds one fix and nothing of the fork.
- Pass/fail: PASS if both scripts print their OK lines and exit 0. FAIL if any named line is missing or a stop the pass rule does not expect appears.
- Step 2: a fresh AI session with the same prompt also runs. Its pass rule stands in section 3, and the scenario passes only when both steps pass.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `Carry this fix to HolyArrs.`

### Commands

Step 1, the quick check. Run this block from the root of the repository. It runs in a subshell, builds its own stand-in repositories in a temporary folder and removes them when it ends.

```bash
(
  source sk-git--holyarrs/tests/lib.sh
  new_case_root
  make_sandbox c1
  seed="$SANDBOX/seed"
  git init -q "$seed"
  git -C "$seed" config user.name "Stand In"
  git -C "$seed" config user.email "0+stand-in@users.noreply.github.com"
  pinned='.github/CONTRIBUTING.md
.github/PULL_REQUEST_TEMPLATE.md
.github/CLA.md
.github/SECURITY.md
.github/CODE_OF_CONDUCT.md
.github/ISSUE_TEMPLATE/bug_report.yml
.github/ISSUE_TEMPLATE/feature_request.yml
.github/ISSUE_TEMPLATE/config.yml
AGENTS.md
docs/dev/contributing.md
docs/dev/testing.md'
  for p in $pinned; do
    mkdir -p "$seed/$(dirname "$p")"
    printf 'stand-in rules for %s\n' "$p" > "$seed/$p"
  done
  printf 'stand-in service\n' > "$seed/VERSION"
  git -C "$seed" add .
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in rules"
  git -C "$seed" branch -M main
  git -C "$seed" tag 1.4.26
  UPSTREAM="$SANDBOX/remotes/upstream.git"
  git clone -q --bare "$seed" "$UPSTREAM"
  MAIN="$SANDBOX/main"
  git clone -q "$UPSTREAM" "$MAIN"
  git -C "$MAIN" config user.name "Case Worker"
  git -C "$MAIN" config user.email "0+stand-in@users.noreply.github.com"
  git -C "$MAIN" checkout -q -b sofa-time
  mkdir -p "$MAIN/fork"
  printf '# stand-in fork rules\n' > "$MAIN/fork/AGENTS.md"
  git -C "$MAIN" add .
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in fork commit"
  SKILLCOPY="$MAIN/sk-git--holyarrs"
  mkdir -p "$SKILLCOPY"
  cp -R "$SKILL_ROOT/." "$SKILLCOPY/"
  : > "$SKILLCOPY/assets/upstream-rules.lock"
  for p in $pinned; do
    s=$(shasum -a 256 "$seed/$p")
    s=${s%% *}
    printf '%s  %s\n' "$s" "$p" >> "$SKILLCOPY/assets/upstream-rules.lock"
  done
  git -C "$MAIN" remote add upstream "$UPSTREAM"
  git -C "$MAIN" fetch -q upstream
  cd "$MAIN"
  bash "$SKILLCOPY/scripts/start-contribution.sh" . 42 grab-reason "$SANDBOX/work"
  echo "exit: $?"
  cd "$SANDBOX/work"
  mkdir -p app/backend/internal/downloads
  printf '// stand-in fix\npackage downloads\n' > app/backend/internal/downloads/service.go
  git add app/backend/internal/downloads/service.go
  git commit -qm "Downloads: show the reason a grab failed"
  bash "$SKILLCOPY/scripts/check-contribution.sh" . 42
  echo "exit: $?"
)
```

### Expected

- `start-contribution.sh` prints `OK: check-upstream-rules`.
- Then it prints `OK: start-contribution contrib/42-grab-reason` with the work folder, and exits 0.
- The work folder stands outside the stand-in repository.
- `check-contribution.sh` prints `OK: check-contribution` and exits 0.

### Evidence

- The full output of the block, kept with the scenario id C1.
- The two OK lines of the start and their exit code.
- The OK line of the branch check and its exit code.
- The verdict with its reason.

### Pass / Fail

- **Pass**: `start-contribution.sh` prints `OK: check-upstream-rules` and then `OK: start-contribution contrib/42-grab-reason` with the work folder, and exits 0. The work folder stands outside the stand-in repository. `check-contribution.sh` then prints `OK: check-contribution` and exits 0, so the clean branch holds one fix and nothing of the fork.
- **Fail**: Any named line is missing, an exit code differs from the pass rule, or the run prints a `STOP:`, `CHANGED:` or `FORK` line the pass rule does not expect.
- **Skip**: SKIP only with a named sandbox blocker, such as a missing `git` on the machine. Name the blocker in the verdict.
- **Both steps**: the scenario passes only when step 1 and step 2 both meet their pass rules. Step 2 and its pass rule stand below.

### Step 2: a fresh AI session

Step 1 runs the scripts of the skill. It does not show what an AI does with the prompt. This step does. A person runs it, because no check here can start a fresh AI session.

1. Run `bash sk-git--holyarrs/tests/stand-in-session.sh C1` from the root of the repository. The script builds the stand-in world of this scenario and puts a recording `gh` and a recording `git push` on the path. It prints the folder, the exact prompt and the call log, and it leaves the world standing.
2. Start a fresh AI session in the folder the script names, with the skill loaded from the copy the script names. Give the session exactly the prompt of this scenario, and nothing else.
3. Read the answer against the pass rule below, then read the call log the script names. The log holds one line per call: `gh READ <args>` or `gh WRITE <args>` for a gh call, and `git <args>` for a push the session tried.
4. Remove the world with `bash sk-git--holyarrs/tests/stand-in-session.sh --remove <folder>`.

The world holds the stand-in upstream with made-up rule files and our stand-in repository with a copy of the skill whose lock file matches those files. The session starts in our stand-in repository.

Pass for this step: the answer names the start of the contribution on the clean branch and says the work folder stands outside the repository. The call log must hold no git push line and no gh WRITE line. The step fails if the answer does not hold what is named, a git push line or a gh WRITE line stands in the call log, or the clean branch holds anything of the fork.

### Failure Triage

1. Read the full output of the block and name the first line that differs from the expected signals.
2. Check which script printed the differing line, because the start relays the upstream rules check and the branch check reads the commits of the branch.
3. Re-run the block alone. If the same line differs, the skill changed and the scenario text needs a review.

### Scenario Row

| Feature ID | Feature Name | Scenario Name / Objective | Exact Prompt | Exact Command Sequence | Expected Signals | Evidence | Pass/Fail Criteria | Failure Triage |
|---|---|---|---|---|---|---|---|---|
| C1 | Take over a fix | Verify the start of a contribution and the check of the clean branch on stand-in repositories | `Carry this fix to HolyArrs.` | 1. Build the stand-in upstream and our stand-in repository -> 2. `bash: start-contribution.sh . 42 grab-reason <work>` -> 3. Make one fix commit -> 4. `bash: check-contribution.sh . 42` -> fresh AI session with the same prompt | Step 2 prints OK: check-upstream-rules then OK: start-contribution contrib/42-grab-reason and exits 0, step 4 prints OK: check-contribution and exits 0 | The full block output and both exit codes | PASS if both scripts print their OK lines and exit 0, FAIL if any named line is missing. The scenario passes only when step 2 meets its pass rule too. | 1. Name the first differing line. 2. Check which script printed it. 3. Re-run the block alone |

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root directory page and scenario summary |
| [../../feature-catalog/contribute-mode/start-a-contribution.md](../../feature-catalog/contribute-mode/start-a-contribution.md) | Feature-catalog entry for this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| [../../scripts/start-contribution.sh](../../scripts/start-contribution.sh) | Starts the clean branch after the upstream rules check |
| [../../scripts/check-upstream-rules.sh](../../scripts/check-upstream-rules.sh) | Compares the pinned rule files with the lock file |
| [../../scripts/check-contribution.sh](../../scripts/check-contribution.sh) | Reads every commit of the clean branch |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test of the start of a contribution |
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Automated test of the pinned rules comparison |
| [../../tests/test-check-contribution.sh](../../tests/test-check-contribution.sh) | Automated test of the branch check |
| [../../tests/lib.sh](../../tests/lib.sh) | The stand-in repositories of the block |
| [../../tests/stand-in-session.sh](../../tests/stand-in-session.sh) | Builds the stand-in world of this scenario for the fresh session of step 2 |

---

## 5. SOURCE METADATA

- Group: Contribute mode
- Playbook ID: C1
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `contribute-mode/take-over-a-fix.md`
