---
title: "sk-nas-holyarrs: FEATURES"
description: "Feature catalog for ACCESS, OPERATIONS, UPDATES, VPN and RECORDS."
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "SSH access through the operator's control socket"
  - "ssh to the nas"
  - "permission denied nas"
  - "ssh socket expired"
  - "DSM web API from the shell"
  - "synowebapi"
  - "dsm task scheduler from ssh"
  - "firewall error 1103"
  - "HolyArrs settings through a signed-in browser"
  - "holyarrs settings browser"
  - "change holyarrs setting"
  - "holyarrs settings page"
  - "Read-only health check"
  - "health-check.sh"
  - "is everything ok on the nas"
  - "nas health check"
  - "Symptom-to-fix troubleshooting"
  - "holyarrs not loading"
  - "nas containers stopped"
  - "plex not showing new episodes"
  - "History and open items"
  - "send the to-do list"
  - "what is still open on the nas"
  - "what changed on the nas"
  - "System map and request routing"
  - "how does the nas work"
  - "which reference loads"
  - "nas skill router"
  - "NAS snapshot copies"
  - "nas-snapshot"
  - "compose file copy"
  - "snapshot of the nas scripts"
  - "Check for a new HolyArrs version"
  - "check for new holyarr update"
  - "what is new in holyarrs"
  - "new holyarrs release"
  - "Install a HolyArrs update on request"
  - "update holyarrs"
  - "update the nas"
  - "holyarrs update procedure"
  - "Roll back an update"
  - "roll back holyarrs"
  - "pin a holyarrs version"
  - "go back to an earlier version"
  - "The weekly update job"
  - "holyarrs-weekly-update"
  - "update.sh"
  - "what runs automatically on the nas"
  - "Run and update the fork on the NAS"
  - "run the fork on the nas"
  - "fork image on the nas"
  - "move the fork to a new release"
  - "VPN kill switch and leak checks"
  - "is the vpn working"
  - "vpn leak check"
  - "public ip is the home ip"
  - "Port forwarding sync"
  - "qbittorrent firewalled"
  - "vpn-check.sh"
  - "forwarded port"
  - "WireGuard key swap"
  - "new proton vpn config"
  - "swap the vpn key"
  - "wireguard private key"
  - "Backups and restore"
  - "holyarrs backup"
  - "restore holyarrs"
  - "is my nas backed up"
---

# sk-nas-holyarrs: FEATURES

## SSH access through the operator's control socket

**SSH access through the operator's control socket (ssh)**

A session reaches the NAS over the operator's open SSH control socket, tests it without prompting, and asks the operator to reopen it when it expires, never for the password.

The playbook scenario [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) tries this feature.

### How It Works

#### Core Behavior

Your SSH config holds a `nas` host alias with a control socket the operator opens. A session tests it without prompting: `ssh -o BatchMode=yes -o ConnectTimeout=5 nas true`. Exit 0 means the socket is open, and commands then run as `ssh nas '<command>'`, one line each.

#### Root Hand-off

Root needs the operator's password, so a session never types it. Every root command is written as `ssh -t nas 'sudo ...'` with full binary paths, and the session hands the operator that one line to run and reads the result back.

#### Edge Cases

A `Permission denied (publickey,password)` answer means the socket expired. The session asks the operator to type `! ssh -fN nas` and enter the password themselves. It never retries with guessed credentials and never asks for the password in chat.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Shared | SSH alias, socket test, root hand-off and the secret rules |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow step 2 and the rules that bind every session |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | Tests the socket before its NAS-side checks |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Manual playbook | Tries the closed-socket path and the reopen request |

### Related

- [DSM web API from the shell](#dsm-web-api-from-the-shell) - the DSM API route beside this one
- [HolyArrs settings through a signed-in browser](#holyarrs-settings-through-a-signed-in-browser) - the browser route for HolyArrs pages

## DSM web API from the shell

**DSM web API from the shell (synowebapi)**

Root commands call DSM's own web API from the shell with full binary paths, and the firewall is the one call DSM refuses from the shell.

The playbook scenario [SAFE-002](../../manual-testing-playbook/safety/firewall-request.md) tries this feature.

### How It Works

#### Core Behavior

`sudo /usr/syno/bin/synowebapi --exec api=<API> method=<m> version=<v>` calls DSM's API as root. Proven calls list and run scheduled tasks, run boot-up tasks, read the firewall state and read the state of an optional Home Assistant VM. Package questions go through `synopkg` with full paths.

#### Edge Cases

The firewall cannot be applied from the shell. `Profile.Apply` fails with error 1103 because a command-line call has no client address, and DSM rolls the change back. Firewall rules are the operator's job in Control Panel, so a session reads the state and gives a numbered click path instead of retrying.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Shared | Section 4, the proven calls and the firewall limit |
| [`references/automation.md`](../automation.md) | Shared | The task ids and the run commands that use the API |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [SAFE-002](../../manual-testing-playbook/safety/firewall-request.md) | Manual playbook | Tries the firewall read and the click path |

### Related

- [SSH access through the operator's control socket](#ssh-access-through-the-operators-control-socket) - the SSH route these root commands ride on
- [HolyArrs settings through a signed-in browser](#holyarrs-settings-through-a-signed-in-browser) - the browser route for HolyArrs pages

## HolyArrs settings through a signed-in browser

**HolyArrs settings through a signed-in browser (aside)**

HolyArrs settings live in its web UI, and a session reads and changes them through a browser that is signed in to HolyArrs, then reads each value back.

No scenario: the playbook's coverage note names settings changes through the browser as not covered yet, and a settings change runs against the real NAS.

### How It Works

#### Core Behavior

A browser that is signed in to HolyArrs holds the pages, and one possible tool to drive it is the `aside` CLI. A session opens a fresh tab per call, reads a page's text and touches only tabs on the home LAN. Some switches save on their own, and others need the section's Save button.

#### Quality Gates

After every change the session reloads the page and reads the value back. DSM in the browser stops at a certificate error, so DSM work goes through synowebapi over SSH instead. The settings reference lists example values and the reasons behind them, so a session neither undoes a decision nor re-asks a settled question.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Shared | Section 5, the browser rules and gotchas |
| [`references/holyarrs-settings.md`](../holyarrs-settings.md) | Shared | Settings pages, example values and their reasons |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | The coverage note names settings changes through the browser as not covered yet |

### Related

- [SSH access through the operator's control socket](#ssh-access-through-the-operators-control-socket) - the SSH route beside the browser route
- [DSM web API from the shell](#dsm-web-api-from-the-shell) - the DSM API route for DSM pages

## Read-only health check

**Read-only health check (health-check.sh)**

One read-only script checks the LAN pages, then over SSH the containers, the VPN IP, the forwarded port, the mirror and, when HA_URL is set, an optional Home Assistant VM. It exits 0 only when every check that ran passed.

One read-only script checks the LAN pages, then over SSH the containers, the VPN IP, the forwarded port, the mirror and, when `HA_URL` is set, an optional Home Assistant VM. It exits 0 only when every check that ran passed.

The playbook scenarios [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md), [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) and [UPD-002](../../manual-testing-playbook/updates/install-update.md) try this feature.

### How It Works

#### Core Behavior

The plain run checks the LAN pages without any login, then tests the SSH socket. With the socket open it reads the containers, both public IPs, the forwarded port and the storage mirror. The Home Assistant page and the VM state are read only when the git-ignored `local/config.env` sets `HA_URL`, and each prints one `skip` line when it does not. Without root it reads only the mirror and skips the rest. The VPN line reads `ok` only after two filled addresses were compared and differ, `FAIL` on a match or when qBittorrent gives no answer, and `warn` when only the lookup of the home IP came back empty.

#### Configuration

The `--root` flag runs the NAS-side script under sudo, where the operator types the DSM password in a terminal. Real addresses live in the git-ignored local config file, so the tracked script carries examples. Each check prints one line, and the exit code is 0 only when every check that ran passed. Skipped and warned checks do not fail it.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | The whole check, LAN and NAS-side |
| [`scripts/README.md`](../../scripts/README.md) | Shared | Usage, exit codes and the syntax check for the script |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow step 3 and the verification contract |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Manual playbook | Tries the plain run with the socket closed |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Tries the run after a repair |
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Manual playbook | Runs the check before and after the update |

### Related

- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - what to do when a line fails
- [System map and request routing](#system-map-and-request-routing) - what each check looks at

## Symptom-to-fix troubleshooting

A symptom-to-fix reference built from real incidents lets a session read the container's own error before changing anything.

The playbook scenario [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) tries this feature.

### How It Works

#### Core Behavior

The reference maps each symptom to the commands that name the cause. Both apps unreachable means gluetun is down. Firewalled means the port drifted. Half-failing HTTPS means the MTU. A permission denied means the socket expired. A session reads the container's State.Error and logs before changing anything.

#### Edge Cases

Some fixes belong to the operator: unlocking an encrypted volume, revoking a key in Proton, applying firewall rules in Control Panel. After any fix the health check runs again, any optional extra machine is checked and the incident is recorded in `local/history-and-open-items.md`.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/troubleshooting.md`](../troubleshooting.md) | Shared | The whole symptom-to-fix lookup |
| [`references/system-map.md`](../system-map.md) | Shared | What depends on what, so a cause can be named |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Tries the both-unreachable symptom end to end |

### Related

- [Read-only health check](#read-only-health-check) - the check that names the failing part
- [History and open items](#history-and-open-items) - where the incident is recorded

## History and open items

A dated timeline, the operator's open items and the settled decisions live in `local/history-and-open-items.md`, which a session reads before a change and appends to after it.

A dated timeline, the operator's open items and the settled decisions live in `local/history-and-open-items.md`, which a session reads before a change and appends to after it.

The playbook scenario [OPS-003](../../manual-testing-playbook/operations/send-the-to-do-list.md) tries this feature.

### How It Works

#### Core Behavior

The tracked file is the blank template with example rows. The operator's real timeline, open items and pending decisions live in the git-ignored local copy, which a session reads at the start of any session that will change something.

#### Quality Gates

After a change the session appends a dated line and settles any open item the change resolves. An item is ticked only on evidence or the operator's word, and a settled decision is not reopened without a new fact. When the operator asks for the to-do list, the reply comes from the file, not from memory.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/history-and-open-items.md`](../history-and-open-items.md) | Shared | The template and its four sections |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow steps 1 and 6, read before and record after |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-003](../../manual-testing-playbook/operations/send-the-to-do-list.md) | Manual playbook | Tries the to-do list answer against the file |

### Related

- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - the incidents that end up in the timeline
- [System map and request routing](#system-map-and-request-routing) - the base model every session reads first

## System map and request routing

The system map loads in every session as the base model, and the router picks at most two topic references by keyword, with a fallback checklist when nothing matches.

No scenario: the map and the router load in every session, and no scenario judges them on their own.

### How It Works

#### Core Behavior

The system map holds what runs where: storage, the three-container VPN project, Plex, optional extra machines, paths, ports and how a download flows. It loads first in every session, and the NAS stays the source of truth when the two disagree.

#### Configuration

The router scores nine intent families by keyword, loads the system map plus at most the files of the two best-scoring intents, and guards every path to stay inside the skill. The catalog intent loads `feature-catalog.md`, and the history intent loads `local/history-and-open-items.md`, or the tracked template in `references/` when the local file is missing. A request that matches nothing gets a fallback checklist and a plain say-so instead of a near-miss reference. Home Assistant devices, the router and a TV match nothing on purpose.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/system-map.md`](../system-map.md) | Shared | The base model that loads in every session |
| [`ROUTER.md`](../../ROUTER.md) | Shared | The intent signals, resource map and fallback checklist |
| [`SKILL.md`](../../SKILL.md) | Shared | The smart routing section that points at the router |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook judges the map or the router on their own |

### Related

- [Read-only health check](#read-only-health-check) - the script every session can run
- [History and open items](#history-and-open-items) - the file every changing session reads

## NAS snapshot copies

The skill keeps example copies of the compose file and the two scheduled scripts, with placeholders for your own values, so a session reads the shape of the NAS settings without opening SSH.

The playbook scenario [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) tries this feature.

### How It Works

#### Core Behavior

The copies sit in `assets/nas-snapshot/` next to a README that says what each file does and when to refresh it. They are examples with placeholders like `<country>` and `<uid>`, never byte-for-byte copies of the NAS files, because a tracked file must never hold a real value. A session reads them to see the shape of the settings without opening SSH.

#### Quality Gates

A copy is refreshed whenever its NAS file changes, keeping the placeholders and never copying a real value into the tracked file, and the change is recorded in `local/history-and-open-items.md`. The private check runs on the staged changes before a commit. The README names a syntax check for the two scripts, and the playbook scenario OPS-004 runs it.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The copy of the one compose file |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Script | The copy of the weekly update script |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Script | The copy of the VPN check script |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Shared | What each copy does, when to refresh it and its syntax check |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax checks on the copies |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Reference | Names the syntax check and its expected output |

### Related

- [Read-only health check](#read-only-health-check) - the other script in the skill
- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - what to do when a check fails

## Check for a new HolyArrs version

A session compares the running HolyArrs version with the newest release and summarises what matters for this setup, without installing anything.

The playbook scenario [UPD-001](../../manual-testing-playbook/updates/check-for-new-version.md) tries this feature.

### How It Works

#### Core Behavior

The running version comes from the container's image label over SSH. The newest release comes from the Docker Hub tags API or `gh release list`, and the release notes from `gh release view`. Release tags carry no `v` prefix.

#### Quality Gates

The reply tells the operator what matters for this setup: qBittorrent, the VPN, Plex, privacy and outbound calls. HolyArrs never installs updates by itself, and its own check sends only a User-Agent line through the VPN.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Shared | Section 2, the check procedure and its sources |
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Shared | Section 6, what HolyArrs sends out and why it is safe |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [UPD-001](../../manual-testing-playbook/updates/check-for-new-version.md) | Manual playbook | Tries the version comparison and the no-install rule |

### Related

- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - what happens when the operator says yes
- [The weekly update job](#the-weekly-update-job) - the job that installs on its own

## Install a HolyArrs update on request

**Install a HolyArrs update on request (docker compose)**

A session follows the proven update procedure end to end for the normal HolyArrs: health check, root-only backup, whole-project pull and start, log read, UI checks and a record.

This feature covers the normal HolyArrs only. When the compose file names `holyarrs-x-sofa-time`, section 7 of `references/updates.md` applies instead.

The playbook scenario [UPD-002](../../manual-testing-playbook/updates/install-update.md) tries this feature.

### How It Works

#### Core Behavior

The procedure runs the health check first, backs up the HolyArrs config folder root-only, logs the version before, pulls and starts the whole compose project, waits about 45 seconds, reads the container log, logs the version after, checks the UI through a browser that is signed in to HolyArrs, reruns the health check and records the update in `local/history-and-open-items.md`.

#### Edge Cases

Starting one service with `--no-deps` fails with `network service:gluetun not found` and leaves HolyArrs stopped, so the whole project always starts together. If gluetun is recreated, the forwarded port changes and vpn-check.sh runs after the start.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Shared | Section 3, the proven procedure step by step |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The project the procedure pulls and starts |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | Runs before and after the update |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Manual playbook | Tries the whole procedure and its checks |
| [`references/updates.md`](../updates.md) | Reference | Section 3, the procedure this scenario follows |

### Related

- [Check for a new HolyArrs version](#check-for-a-new-holyarrs-version) - the check that comes first
- [Roll back an update](#roll-back-an-update) - the way back when an update goes wrong

## Roll back an update

A session pins the previous image tag in the compose file and starts the whole project, and puts the pre-update data back when HolyArrs asks for it.

No scenario: a rollback runs only after a real failed update, and no playbook scenario performs one.

### How It Works

#### Core Behavior

The old version is read from the update log, the compose file's image line is pinned to that tag after a backup, and the whole project starts again. While a tag is pinned, the weekly job keeps that version.

#### Edge Cases

When HolyArrs shows a page about newer data, the operator presses the restore button with the one-time code from the container log, or the session runs the restore command. The newer data moves aside, so the rollback can be undone. Anything changed after the update is not in the pre-update backup.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Shared | Section 6, the rollback procedure and its limits |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The image line that gets pinned |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook performs a rollback |

### Related

- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - the procedure a rollback undoes
- [The weekly update job](#the-weekly-update-job) - the job that respects a pinned tag

## The weekly update job

**The weekly update job (update.sh)**

A DSM task runs the weekly update script as root every Sunday, pulling each image on its own, rechecking the VPN and keeping the newest settings archives.

No scenario: the job runs on the NAS on its own schedule, and no playbook scenario runs it here.

### How It Works

#### Core Behavior

DSM task `holyarrs-weekly-update` runs `sh /volume1/docker/update.sh` as root every Sunday at 04:00. The script logs each image's version, pulls the three images one at a time with retries, starts the whole project, compares the public IP with the home IP and stops qBittorrent on a match between two filled addresses, runs vpn-check.sh, writes a settings archive and keeps the newest eight, then prunes unused images. An empty lookup logs that nothing was compared and the job goes on.

#### Edge Cases

An image that still fails to pull keeps its current version, and the log says so. Before the pulls were separated, one registry that did not answer blocked every update. A pinned image tag or the fork's `pull_policy: never` makes the job skip HolyArrs.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Shared | Section 4, what the job does on each run |
| [`references/automation.md`](../automation.md) | Shared | The DSM task, the script steps and where they log |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Script | The copy of the script that runs |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook runs the weekly job |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax check on the script copy |

### Related

- [Check for a new HolyArrs version](#check-for-a-new-holyarrs-version) - the manual check beside the automatic job
- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - the procedure the job automates

## Run and update the fork on the NAS

The skill knows how to switch the NAS to the fork's own image, move it to a new HolyArrs release and go back, with the weekly job leaving the fork alone.

No scenario: a move of the fork changes the running NAS, so each one waits for the operator's yes and none is played as a test.

### How It Works

#### Core Behavior

The compose service names the fork's own image with `pull_policy: never` and `HOLYARRS_UPDATES=off`, so the weekly job and the app leave the fork alone. A move to a new release repins the repository with `fork/repin.sh`, runs its tests, builds the image with `fork/build-image.sh`, loads it on the NAS, tries it on a copy of the config folder and only then switches the image line after the operator's yes.

#### Edge Cases

The first switch updates the normal HolyArrs to the release the fork stands on first, so the database does not change. Going back on the same release is the old image line. After a move to a newer release it needs the old image together with the backup, because HolyArrs refuses data from a newer version.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Shared | Section 7, the fork settings and the move steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook switches the NAS to the fork image |

### Related

- [The weekly update job](#the-weekly-update-job) - the job that leaves the fork alone
- [Roll back an update](#roll-back-an-update) - the way back from a fork move

## VPN kill switch and leak checks

qBittorrent and HolyArrs share gluetun's network, so nothing leaves from the home IP, and a session proves the public IP is the VPN's after any VPN change.

The playbook scenarios [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) and [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) try this feature.

### How It Works

#### Core Behavior

Both apps run with `network_mode: service:gluetun`, so every internet connection leaves through the Proton tunnel and none can leave when the VPN is down. LAN traffic to Plex and qBittorrent is allowed by the outbound-subnets setting in the compose file.

#### Quality Gates

A leak check compares the public IP on the NAS host with the same inside qBittorrent, and they must differ. The ok line is logged only after two filled addresses were compared and differ. Both scheduled scripts stop qBittorrent and log an alert if the two filled addresses ever match, and the health check fails its VPN line the same way. An empty lookup on either side is its own outcome: the script logs that nothing was compared, stops nothing and raises no alarm, and the health check prints a `warn` line for an empty home lookup and a `FAIL` line when qBittorrent gives no answer.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Shared | Sections 2, 5 and 6, the design, the leak checks and the outbound calls |
| [`references/system-map.md`](../system-map.md) | Shared | The three-container project and what depends on what |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Shared | The network mode and firewall settings that build the kill switch |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Script | The VPN line that fails on a leak |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Ends with a vpn-check ok line and a passing health check |
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Manual playbook | Pass rule requires the VPN IP to differ from the home IP |

### Related

- [Port forwarding sync](#port-forwarding-sync) - the port repair inside the same tunnel
- [WireGuard key swap](#wireguard-key-swap) - the key change the kill switch survives

## Port forwarding sync

**Port forwarding sync (vpn-check.sh)**

gluetun writes Proton's forwarded port and puts it into qBittorrent, and vpn-check.sh repairs a qBittorrent that missed the port or stopped.

The playbook scenario [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) tries this feature.

### How It Works

#### Core Behavior

Proton gives a new forwarded port on each connection. gluetun writes it to a file inside the container and its up-command sets it in qBittorrent through the API, bound to the tunnel. If qBittorrent starts before the tunnel is up, it misses the port and stays firewalled with no DHT nodes.

#### Quality Gates

vpn-check.sh runs daily, at the end of each weekly update and three minutes after each boot. It waits for the tunnel, starts the project when gluetun is down, syncs the port, restarts qBittorrent once when it is not connected, and stops it if the two filled public addresses match. A healthy run logs an ok line with the port and the VPN IP, but only after the two addresses were compared and differ. An empty lookup logs that nothing was compared and stops nothing.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Shared | Section 3, port forwarding and the firewalled symptom |
| [`references/automation.md`](../automation.md) | Shared | Section 3, the script's steps and its proven runs |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Script | The copy of the script that repairs the port |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Manual playbook | Runs vpn-check.sh and expects the ok line |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Manual playbook | Runs the syntax check on the script copy |

### Related

- [VPN kill switch and leak checks](#vpn-kill-switch-and-leak-checks) - the leak guard around the same tunnel
- [WireGuard key swap](#wireguard-key-swap) - the key change that needs a working tunnel

## WireGuard key swap

A session moves a new WireGuard key onto the NAS file to file without ever showing it, keeps the old key and proves the VPN works after.

The playbook scenario [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) tries this feature.

### How It Works

#### Core Behavior

The operator creates a new config in Proton and saves it to your Downloads folder. The session extracts the key and pipes it over SSH into a root-only temporary file, checking its length without printing it. The operator runs the root install line, which keeps the old key beside the new one.

#### Edge Cases

The trailing `=` must survive: a split that cuts it makes gluetun refuse the key with an illegal-base64 error. After the recreate, vpn-check.sh and the health check prove the VPN works, and the reply asks the operator to revoke the old config and delete the downloaded file.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Shared | Section 4, the proven key swap procedure |
| [`references/access.md`](../access.md) | Shared | Section 7, the secret rules that bind the swap |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Manual playbook | Tries the swap with the key never shown |

### Related

- [VPN kill switch and leak checks](#vpn-kill-switch-and-leak-checks) - what the new key must keep working
- [Port forwarding sync](#port-forwarding-sync) - the check that proves the tunnel after

## Backups and restore

How to back up and restore is described, with a checklist a reader applies to their own setup.

No scenario: the playbook's coverage note names backups as not covered yet, and a restore runs against the real NAS.

### How It Works

#### Core Behavior

HolyArrs backs up its own database daily and before each version change. The weekly job writes a root-only settings archive that holds the HolyArrs backups and master key plus the whole qBittorrent folder, and keeps the newest eight. A pre-update archive holds the whole config folder before a manual update.

#### Edge Cases

A backup without the master key cannot read saved passwords on a new machine, so the key kit belongs in the reader's password manager. A backup that sits only on the NAS is lost with it. The mirror is not a backup, and the media itself has no backup by default: re-downloading is the recovery. A restore moves the replaced data aside, so it can be undone.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/backups-and-restore.md`](../backups-and-restore.md) | Shared | The backup design, the restore steps and the checklist |
| [`references/updates.md`](../updates.md) | Shared | Section 3 step 2, the pre-update archive |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | The coverage note names backups as not covered yet |

### Related

- [The weekly update job](#the-weekly-update-job) - the job that writes the weekly archive
- [Roll back an update](#roll-back-an-update) - the restore path after a bad update
