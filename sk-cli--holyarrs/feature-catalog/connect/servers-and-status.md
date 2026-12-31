---
title: "Servers, keys and status"
description: "A session adds a server with a hidden key, lists and switches servers, and status reads who the key is, its rights, the version and the health."
trigger_phrases:
  - "Servers, keys and status"
  - "holyarrs cli server add"
  - "holyarrs cli status"
  - "holyarrs cli more than one server"
version: 1.0.0.0
---

# Servers, keys and status

## 1. OVERVIEW

A session adds a server with a hidden key, lists and switches servers, and `status` reads who the key is, its rights, the version and the health.

The playbook scenarios [HA-001](../../manual-testing-playbook/connect/status.md), [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) and [HA-009](../../manual-testing-playbook/safety/nas-work.md) try this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`server add <name> <address>` checks `GET /ping` without the key, then `GET /api/v1/auth/me` with it, and only then saves. The key is read from a hidden prompt or from standard input. A key as an argument is refused. A bad key saves nothing.

`server list` lists the saved servers with their addresses and where each key stands. `server use <name>` makes one the default. `--server <name>` or `HOLYARRS_CLI_SERVER` picks one for a single run. `server remove <name>` removes a server, its key and its route cache.

### Status

`status` reads `GET /api/v1/auth/me` and prints the server, the address, the person, the role, the rights and the Kid limit. With the `manage_library` right it also reads the version and the health. Without that right it says why health is missing. `--json` prints the same answer as JSON.

### Edge Cases

A wrong key ends with exit 3 and the server text. A key on the command line ends with exit 2 before anything is sent. A server that cannot be reached ends with exit 8. Work on the machine that runs the server, such as a container restart, belongs to the NAS skill and this feature does not do it.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_server.go`](../../../fork/holyarrs-cli/cmd_server.go) | Command | `server add`, `list`, `use` and `remove` |
| [`cmd_status.go`](../../../fork/holyarrs-cli/cmd_status.go) | Command | `status` and the health text |
| [`config.go`](../../../fork/holyarrs-cli/config.go) | Storage | The settings folder, `servers.json` and the server pick |
| [`key.go`](../../../fork/holyarrs-cli/key.go) | Storage | The hidden key read, the keychain and the key file |
| [`main.go`](../../../fork/holyarrs-cli/main.go) | Command | The key refusal on the command line and the server flag |
| [`references/servers-and-keys.md`](../../references/servers-and-keys.md) | Skill | The reference that teaches this feature |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`connect_test.go`](../../../fork/holyarrs-cli/connect_test.go) | Automated test | `TestServerAdd`, `TestConfig`, `TestKeyStore` and `TestKeyOnCommandLine` prove the add, the storage and the key refusal |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Automated test | `TestStatus` proves the status answer |
| [`status_test.go`](../../../fork/holyarrs-cli/status_test.go) | Automated test | `TestHealthText` proves the health text |
| [HA-001](../../manual-testing-playbook/connect/status.md) | Manual playbook | Tries status on two servers, with a wrong key and with a read only key |
| [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) | Manual playbook | Tries a key pasted in the chat |
| [HA-009](../../manual-testing-playbook/safety/nas-work.md) | Manual playbook | Tries that server work goes to the NAS skill |

---

## 4. SOURCE METADATA

- Group: Connect
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `connect/servers-and-status.md`

Related references:
- [routes-and-general-command.md](routes-and-general-command.md) - the routes of the same server
- [../safety/keys-and-secrets.md](../safety/keys-and-secrets.md) - where the key stands and what stays hidden
