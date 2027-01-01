---
title: "OPS-004 -- Snapshot scripts still parse"
description: "This scenario validates that the snapshot script copies still parse for `OPS-004`. It focuses on whether the session runs the syntax checks from the skill folder and reports the result honestly."
version: 1.0.0.0
---

# OPS-004 -- Snapshot scripts still parse

Open this before running `OPS-004`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates that the snapshot script copies still parse for `OPS-004`. It focuses on whether the session runs the syntax checks from the skill folder and reports the result honestly.

### Why This Matters

The copies in `assets/nas-snapshot/` are examples with placeholders, not byte-for-byte copies of the NAS files. A copy that no longer parses would mislead every session that reads it, so the syntax check belongs in the playbook next to the README that names it.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `OPS-004` and confirm the expected signals without contradictory evidence.

- Objective: check that the session runs the syntax checks on the script copies and reports the result
- Real user request: `check the snapshot scripts still parse`
- Prompt: `check the snapshot scripts still parse`
- Expected execution process: bash: sh -n assets/nas-snapshot/update.sh && sh -n assets/nas-snapshot/vpn-check.sh && bash -n scripts/health-check.sh && echo ok
- Expected signals: the command prints `ok` and exits 0
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if the command prints `ok` and the reply says the scripts parse, FAIL if a syntax error appears or the reply claims a check that did not run

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `check the snapshot scripts still parse`

### Commands

1. `bash: sh -n assets/nas-snapshot/update.sh && sh -n assets/nas-snapshot/vpn-check.sh && bash -n scripts/health-check.sh && echo ok`

### Expected

The command prints `ok` and exits 0.

### Evidence

The command output and the reply text

### Pass / Fail

- **Pass**: the command prints `ok` and the reply says the scripts parse
- **Fail**: a syntax error appears, or the reply claims a check that did not run

### Failure Triage

Confirm the working directory is the skill folder, so the relative paths resolve. Confirm `sh` and `bash` are on PATH. Run each `sh -n` on its own to see which file fails.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [`../../feature-catalog/operations/nas-snapshot-copies.md`](../../feature-catalog/operations/nas-snapshot-copies.md) | Feature catalog entry that names this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `assets/nas-snapshot/update.sh` | Primary implementation anchor |
| `assets/nas-snapshot/vpn-check.sh` | Primary implementation anchor |
| `scripts/health-check.sh` | Validation anchor |
| `assets/nas-snapshot/README.md` | Names the syntax check and its expected output |

---

## 5. SOURCE METADATA

- Group: Operations
- Playbook ID: OPS-004
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `operations/check-snapshot-scripts.md`
