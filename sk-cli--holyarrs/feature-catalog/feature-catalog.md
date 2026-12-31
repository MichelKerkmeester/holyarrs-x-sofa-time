---
title: "sk-cli-holyarrs: Feature Catalog"
description: "Current-state inventory of what the sk-cli-holyarrs skill does today: servers and status, routes and the general command, finding and adding titles, requests, deletes, downloads, activity, jobs and health, the plan and the yes, and the key rules, each with its source files and the playbook scenario that tries it or the reason no scenario does."
trigger_phrases:
  - "sk-cli-holyarrs feature catalog"
  - "holyarrs cli capability inventory"
  - "what does the cli skill do"
last_updated: "2026-12-30"
version: 1.0.0.0
---

# sk-cli-holyarrs: Feature Catalog

This document is the current feature inventory for the `sk-cli-holyarrs` skill. It lists what the skill does today, read from the program in `fork/holyarrs-cli` and from the skill's own files, and points to one per-feature file per entry. Each per-feature file names its real source files, its real tests and the playbook scenario that tries the feature, or the reason no scenario does.

---

## 1. OVERVIEW

Use this catalog as the canonical inventory for the live `sk-cli-holyarrs` feature surface. The numbered sections below group the skill by capability area, so a reader can move from a top-level summary into the per-feature files without losing source or validation context.

The skill's workflow and rules live in [`SKILL.md`](../SKILL.md) and its request router in [`ROUTER.md`](../ROUTER.md). The scenarios that try these features live in the [`manual testing playbook`](../manual-testing-playbook/manual-testing-playbook.md). Server, container and VPN work on the machine that runs HolyArrs belongs to the NAS skill, not to this one.

---

## 2. CONNECT

### Servers, keys and status

#### Description

A session adds a server with a hidden key, lists and switches servers, and status reads who the key is, its rights, the version and the health.

#### Current Reality

`server add` reads the key from a hidden prompt or from standard input and never from an argument. `server list`, `server use` and `server remove` manage the saved servers. `status` prints the server, the person, the role, the rights, the Kid limit, the version, the API version and the health. A wrong key ends with exit 3 and a key on the command line with exit 2.

#### Source Files

See [`connect/servers-and-status.md`](connect/servers-and-status.md) for full implementation and test file listings.

---

### Routes and the general command

#### Description

routes finds the routes of the server, route describes one, and api calls any route, with the care gate on every call.

#### Current Reality

`routes [words]` lists the routes that match all words, `route <METHOD> <path>` describes one route with its group and care, and `api <METHOD> <path>` calls one. All three read the route list the server publishes and keep a copy per server for one hour. A route that a newer release adds works through `api` with no new code. A rename reads its preview first and its write needs the plan hash of that preview.

#### Source Files

See [`connect/routes-and-general-command.md`](connect/routes-and-general-command.md) for full implementation and test file listings.

---

## 3. LIBRARY

### Find, Library, title and add

#### Description

find searches the Library and beyond, library and title read what is there, and add adds a title by id or lists the choices for a name.

#### Current Reality

`find <words>` searches the Library and beyond, `library` lists the titles and `title <id>` shows one. `add` with an id posts to the add route at once. `add` with a name looks the title up, lists up to ten choices with their ids, sends nothing and ends with exit 2. The command never picks a title from a name.

#### Source Files

See [`library/find-and-add.md`](library/find-and-add.md) for full implementation and test file listings.

---

### Asks and requests

#### Description

ask asks for a title, and asks lists requests, approves one and turns one down, where a decision waits for the plan and the yes.

#### Current Reality

`ask movie|show|artist <id>` posts to the asks route in the free group `add`. `asks` lists the requests. `asks approve <id>` and `asks turn-down <id>` sit in the group `approve`, so they print a plan and end with exit 10 until the person says yes.

#### Source Files

See [`library/requests.md`](library/requests.md) for full implementation and test file listings.

---

### Delete and search-now

#### Description

delete removes a title after its plan and the yes, and search-now queues a search for a title at once.

#### Current Reality

`delete <title id>` sits in the group `delete`. The gate first sends the same call with apply false, prints the server preview of what would be deleted, and ends with exit 10. Only the same command with `--yes <id>` sends apply true. `search-now <title id>` sits in the group `control` and runs at once, after it reads the title so the answer can name it.

#### Source Files

See [`library/delete.md`](library/delete.md) for full implementation and test file listings.

---

## 4. ACTIVITY

### Downloads

#### Description

downloads lists the download queue, and pause, resume and remove act on one download, where remove waits for the plan and the yes.

#### Current Reality

`downloads` lists the queue and names the rows that come straight from the Downloaders. `downloads pause|resume <id>|all` sits in the group `control` and runs at once. `downloads remove <id>` sits in the group `delete` and prints a plan until the person says yes.

#### Source Files

See [`activity/downloads.md`](activity/downloads.md) for full implementation and test file listings.

---

### Calendar, history, watched and messages

#### Description

calendar lists what airs soon, history lists what happened, watched lists what you watched, and messages lists your messages.

#### Current Reality

All four are plain reads in the group `see`. `calendar` lists what airs in the local time zone, `history` lists the events with their kind in plain words, `watched` lists what you watched, and `messages` lists your messages with the unread count. `messages read` marks all messages read at once. A long list prints at most 20 rows and its last line names `--all` and `--limit`.

#### Source Files

See [`activity/calendar-and-history.md`](activity/calendar-and-history.md) for full implementation and test file listings.

---

### Jobs and health

#### Description

jobs lists the jobs of the server, and health lists its health checks, where health run waits for the plan and the yes.

#### Current Reality

`jobs` lists the jobs and `jobs <id>` shows one whole record. `health` lists the health checks with the worst state last and `health --disks` lists the free space per Library folder. `health run` sits in the group `settings`, so it prints a plan and ends with exit 10 until the person says yes.

#### Source Files

See [`activity/jobs-and-health.md`](activity/jobs-and-health.md) for full implementation and test file listings.

---

## 5. SAFETY

### Plan and yes

#### Description

The program sorts every route into a care group, runs a read at once, and prints a plan with a preview for a risky write until the person says yes.

#### Current Reality

A read runs at once in every group. A write runs at once only in the groups `see`, `add` and `control`. A write in `delete`, `settings`, `approve`, `plugins` or `admin`, or on a route the program does not know, prints a plan and ends with exit 10. The plan id works once, for ten minutes. `--dry-run` shows what a call would send and sends nothing. Where the server has a preview, the plan shows it, and a rename needs the plan hash of its preview.

#### Source Files

See [`safety/plan-and-yes.md`](safety/plan-and-yes.md) for full implementation and test file listings.

---

### Keys and secrets

#### Description

The key never enters a chat or a command line, and secret fields in answers and in bodies stay hidden.

#### Current Reality

Any argument that starts with `hak_` is refused with exit 2 before anything is parsed or sent. The key is read from a hidden prompt or from standard input, and stands in the keychain or in a file with mode 0600. Secret fields in an answer print as `(hidden)`, key texts in any message are scrubbed, and a body with a password, key, token or secret field is read from `--body-file`, never from `--body`.

#### Source Files

See [`safety/keys-and-secrets.md`](safety/keys-and-secrets.md) for full implementation and test file listings.

---
