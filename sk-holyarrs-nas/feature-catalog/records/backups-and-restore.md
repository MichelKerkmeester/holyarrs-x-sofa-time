---
title: "Backups and restore"
description: "How to back up and restore is described, with a checklist a reader applies to their own setup."
trigger_phrases:
  - "Backups and restore"
  - "holyarrs backup"
  - "restore holyarrs"
  - "is my nas backed up"
version: 1.0.0.0
---

# Backups and restore

## 1. OVERVIEW

How to back up and restore is described, with a checklist a reader applies to their own setup.

No scenario: the playbook's coverage note names backups as not covered yet, and a restore runs against the real NAS.

---

## 2. HOW IT WORKS

### Core Behavior

HolyArrs backs up its own database daily and before each version change. The weekly job writes a root-only settings archive that holds the HolyArrs backups and master key plus the whole qBittorrent folder, and keeps the newest eight. A pre-update archive holds the whole config folder before a manual update.

### Edge Cases

A backup without the master key cannot read saved passwords on a new machine, so the key kit belongs in the reader's password manager. A backup that sits only on the NAS is lost with it. The mirror is not a backup, and the media itself has no backup by default: re-downloading is the recovery. A restore moves the replaced data aside, so it can be undone.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/backups-and-restore.md`](../../references/backups-and-restore.md) | Shared | The backup design, the restore steps and the checklist |
| [`references/updates.md`](../../references/updates.md) | Shared | Section 3 step 2, the pre-update archive |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | The coverage note names backups as not covered yet |

---

## 4. SOURCE METADATA

- Group: Records
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `records/backups-and-restore.md`

Related references:
- [weekly-update-job.md](../updates/weekly-update-job.md) - the job that writes the weekly archive
- [roll-back-an-update.md](../updates/roll-back-an-update.md) - the restore path after a bad update
