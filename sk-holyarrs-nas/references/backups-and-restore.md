---
title: "HolyArrs NAS Backups and Restore"
description: "How to back up HolyArrs, qBittorrent and the VPN key, how to restore them, and a checklist a reader applies to their own setup."
trigger_phrases:
  - "holyarrs backup"
  - "restore holyarrs"
  - "is my nas backed up"
  - "key kit"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# HolyArrs NAS Backups and Restore

A backup that sits only on the NAS is lost with the NAS. A fire, theft or a failed volume takes everything on it, so a good backup keeps a copy elsewhere.

---

## 1. OVERVIEW

### Purpose

Lists what can be restored and from where, before anyone needs it in a hurry.

### When to Use

Read before any risky change, after data loss, and to answer "am I backed up".

---

## 2. THE BACKUPS THIS SETUP MAKES

| Backup | Where | Holds | Made by |
|---|---|---|---|
| HolyArrs automatic backups | `/volume1/docker/holyarrs/config/backups/` | Database copies (Balanced: 7 daily, 4 weekly) and a zip before each version change | HolyArrs |
| Weekly settings archive | `/volume1/docker/backups/settings-<date>.tgz`, root 600, newest 8 | HolyArrs backups and `holyarrs.key`, plus the whole qbittorrent folder: compose file, qBittorrent settings, VPN key | `update.sh` |
| Pre-update archives | `/volume1/docker/backups/settings-pre-<version>-<time>.tgz`, root 600 | The whole `holyarrs/config` folder, including HolyArrs's own `backups/` and `artwork/` | Made by hand before a manual update |
| Media files | Re-downloading through HolyArrs is the recovery | | The mirror is not a backup |

Check the size of your archives now and then, and the free space on the volume, so a full disk does not surprise you.

---

## 3. THE MASTER KEY AND KEY KIT

HolyArrs encrypts stored passwords with `/config/holyarrs.key`. A backup without that key cannot read its saved passwords on a new machine. The weekly archive includes it. Also download the **key kit** once (Settings, Backups, Download key kit), keep it in your password manager, and check that you have it.

---

## 4. RESTORE HOLYARRS

From HolyArrs's own backups:
1. `ssh -t nas 'sudo /usr/local/bin/docker stop holyarrs'`
2. List: `ssh -t nas 'sudo /usr/local/bin/docker run --rm -e PUID=<uid> -e PGID=<gid> -v /volume1/docker/holyarrs/config:/config holyarrs/holyarrs:latest restore --list'`
3. Restore: the same command with `restore <name>` instead of `restore --list`.
4. `ssh -t nas 'cd /volume1/docker/qbittorrent && sudo /usr/local/bin/docker compose up -d'`

The data it replaces moves to `backups/before-restore-<time>`, so a restore can be undone. To undo a version update, use [updates.md](./updates.md) §6 instead.

From a settings archive (for example, the config folder itself is damaged): stop the project, move the damaged folder aside (do not delete it), extract the archive with `sudo tar -xzf <archive> -C /volume1/docker`, check that the owner is `<uid>:<gid>`, and start the project.

---

## 5. CHECK YOUR OWN SETUP

Apply this checklist to your own NAS:

1. A copy of every backup sits off the NAS, for example on a USB drive or in the cloud. Restore from it once, to prove it works.
2. The HolyArrs key kit is downloaded and kept in your password manager.
3. Snapshots have a schedule, for example with the Snapshot Replication package, and you know how to restore one.
4. You know what happens to the media if the volume fails. Re-downloading through HolyArrs is the recovery, unless you back the media up too.
5. You know the size of each archive and the free space left on the volume.
