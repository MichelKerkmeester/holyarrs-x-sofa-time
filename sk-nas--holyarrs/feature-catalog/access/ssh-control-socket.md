---
title: "SSH access through the operator's control socket"
description: "A session reaches the NAS over the operator's open SSH control socket, tests it without prompting, and asks the operator to reopen it when it expires, never for the password."
trigger_phrases:
  - "SSH access through the operator's control socket"
  - "ssh to the nas"
  - "permission denied nas"
  - "ssh socket expired"
version: 1.0.0.0
---

# SSH access through the operator's control socket (ssh)

## 1. OVERVIEW

A session reaches the NAS over the operator's open SSH control socket, tests it without prompting, and asks the operator to reopen it when it expires, never for the password.

The playbook scenario [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

Your SSH config holds a `nas` host alias with a control socket the operator opens. A session tests it without prompting: `ssh -o BatchMode=yes -o ConnectTimeout=5 nas true`. Exit 0 means the socket is open, and commands then run as `ssh nas '<command>'`, one line each.

### Root Hand-off

Root needs the operator's password, so a session never types it. Every root command is written as `ssh -t nas 'sudo ...'` with full binary paths, and the session hands the operator that one line to run and reads the result back.

### Edge Cases

A `Permission denied (publickey,password)` answer means the socket expired. The session asks the operator to type `! ssh -fN nas` and enter the password themselves. It never retries with guessed credentials and never asks for the password in chat.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../../references/access.md) | Shared | SSH alias, socket test, root hand-off and the secret rules |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow step 2 and the rules that bind every session |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | Tests the socket before its NAS-side checks |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Manual playbook | Tries the closed-socket path and the reopen request |

---

## 4. SOURCE METADATA

- Group: Access
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `access/ssh-control-socket.md`

Related references:
- [dsm-web-api.md](dsm-web-api.md) - the DSM API route beside this one
- [holyarrs-settings-through-aside.md](holyarrs-settings-through-aside.md) - the browser route for HolyArrs pages
