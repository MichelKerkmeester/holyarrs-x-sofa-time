---
title: "sk-nas-holyarrs: Feature Catalog"
description: "Current-state inventory of what the sk-nas-holyarrs skill does today: access routes, update procedures, VPN guards, operation scripts and records, each with its source files and the playbook scenario that tries it, or the reason no scenario does."
trigger_phrases:
  - "sk-nas-holyarrs feature catalog"
  - "holyarrs nas capability inventory"
  - "what does the nas skill do"
last_updated: "2026-12-30"
version: 1.0.0.0
---

# sk-nas-holyarrs: Feature Catalog

This document is the current feature inventory for the `sk-nas-holyarrs` skill. It lists what the skill does today, read from its own files, and points to one per-feature file per entry. Each per-feature file names its real source files, its real tests and the playbook scenario that tries the feature, or the reason no scenario does.

---

## 1. OVERVIEW

Use this catalog as the canonical inventory for the live `sk-nas-holyarrs` feature surface. The numbered sections below group the skill by capability area, so a reader can move from a top-level summary into the per-feature files without losing source or validation context.

The skill's workflow and rules live in [`SKILL.md`](../SKILL.md), its request router in [`ROUTER.md`](../ROUTER.md), and its operator guide in [`USER-GUIDE.md`](../USER-GUIDE.md). The scenarios that try these features live in the [`manual testing playbook`](../manual-testing-playbook/manual-testing-playbook.md).

---

## 2. ACCESS

### SSH access through the operator's control socket

#### Description

A session reaches the NAS over the operator's open SSH control socket, tests it without prompting, and asks the operator to reopen it when it expires, never for the password.

#### Current Reality

The `nas` alias and its control socket are the way in. Root commands go to the operator as one `ssh -t nas 'sudo ...'` line, and an expired socket means a reopen request, never a password question.

#### Source Files

See [`access/ssh-control-socket.md`](access/ssh-control-socket.md) for full implementation and test file listings.

---

### DSM web API from the shell

#### Description

Root commands call DSM's own web API from the shell with full binary paths, and the firewall is the one call DSM refuses from the shell.

#### Current Reality

Task scheduler, boot tasks, the firewall state and the state of an optional Home Assistant VM are proven synowebapi calls. The firewall apply call fails with error 1103 from the shell, so the skill reads state and hands over a click path.

#### Source Files

See [`access/dsm-web-api.md`](access/dsm-web-api.md) for full implementation and test file listings.

---

### HolyArrs settings through a signed-in browser

#### Description

HolyArrs settings live in its web UI, and a session reads and changes them through a browser that is signed in to HolyArrs, then reads each value back.

#### Current Reality

A browser that is signed in to HolyArrs holds the pages, and one possible tool to drive it is the `aside` CLI, one fresh tab per call, home-LAN tabs only. Every change is read back after a reload, and the settings reference records example values and their reasons.

#### Source Files

See [`access/holyarrs-settings-through-aside.md`](access/holyarrs-settings-through-aside.md) for full implementation and test file listings.

---

## 3. UPDATES

### Check for a new HolyArrs version

#### Description

A session compares the running HolyArrs version with the newest release and summarises what matters for this setup, without installing anything.

#### Current Reality

The running version comes from the container label, the newest from Docker Hub or `gh`, and the reply flags what touches the VPN, qBittorrent, Plex or privacy. Nothing is installed.

#### Source Files

See [`updates/check-for-new-version.md`](updates/check-for-new-version.md) for full implementation and test file listings.

---

### Install a HolyArrs update on request

#### Description

A session follows the proven update procedure end to end for the normal HolyArrs: health check, root-only backup, whole-project pull and start, log read, UI checks and a record.

#### Current Reality

Backup, whole-project pull and start, log read, UI checks and a record, in that order. `--no-deps` is the known way to break it, so the project always starts together. The procedure covers the normal HolyArrs only, and the record goes to `local/history-and-open-items.md`.

#### Source Files

See [`updates/install-update-on-request.md`](updates/install-update-on-request.md) for full implementation and test file listings.

---

### Roll back an update

#### Description

A session pins the previous image tag in the compose file and starts the whole project, and puts the pre-update data back when HolyArrs asks for it.

#### Current Reality

The old tag is read from the update log, pinned in the compose file after a backup, and the whole project restarts. HolyArrs's own restore puts the pre-update data back, and the newer data moves aside so it can be undone.

#### Source Files

See [`updates/roll-back-an-update.md`](updates/roll-back-an-update.md) for full implementation and test file listings.

---

### The weekly update job

#### Description

A DSM task runs the weekly update script as root every Sunday, pulling each image on its own, rechecking the VPN and keeping the newest settings archives.

#### Current Reality

Every Sunday at 04:00 the script pulls each image on its own with retries, rechecks the VPN, runs vpn-check.sh, writes a settings archive and keeps the newest eight. A failed pull keeps the old version and says so in the log.

#### Source Files

See [`updates/weekly-update-job.md`](updates/weekly-update-job.md) for full implementation and test file listings.

---

### Run and update the fork on the NAS

#### Description

The skill knows how to switch the NAS to the fork's own image, move it to a new HolyArrs release and go back, with the weekly job leaving the fork alone.

#### Current Reality

The fork runs as its own image with `pull_policy: never` and updates switched off, so the weekly job leaves it alone. A release move repins, tests, builds, loads and tries the image on a config copy before the operator says yes.

#### Source Files

See [`updates/fork-on-the-nas.md`](updates/fork-on-the-nas.md) for full implementation and test file listings.

---

## 4. VPN

### VPN kill switch and leak checks

#### Description

qBittorrent and HolyArrs share gluetun's network, so nothing leaves from the home IP, and a session proves the public IP is the VPN's after any VPN change.

#### Current Reality

Both apps share gluetun's network, so the VPN is the only way out and its absence cuts everything off. Leak checks compare the host IP with the container IP, and both scripts stop qBittorrent on a match between two filled addresses. An empty lookup logs that nothing was compared and stops nothing.

#### Source Files

See [`vpn/vpn-kill-switch.md`](vpn/vpn-kill-switch.md) for full implementation and test file listings.

---

### Port forwarding sync

#### Description

gluetun writes Proton's forwarded port and puts it into qBittorrent, and vpn-check.sh repairs a qBittorrent that missed the port or stopped.

#### Current Reality

gluetun writes the forwarded port and sets it in qBittorrent on every connect. vpn-check.sh runs daily, weekly and at boot, and repairs a missed port, a stopped app or a wrong IP on its own.

#### Source Files

See [`vpn/port-forwarding-sync.md`](vpn/port-forwarding-sync.md) for full implementation and test file listings.

---

### WireGuard key swap

#### Description

A session moves a new WireGuard key onto the NAS file to file without ever showing it, keeps the old key and proves the VPN works after.

#### Current Reality

The key moves file to file over SSH with a length check and never appears in output. The old key is kept until the operator revokes the old config, and vpn-check.sh proves the tunnel after.

#### Source Files

See [`vpn/wireguard-key-swap.md`](vpn/wireguard-key-swap.md) for full implementation and test file listings.

---

## 5. OPERATIONS

### Read-only health check

#### Description

One read-only script checks the LAN pages, then over SSH the containers, the VPN IP, the forwarded port, the mirror and, when `HA_URL` is set, an optional Home Assistant VM. It exits 0 only when every check that ran passed.

#### Current Reality

The LAN checks need no login. The NAS-side checks need the open socket, most need root, and the script prints one line per check with an exit code that only fails on checks that ran. The Home Assistant checks run only when `local/config.env` sets `HA_URL` and print one `skip` line each when it does not. The VPN line reads `ok` only after two filled addresses were compared and differ, `warn` when only the lookup of the home IP came back empty, and `FAIL` when qBittorrent gave no answer.

#### Source Files

See [`operations/health-check.md`](operations/health-check.md) for full implementation and test file listings.

---

### Symptom-to-fix troubleshooting

#### Description

A symptom-to-fix reference built from real incidents lets a session read the container's own error before changing anything.

#### Current Reality

Each symptom maps to the command that names the cause, from a stopped gluetun after a DSM restart to a firewalled qBittorrent to an expired socket. Reading the error comes before any fix.

#### Source Files

See [`operations/troubleshooting.md`](operations/troubleshooting.md) for full implementation and test file listings.

---

### History and open items

#### Description

A dated timeline, the operator's open items and the settled decisions live in `local/history-and-open-items.md`, which a session reads before a change and appends to after it.

#### Current Reality

The tracked file is the blank template, and the real timeline and open items live in the git-ignored local copy. Sessions read it before a change, append after one, and answer the to-do list from it.

#### Source Files

See [`operations/history-and-open-items.md`](operations/history-and-open-items.md) for full implementation and test file listings.

---

### System map and request routing

#### Description

The system map loads in every session as the base model, and the router picks at most two topic references by keyword, with a fallback checklist when nothing matches.

#### Current Reality

The map loads first in every session and the router adds at most two references by keyword. No match means a fallback checklist and a plain say-so, never a near-miss load.

#### Source Files

See [`operations/system-map-and-routing.md`](operations/system-map-and-routing.md) for full implementation and test file listings.

---

### NAS snapshot copies

#### Description

The skill keeps example copies of the compose file and the two scheduled scripts, with placeholders for your own values, so a session reads the shape of the NAS settings without opening SSH.

#### Current Reality

The copies are examples with placeholders, and the README says when to refresh them and to keep the placeholders. The syntax check for the two scripts runs in the repo and is now a playbook scenario.

#### Source Files

See [`operations/nas-snapshot-copies.md`](operations/nas-snapshot-copies.md) for full implementation and test file listings.

---

## 6. RECORDS

### Backups and restore

#### Description

How to back up and restore is described, with a checklist a reader applies to their own setup.

#### Current Reality

HolyArrs backups, the weekly settings archive and the pre-update archive are described with their restore steps. The master key and the key kit decide whether a restore can read saved passwords. A good backup keeps a copy off the NAS, and the checklist in the reference helps the reader check their own setup.

#### Source Files

See [`records/backups-and-restore.md`](records/backups-and-restore.md) for full implementation and test file listings.

---
