---
title: "HolyArrs NAS System Map"
description: "What runs where on a Synology NAS: storage, network, the three-container VPN project, Plex, optional extra machines, paths, ports and how a download flows."
trigger_phrases:
  - "how does the nas work"
  - "holyarrs setup overview"
  - "which containers run on the nas"
  - "where are the media files"
importance_tier: important
contextType: general
version: 1.0.0.0
---

# HolyArrs NAS System Map

The whole home media setup on one page, with example values. The NAS is the source of truth: when this file and the NAS disagree, read the NAS and update this file. Your real values belong in the git-ignored `local/site.md`.

---

## 1. OVERVIEW

### Purpose

Gives a session the mental model before it touches anything: what each part does, where it lives and what depends on what.

### When to Use

Read it first in any session about the NAS, HolyArrs, qBittorrent, the VPN or Plex. Go to [access.md](./access.md) for how to reach each part.

---

## 2. HARDWARE AND DSM

| Item | Value |
|---|---|
| NAS | Your Synology model, processor and memory. Record them in `local/site.md` |
| DSM | Your DSM version and build. DSM can install small updates by itself and restart |
| Packages | The packages you installed. Record the list in `local/site.md`, and keep only the packages you use |
| Package auto-update | Your choice in DSM |
| Power | Restore power after an outage: your choice. Keep QuickConnect off, so DSM is only reachable at home |
| Computer | The computer that runs the sessions is on the same LAN |

---

## 3. STORAGE

| Item | Value |
|---|---|
| Pool | Your storage pool. A mirror (SHR with 1-disk protection) protects against one disk failing. The health check reads the mirror state from `/proc/mdstat` |
| Volume | `/volume1`, with your filesystem and size. Record them in `local/site.md` |
| Media | `/volume1/media/Movies`, `/volume1/media/Series`, `/volume1/media/downloads` (shared folder `media`) |
| Docker data | `/volume1/docker` (shared folder `docker`), Docker's own root `/volume1/@docker` |
| Plex data | Shared folder `PlexMediaServer` on Volume 1 |

The mirror protects against one disk failing. It is not a backup: a deleted file is gone from both disks. See [backups-and-restore.md](./backups-and-restore.md) for what a good backup needs.

Downloads and the library are on the same filesystem, so HolyArrs imports a finished download as a hardlink: instant and no extra space.

---

## 4. THE VPN PROJECT (THREE CONTAINERS)

One Docker Compose project, `qbittorrent`, in `/volume1/docker/qbittorrent/docker-compose.yml`. An example copy is in [`../assets/nas-snapshot/docker-compose.yml`](../assets/nas-snapshot/docker-compose.yml).

| Container | Image | Role |
|---|---|---|
| `gluetun` | `qmcgaw/gluetun:latest` | Proton VPN over WireGuard with port forwarding. Owns the network for the other two and publishes their ports |
| `qbittorrent` | `lscr.io/linuxserver/qbittorrent:latest` | The downloader. `network_mode: service:gluetun` |
| `holyarrs` | `holyarrs/holyarrs:latest` | Finds, requests, sends to qBittorrent, imports and renames into the library, tells Plex. `network_mode: service:gluetun` |

Both apps share gluetun's network, so every internet connection they make leaves through the VPN, and they have no internet at all when the VPN is down. That is the kill switch. LAN traffic is allowed by `FIREWALL_OUTBOUND_SUBNETS=192.168.1.0/24`, which is how HolyArrs reaches Plex on 32400 and qBittorrent on 8080.

Consequences a session must know:
- If `gluetun` is not running, neither app can start ("cannot join network of a non running container").
- Recreating `gluetun` means recreating the other two. Start the whole project with `docker compose up -d`, never one service with `--no-deps`: that fails with "network service:gluetun not found".
- `depends_on: service_healthy` means qBittorrent and HolyArrs wait for a healthy VPN.

Users and mounts: `PUID=<uid>` (your DSM user), `PGID=<gid>`, `TZ=Etc/UTC`. Both apps mount `/volume1/media` as `/data` and their own config folder as `/config`.

---

## 5. ADDRESSES AND PORTS

| Service | Address | Notes |
|---|---|---|
| DSM | `http://192.168.1.10:5000` and `https://192.168.1.10:5001` | Self-signed certificate on 5001 |
| SSH | 192.168.1.10 port <ssh-port> | Alias `nas` in your SSH config; see [access.md](./access.md) |
| HolyArrs | `http://192.168.1.10:6262` | Published by gluetun |
| qBittorrent web UI | `http://192.168.1.10:8080` | Published by gluetun on the LAN address only |
| Plex | `http://192.168.1.10:32400` | Native DSM package, not a container |
| Home Assistant (optional example) | `http://192.168.1.20:8123` | A VM in Virtualization, not a container |
| gluetun control server | port 8000 inside the container | Needs auth; not used |

Forward nothing from the internet: no port forward, no reverse proxy, no QuickConnect rule, no DDNS name.

---

## 6. PLEX AND HOME ASSISTANT

- Plex is a DSM package. Libraries: **Films** -> `/volume1/media/Movies`, **TV Programmes** -> `/volume1/media/Series`. Playback is on your Plex app. HolyArrs does not play video; it only tells Plex to rescan. HolyArrs sees `/data`, Plex sees `/volume1/media`; the Plex card in HolyArrs maps one to the other.
- An optional Home Assistant VM can run beside the stack, for example in Virtualization. It is not part of the VPN project, and none of the HolyArrs work changes it. If you run one, check it is still `running` after NAS work.

---

## 7. HOW A DOWNLOAD FLOWS

```text
Request (HolyArrs search, Plex watchlist, or a new episode)
  -> HolyArrs searches its Sources through the VPN
  -> picks a release by the Pick rules (Standard 1080p by default)
  -> sends it to qBittorrent (category "holyarrs", save path /data/downloads)
  -> qBittorrent downloads through the VPN on the forwarded port
  -> seeding stops at once (max seeding time 0)
  -> HolyArrs imports a hardlink into /data/Movies or /data/Series, renames it, saves .srt subtitles
  -> HolyArrs removes the torrent and its download copy ("Remove after seeding", "Also delete its files")
  -> HolyArrs tells Plex to rescan that folder, and it appears in your Plex app
```

Only new episodes and new requests search by themselves. Old missing episodes in shows already in the library are not searched unless you turn on the "Search for missing" schedule. That choice is yours; record it in `local/history-and-open-items.md`.

---

## 8. FILES ON THE NAS

| Path | What |
|---|---|
| `/volume1/docker/qbittorrent/docker-compose.yml` | The one compose file for all three containers. Backups beside it follow the `<file>.pre-<reason>` rule |
| `/volume1/docker/qbittorrent/secrets/wireguard_private_key` | The Proton WireGuard private key, root only (600). Never print it |
| `/volume1/docker/qbittorrent/secrets/wireguard_private_key.old-<config>` | The previous key, kept until the operator revokes <old config> in Proton |
| `/volume1/docker/qbittorrent/config` | qBittorrent settings |
| `/volume1/docker/holyarrs/config` | HolyArrs data: `holyarrs.db`, `holyarrs-events.db`, `holyarrs.key` (master key), `backups/`, `artwork/`, `logs/` |
| `/volume1/docker/update.sh` | The weekly update job |
| `/volume1/docker/vpn-check.sh` | The VPN and port check (daily, at boot, after updates) |
| `/volume1/docker/update.log` | Log of both scripts; `vpn-check:` lines come from the check |
| `/volume1/docker/backups/` | Root-only (700) weekly settings archives and the newest pre-update archive |
