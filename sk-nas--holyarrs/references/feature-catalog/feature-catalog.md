---
title: "sk-nas-holyarrs: Feature Catalog"
description: "Current-state inventory of what the sk-nas-holyarrs skill does today: access routes, update procedures, VPN guards, operation scripts and records, each with its source files and the playbook scenario that tries it, or the reason no scenario does."
last_updated: "2026-12-30"
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "sk-nas-holyarrs feature catalog"
  - "holyarrs nas capability inventory"
  - "what does the nas skill do"
---

# sk-nas-holyarrs: Feature Catalog

## Overview

The sk-nas-holyarrs skill operates a NAS that runs HolyArrs, qBittorrent and Plex, where HolyArrs and qBittorrent reach the internet only through a Proton VPN tunnel. A session uses it to check, change and repair that NAS for its operator.

| Category | Features | Details |
|---|---|---|
| [Access](#access) | 3 | [features.md](features.md) |
| [Updates](#updates) | 5 | [features.md](features.md) |
| [Vpn](#vpn) | 3 | [features.md](features.md) |
| [Operations](#operations) | 5 | [features.md](features.md) |
| [Records](#records) | 1 | [features.md](features.md) |

---

## Access

| Feature | What it does |
|---|---|
| [SSH access through the operator's control socket](features.md#ssh-access-through-the-operators-control-socket) | Lets a session reach the NAS over the operator's open SSH control socket and ask the operator to reopen it when it expires, never for the password. |
| [DSM web API from the shell](features.md#dsm-web-api-from-the-shell) | Calls DSM's web API from the shell as root with full binary paths, but the firewall cannot be applied from the shell. |
| [HolyArrs settings through a signed-in browser](features.md#holyarrs-settings-through-a-signed-in-browser) | Reads and changes HolyArrs settings through a browser that is signed in to HolyArrs, then reads each value back. |

---

## Updates

| Feature | What it does |
|---|---|
| [Check for a new HolyArrs version](features.md#check-for-a-new-holyarrs-version) | Compares the running HolyArrs version with the newest release and sums up what matters for this setup, without installing anything. |
| [Install a HolyArrs update on request](features.md#install-a-holyarrs-update-on-request) | Follows the proven update procedure for the normal HolyArrs end to end, from health check and backup to UI checks and a record. |
| [Roll back an update](features.md#roll-back-an-update) | Pins the previous image tag in the compose file, starts the whole project and puts the pre-update data back when HolyArrs asks. |
| [The weekly update job](features.md#the-weekly-update-job) | Runs the weekly update script as root every Sunday, pulling each image on its own, rechecking the VPN and keeping the newest archives. |
| [Run and update the fork on the NAS](features.md#run-and-update-the-fork-on-the-nas) | Switches the NAS to the fork's own image, moves it to a new HolyArrs release and back, while the weekly job leaves it alone. |

---

## Vpn

| Feature | What it does |
|---|---|
| [VPN kill switch and leak checks](features.md#vpn-kill-switch-and-leak-checks) | Runs HolyArrs and qBittorrent through gluetun's network so nothing leaves from the home IP and proves the public IP is the VPN's after a change. |
| [Port forwarding sync](features.md#port-forwarding-sync) | Syncs Proton's forwarded port into qBittorrent through gluetun and uses vpn-check.sh to repair a missed port or a stopped app. |
| [WireGuard key swap](features.md#wireguard-key-swap) | Moves a new WireGuard key onto the NAS file to file without showing it, keeps the old key and proves the VPN works after. |

---

## Operations

| Feature | What it does |
|---|---|
| [Read-only health check](features.md#read-only-health-check) | Runs one read-only script over the LAN pages and the SSH side and exits 0 only when every check that ran passed. |
| [Symptom-to-fix troubleshooting](features.md#symptom-to-fix-troubleshooting) | Turns a symptom on the NAS into the commands that name the cause, so the container's own error is read before anything changes. |
| [History and open items](features.md#history-and-open-items) | Keeps the dated timeline, open items and settled decisions in the history file, read before a change and appended to after. |
| [System map and request routing](features.md#system-map-and-request-routing) | Loads the system map in every session and routes a request to at most two topic references by keyword, with a fallback when nothing matches. |
| [NAS snapshot copies](features.md#nas-snapshot-copies) | Keeps example copies of the compose file and the two scripts with placeholders, so a session sees the NAS settings shape without SSH. |

---

## Records

| Feature | What it does |
|---|---|
| [Backups and restore](features.md#backups-and-restore) | Describes how to back up and restore, with a checklist a reader applies to their own setup. |

---

## Notes

- The skill's workflow and rules live in [`SKILL.md`](../../SKILL.md), its request router in [`ROUTER.md`](../../ROUTER.md) and its operator guide in [`USER-GUIDE.md`](../../USER-GUIDE.md).
- The scenarios that try these features live in the [`manual testing playbook`](../../manual-testing-playbook/manual-testing-playbook.md).
