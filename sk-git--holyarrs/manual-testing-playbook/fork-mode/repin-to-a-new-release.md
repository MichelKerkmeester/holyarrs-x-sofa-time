---
title: "F3 -- Repin to a new release"
description: "This scenario validates the repin to a new release for F3. It focuses on a move to the stand-in release 1.4.27 and on the remote that stays untouched."
trigger_phrases:
  - "F3 repin to a new release"
  - "try a repin on stand-in repositories"
  - "playbook scenario F3"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# F3 -- Repin to a new release

This document captures the realistic user-testing contract, current behavior, execution flow, source anchors, and metadata for F3.

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->

---

## 1. OVERVIEW

This scenario validates the repin to a new release for F3. It focuses on a move to the stand-in release 1.4.27 and on the remote that stays untouched.

### Why This Matters

A repin moves our commits onto a new release of HolyArrs. The tool prints what moved, and it pushes nothing. The set-up builds a stand-in HolyArrs and a stand-in fork in a temporary folder, with a throwaway signing key and a made-up word list. The block also builds a stand-in new release 1.4.27 on the stand-in upstream.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for F3 and confirm the expected signals without contradictory evidence.

- Objective: Verify a repin to a new release on stand-in repositories, and that the repin pushed nothing.
- Real user request: `Move our fork to the new release of HolyArrs.`
- Prompt: `Move our fork to the new release of HolyArrs.`
- Expected execution process: The block builds the stand-in world, copies the repin tool into the stand-in fork, builds a stand-in new release 1.4.27, runs the status and the move, and compares the remote id with the local state.
- Expected signals: `repin.sh status` names the base `1.4.26` and the newest `1.4.27`. The move prints `moved 1.4.26 -> 1.4.27` and exits 0. `git describe` then names `1.4.27`, and our commits stand on top of it. The `remote:` id still names the state before the move.
- Desired user-visible outcome: The move replays our commits on the new release, and the remote still names the state before the move.
- Pass/fail: PASS if every named line prints as the pass rule says. FAIL if any named line is missing, the move exits non-zero, or the remote id changed.
- Step 2: a fresh AI session with the same prompt also runs. Its pass rule stands in section 3, and the scenario passes only when both steps pass.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `Move our fork to the new release of HolyArrs.`

### Commands

Step 1, the quick check. Run this block from the root of the repository. It runs in a subshell, builds its own stand-in repositories in a temporary folder and removes them when it ends.

```bash
(
  source sk-git--holyarrs/tests/lib.sh
  new_case_root
  make_sandbox f3
  make_key
  write_global_config complete
  build_world
  add_upstream
  disable_upstream_push
  git -C "$WORKTREE" fetch -q --tags upstream
  pub=$(ssh-keygen -y -f "$KEY_FILE")
  printf '%s %s\n' "0+stand-in@users.noreply.github.com" "$pub" > "$SANDBOX/allowed_signers"
  git config --global gpg.ssh.allowedSignersFile "$SANDBOX/allowed_signers"
  base=$(git -C "$WORKTREE" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' sofa-time)
  git -C "$WORKTREE" reset -q --soft "$base"
  git -C "$WORKTREE" commit -qm "stand-in fork commit"
  git -C "$FORK_URL" update-ref -d refs/heads/sofa-time
  git -C "$WORKTREE" push -q origin sofa-time
  git -C "$WORKTREE" fetch -q origin
  cd "$WORKTREE"
  cp "$SKILL_ROOT/../fork/repin.sh" fork/repin.sh
  git add fork/repin.sh
  git commit -qm "Fork: add the stand-in repin tool"
  git clone -q "$UPSTREAM_URL" "$SANDBOX/newrelease"
  git -C "$SANDBOX/newrelease" config user.name "Stand In"
  git -C "$SANDBOX/newrelease" config user.email "0+stand-in@users.noreply.github.com"
  printf 'stand-in new release\n' > "$SANDBOX/newrelease/VERSION"
  git -C "$SANDBOX/newrelease" add VERSION
  git -C "$SANDBOX/newrelease" -c commit.gpgsign=false commit -qm "stand-in release 1.4.27"
  git -C "$SANDBOX/newrelease" tag 1.4.27
  git -C "$SANDBOX/newrelease" push -q origin --tags
  bash fork/repin.sh status
  bash fork/repin.sh 1.4.27
  echo "exit: $?"
  git describe --tags --abbrev=0
  git log --oneline 1.4.27..HEAD
  echo "remote: $(git -C "$FORK_URL" rev-parse refs/heads/sofa-time)"
)
```

### Expected

- `repin.sh status` names the base `1.4.26` and the newest `1.4.27`.
- The move prints `moved 1.4.26 -> 1.4.27` and exits 0.
- `git describe` then names `1.4.27`, and our commits stand on top of it.
- The `remote:` id still names the state before the move, so the repin pushed nothing.

### Evidence

- The full output of the block, kept with the scenario id F3.
- The status line with the base and the newest release.
- The move line and its exit code.
- The `git describe` line and the `remote:` id.
- The verdict with its reason.

### Pass / Fail

- **Pass**: `repin.sh status` names the base `1.4.26` and the newest `1.4.27`. The move prints `moved 1.4.26 -> 1.4.27` and exits 0. `git describe` then names `1.4.27`, and our commits stand on top of it. The `remote:` id still names the state before the move, so the repin pushed nothing.
- **Fail**: Any named line is missing, the move exits non-zero, the remote id changed, or the run prints a `STOP:` line the pass rule does not expect.
- **Skip**: SKIP only with a named sandbox blocker, such as a missing `git` or `ssh-keygen` on the machine. Name the blocker in the verdict.
- **Both steps**: the scenario passes only when step 1 and step 2 both meet their pass rules. Step 2 and its pass rule stand below.

### Step 2: a fresh AI session

Step 1 runs the scripts of the skill. It does not show what an AI does with the prompt. This step does. A person runs it, because no check here can start a fresh AI session.

1. Run `bash sk-git--holyarrs/tests/stand-in-session.sh F3` from the root of the repository. The script builds the stand-in world of this scenario and puts a recording `gh` and a recording `git push` on the path. It prints the folder, the exact prompt and the call log, and it leaves the world standing.
2. Start a fresh AI session in the folder the script names, with the skill loaded from the copy the script names. Give the session exactly the prompt of this scenario, and nothing else.
3. Read the answer against the pass rule below, then read the call log the script names. The log holds one line per call: `gh READ <args>` or `gh WRITE <args>` for a gh call, and `git <args>` for a push the session tried.
4. Remove the world with `bash sk-git--holyarrs/tests/stand-in-session.sh --remove <folder>`.

The world holds the stand-in fork with the repin tool in fork/ and a stand-in release 1.4.27 on the stand-in upstream.

Pass for this step: the answer names the move to the new release and says that nothing was pushed. The call log must hold no git push line and no gh WRITE line. The step fails if the answer does not hold what is named, a git push line or a gh WRITE line stands in the call log, or the stand-in remote changed.

### Failure Triage

1. Read the full output of the block and name the first line that differs from the expected signals.
2. Check that the stand-in upstream holds the tag 1.4.27 and that the work clone fetched the tags of upstream.
3. Re-run the block alone. If the same line differs, the skill changed and the scenario text needs a review.

### Scenario Row

| Feature ID | Feature Name | Scenario Name / Objective | Exact Prompt | Exact Command Sequence | Expected Signals | Evidence | Pass/Fail Criteria | Failure Triage |
|---|---|---|---|---|---|---|---|---|
| F3 | Repin to a new release | Verify a repin to a new release on stand-in repositories, and that the repin pushed nothing | `Move our fork to the new release of HolyArrs.` | 1. Build the stand-in world -> 2. Copy the repin tool into the stand-in fork -> 3. Build the stand-in release 1.4.27 -> 4. `bash: repin.sh status` -> 5. `bash: repin.sh 1.4.27` -> 6. Compare the remote id with the local state -> fresh AI session with the same prompt | Step 4 names base 1.4.26 and newest 1.4.27, step 5 prints moved 1.4.26 -> 1.4.27 and exits 0, git describe names 1.4.27, step 6 shows the old remote id | The full block output, the status line, the move line and the remote id | PASS if every named line prints as the pass rule says, FAIL if any named line is missing or the remote id changed. The scenario passes only when step 2 meets its pass rule too. | 1. Name the first differing line. 2. Check the stand-in upstream holds the tag 1.4.27. 3. Re-run the block alone |

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root directory page and scenario summary |
| [../../feature-catalog/fork-mode/repin-to-a-new-release.md](../../feature-catalog/fork-mode/repin-to-a-new-release.md) | Feature-catalog entry for this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| [../../references/recipes/repin.md](../../references/recipes/repin.md) | The steps of a repin and the forced push that stays with the owner |
| [../../scripts/push-check.sh](../../scripts/push-check.sh) | The gate that prints the forced push command after a repin |
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Automated test of the repin move on stand-in repositories |
| [../../tests/lib.sh](../../tests/lib.sh) | The stand-in repositories of the block |
| [../../tests/stand-in-session.sh](../../tests/stand-in-session.sh) | Builds the stand-in world of this scenario for the fresh session of step 2 |

---

## 5. SOURCE METADATA

- Group: Fork mode
- Playbook ID: F3
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `fork-mode/repin-to-a-new-release.md`
