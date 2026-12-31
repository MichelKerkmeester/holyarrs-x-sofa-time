---
title: "Downloads"
description: "downloads lists the download queue, and pause, resume and remove act on one download, where remove waits for the plan and the yes."
trigger_phrases:
  - "Downloads"
  - "holyarrs cli downloads"
  - "holyarrs cli what is downloading"
  - "holyarrs cli pause a download"
version: 1.0.0.0
---

# Downloads

## 1. OVERVIEW

`downloads` lists the download queue, and `pause`, `resume` and `remove` act on one download, where `remove` waits for the plan and the yes.

The playbook scenario [HA-006](../../manual-testing-playbook/activity/what-downloads.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`downloads` reads `GET /api/v1/downloads/view` and prints the queue as a table with the id, name, title, phase, size and downloader. The answer also prints the speeds and names the rows that come straight from the Downloaders, not from HolyArrs.

### The Actions

`downloads pause <id>|all` and `downloads resume <id>|all` post to the pause and resume routes, in the group `control`. They run at once, for what the person asked.

`downloads remove <id>` posts to the remove route, in the group `delete`. It prints a plan and ends with exit 10 until the person says yes. The flags `--files`, `--turn-down` and `--search-again` set the matching body fields.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_downloads.go`](../../../fork/holyarrs-cli/cmd_downloads.go) | Command | `downloads` and its actions |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The plan for the remove |
| [`references/commands.md`](../../references/commands.md) | Skill | The reference that lists these commands |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`downloads_test.go`](../../../fork/holyarrs-cli/downloads_test.go) | Automated test | `TestDownloads` proves the list, the pause, the resume and the remove |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestPlanSendsNoChange` proves the remove plan sends nothing |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Manual playbook | Tries the queue read and the long list |

---

## 4. SOURCE METADATA

- Group: Activity
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `activity/downloads.md`

Related references:
- [calendar-and-history.md](calendar-and-history.md) - what happened to the downloads
- [../safety/plan-and-yes.md](../safety/plan-and-yes.md) - why the remove waits
