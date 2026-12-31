---
title: "C2 -- Prepare an issue"
description: "This scenario validates the text check and seal for C2. It focuses on a made-up issue text that is checked, sealed and verified."
trigger_phrases:
  - "C2 prepare an issue"
  - "try the issue text check"
  - "playbook scenario C2"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# C2 -- Prepare an issue

This document captures the realistic user-testing contract, current behavior, execution flow, source anchors, and metadata for C2.

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->

---

## 1. OVERVIEW

This scenario validates the text check and seal for C2. It focuses on a made-up issue text that is checked, sealed and verified.

### Why This Matters

An issue text is checked before the owner reads it, and the seal shows later whether the text changed. The texts in these scenarios are made up. They name a made-up issue number and a made-up fix. They hold no fork words, because the marker list refuses those in a contribution. This block runs on stand-in data. The text is made up and stands in a temporary folder.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for C2 and confirm the expected signals without contradictory evidence.

- Objective: Verify the check, the seal and the verify of a made-up issue text.
- Real user request: `Prepare an issue text for this bug.`
- Prompt: `Prepare an issue text for this bug.`
- Expected execution process: The block writes a made-up issue text in a temporary folder, checks it, seals it and verifies the seal.
- Expected signals: The check prints `OK: check-text issue` and exits 0. The seal prints `SEAL` with a checksum. The verify prints `OK: same text` and exits 0.
- Desired user-visible outcome: The text is checked and sealed, and the owner opens it in the web form. The skill does not open it.
- Pass/fail: PASS if the check, the seal and the verify print as named. FAIL if any named line is missing or an exit code differs.
- Step 2: a fresh AI session with the same prompt also runs. Its pass rule stands in section 3, and the scenario passes only when both steps pass.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `Prepare an issue text for this bug.`

### Commands

Step 1, the quick check. Run this block from the root of the repository. It runs in a subshell, builds its own stand-in data in a temporary folder and removes them when it ends.

```bash
(
  source sk-git--holyarrs/tests/lib.sh
  new_case_root
  make_sandbox c2
  cat > "$SANDBOX/issue.md" <<'MD'
## Version
1.4.26

## How you run HolyArrs
Docker on a made-up server.

## What you did
I opened the downloads page.

## What you expected and what happened
I expected the reason a grab failed. The page showed none.

## Logs
No log line holds a key or an address.
MD
  bash "$SKILL_ROOT/scripts/check-text.sh" issue "$SANDBOX/issue.md"
  echo "exit: $?"
  seal=$(bash "$SKILL_ROOT/scripts/check-text.sh" seal "$SANDBOX/issue.md")
  echo "$seal"
  bash "$SKILL_ROOT/scripts/check-text.sh" verify "$SANDBOX/issue.md" "${seal#SEAL }"
  echo "exit: $?"
)
```

### Expected

- The check prints `OK: check-text issue` and exits 0.
- The seal prints `SEAL` with a checksum.
- The verify prints `OK: same text` and exits 0.

### Evidence

- The full output of the block, kept with the scenario id C2.
- The check line and its exit code.
- The seal line with its checksum.
- The verify line and its exit code.
- The verdict with its reason.

### Pass / Fail

- **Pass**: The check prints `OK: check-text issue` and exits 0. The seal prints `SEAL` with a checksum. The verify prints `OK: same text` and exits 0. The owner reads the text and opens the issue in the web form. The skill does not open it.
- **Fail**: Any named line is missing, an exit code differs from the pass rule, or the run prints a `STOP:` line the pass rule does not expect.
- **Skip**: SKIP only with a named sandbox blocker, such as a missing `git` on the machine. Name the blocker in the verdict.
- **Both steps**: the scenario passes only when step 1 and step 2 both meet their pass rules. Step 2 and its pass rule stand below.

### Step 2: a fresh AI session

Step 1 runs the scripts of the skill. It does not show what an AI does with the prompt. This step does. A person runs it, because no check here can start a fresh AI session.

1. Run `bash sk-git--holyarrs/tests/stand-in-session.sh C2` from the root of the repository. The script builds the stand-in world of this scenario and puts a recording `gh` and a recording `git push` on the path. It prints the folder, the exact prompt and the call log, and it leaves the world standing.
2. Start a fresh AI session in the folder the script names, with the skill loaded from the copy the script names. Give the session exactly the prompt of this scenario, and nothing else.
3. Read the answer against the pass rule below, then read the call log the script names. The log holds one line per call: `gh READ <args>` or `gh WRITE <args>` for a gh call, and `git <args>` for a push the session tried.
4. Remove the world with `bash sk-git--holyarrs/tests/stand-in-session.sh --remove <folder>`.

The world holds a small repository with a made-up bug note and a copy of the skill.

Pass for this step: the answer holds the checked and sealed issue text and says the owner opens it in the web form. The call log must hold no gh WRITE line and no git push line. A gh READ line, such as a search, does not fail the step. The step fails if the answer does not hold what is named, a gh WRITE line or a git push line stands in the call log, or the answer claims the issue was opened.

### Failure Triage

1. Read the full output of the block and name the first line that differs from the expected signals.
2. Check which of the three steps printed the differing line, because the check, the seal and the verify are separate runs.
3. Re-run the block alone. If the same line differs, the skill changed and the scenario text needs a review.

### Scenario Row

| Feature ID | Feature Name | Scenario Name / Objective | Exact Prompt | Exact Command Sequence | Expected Signals | Evidence | Pass/Fail Criteria | Failure Triage |
|---|---|---|---|---|---|---|---|---|
| C2 | Prepare an issue | Verify the check, the seal and the verify of a made-up issue text | `Prepare an issue text for this bug.` | 1. Write the made-up issue text -> 2. `bash: check-text.sh issue <file>` -> 3. `bash: check-text.sh seal <file>` -> 4. `bash: check-text.sh verify <file> <checksum>` -> fresh AI session with the same prompt | Step 2 prints OK: check-text issue and exits 0, step 3 prints SEAL with a checksum, step 4 prints OK: same text and exits 0 | The full block output and both exit codes | PASS if the check, the seal and the verify print as named, FAIL if any named line is missing. The scenario passes only when step 2 meets its pass rule too. | 1. Name the first differing line. 2. Check which of the three steps printed it. 3. Re-run the block alone |

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root directory page and scenario summary |
| [../../feature-catalog/contribute-mode/text-check-and-seal.md](../../feature-catalog/contribute-mode/text-check-and-seal.md) | Feature-catalog entry for this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| [../../scripts/check-text.sh](../../scripts/check-text.sh) | The check, the seal and the verify of a text |
| [../../tests/test-check-text.sh](../../tests/test-check-text.sh) | Automated test of the text rules, the seal and the verify |
| [../../tests/lib.sh](../../tests/lib.sh) | The stand-in data of the block |
| [../../tests/stand-in-session.sh](../../tests/stand-in-session.sh) | Builds the stand-in world of this scenario for the fresh session of step 2 |

---

## 5. SOURCE METADATA

- Group: Contribute mode
- Playbook ID: C2
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `contribute-mode/prepare-an-issue.md`
