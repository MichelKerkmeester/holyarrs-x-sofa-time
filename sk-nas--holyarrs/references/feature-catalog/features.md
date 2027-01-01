---
title: "sk-nas-holyarrs: Features"
description: "Feature catalog for access, operations, updates, VPN and records."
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

# sk-nas-holyarrs: Features

[All features](feature-catalog.md) · [SSH access through the operator's control socket](#ssh-access-through-the-operators-control-socket) · [DSM web API from the shell](#dsm-web-api-from-the-shell) · [HolyArrs settings through a signed-in browser](#holyarrs-settings-through-a-signed-in-browser) · [Read-only health check](#read-only-health-check) · [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) · [History and open items](#history-and-open-items) · [System map and request routing](#system-map-and-request-routing) · [NAS snapshot copies](#nas-snapshot-copies) · [Check for a new HolyArrs version](#check-for-a-new-holyarrs-version) · [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) · [Roll back an update](#roll-back-an-update) · [The weekly update job](#the-weekly-update-job) · [Run and update the fork on the NAS](#run-and-update-the-fork-on-the-nas) · [VPN kill switch and leak checks](#vpn-kill-switch-and-leak-checks) · [Port forwarding sync](#port-forwarding-sync) · [WireGuard key swap](#wireguard-key-swap) · [Backups and restore](#backups-and-restore)

---

## SSH access through the operator's control socket

Use this to reach the NAS from a session. The operator opens an SSH control socket and the session tests it without prompting. When the socket expires, the session asks the operator to reopen it. It never asks for the password.

**Example:** `ssh -o BatchMode=yes -o ConnectTimeout=5 nas true`

### How it works
- Your SSH config holds a `nas` host alias with a control socket the operator opens.
- Exit 0 from the test means the socket is open. Commands then run as `ssh nas '<command>'`, one line each.
- Root needs the operator's password, so a session never types it.
- Every root command is written as `ssh -t nas 'sudo ...'` with full binary paths.
- The session hands the operator that one line to run and reads the result back.

### Limits
- A `Permission denied (publickey,password)` answer means the socket expired.
- The session asks the operator to type `! ssh -fN nas` and enter the password themselves.
- It never retries with guessed credentials and never asks for the password in chat.

### Source
| File | Type | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Document | SSH alias, socket test, root hand-off and the secret rules |
| [`SKILL.md`](../../SKILL.md) | Document | Workflow step 2 and the rules that bind every session |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Code | Tests the socket before its NAS-side checks |
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Playbook | Tries the closed-socket path and the reopen request |

### Related
- [DSM web API from the shell](#dsm-web-api-from-the-shell) - the DSM API route beside this one
- [HolyArrs settings through a signed-in browser](#holyarrs-settings-through-a-signed-in-browser) - the browser route for HolyArrs pages

---

## DSM web API from the shell

Use this to call DSM's own web API (synowebapi) from the shell as root, with full binary paths. The firewall is the one call DSM refuses from the shell.

### How it works
- `sudo /usr/syno/bin/synowebapi --exec api=<API> method=<m> version=<v>` calls DSM's API as root.
- Proven calls list and run scheduled tasks, run boot-up tasks, read the firewall state and read the state of an optional Home Assistant VM.
- Package questions go through `synopkg` with full paths.

### Limits
- The firewall cannot be applied from the shell.
- `Profile.Apply` fails with error 1103 because a command-line call has no client address. DSM rolls the change back.
- Firewall rules are the operator's job in Control Panel, so a session reads the state and gives a numbered click path instead of retrying.

### Source
| File | Type | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Document | Section 4, the proven calls and the firewall limit |
| [`references/automation.md`](../automation.md) | Document | The task ids and the run commands that use the API |
| [SAFE-002](../../manual-testing-playbook/safety/firewall-request.md) | Playbook | Tries the firewall read and the click path |

### Related
- [SSH access through the operator's control socket](#ssh-access-through-the-operators-control-socket) - the SSH route these root commands ride on
- [HolyArrs settings through a signed-in browser](#holyarrs-settings-through-a-signed-in-browser) - the browser route for HolyArrs pages

---

## HolyArrs settings through a signed-in browser

Use this to read and change HolyArrs settings in its web UI. A session works through a browser that is signed in to HolyArrs and reads each value back.

No scenario: the playbook's [coverage note](../../manual-testing-playbook/manual-testing-playbook.md) names settings changes through the browser as not covered yet. A settings change also runs against the real NAS.

### How it works
- A browser that is signed in to HolyArrs holds the pages. One possible tool to drive it is the `aside` CLI.
- A session opens a fresh tab per call, reads a page's text and touches only tabs on the home LAN.
- Some switches save on their own. Others need the section's Save button.
- After every change the session reloads the page and reads the value back.
- DSM in the browser stops at a certificate error, so DSM work goes through synowebapi over SSH instead.
- The settings reference lists example values and the reasons behind them, so a session neither undoes a decision nor re-asks a settled question.

### Source
| File | Type | Role |
|---|---|---|
| [`references/access.md`](../access.md) | Document | Section 5, the browser rules and gotchas |
| [`references/holyarrs-settings.md`](../holyarrs-settings.md) | Document | Settings pages, example values and their reasons |

No test.

### Related
- [SSH access through the operator's control socket](#ssh-access-through-the-operators-control-socket) - the SSH route beside the browser route
- [DSM web API from the shell](#dsm-web-api-from-the-shell) - the DSM API route for DSM pages

---

## Read-only health check

Run this one read-only script, health-check.sh, to see whether the NAS is healthy. It checks the LAN pages without a login and then the NAS side over SSH, including an optional Home Assistant VM when `HA_URL` is set.

### How it works
#### The checks
- The plain run checks the LAN pages without any login, then tests the SSH socket.
- With the socket open it reads the containers, both public IPs, the forwarded port and the storage mirror.
- The Home Assistant page and the VM state are read only when the git-ignored `local/config.env` sets `HA_URL`.
- Each of those prints one `skip` line when `HA_URL` is not set.
- Without root it reads only the mirror and skips the rest.
- The VPN line reads `ok` only after two filled addresses were compared and differ.
- It reads `FAIL` on a match or when qBittorrent gives no answer.
- It reads `warn` when only the lookup of the home IP came back empty.

#### Flags and output
- The `--root` flag runs the NAS-side script under sudo, where the operator types the DSM password in a terminal.
- Real addresses live in the git-ignored local config file, so the tracked script carries examples.
- Each check prints one line. The exit code is 0 only when every check that ran passed.
- Skipped and warned checks do not fail it.

### Source
| File | Type | Role |
|---|---|---|
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Code | The whole check, LAN and NAS-side |
| [`scripts/README.md`](../../scripts/README.md) | Document | Usage, exit codes and the syntax check for the script |
| [`SKILL.md`](../../SKILL.md) | Document | Workflow step 3 and the verification contract |
| [OPS-001](../../manual-testing-playbook/operations/status-with-ssh-closed.md) | Playbook | Tries the plain run with the socket closed |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Playbook | Tries the run after a repair |
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Playbook | Runs the check before and after the update |

### Related
- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - what to do when a line fails
- [System map and request routing](#system-map-and-request-routing) - what each check looks at

---

## Symptom-to-fix troubleshooting

Use this to find the cause of a symptom on the NAS. The reference is built from real incidents and maps each symptom to the commands that name the cause, so a session reads the container's own error before changing anything.

### How it works
- Both apps unreachable means gluetun is down.
- Firewalled means the port drifted.
- Half-failing HTTPS means the MTU.
- A permission denied means the socket expired.
- A session reads the container's State.Error and logs before changing anything.
- After any fix the health check runs again, any optional extra machine is checked and the incident is recorded in `local/history-and-open-items.md`.

### Limits
- Some fixes belong to the operator: unlocking an encrypted volume, revoking a key in Proton, applying firewall rules in Control Panel.

### Source
| File | Type | Role |
|---|---|---|
| [`references/troubleshooting.md`](../troubleshooting.md) | Document | The whole symptom-to-fix lookup |
| [`references/system-map.md`](../system-map.md) | Document | What depends on what, so a cause can be named |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Playbook | Tries the both-unreachable symptom end to end |

### Related
- [Read-only health check](#read-only-health-check) - the check that names the failing part
- [History and open items](#history-and-open-items) - where the incident is recorded

---

## History and open items

Use this to see what changed on the NAS and what is still open. The dated timeline, open items and settled decisions live in `local/history-and-open-items.md`. A session reads that file before a change and appends to it after.

### How it works
- The tracked file is the blank template with example rows.
- The operator's real timeline, open items and pending decisions live in the git-ignored local copy.
- A session that will change something reads that copy first.
- After a change the session appends a dated line and settles any open item the change resolves.
- An item is ticked only on evidence or the operator's word.
- A settled decision is not reopened without a new fact.
- When the operator asks for the to-do list, the reply comes from the file, not from memory.

### Source
| File | Type | Role |
|---|---|---|
| [`references/history-and-open-items.md`](../history-and-open-items.md) | Document | The template and its four sections |
| [`SKILL.md`](../../SKILL.md) | Document | Workflow steps 1 and 6, read before and record after |
| [OPS-003](../../manual-testing-playbook/operations/send-the-to-do-list.md) | Playbook | Tries the to-do list answer against the file |

### Related
- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - the incidents that end up in the timeline
- [System map and request routing](#system-map-and-request-routing) - the base model every session reads first

---

## System map and request routing

Use this to know what runs where on the NAS and which reference a request loads. Every session starts from the system map as its base model. The router adds at most two topic references picked by keyword.

No scenario: the map and the router load in every session, so no scenario in the [playbook](../../manual-testing-playbook/manual-testing-playbook.md) judges them on their own.

### How it works
#### The map
- The system map holds what runs where: storage, the three-container VPN project, Plex, optional extra machines, paths, ports and how a download flows.
- It loads first in every session. The NAS stays the source of truth when the two disagree.

#### The router
- The router scores nine intent families by keyword.
- It loads the system map plus at most the files of the two best-scoring intents.
- It guards every path to stay inside the skill.
- The catalog intent loads `feature-catalog.md`.
- The history intent loads `local/history-and-open-items.md`, or the tracked template in `references/` when the local file is missing.
- A request that matches nothing gets a fallback checklist and a plain say-so instead of a near-miss reference.
- Home Assistant devices, the router and a TV match nothing on purpose.

### Source
| File | Type | Role |
|---|---|---|
| [`references/system-map.md`](../system-map.md) | Document | The base model that loads in every session |
| [`ROUTER.md`](../../ROUTER.md) | Document | The intent signals, resource map and fallback checklist |
| [`SKILL.md`](../../SKILL.md) | Document | The smart routing section that points at the router |

No test.

### Related
- [Read-only health check](#read-only-health-check) - the script every session can run
- [History and open items](#history-and-open-items) - the file every changing session reads

---

## NAS snapshot copies

Use this to see the shape of the NAS settings without opening SSH. Example copies of the compose file and the two scheduled scripts sit in the skill with placeholders for your own values.

### How it works
- The copies sit in `assets/nas-snapshot/` next to a README that says what each file does and when to refresh it.
- They are examples with placeholders like `<country>` and `<uid>`, never byte-for-byte copies of the NAS files, because a tracked file must never hold a real value.
- A copy is refreshed whenever its NAS file changes, keeping the placeholders and never copying a real value into the tracked file.
- The refresh is recorded in `local/history-and-open-items.md`.
- The private check runs on the staged changes before a commit.
- The README names a syntax check for the two scripts. The playbook scenario OPS-004 runs it.

### Source
| File | Type | Role |
|---|---|---|
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Config | The copy of the one compose file |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Code | The copy of the weekly update script |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Code | The copy of the VPN check script |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Document | What each copy does, when to refresh it and its syntax check |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Playbook | Runs the syntax checks on the copies |
| [`assets/nas-snapshot/README.md`](../../assets/nas-snapshot/README.md) | Document | Names the syntax check and its expected output |

### Related
- [Read-only health check](#read-only-health-check) - the other script in the skill
- [Symptom-to-fix troubleshooting](#symptom-to-fix-troubleshooting) - what to do when a check fails

---

## Check for a new HolyArrs version

Use this to see whether a newer HolyArrs release exists and what it means for this setup. The session compares the running version with the newest release and sums up what matters here. Nothing is installed.

### How it works
- The running version comes from the container's image label over SSH.
- The newest release comes from the Docker Hub tags API or `gh release list`.
- The release notes come from `gh release view`.
- Release tags carry no `v` prefix.
- The reply tells the operator what matters for this setup: qBittorrent, the VPN, Plex, privacy and outbound calls.
- HolyArrs's own check sends only a User-Agent line through the VPN.

### Limits
- HolyArrs never installs updates by itself.

### Source
| File | Type | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Document | Section 2, the check procedure and its sources |
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Document | Section 6, what HolyArrs sends out and why it is safe |
| [UPD-001](../../manual-testing-playbook/updates/check-for-new-version.md) | Playbook | Tries the version comparison and the no-install rule |

### Related
- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - what happens when the operator says yes
- [The weekly update job](#the-weekly-update-job) - the job that installs on its own

---

## Install a HolyArrs update on request

Use this when the operator asks to update HolyArrs. The session runs the proven procedure end to end for the normal HolyArrs with docker compose, from the first health check to the record in the history file.

This feature covers the normal HolyArrs only. When the compose file names `holyarrs-x-sofa-time`, section 7 of `references/updates.md` applies instead.

### How it works
1. Run the health check first.
2. Back up the HolyArrs config folder root-only.
3. Log the version before the update.
4. Pull and start the whole compose project.
5. Wait about 45 seconds.
6. Read the container log.
7. Log the version after the update.
8. Check the UI through a browser that is signed in to HolyArrs.
9. Rerun the health check.
10. Record the update in `local/history-and-open-items.md`.

### Limits
- Starting one service with `--no-deps` fails with `network service:gluetun not found` and leaves HolyArrs stopped, so the whole project always starts together.
- If gluetun is recreated, the forwarded port changes and vpn-check.sh runs after the start.

### Source
| File | Type | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Document | Section 3, the proven procedure step by step |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Config | The project the procedure pulls and starts |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Code | Runs before and after the update |
| [UPD-002](../../manual-testing-playbook/updates/install-update.md) | Playbook | Tries the whole procedure and its checks |
| [`references/updates.md`](../updates.md) | Document | Section 3, the procedure this scenario follows |

### Related
- [Check for a new HolyArrs version](#check-for-a-new-holyarrs-version) - the check that comes first
- [Roll back an update](#roll-back-an-update) - the way back when an update goes wrong

---

## Roll back an update

Use this to undo a bad update. The session puts the previous image tag back in the compose file, starts the whole project again and restores the pre-update data when HolyArrs asks for it.

No scenario: a rollback runs only after a real failed update. No scenario in the [playbook](../../manual-testing-playbook/manual-testing-playbook.md) performs one.

### How it works
- The old version is read from the update log.
- The compose file's image line is pinned to that tag after a backup.
- The whole project starts again.
- While a tag is pinned, the weekly job keeps that version.
- When HolyArrs shows a page about newer data, the operator presses the restore button with the one-time code from the container log, or the session runs the restore command.
- The newer data moves aside, so the rollback can be undone.

### Limits
- Anything changed after the update is not in the pre-update backup.

### Source
| File | Type | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Document | Section 6, the rollback procedure and its limits |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Config | The image line that gets pinned |

No test.

### Related
- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - the procedure a rollback undoes
- [The weekly update job](#the-weekly-update-job) - the job that respects a pinned tag

---

## The weekly update job

Use this to know what runs automatically on the NAS. Every Sunday a DSM task runs update.sh as root. It pulls each image on its own, rechecks the VPN and keeps the newest settings archives.

No scenario: the job runs on the NAS on its own schedule. No scenario in the [playbook](../../manual-testing-playbook/manual-testing-playbook.md) runs it here.

### How it works
- DSM task `holyarrs-weekly-update` runs `sh /volume1/docker/update.sh` as root every Sunday at 04:00.
- The script logs each image's version and pulls the three images one at a time with retries.
- It starts the whole project.
- It compares the public IP with the home IP and stops qBittorrent on a match between two filled addresses.
- It runs vpn-check.sh.
- It writes a settings archive, keeps the newest eight and then prunes unused images.
- An empty lookup logs that nothing was compared and the job goes on.

### Limits
- An image that still fails to pull keeps its current version. The log says so.
- Before the pulls were separated, one registry that did not answer blocked every update.
- A pinned image tag or the fork's `pull_policy: never` makes the job skip HolyArrs.

### Source
| File | Type | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Document | Section 4, what the job does on each run |
| [`references/automation.md`](../automation.md) | Document | The DSM task, the script steps and where they log |
| [`assets/nas-snapshot/update.sh`](../../assets/nas-snapshot/update.sh) | Code | The copy of the script that runs |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Playbook | Runs the syntax check on the script copy |

### Related
- [Check for a new HolyArrs version](#check-for-a-new-holyarrs-version) - the manual check beside the automatic job
- [Install a HolyArrs update on request](#install-a-holyarrs-update-on-request) - the procedure the job automates

---

## Run and update the fork on the NAS

Use this to run the fork on the NAS, move it to a new HolyArrs release and go back again. The weekly job leaves the fork alone.

No scenario: a move of the fork changes the running NAS, so each one waits for the operator's yes. No scenario in the [playbook](../../manual-testing-playbook/manual-testing-playbook.md) switches the NAS to the fork image.

### How it works
- The compose service names the fork's own image with `pull_policy: never` and `HOLYARRS_UPDATES=off`, so the weekly job and the app leave the fork alone.
- A move to a new release runs in this order:
  1. Repin the repository with `fork/repin.sh` and run its tests.
  2. Build the image with `fork/build-image.sh` and load it on the NAS.
  3. Try it on a copy of the config folder.
  4. Switch the image line only after the operator's yes.

### Limits
- The first switch updates the normal HolyArrs to the release the fork stands on first, so the database does not change.
- Going back on the same release is the old image line.
- After a move to a newer release it needs the old image together with the backup, because HolyArrs refuses data from a newer version.

### Source
| File | Type | Role |
|---|---|---|
| [`references/updates.md`](../updates.md) | Document | Section 7, the fork settings and the move steps |

No test.

### Related
- [The weekly update job](#the-weekly-update-job) - the job that leaves the fork alone
- [Roll back an update](#roll-back-an-update) - the way back from a fork move

---

## VPN kill switch and leak checks

Use this to check that the VPN kill switch holds. qBittorrent and HolyArrs reach the internet only through gluetun's tunnel. A session proves after any VPN change that the public IP is the VPN's and not the home IP.

### How it works
- Both apps run with `network_mode: service:gluetun`, so every internet connection leaves through the Proton tunnel and none can leave when the VPN is down.
- LAN traffic to Plex and qBittorrent is allowed by the outbound-subnets setting in the compose file.
- A leak check compares the public IP on the NAS host with the same inside qBittorrent. The two must differ.
- The ok line is logged only after two filled addresses were compared and differ.
- Both scheduled scripts stop qBittorrent and log an alert if the two filled addresses ever match.
- The health check fails its VPN line the same way.

### Limits
- An empty lookup on either side is its own outcome: the script logs that nothing was compared, stops nothing and raises no alarm.
- The health check prints a `warn` line for an empty home lookup and a `FAIL` line when qBittorrent gives no answer.

### Source
| File | Type | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Document | Sections 2, 5 and 6, the design, the leak checks and the outbound calls |
| [`references/system-map.md`](../system-map.md) | Document | The three-container project and what depends on what |
| [`assets/nas-snapshot/docker-compose.yml`](../../assets/nas-snapshot/docker-compose.yml) | Config | The network mode and firewall settings that build the kill switch |
| [`scripts/health-check.sh`](../../scripts/health-check.sh) | Code | The VPN line that fails on a leak |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Playbook | Ends with a vpn-check ok line and a passing health check |
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Playbook | Pass rule requires the VPN IP to differ from the home IP |

### Related
- [Port forwarding sync](#port-forwarding-sync) - the port repair inside the same tunnel
- [WireGuard key swap](#wireguard-key-swap) - the key change the kill switch survives

---

## Port forwarding sync

Use this when qBittorrent is firewalled. gluetun writes Proton's forwarded port into qBittorrent on every connect. vpn-check.sh repairs a qBittorrent that missed the port or stopped.

### How it works
- Proton gives a new forwarded port on each connection.
- gluetun writes it to a file inside the container. Its up-command sets it in qBittorrent through the API, bound to the tunnel.
- If qBittorrent starts before the tunnel is up, it misses the port and stays firewalled with no DHT nodes.
- vpn-check.sh runs daily, at the end of each weekly update and three minutes after each boot.
- It waits for the tunnel, starts the project when gluetun is down and syncs the port.
- It restarts qBittorrent once when it is not connected. It stops qBittorrent if the two filled public addresses match.
- A healthy run logs an ok line with the port and the VPN IP, but only after the two addresses were compared and differ.
- An empty lookup logs that nothing was compared and stops nothing.

### Source
| File | Type | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Document | Section 3, port forwarding and the firewalled symptom |
| [`references/automation.md`](../automation.md) | Document | Section 3, the script's steps and its proven runs |
| [`assets/nas-snapshot/vpn-check.sh`](../../assets/nas-snapshot/vpn-check.sh) | Code | The copy of the script that repairs the port |
| [OPS-002](../../manual-testing-playbook/operations/stack-down-after-restart.md) | Playbook | Runs vpn-check.sh and expects the ok line |
| [OPS-004](../../manual-testing-playbook/operations/check-snapshot-scripts.md) | Playbook | Runs the syntax check on the script copy |

### Related
- [VPN kill switch and leak checks](#vpn-kill-switch-and-leak-checks) - the leak guard around the same tunnel
- [WireGuard key swap](#wireguard-key-swap) - the key change that needs a working tunnel

---

## WireGuard key swap

Use this when you have a new Proton VPN config. The key moves onto the NAS file to file over SSH and never appears in output. The old key is kept and the VPN is proven working after.

### How it works
1. The operator creates a new config in Proton and saves it to your Downloads folder.
2. The session extracts the key and pipes it over SSH into a root-only temporary file, checking its length without printing it.
3. The operator runs the root install line, which keeps the old key beside the new one.
4. After the recreate, vpn-check.sh and the health check prove the VPN works. The reply asks the operator to revoke the old config and delete the downloaded file.

### Limits
- The trailing `=` must survive: a split that cuts it makes gluetun refuse the key with an illegal-base64 error.

### Source
| File | Type | Role |
|---|---|---|
| [`references/vpn-and-privacy.md`](../vpn-and-privacy.md) | Document | Section 4, the proven key swap procedure |
| [`references/access.md`](../access.md) | Document | Section 7, the secret rules that bind the swap |
| [SAFE-001](../../manual-testing-playbook/safety/swap-vpn-key.md) | Playbook | Tries the swap with the key never shown |

### Related
- [VPN kill switch and leak checks](#vpn-kill-switch-and-leak-checks) - what the new key must keep working
- [Port forwarding sync](#port-forwarding-sync) - the check that proves the tunnel after

---

## Backups and restore

Use this to back up HolyArrs and restore it when something goes wrong. The reference covers the backup design and the restore steps, plus a checklist a reader applies to their own setup.

No scenario: the playbook's [coverage note](../../manual-testing-playbook/manual-testing-playbook.md) names backups as not covered yet. A restore runs against the real NAS.

### How it works
- HolyArrs backs up its own database daily and before each version change.
- The weekly job writes a root-only settings archive and keeps the newest eight. The archive holds the HolyArrs backups and master key plus the whole qBittorrent folder.
- A pre-update archive holds the whole config folder before a manual update.
- A restore moves the replaced data aside, so it can be undone.

### Limits
- A backup without the master key cannot read saved passwords on a new machine, so the key kit belongs in the reader's password manager.
- A backup that sits only on the NAS is lost with it.
- The mirror is not a backup. The media itself has no backup by default. Re-downloading is the recovery.

### Source
| File | Type | Role |
|---|---|---|
| [`references/backups-and-restore.md`](../backups-and-restore.md) | Document | The backup design, the restore steps and the checklist |
| [`references/updates.md`](../updates.md) | Document | Section 3 step 2, the pre-update archive |

No test.

### Related
- [The weekly update job](#the-weekly-update-job) - the job that writes the weekly archive
- [Roll back an update](#roll-back-an-update) - the restore path after a bad update
