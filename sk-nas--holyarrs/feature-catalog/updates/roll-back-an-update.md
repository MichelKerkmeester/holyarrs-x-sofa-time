---
title: "Roll back an update"
description: "A session pins the previous image tag in the compose file and starts the whole project, and puts the pre-update data back when HolyArrs asks for it."
trigger_phrases:
  - "Roll back an update"
  - "roll back holyarrs"
  - "pin a holyarrs version"
  - "go back to an earlier version"
version: 1.0.0.0
---

# Roll back an update

## 1. OVERVIEW

A session pins the previous image tag in the compose file and starts the whole project, and puts the pre-update data back when HolyArrs asks for it.

No scenario: a rollback runs only after a real failed update, and no playbook scenario performs one.

---

## 2. HOW IT WORKS

### Core Behavior

The old version is read from the update log, the compose file's image line is pinned to that tag after a backup, and the whole project starts again. While a tag is pinned, the weekly job keeps that version.

### Edge Cases

When HolyArrs shows a page about newer data, the operator presses the restore button with the one-time code from the container log, or the session runs the restore command. The newer data moves aside, so the rollback can be undone. Anything changed after the update is not in the pre-update backup.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../../references/updates.md) | Shared | Section 6, the rollback procedure and its limits |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The image line that gets pinned |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook performs a rollback |

---

## 4. SOURCE METADATA

- Group: Updates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `updates/roll-back-an-update.md`

Related references:
- [install-update-on-request.md](install-update-on-request.md) - the procedure a rollback undoes
- [weekly-update-job.md](weekly-update-job.md) - the job that respects a pinned tag
