---
title: "HolyArrs NAS References"
description: "The nine operating documents a session loads by topic to run the HolyArrs NAS media stack."
trigger_phrases:
  - "holyarrs nas references"
  - "nas operating docs"
importance_tier: normal
contextType: general
version: 1.1.1.0
---

# References

> The nine operating documents behind the `sk-holyarrs-nas` skill, one per topic.

---

## 1. OVERVIEW

Each file covers one part of running the NAS. `ROUTER.md` picks which ones a request loads. `system-map.md` loads in every session, and `local/history-and-open-items.md` loads before any change, with this folder's template as the fallback.

---

## 2. CONTENTS

| File | What it covers |
| --- | --- |
| [`system-map.md`](./system-map.md) | What runs where on a Synology NAS: storage, network, the three-container VPN project, Plex, optional extra machines, paths and ports |
| [`access.md`](./access.md) | How a session reaches each part: the SSH alias and its control socket, root handed to the operator as one line, the DSM API and a browser signed in to HolyArrs |
| [`updates.md`](./updates.md) | Checking for and installing a new HolyArrs, qBittorrent or gluetun version, and rolling one back |
| [`vpn-and-privacy.md`](./vpn-and-privacy.md) | The Proton VPN in gluetun, port forwarding, swapping the WireGuard key, the MTU fix and leak checks |
| [`automation.md`](./automation.md) | The weekly update and the daily VPN check: what each step does, where it logs and how to change it |
| [`holyarrs-settings.md`](./holyarrs-settings.md) | The HolyArrs settings pages, example values and the ones to consider leaving off |
| [`backups-and-restore.md`](./backups-and-restore.md) | How to back up and restore, and a checklist for your own setup |
| [`troubleshooting.md`](./troubleshooting.md) | Symptom to fix |
| [`history-and-open-items.md`](./history-and-open-items.md) | The template for the dated timeline, the operator's open items and the settled decisions. The real file is `local/history-and-open-items.md` |

---

## 3. USAGE

Change a reference in the same session that changes the NAS. Add a dated line to `local/history-and-open-items.md` for every change, as `SKILL.md` asks.

---

## 4. RELATED RESOURCES

| Resource | What it is |
| --- | --- |
| [`../ROUTER.md`](../ROUTER.md) | Maps each request to the references it loads |
| [`../SKILL.md`](../SKILL.md) | The workflow and rules these references serve |
| [`../assets/nas-snapshot/`](../assets/nas-snapshot/) | Copies of the scripts and compose file the references describe |
