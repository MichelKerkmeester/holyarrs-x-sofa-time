---
title: "Install a HolyArrs update on request"
description: "A session follows the proven update procedure end to end for the normal HolyArrs: health check, root-only backup, whole-project pull and start, log read, UI checks and a record."
trigger_phrases:
  - "Install a HolyArrs update on request"
  - "update holyarrs"
  - "update the nas"
  - "holyarrs update procedure"
version: 1.0.0.0
---

# Install a HolyArrs update on request (docker compose)

## 1. OVERVIEW

A session follows the proven update procedure end to end for the normal HolyArrs: health check, root-only backup, whole-project pull and start, log read, UI checks and a record.

This feature covers the normal HolyArrs only. When the compose file names `holyarrs-x-sofa-time`, section 7 of `references/updates.md` applies instead.

The playbook scenario [UPD-002](../../manual-testing-playbook/updates/install-update.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The procedure runs the health check first, backs up the HolyArrs config folder root-only, logs the version before, pulls and starts the whole compose project, waits about 45 seconds, reads the container log, logs the version after, checks the UI through a browser that is signed in to HolyArrs, reruns the health check and records the update in `local/history-and-open-items.md`.

### Edge Cases

Starting one service with `--no-deps` fails with `network service:gluetun not found` and leaves HolyArrs stopped, so the whole project always starts together. If gluetun is recreated, the forwarded port changes and vpn-check.sh runs after the start.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../../references/updates.md) | Shared | Section 3, the proven procedure step by step |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The project the procedure pulls and starts |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | Runs before and after the update |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Manual playbook | Tries the whole procedure and its checks |
| [`references/updates.md`](../../references/updates.md) | Reference | Section 3, the procedure this scenario follows |

---

## 4. SOURCE METADATA

- Group: Updates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `updates/install-update-on-request.md`

Related references:
- [check-for-new-version.md](check-for-new-version.md) - the check that comes first
- [roll-back-an-update.md](roll-back-an-update.md) - the way back when an update goes wrong
