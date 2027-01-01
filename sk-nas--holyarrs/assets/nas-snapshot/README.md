---
title: "HolyArrs NAS Snapshot"
description: "Example copies of the Docker compose file and the two scheduled scripts, with placeholders for your own values."
trigger_phrases:
  - "holyarrs nas snapshot"
  - "nas compose file copy"
importance_tier: normal
contextType: general
version: 1.1.1.0
---

# NAS Snapshot

## 1. OVERVIEW

These are example copies of three files, with placeholders for your own values. The copies on your NAS are the ones that run. A session reads these to see the shape of the settings without opening SSH.

A copy in this folder can be ahead of the file on your NAS. A repaired or refreshed copy here changes nothing on the NAS until you put it there, so read the live file before you trust either one.

The two scripts run on the NAS under `/bin/sh`, so they stay POSIX shell. The compose file carries placeholders like `<country>` and `<uid>`; set your own values when you copy it to your NAS.

---

## 2. KEY FILES

| File | What it does on the NAS |
| --- | --- |
| [`docker-compose.yml`](./docker-compose.yml) | The VPN project: `gluetun`, `qbittorrent` and `holyarrs`, with health checks, the port-sync command and restart rules |
| [`update.sh`](./update.sh) | The weekly update. Pulls each image on its own with three tries, logs image versions before and after, rechecks the VPN and keeps the newest 8 settings copies in `/volume1/docker/backups` |
| [`vpn-check.sh`](./vpn-check.sh) | The daily and boot-time VPN check. Restarts qBittorrent when it missed the forwarded port, and stops it if it ever uses the home IP |

---

## 3. USAGE

Refresh a copy whenever its NAS file changes, and record the change in `local/history-and-open-items.md`. Keep the placeholders in the tracked copy and never copy a real value from the NAS into it. Run the private check on the staged changes before you commit: `bash sk-git--holyarrs/scripts/check-private.sh . --staged` from the repository root. Before you use these on your own NAS, change the LAN subnet, country, user ids, bind address and volume paths, as the front page's Make It Yours section lists.

---

## 4. VALIDATION

Run from the system folder:

```bash
sh -n assets/nas-snapshot/update.sh && sh -n assets/nas-snapshot/vpn-check.sh && echo ok
```

Expected output: `ok`.

---

## 5. RELATED

| Resource | What it is |
| --- | --- |
| [`../../references/automation.md`](../../references/automation.md) | The DSM tasks that run both scripts and where they log |
| [`../../references/updates.md`](../../references/updates.md) | The update procedure `update.sh` automates |
| [`../../references/vpn-and-privacy.md`](../../references/vpn-and-privacy.md) | The VPN design `vpn-check.sh` guards |
