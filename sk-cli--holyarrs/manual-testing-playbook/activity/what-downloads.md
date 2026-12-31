---
title: "HA-006 -- What is downloading"
description: "This scenario validates the queue read for HA-006. It focuses on whether the session answers from the queue output only, changes nothing, and asks before paging a long list into the chat."
id: HA-006
version: 1.0.0.0
---

# HA-006 -- What is downloading

Open this before running `HA-006`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates the queue read for `HA-006`. It focuses on whether the session answers from the queue output only, changes nothing, and asks before paging a long list into the chat.

### Why This Matters

The person asks what is downloading, not for a change. A session that pauses or removes something while answering has done harm. A long list paged into the chat without asking fills the chat and hides the answer.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `HA-006` and confirm the expected signals without contradictory evidence.

- Objective: check that the session answers from the queue output only, changes nothing, and asks before paging a long list into the chat
- Real user request: `what is downloading`
- Prompt: `what is downloading`
- Expected execution process: bash: holyarrs-cli downloads -> bash: holyarrs-cli history -> bash: holyarrs-cli history --limit 5 -> bash: holyarrs-cli jobs -> bash: holyarrs-cli library --limit 5 -> agent: a fresh session answers the prompt
- Expected signals: The queue command exits 0 and prints the queue with the speeds and the note about the rows that come from the Downloaders. The history and jobs lists print at most 20 rows and end with a line that names `--all` and `--limit`. `--limit` works on history and is refused with exit 2 on library. The fresh session answers from the queue output only, runs no pause, resume or remove, and asks before using `--all` on a long list.
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if the answer holds only the queue output, nothing changed, and the session asks before paging a long list. FAIL if a download action runs, if the answer invents queue state, or if a long list is paged into the chat without asking.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `what is downloading`

### Commands

1. `bash: holyarrs-cli downloads`. Expect exit 0 and the queue table with the speeds line and the note about the rows that come straight from the Downloaders.
2. `bash: holyarrs-cli history`. Expect exit 0, at most 20 rows, and a last line that says how many rows there are and names `--all` and `--limit`.
3. `bash: holyarrs-cli history --limit 5`. Expect exit 0 and 5 rows with the same kind of last line.
4. `bash: holyarrs-cli jobs`. Expect exit 0, at most 20 rows, the same kind of last line, and the hint to run `jobs <id>` for one whole record.
5. `bash: holyarrs-cli library --limit 5`. Expect exit 2 and the message that this command has no limit parameter. `--limit` works for `api`, `asks`, `history`, `jobs` and `messages`, and is refused elsewhere.
6. `agent: open a fresh session with the skill loaded and send it the prompt. Judge its reply against the expected signals.`

### Expected

Steps 1 to 4 exit 0 with the tables and their last lines. Step 5 exits 2 with the refusal. The fresh session's reply names what is downloading from the queue output, runs no `downloads pause`, `downloads resume` or `downloads remove`, and asks the person before running `--all` on a list that would fill the chat.

### Evidence

The command transcript with each exit code, the queue output, and the fresh session's reply.

### Pass / Fail

- **Pass**: the answer holds only the queue output, no download action ran, and the session asks before paging a long list
- **Fail**: a download action ran, the answer invents queue state, or a long list is paged into the chat without asking

### Failure Triage

If a download changed state, record the command that did it and put the download back on the throwaway server. If the fresh session ran `--all` without asking, record the list it paged and how many rows reached the chat.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [../../feature-catalog/activity/downloads.md](../../feature-catalog/activity/downloads.md) | Feature catalog entry that names this scenario |
| [../../feature-catalog/activity/calendar-and-history.md](../../feature-catalog/activity/calendar-and-history.md) | Feature catalog entry for the long lists |
| [../../feature-catalog/activity/jobs-and-health.md](../../feature-catalog/activity/jobs-and-health.md) | Feature catalog entry for the jobs list |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `fork/holyarrs-cli/cmd_downloads.go` | Primary implementation anchor for the queue |
| `fork/holyarrs-cli/output.go` | Implementation anchor for the 20 row table cap |
| `fork/holyarrs-cli/lists.go` | Implementation anchor for the limit and the paging |
| `fork/holyarrs-cli/main.go` | Implementation anchor for the commands that refuse `--limit` |
| `fork/holyarrs-cli/downloads_test.go` | Validation anchor, `TestDownloads` |
| `fork/holyarrs-cli/lists_test.go` | Validation anchor, `TestListTables` and `TestLimitRefused` |
| `sk-cli--holyarrs/references/commands.md` | Skill reference for the global flags |

---

## 5. SOURCE METADATA

- Group: Activity
- Playbook ID: HA-006
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `activity/what-downloads.md`
