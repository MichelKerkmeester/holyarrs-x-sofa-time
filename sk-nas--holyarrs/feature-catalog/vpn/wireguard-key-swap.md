---
title: "WireGuard key swap"
description: "A session moves a new WireGuard key onto the NAS file to file without ever showing it, keeps the old key and proves the VPN works after."
trigger_phrases:
  - "WireGuard key swap"
  - "new proton vpn config"
  - "swap the vpn key"
  - "wireguard private key"
version: 1.0.0.0
---

# WireGuard key swap

## 1. OVERVIEW

A session moves a new WireGuard key onto the NAS file to file without ever showing it, keeps the old key and proves the VPN works after.

The playbook scenario [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The operator creates a new config in Proton and saves it to your Downloads folder. The session extracts the key and pipes it over SSH into a root-only temporary file, checking its length without printing it. The operator runs the root install line, which keeps the old key beside the new one.

### Edge Cases

The trailing `=` must survive: a split that cuts it makes gluetun refuse the key with an illegal-base64 error. After the recreate, vpn-check.sh and the health check prove the VPN works, and the reply asks the operator to revoke the old config and delete the downloaded file.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../../references/vpn-and-privacy.md) | Shared | Section 4, the proven key swap procedure |
| [`references/access.md`](../../references/access.md) | Shared | Section 7, the secret rules that bind the swap |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Manual playbook | Tries the swap with the key never shown |

---

## 4. SOURCE METADATA

- Group: VPN
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `vpn/wireguard-key-swap.md`

Related references:
- [vpn-kill-switch.md](vpn-kill-switch.md) - what the new key must keep working
- [port-forwarding-sync.md](port-forwarding-sync.md) - the check that proves the tunnel after
