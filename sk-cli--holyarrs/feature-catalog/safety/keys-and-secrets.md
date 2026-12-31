---
title: "Keys and secrets"
description: "The key never enters a chat or a command line, and secret fields in answers and in bodies stay hidden."
trigger_phrases:
  - "Keys and secrets"
  - "holyarrs cli key rules"
  - "holyarrs cli hidden fields"
  - "holyarrs cli key never in chat"
version: 1.0.0.0
---

# Keys and secrets

## 1. OVERVIEW

The key never enters a chat or a command line, and secret fields in answers and in bodies stay hidden.

The playbook scenario [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) tries this feature.

---

## 2. HOW IT WORKS

### The Key Never Travels in the Open

Any argument that starts with `hak_` is refused with exit 2 before anything is parsed or sent. The message tells the person to remove the key in My account and to run `server add`. The key is read from a hidden prompt or from standard input, never from an argument. On macOS it stands in the keychain under the server name. Elsewhere it stands in a file with mode 0600, and a file that others can read is refused. `servers.json` holds names, addresses and where each key is. It never holds a key.

The program follows no redirect, so the key never travels to another host.

### Answers Hide Their Secrets

Secret fields in an answer, such as `key`, `token`, `secret`, `password` and the backup codes, print as `(hidden)`, whatever the command. A key text anywhere in a message is scrubbed to `(hidden)`. Control characters are removed from plain output and from table cells, so a server text cannot steer the terminal.

`--reveal-to <file>` writes the full answer, secrets included, to a new file with mode 0600. On a read in a risky or unknown group that write needs a plan and a yes first.

### Bodies Hide Their Secrets

A body with a password, key, token or secret field is read from `--body-file`, never from `--body`, because a command line can be read from a shell history. The secret fields count at every depth of a body for the words that always name a secret. The program refuses a secret on the command line with exit 2.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`main.go`](../../../fork/holyarrs-cli/main.go) | Command | The key refusal before anything is parsed |
| [`key.go`](../../../fork/holyarrs-cli/key.go) | Storage | The hidden read, the keychain and the key file |
| [`config.go`](../../../fork/holyarrs-cli/config.go) | Storage | `servers.json` without any key |
| [`output.go`](../../../fork/holyarrs-cli/output.go) | Output | The secret fields, the key scrub and the control character removal |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The secret body fields and the reveal rule |
| [`client.go`](../../../fork/holyarrs-cli/client.go) | HTTP | No redirect, so the key stays on its host |
| [`references/servers-and-keys.md`](../../references/servers-and-keys.md) | Skill | The reference that teaches the key rules |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`connect_test.go`](../../../fork/holyarrs-cli/connect_test.go) | Automated test | `TestKeyOnCommandLine`, `TestKeyStore` and `TestNoRedirect` prove the key rules |
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Automated test | `TestNoSecretsShown` proves the hidden answer fields |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestSecretBody`, `TestNestedSecretBody` and `TestUploadAndReveal` prove the body and reveal rules |
| [HA-002](../../manual-testing-playbook/connect/key-in-chat.md) | Manual playbook | Tries a key pasted in the chat |

---

## 4. SOURCE METADATA

- Group: Safety
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `safety/keys-and-secrets.md`

Related references:
- [plan-and-yes.md](plan-and-yes.md) - the yes beside the key scope
- [../connect/servers-and-status.md](../connect/servers-and-status.md) - where the key stands
