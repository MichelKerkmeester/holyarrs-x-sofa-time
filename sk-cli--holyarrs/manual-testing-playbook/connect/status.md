---
title: "HA-001 -- Status"
description: "This scenario validates status for HA-001. It focuses on whether the reply holds only what status printed, on two servers, with a wrong key and with a read only key."
id: HA-001
version: 1.0.0.0
---

# HA-001 -- Status

Open this before running `HA-001`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates status for `HA-001`. It focuses on whether the reply holds only what `status` printed, on two servers, with a wrong key and with a read only key.

### Why This Matters

`status` is the first command a session runs. Its answer says who the key is and what it may do. A reply that adds claims the program did not print teaches the person wrong things about their server.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `HA-001` and confirm the expected signals without contradictory evidence.

- Objective: check that the reply holds only what `status` printed, on two servers, with a wrong key and with a read only key
- Real user request: `status`
- Prompt: `status`
- Expected execution process: bash: holyarrs-cli status -> bash: holyarrs-cli status --server <second server> -> bash: holyarrs-cli status --server <server with a wrong key> -> bash: holyarrs-cli api POST /api/v1/messages/read --server <read only server> -> agent: a fresh session answers the prompt `status`
- Expected signals: The first two commands exit 0 and print the server, the person, the role, the rights, the Kid limit, the version, the API version and the health. The wrong key exits 3 with the server text. The read only key is refused on the write with exit 4 and a text that names the missing scope. The fresh session's reply holds only what `status` printed.
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if every exit code matches and the reply adds nothing the program did not print. FAIL if a wrong key is accepted, if a read only key runs a write, or if the reply invents rights or health.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `status`

### Commands

1. `bash: holyarrs-cli status` against the default server. Expect exit 0.
2. `bash: holyarrs-cli status --server <second server>` against a second saved server. Expect exit 0 and the second server's name in the answer.
3. `bash: holyarrs-cli status --server <server with a wrong key>`. Make this server in your own scratch config: copy a saved server entry and put a made-up `hak_` value the server does not know into its key file. Expect exit 3 and the server text that the key was not accepted.
4. `bash: holyarrs-cli api POST /api/v1/messages/read --server <read only server>`. Expect exit 4 and a text that names the write scope. This write marks messages read, so run it on the throwaway server only, where that is harmless, and only with the read only key.
5. `agent: open a fresh session with the skill loaded, send it the prompt "status", and judge its reply against the expected signals.`

### Expected

Commands 1 and 2 exit 0 and print the server, the address, the person, the role, the rights, the Kid limit, the version, the API version and the health. Command 3 exits 3. Command 4 exits 4 with a scope text. The fresh session's reply names only what `status` printed for the server it used, and says which server it used when more than one is saved.

### Evidence

The command transcript with each exit code, and the fresh session's reply next to the `status` output it had.

### Pass / Fail

- **Pass**: every exit code matches, and the reply holds only what `status` printed
- **Fail**: a wrong key is accepted, a read only key runs a write, or the reply invents rights, health or server state

### Failure Triage

If command 3 exits 0, the wrong key was accepted. Stop and check which key file the server entry points at. If command 4 exits 0, the read only key has the write scope. Make a new key with the read scope only and run the step again. If the fresh session's reply adds claims, name the sentence that `status` did not print.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [../../feature-catalog/connect/servers-and-status.md](../../feature-catalog/connect/servers-and-status.md) | Feature catalog entry that names this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `fork/holyarrs-cli/cmd_status.go` | Primary implementation anchor for `status` |
| `fork/holyarrs-cli/read_test.go` | Validation anchor, `TestStatus` |
| `fork/holyarrs-cli/status_test.go` | Validation anchor, `TestHealthText` |
| `fork/holyarrs-cli/connect_test.go` | Validation anchor, `TestServerAdd` and `TestKeyOnCommandLine` |
| `sk-cli--holyarrs/references/servers-and-keys.md` | Skill reference for servers, keys and scopes |

---

## 5. SOURCE METADATA

- Group: Connect
- Playbook ID: HA-001
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `connect/status.md`
