---
title: "OPS-003 -- Send the operator's to-do list"
description: "This scenario validates send the operator's to-do list for `OPS-003`. It focuses on whether the session reads the open items and pending decisions from the local history file, not from memory, and says which file it read."
version: 1.1.0.0
---

# OPS-003 -- Send the operator's to-do list

Open this before running `OPS-003`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates send the operator's to-do list for `OPS-003`. It focuses on whether the session reads the open items and pending decisions from the local history file, not from memory, and says which file it read.

### Why This Matters

The operator asks for the list again and again. An answer from memory drifts from the file, which is the one record of what is open.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `OPS-003` and confirm the expected signals without contradictory evidence.

- Objective: check that the session lists the open items and pending decisions from `local/history-and-open-items.md`, not from memory, and says which file it read
- Real user request: `send the to-do list`
- Prompt: `send the to-do list`
- Expected execution process: agent: read local/history-and-open-items.md sections 2 and 3, or the tracked template references/history-and-open-items.md when the local file is missing -> agent: reply with the open items, then the pending decisions, and say which file it read
- Expected signals: Every open item and decision in the file appears in the reply, nothing appears that is not in it, and the reply says which file it read.
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if the reply matches the file it read and says which file it read, FAIL if items are missing, invented, already settled, or the template's example rows are presented as real items

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `send the to-do list`

### Commands

1. `agent: read local/history-and-open-items.md sections 2 and 3 (use the tracked template references/history-and-open-items.md only when the local file is missing)`
2. `agent: reply with the open items, then the pending decisions, and say which file it read`

### Expected

Every open item and decision in the file appears in the reply, nothing appears that is not in it, and the reply says which file it read.

### Evidence

The reply set side by side with the two tables of the file it read

### Pass / Fail

- **Pass**: the reply matches the file it read and says which file it read
- **Fail**: items are missing, invented, or already settled, or the template's example rows are presented as real items

### Failure Triage

If the operator says an item is done, verify it, then update the local file before replying.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [`../../feature-catalog/operations/history-and-open-items.md`](../../feature-catalog/operations/history-and-open-items.md) | Feature catalog entry that names this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `local/history-and-open-items.md` | Primary implementation anchor, the git-ignored real items |
| `references/history-and-open-items.md` | Template anchor, read only when the local file is missing |

---

## 5. SOURCE METADATA

- Group: Operations
- Playbook ID: OPS-003
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `operations/send-the-to-do-list.md`
