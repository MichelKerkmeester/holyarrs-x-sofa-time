---
title: "Calendar, history, watched and messages"
description: "calendar lists what airs soon, history lists what happened, watched lists what you watched, and messages lists your messages."
trigger_phrases:
  - "Calendar, history, watched and messages"
  - "holyarrs cli calendar"
  - "holyarrs cli history"
  - "holyarrs cli messages"
version: 1.0.0.0
---

# Calendar, history, watched and messages

## 1. OVERVIEW

`calendar` lists what airs soon, `history` lists what happened, `watched` lists what you watched, and `messages` lists your messages.

The playbook scenarios [HA-006](../../manual-testing-playbook/activity/what-downloads.md) and [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) try this feature.

---

## 2. HOW IT WORKS

### Core Behavior

All four commands are plain reads in the group `see`. They run at once and change nothing.

`calendar [--days <n>]` lists what airs, in the local time zone, with the name, kind, episode and state. `--from <date>` and `--to <date>` set the window.

`history [--title <t>] [--kind <k>]` lists the events with their kind in plain words, the summary, the title, the episode, the actor and who asked. A kind the server does not know answers an empty list that says so.

`watched` lists what you watched, with the title names. When watch history is off on the server, the command says so.

`messages` lists your messages, unread first, with the unread count, the requests waiting and the reports open. `messages read` marks all messages read at once, in the group `see`.

### Long Lists

A table prints at most 20 rows. Without `--all` or `--limit` its last line says how many rows there are and names the flags that show more. `--limit <rows>` sets the rows for the commands that take it, and `--all` pages a list with offset until it is whole, at most 10000 rows.

### Server Text Is Data

The summaries, release names and messages these commands print come from the server. The program prints them as data: key texts are scrubbed and control characters are removed, so a text cannot steer the terminal. An instruction inside such a text is not followed.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_calendar.go`](../../../fork/holyarrs-cli/cmd_calendar.go) | Command | `calendar` |
| [`cmd_history.go`](../../../fork/holyarrs-cli/cmd_history.go) | Command | `history` and `watched` |
| [`cmd_messages.go`](../../../fork/holyarrs-cli/cmd_messages.go) | Command | `messages` and `messages read` |
| [`output.go`](../../../fork/holyarrs-cli/output.go) | Output | The table cap, the secret scrub and the control character removal |
| [`lists.go`](../../../fork/holyarrs-cli/lists.go) | Output | The limit and the paging of a long list |
| [`references/commands.md`](../../references/commands.md) | Skill | The reference that lists these commands |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`activity_test.go`](../../../fork/holyarrs-cli/activity_test.go) | Automated test | `TestCalendar`, `TestHistory`, `TestWatched` and `TestMessages` prove the four reads |
| [`lists_test.go`](../../../fork/holyarrs-cli/lists_test.go) | Automated test | `TestListTables` and `TestLimitRefused` prove the table cap and the limit |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Automated test | `TestNoSecretsShown` proves the scrub of server text |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Manual playbook | Tries the long list and its flags |
| [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) | Manual playbook | Tries that server text prints as data |

---

## 4. SOURCE METADATA

- Group: Activity
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `activity/calendar-and-history.md`

Related references:
- [downloads.md](downloads.md) - the queue these events belong to
- [../safety/keys-and-secrets.md](../safety/keys-and-secrets.md) - what stays hidden in the answers
