---
title: "Read-only health check"
description: "One read-only script checks the LAN pages, then over SSH the containers, the VPN IP, the forwarded port, the mirror and, when HA_URL is set, an optional Home Assistant VM. It exits 0 only when every check that ran passed."
trigger_phrases:
  - "Read-only health check"
  - "health-check.sh"
  - "is everything ok on the nas"
  - "nas health check"
version: 1.0.0.0
---

# Read-only health check (health-check.sh)

## 1. OVERVIEW

One read-only script checks the LAN pages, then over SSH the containers, the VPN IP, the forwarded port, the mirror and, when `HA_URL` is set, an optional Home Assistant VM. It exits 0 only when every check that ran passed.

The playbook scenarios [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md), [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) and [UPD-002](../../manual-testing-playbook/updates/install-update.md) try this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The plain run checks the LAN pages without any login, then tests the SSH socket. With the socket open it reads the containers, both public IPs, the forwarded port and the storage mirror. The Home Assistant page and the VM state are read only when the git-ignored `local/config.env` sets `HA_URL`, and each prints one `skip` line when it does not. Without root it reads only the mirror and skips the rest. The VPN line reads `ok` only after two filled addresses were compared and differ, `FAIL` on a match or when qBittorrent gives no answer, and `warn` when only the lookup of the home IP came back empty.

### Configuration

The `--root` flag runs the NAS-side script under sudo, where the operator types the DSM password in a terminal. Real addresses live in the git-ignored local config file, so the tracked script carries examples. Each check prints one line, and the exit code is 0 only when every check that ran passed. Skipped and warned checks do not fail it.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | The whole check, LAN and NAS-side |
| [`scripts/README.md`](../../scripts/README.md) | Shared | Usage, exit codes and the syntax check for the script |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow step 3 and the verification contract |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Manual playbook | Tries the plain run with the socket closed |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Tries the run after a repair |
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Manual playbook | Runs the check before and after the update |

---

## 4. SOURCE METADATA

- Group: Operations
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `operations/health-check.md`

Related references:
- [troubleshooting.md](troubleshooting.md) - what to do when a line fails
- [system-map-and-routing.md](system-map-and-routing.md) - what each check looks at
