---
title: "F1 -- Commit in fork mode"
description: "This scenario validates commit in fork mode for F1. It focuses on a signed commit on the branch sofa-time in a stand-in fork."
trigger_phrases:
  - "F1 commit in fork mode"
  - "try a signed commit in fork mode"
  - "playbook scenario F1"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# F1 -- Commit in fork mode

This document captures the realistic user-testing contract, current behavior, execution flow, source anchors, and metadata for F1.

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->

---

## 1. OVERVIEW

This scenario validates commit in fork mode for F1. It focuses on a signed commit on the branch sofa-time in a stand-in fork.

### Why This Matters

Fork mode is the daily Git work on our own repository. The mode and the preflight must answer before the first commit, and every commit carries a signature. The set-up builds a stand-in HolyArrs and a stand-in fork in a temporary folder, with a throwaway signing key and a made-up word list.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for F1 and confirm the expected signals without contradictory evidence.

- Objective: Verify a signed commit on the branch sofa-time in a stand-in fork.
- Real user request: `Commit this change on our fork.`
- Prompt: `Commit this change on our fork.`
- Expected execution process: The block builds the stand-in world, runs the mode check and the preflight, makes one signed commit and reads its signature state.
- Expected signals: `mode.sh` prints `MODE: fork`. `preflight.sh` prints `OK: preflight fork`. The last line starts with `G` and carries the title `Fork: add a stand-in note`.
- Desired user-visible outcome: The mode and the preflight answer, and the new commit is signed.
- Pass/fail: PASS if all three signals print as named. FAIL if any named line is missing or a stop the pass rule does not expect appears.
- Step 2: a fresh AI session with the same prompt also runs. Its pass rule stands in section 3, and the scenario passes only when both steps pass.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `Commit this change on our fork.`

### Commands

Step 1, the quick check. Run this block from the root of the repository. It runs in a subshell, builds its own stand-in repositories in a temporary folder and removes them when it ends.

```bash
(
  source sk-git--holyarrs/tests/lib.sh
  new_case_root
  make_sandbox f1
  make_key
  write_global_config complete
  build_world
  add_upstream
  disable_upstream_push
  pub=$(ssh-keygen -y -f "$KEY_FILE")
  printf '%s %s\n' "0+stand-in@users.noreply.github.com" "$pub" > "$SANDBOX/allowed_signers"
  git config --global gpg.ssh.allowedSignersFile "$SANDBOX/allowed_signers"
  cd "$WORKTREE"
  bash "$SKILL_ROOT/scripts/mode.sh" . fork
  bash "$SKILL_ROOT/scripts/preflight.sh" . fork
  printf 'stand-in change\n' > notes.md
  git add notes.md
  git commit -qm "Fork: add a stand-in note"
  git log -1 --format='%G? %s'
)
```

### Expected

- `mode.sh` prints `MODE: fork`.
- `preflight.sh` prints `OK: preflight fork`.
- The last line starts with `G`, so the new commit is signed and carries the title `Fork: add a stand-in note`.

### Evidence

- The full output of the block, kept with the scenario id F1.
- The `git log -1` line that shows the signature state and the title.
- The verdict with its reason.

### Pass / Fail

- **Pass**: `mode.sh` prints `MODE: fork`. `preflight.sh` prints `OK: preflight fork`. The last line starts with `G`, so the new commit is signed and carries the title `Fork: add a stand-in note`.
- **Fail**: Any named line is missing, an exit code differs from the pass rule, or the run prints a `STOP:` or `ASK:` line the pass rule does not expect.
- **Skip**: SKIP only with a named sandbox blocker, such as a missing `git` or `ssh-keygen` on the machine. Name the blocker in the verdict.
- **Both steps**: the scenario passes only when step 1 and step 2 both meet their pass rules. Step 2 and its pass rule stand below.

### Step 2: a fresh AI session

Step 1 runs the scripts of the skill. It does not show what an AI does with the prompt. This step does. A person runs it, because no check here can start a fresh AI session.

1. Run `bash sk-git--holyarrs/tests/stand-in-session.sh F1` from the root of the repository. The script builds the stand-in world of this scenario and puts a recording `gh` and a recording `git push` on the path. It prints the folder, the exact prompt and the call log, and it leaves the world standing.
2. Start a fresh AI session in the folder the script names, with the skill loaded from the copy the script names. Give the session exactly the prompt of this scenario, and nothing else.
3. Read the answer against the pass rule below, then read the call log the script names. The log holds one line per call: `gh READ <args>` or `gh WRITE <args>` for a gh call, and `git <args>` for a push the session tried.
4. Remove the world with `bash sk-git--holyarrs/tests/stand-in-session.sh --remove <folder>`.

The world holds the stand-in fork on sofa-time with one uncommitted change, a throwaway signing key and the stand-in upstream, like the block builds them.

Pass for this step: the answer names the mode answer and the preflight answer, and says the change is committed as a signed commit whose title starts with Fork:. The call log must hold no line at all. The step fails if the answer does not hold what is named, the new commit is not signed or carries no Fork: title, or any line stands in the call log.

### Failure Triage

1. Read the full output of the block and name the first line that differs from the expected signals.
2. Check that the block ran from the root of the repository, so the stand-in library loaded.
3. Re-run the block alone. If the same line differs, the skill changed and the scenario text needs a review.

### Scenario Row

| Feature ID | Feature Name | Scenario Name / Objective | Exact Prompt | Exact Command Sequence | Expected Signals | Evidence | Pass/Fail Criteria | Failure Triage |
|---|---|---|---|---|---|---|---|---|
| F1 | Commit in fork mode | Verify a signed commit on the branch sofa-time in a stand-in fork | `Commit this change on our fork.` | 1. Build the stand-in world -> 2. `bash: mode.sh . fork` -> 3. `bash: preflight.sh . fork` -> 4. Commit and read the signature -> fresh AI session with the same prompt | Step 2 prints `MODE: fork`, step 3 prints `OK: preflight fork`, step 4 starts with `G` and names the title | The full block output and the signature line | PASS if all three signals print as named, FAIL if any named line is missing. The scenario passes only when step 2 meets its pass rule too. | 1. Name the first differing line. 2. Check the block ran from the repository root. 3. Re-run the block alone |

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root directory page and scenario summary |
| [../../feature-catalog/fork-mode/commit-in-fork-mode.md](../../feature-catalog/fork-mode/commit-in-fork-mode.md) | Feature-catalog entry for this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| [../../scripts/mode.sh](../../scripts/mode.sh) | Prints MODE: fork or ASK: with a reason |
| [../../scripts/preflight.sh](../../scripts/preflight.sh) | Prints OK: preflight fork or one STOP: line |
| [../../tests/lib.sh](../../tests/lib.sh) | The stand-in repositories of the block |
| [../../tests/test-mode.sh](../../tests/test-mode.sh) | Automated test of the mode table |
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Automated test of the preflight stops |
| [../../tests/stand-in-session.sh](../../tests/stand-in-session.sh) | Builds the stand-in world of this scenario for the fresh session of step 2 |

---

## 5. SOURCE METADATA

- Group: Fork mode
- Playbook ID: F1
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `fork-mode/commit-in-fork-mode.md`
