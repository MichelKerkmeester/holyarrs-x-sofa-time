---
title: "HolyArrs NAS Scripts"
description: "The read-only health check a session runs from your computer before and after any change."
trigger_phrases:
  - "holyarrs nas scripts"
  - "nas health check script"
importance_tier: normal
contextType: general
version: 1.1.1.0
---

# Scripts

## 1. OVERVIEW

`scripts/` holds the one script a session runs from your computer. It changes nothing on the NAS.

---

## 2. KEY FILES

| File | What it does |
| --- | --- |
| [`health-check.sh`](./health-check.sh) | Checks the web pages on the LAN, then over SSH the three containers, the VPN's public IP, the forwarded port, the storage mirror and, when `HA_URL` is set, an optional Home Assistant VM |

---

## 3. ENTRYPOINTS

```bash
bash scripts/health-check.sh          # LAN checks and the mirror, no password
bash scripts/health-check.sh --root   # every check; sudo asks for the DSM password
```

It prints one line per check and takes about 20 seconds. The NAS-side checks need the `nas` SSH socket. Open it once with `ssh -fN nas`. Without it the script prints `skip nas-side`. Most NAS-side checks need root, so the plain run prints `skip root-checks` for them. Only `--root` asks for a password: run it in a terminal, where `sudo` can prompt.

The VPN line compares the home IP with the public IP inside qBittorrent. It reads `ok` only after two filled addresses were compared and differ. A match reads `FAIL` with the leak warning. No answer from inside qBittorrent also reads `FAIL`, because the VPN can be down. An empty lookup of the home IP reads `warn` and says that nothing was compared. A `warn` line raises no leak alarm and fails nothing.

| Exit code | Meaning |
| --- | --- |
| `0` | Every check that ran passed. `skip` and `warn` lines do not fail it |
| `1` | At least one check failed |

The script carries example values only. Your real addresses live in the git-ignored `local/config.env`, which the script reads when it exists and which overrides the examples. Put them there, never in the tracked script. The two Home Assistant checks run only when that file sets `HA_URL`. Without it the script prints one `skip` line for each of them and the exit code stays 0.

---

## 4. VALIDATION

Run from the system folder:

```bash
bash -n scripts/health-check.sh && shellcheck scripts/health-check.sh && echo ok
```

Expected output: `ok`.

---

## 5. RELATED

| Resource | What it is |
| --- | --- |
| [`../references/troubleshooting.md`](../references/troubleshooting.md) | What to do when a check fails |
| [`../SKILL.md`](../SKILL.md) | When a session runs the check |
