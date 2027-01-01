---
title: "The weekly update job"
description: "A DSM task runs the weekly update script as root every Sunday, pulling each image on its own, rechecking the VPN and keeping the newest settings archives."
trigger_phrases:
  - "The weekly update job"
  - "holyarrs-weekly-update"
  - "update.sh"
  - "what runs automatically on the nas"
version: 1.0.0.0
---

# The weekly update job (update.sh)

## 1. OVERVIEW

A DSM task runs the weekly update script as root every Sunday, pulling each image on its own, rechecking the VPN and keeping the newest settings archives.

No scenario: the job runs on the NAS on its own schedule, and no playbook scenario runs it here.

---

## 2. HOW IT WORKS

### Core Behavior

DSM task `holyarrs-weekly-update` runs `sh /volume1/docker/update.sh` as root every Sunday at 04:00. The script logs each image's version, pulls the three images one at a time with retries, starts the whole project, compares the public IP with the home IP and stops qBittorrent on a match between two filled addresses, runs vpn-check.sh, writes a settings archive and keeps the newest eight, then prunes unused images. An empty lookup logs that nothing was compared and the job goes on.

### Edge Cases

An image that still fails to pull keeps its current version, and the log says so. Before the pulls were separated, one registry that did not answer blocked every update. A pinned image tag or the fork's `pull_policy: never` makes the job skip HolyArrs.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../../references/updates.md) | Shared | Section 4, what the job does on each run |
| [`references/automation.md`](../../references/automation.md) | Shared | The DSM task, the script steps and where they log |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Script | The copy of the script that runs |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook runs the weekly job |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax check on the script copy |

---

## 4. SOURCE METADATA

- Group: Updates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `updates/weekly-update-job.md`

Related references:
- [check-for-new-version.md](check-for-new-version.md) - the manual check beside the automatic job
- [install-update-on-request.md](install-update-on-request.md) - the procedure the job automates
