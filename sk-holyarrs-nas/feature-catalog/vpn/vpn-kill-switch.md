---
title: "VPN kill switch and leak checks"
description: "qBittorrent and HolyArrs share gluetun's network, so nothing leaves from the home IP, and a session proves the public IP is the VPN's after any VPN change."
trigger_phrases:
  - "VPN kill switch and leak checks"
  - "is the vpn working"
  - "vpn leak check"
  - "public ip is the home ip"
version: 1.0.0.0
---

# VPN kill switch and leak checks

## 1. OVERVIEW

qBittorrent and HolyArrs share gluetun's network, so nothing leaves from the home IP, and a session proves the public IP is the VPN's after any VPN change.

The playbook scenarios [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) and [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) try this feature.

---

## 2. HOW IT WORKS

### Core Behavior

Both apps run with `network_mode: service:gluetun`, so every internet connection leaves through the Proton tunnel and none can leave when the VPN is down. LAN traffic to Plex and qBittorrent is allowed by the outbound-subnets setting in the compose file.

### Quality Gates

A leak check compares the public IP on the NAS host with the same inside qBittorrent, and they must differ. The ok line is logged only after two filled addresses were compared and differ. Both scheduled scripts stop qBittorrent and log an alert if the two filled addresses ever match, and the health check fails its VPN line the same way. An empty lookup on either side is its own outcome: the script logs that nothing was compared, stops nothing and raises no alarm, and the health check prints a `warn` line for an empty home lookup and a `FAIL` line when qBittorrent gives no answer.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../../references/vpn-and-privacy.md) | Shared | Sections 2, 5 and 6, the design, the leak checks and the outbound calls |
| [`references/system-map.md`](../../references/system-map.md) | Shared | The three-container project and what depends on what |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The network mode and firewall settings that build the kill switch |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | The VPN line that fails on a leak |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Ends with a vpn-check ok line and a passing health check |
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Manual playbook | Pass rule requires the VPN IP to differ from the home IP |

---

## 4. SOURCE METADATA

- Group: VPN
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `vpn/vpn-kill-switch.md`

Related references:
- [port-forwarding-sync.md](port-forwarding-sync.md) - the port repair inside the same tunnel
- [wireguard-key-swap.md](wireguard-key-swap.md) - the key change the kill switch survives
