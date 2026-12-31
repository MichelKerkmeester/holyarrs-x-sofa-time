---
title: "Port forwarding sync"
description: "gluetun writes Proton's forwarded port and puts it into qBittorrent, and vpn-check.sh repairs a qBittorrent that missed the port or stopped."
trigger_phrases:
  - "Port forwarding sync"
  - "qbittorrent firewalled"
  - "vpn-check.sh"
  - "forwarded port"
version: 1.0.0.0
---

# Port forwarding sync (vpn-check.sh)

## 1. OVERVIEW

gluetun writes Proton's forwarded port and puts it into qBittorrent, and vpn-check.sh repairs a qBittorrent that missed the port or stopped.

The playbook scenario [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

Proton gives a new forwarded port on each connection. gluetun writes it to a file inside the container and its up-command sets it in qBittorrent through the API, bound to the tunnel. If qBittorrent starts before the tunnel is up, it misses the port and stays firewalled with no DHT nodes.

### Quality Gates

vpn-check.sh runs daily, at the end of each weekly update and three minutes after each boot. It waits for the tunnel, starts the project when gluetun is down, syncs the port, restarts qBittorrent once when it is not connected, and stops it if the two filled public addresses match. A healthy run logs an ok line with the port and the VPN IP, but only after the two addresses were compared and differ. An empty lookup logs that nothing was compared and stops nothing.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../../references/vpn-and-privacy.md) | Shared | Section 3, port forwarding and the firewalled symptom |
| [`references/automation.md`](../../references/automation.md) | Shared | Section 3, the script's steps and its proven runs |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Script | The copy of the script that repairs the port |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Runs vpn-check.sh and expects the ok line |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax check on the script copy |

---

## 4. SOURCE METADATA

- Group: VPN
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `vpn/port-forwarding-sync.md`

Related references:
- [vpn-kill-switch.md](vpn-kill-switch.md) - the leak guard around the same tunnel
- [wireguard-key-swap.md](wireguard-key-swap.md) - the key change that needs a working tunnel
