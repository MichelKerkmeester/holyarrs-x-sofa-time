---
title: "DSM web API from the shell"
description: "Root commands call DSM's own web API from the shell with full binary paths, and the firewall is the one call DSM refuses from the shell."
trigger_phrases:
  - "DSM web API from the shell"
  - "synowebapi"
  - "dsm task scheduler from ssh"
  - "firewall error 1103"
version: 1.0.0.0
---

# DSM web API from the shell (synowebapi)

## 1. OVERVIEW

Root commands call DSM's own web API from the shell with full binary paths, and the firewall is the one call DSM refuses from the shell.

The playbook scenario [SAFE-002](../../manual-testing-playbook/safety/firewall-request.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`sudo /usr/syno/bin/synowebapi --exec api=<API> method=<m> version=<v>` calls DSM's API as root. Proven calls list and run scheduled tasks, run boot-up tasks, read the firewall state and read the state of an optional Home Assistant VM. Package questions go through `synopkg` with full paths.

### Edge Cases

The firewall cannot be applied from the shell. `Profile.Apply` fails with error 1103 because a command-line call has no client address, and DSM rolls the change back. Firewall rules are the operator's job in Control Panel, so a session reads the state and gives a numbered click path instead of retrying.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../../references/access.md) | Shared | Section 4, the proven calls and the firewall limit |
| [`references/automation.md`](../../references/automation.md) | Shared | The task ids and the run commands that use the API |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [SAFE-002](../../manual-testing-playbook/safety/firewall-request.md) | Manual playbook | Tries the firewall read and the click path |

---

## 4. SOURCE METADATA

- Group: Access
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `access/dsm-web-api.md`

Related references:
- [ssh-control-socket.md](ssh-control-socket.md) - the SSH route these root commands ride on
- [holyarrs-settings-through-aside.md](holyarrs-settings-through-aside.md) - the browser route for HolyArrs pages
