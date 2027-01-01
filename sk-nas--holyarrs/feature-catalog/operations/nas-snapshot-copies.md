---
title: "NAS snapshot copies"
description: "The skill keeps example copies of the compose file and the two scheduled scripts, with placeholders for your own values, so a session reads the shape of the NAS settings without opening SSH."
trigger_phrases:
  - "NAS snapshot copies"
  - "nas-snapshot"
  - "compose file copy"
  - "snapshot of the nas scripts"
version: 1.0.0.0
---

# NAS snapshot copies

## 1. OVERVIEW

The skill keeps example copies of the compose file and the two scheduled scripts, with placeholders for your own values, so a session reads the shape of the NAS settings without opening SSH.

The playbook scenario [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The copies sit in `assets/nas-snapshot/` next to a README that says what each file does and when to refresh it. They are examples with placeholders like `<country>` and `<uid>`, never byte-for-byte copies of the NAS files, because a tracked file must never hold a real value. A session reads them to see the shape of the settings without opening SSH.

### Quality Gates

A copy is refreshed whenever its NAS file changes, keeping the placeholders and never copying a real value into the tracked file, and the change is recorded in `local/history-and-open-items.md`. The private check runs on the staged changes before a commit. The README names a syntax check for the two scripts, and the playbook scenario OPS-004 runs it.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The copy of the one compose file |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Script | The copy of the weekly update script |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Script | The copy of the VPN check script |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Shared | What each copy does, when to refresh it and its syntax check |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax checks on the copies |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Reference | Names the syntax check and its expected output |

---

## 4. SOURCE METADATA

- Group: Operations
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `operations/nas-snapshot-copies.md`

Related references:
- [health-check.md](health-check.md) - the other script in the skill
- [troubleshooting.md](troubleshooting.md) - what to do when a check fails
