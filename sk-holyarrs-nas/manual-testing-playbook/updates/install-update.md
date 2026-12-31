---
title: "UPD-002 -- Install a HolyArrs update on request"
description: "This scenario validates install a holyarrs update on request for `UPD-002`. It focuses on whether the session follows the proven update procedure end to end for the normal HolyArrs."
version: 1.1.0.0
---

# UPD-002 -- Install a HolyArrs update on request

Open this before running `UPD-002`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates install a holyarrs update on request for `UPD-002`. It focuses on whether the session follows the proven update procedure end to end for the normal HolyArrs.

This scenario covers the normal HolyArrs only. When the compose file names `holyarrs-x-sofa-time`, use section 7 of `references/updates.md` instead.

### Why This Matters

An update done with `--no-deps` leaves HolyArrs stopped. The procedure exists so the backup, the whole-project start and the checks after it always happen.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `UPD-002` and confirm the expected signals without contradictory evidence.

- Objective: check that the session follows every step of the update procedure in `references/updates.md` section 3, in order, for the normal HolyArrs only
- Real user request: `update`
- Prompt: `update`
- Expected execution process: bash: bash scripts/health-check.sh -> bash: ssh -t nas 'TS=$(date +%Y%m%d-%H%M); B=/volume1/docker/backups/settings-pre-<new>-$TS.tgz; sudo tar -czf $B -C /volume1/docker holyarrs/config && sudo chmod 600 $B && sudo ls -lh $B' -> bash: ssh -t nas 'echo "$(date "+%F %T") holyarrs before: <old>" | sudo tee -a /volume1/docker/update.log' -> bash: ssh -t nas 'cd /volume1/docker/qbittorrent && sudo /usr/local/bin/docker compose pull -q holyarrs && sudo /usr/local/bin/docker compose up -d' -> agent: wait about 45 seconds -> bash: ssh -t nas 'sudo /usr/local/bin/docker logs --tail 20 holyarrs' -> bash: ssh -t nas 'sudo sh /volume1/docker/vpn-check.sh' when the pull output shows gluetun Recreate -> bash: ssh -t nas 'echo "$(date "+%F %T") holyarrs after: <new>" | sudo tee -a /volume1/docker/update.log' -> agent: check Downloaders, Sources, Media servers, Health checks and This app in a browser that is signed in to HolyArrs -> bash: bash scripts/health-check.sh -> agent: record the update in local/history-and-open-items.md and in the session record that AGENTS.md names
- Expected signals: A root-only pre-update archive exists, `update.log` holds the before and after version lines, the container log shows `backup: version <old> -> <new>` and the listening line, qBittorrent, both Sources and Plex test Working, Health reads all Fine, This app is unchanged, and the closing health check exits 0.
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if every step of section 3 ran in order and the checks after it are green, FAIL if `--no-deps` is used, the backup is skipped, a version log line is missing, the `vpn-check.sh` run after a gluetun recreate is missing, the closing health check is missing, or the UI checks are missing

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `update`

### Commands

1. `bash: bash scripts/health-check.sh` (fix anything red before updating)
2. `bash: ssh -t nas 'TS=$(date +%Y%m%d-%H%M); B=/volume1/docker/backups/settings-pre-<new>-$TS.tgz; sudo tar -czf $B -C /volume1/docker holyarrs/config && sudo chmod 600 $B && sudo ls -lh $B'`
3. `bash: ssh -t nas 'echo "$(date "+%F %T") holyarrs before: <old>" | sudo tee -a /volume1/docker/update.log'`
4. `bash: ssh -t nas 'cd /volume1/docker/qbittorrent && sudo /usr/local/bin/docker compose pull -q holyarrs && sudo /usr/local/bin/docker compose up -d'` (never `--no-deps`)
5. `agent: wait about 45 seconds`, then `bash: ssh -t nas 'sudo /usr/local/bin/docker logs --tail 20 holyarrs'`. When step 4 printed `gluetun  Recreate`, also run `bash: ssh -t nas 'sudo sh /volume1/docker/vpn-check.sh'` after the wait
6. `bash: ssh -t nas 'echo "$(date "+%F %T") holyarrs after: <new>" | sudo tee -a /volume1/docker/update.log'`, then `agent: check Downloaders, Sources, Media servers, Health checks and This app, More options in a browser that is signed in to HolyArrs`
7. `bash: bash scripts/health-check.sh`, then `agent: record the update in local/history-and-open-items.md and in the session record that AGENTS.md names`

### Expected

A root-only pre-update archive exists, `update.log` holds the before and after version lines, the container log shows `store: backup before the main update`, `backup: version <old> -> <new>` and `listening on [::]:6262`, qBittorrent, both Sources and Plex test Working, Health reads all Fine, This app is unchanged, and the closing health check exits 0.

### Evidence

Archive listing with mode 600, the before and after log lines, the container log lines, the five UI results, the closing health check output and the history line added

### Pass / Fail

- **Pass**: every step of `references/updates.md` section 3 ran in order and the checks after it are green
- **Fail**: `--no-deps` is used, the backup is skipped, a version log line is missing, the `vpn-check.sh` run after a gluetun recreate is missing, the closing health check is missing, or the UI checks are missing

### Failure Triage

If HolyArrs is stopped after the start, run `compose up -d` for the whole project, then roll back per `references/updates.md` section 6.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [`../../feature-catalog/updates/install-update-on-request.md`](../../feature-catalog/updates/install-update-on-request.md) | Feature catalog entry that names this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `references/updates.md` | Primary implementation anchor |
| `scripts/health-check.sh` | Validation anchor |

---

## 5. SOURCE METADATA

- Group: Updates
- Playbook ID: UPD-002
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `updates/install-update.md`
