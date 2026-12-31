---
title: "Servers and Keys"
description: "Making a key, its scopes, the keychain and file storage, more than one server, and the limits of the internet."
trigger_phrases:
  - "holyarrs cli server add key"
  - "holyarrs cli keychain scopes"
  - "holyarrs cli more than one server"
importance_tier: normal
contextType: general
version: 0.2.0.0
---

# Servers and Keys

Open this when a server is set up, a key is made, or more than one server is used.

---

## 1. OVERVIEW

### Purpose

One reference holds how a server and its key are stored, and what a key may do.

### When to Use

- A new server is added.
- A key is refused with exit 3.
- More than one server is used.

### Core Principle

The key never enters a chat. The person runs `server add` in a terminal of their own.

---

## 2. MAKING A KEY

A person makes a key in My account on the HolyArrs server. The value is shown once, and the server says so in its answer. A key starts with `hak_`.

The person runs `server add` in a terminal of their own, from the root of the repository with the built program:

```
fork/holyarrs-cli/dist/holyarrs-cli server add <name> <address>
```

The program reads the key from a hidden prompt or from standard input. A key as an argument is refused. The program checks `GET /ping` without the key, then `GET /api/v1/auth/me` with it, and only then saves. A bad key saves nothing.

---

## 3. SCOPES

Every route needs exactly one scope. A key holds one or more.

| Scope | What it opens |
|-------|---------------|
| `read` | the GET routes that hand out no secrets, plus the health state feed |
| `write` | every other route but the admin ones and the controls |
| `admin` | people, invites, ask limits, API keys, password and two-factor, sign-in settings, restore |
| `control` | the controls: part switches, stages, linked apps, whole-app restart and shut down |
| `all` | `read`, `write` and `admin` together, and the read-only scopes below. Not `control`, not `mcp` |
| `mcp` | an AI key. It reaches only the AI connection route and holds no other scope |

A key made by hand can also take the read-only scopes `health_read`, `metrics_read` and `calendar_read`. The scopes `compat` and `app` are not made by hand: they belong to arr API keys and to app sign-ins.

A key never does more than its person. A changed role or Kid limit holds at once, because the server reads them on each request.

---

## 4. KEYCHAIN AND FILE

On macOS the key goes into the keychain. Elsewhere it goes into `keys/<name>` with mode 0600. A file that others can read is refused.

The settings folder is `$HOLYARRS_CLI_CONFIG`, else `~/.config/holyarrs-cli/`, with mode 0700. `servers.json` holds names, addresses and where each key is. It never holds a key.

`--key-file <path>` chooses the key file everywhere.

---

## 5. MORE THAN ONE SERVER

`server list` lists the servers. `server use <name>` makes one the default. `--server <name>` or `HOLYARRS_CLI_SERVER` picks one for a single run. `server remove <name>` removes a server, its key and its cache.

---

## 6. INTERNET LIMITS

The program follows no redirect, so the key never travels to another host. It warns when the address is plain `http` and not a home address. A visit from the public internet comes through a forwarding plugin, and only an AI key works there. A normal key works on the home network, over a VPN and through a reverse proxy that is not that public door.

---

## 7. RELATED RESOURCES

- [errors-and-exit-codes.md](./errors-and-exit-codes.md) - exit 3 and exit 4.
- [care-and-yes.md](./care-and-yes.md) - what the scope of the key means for a write.
