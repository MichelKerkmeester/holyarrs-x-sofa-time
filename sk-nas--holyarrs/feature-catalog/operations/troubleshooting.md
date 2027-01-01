---
title: "Symptom-to-fix troubleshooting"
description: "A symptom-to-fix reference built from real incidents lets a session read the container's own error before changing anything."
trigger_phrases:
  - "Symptom-to-fix troubleshooting"
  - "holyarrs not loading"
  - "nas containers stopped"
  - "plex not showing new episodes"
version: 1.0.0.0
---

# Symptom-to-fix troubleshooting

## 1. OVERVIEW

A symptom-to-fix reference built from real incidents lets a session read the container's own error before changing anything.

The playbook scenario [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The reference maps each symptom to the commands that name the cause. Both apps unreachable means gluetun is down. Firewalled means the port drifted. Half-failing HTTPS means the MTU. A permission denied means the socket expired. A session reads the container's State.Error and logs before changing anything.

### Edge Cases

Some fixes belong to the operator: unlocking an encrypted volume, revoking a key in Proton, applying firewall rules in Control Panel. After any fix the health check runs again, any optional extra machine is checked and the incident is recorded in `local/history-and-open-items.md`.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/troubleshooting.md`](../../references/troubleshooting.md) | Shared | The whole symptom-to-fix lookup |
| [`references/system-map.md`](../../references/system-map.md) | Shared | What depends on what, so a cause can be named |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Tries the both-unreachable symptom end to end |

---

## 4. SOURCE METADATA

- Group: Operations
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `operations/troubleshooting.md`

Related references:
- [health-check.md](health-check.md) - the check that names the failing part
- [history-and-open-items.md](history-and-open-items.md) - where the incident is recorded
