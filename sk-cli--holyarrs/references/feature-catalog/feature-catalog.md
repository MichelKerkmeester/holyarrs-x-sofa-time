---
title: "sk-cli-holyarrs: Feature Catalog"
description: "Current-state inventory of what the sk-cli-holyarrs skill does today: servers and status, routes and the general command, finding and adding titles, requests, deletes, downloads, activity, jobs and health, the plan and the yes, and the key rules, each with its source files and the playbook scenario that tries it or the reason no scenario does."
last_updated: "2026-12-30"
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "sk-cli-holyarrs feature catalog"
  - "holyarrs cli capability inventory"
  - "what does the cli skill do"
---

# sk-cli-holyarrs: Feature Catalog

## Overview

sk-cli-holyarrs is the skill for using a HolyArrs server from the command line: it finds and adds titles, handles requests and downloads, and reads the calendar, jobs and health. An AI uses it for a person in a chat, and a risky write prints a plan and changes nothing until that person says yes.

| Category | Features | Details |
|---|---|---|
| [Connect](#connect) | 2 | [features.md](features.md) |
| [Library](#library) | 3 | [features.md](features.md) |
| [Activity](#activity) | 3 | [features.md](features.md) |
| [Safety](#safety) | 2 | [features.md](features.md) |

---

## Connect

| Feature | What it does |
|---|---|
| [Servers, keys and status](features.md#servers-keys-and-status) | Adds a server with a hidden key, lists and switches saved servers, and status shows who the key is and its rights. |
| [Routes and the general command](features.md#routes-and-the-general-command) | Finds the routes of a server, describes one and calls any route, with the care gate on every call. |

---

## Library

| Feature | What it does |
|---|---|
| [Find, Library, title and add](features.md#find-library-title-and-add) | Searches the Library and beyond, reads what is there and adds a title by id or lists the choices for a name. |
| [Asks and requests](features.md#asks-and-requests) | Asks for a title and lists requests, approves one and turns one down, where a decision waits for the plan and the yes. |
| [Delete and search-now](features.md#delete-and-search-now) | Removes a title after its plan and the yes, and queues a search for a title at once. |

---

## Activity

| Feature | What it does |
|---|---|
| [Downloads](features.md#downloads) | `downloads` lists the queue, `downloads pause\|resume <id>\|all` runs at once and `downloads remove <id>` waits for the plan and the yes. |
| [Calendar, history, watched and messages](features.md#calendar-history-watched-and-messages) | Lists what airs soon, what happened, what you watched and your messages, all as plain reads that change nothing. |
| [Jobs and health](features.md#jobs-and-health) | Lists the jobs of the server and its health checks, where health run waits for the plan and the yes. |

---

## Safety

| Feature | What it does |
|---|---|
| [Plan and yes](features.md#plan-and-yes) | Sorts every route into a care group, runs a read at once and prints a plan for a risky write until the person says yes, with a preview where HolyArrs has one. |
| [Keys and secrets](features.md#keys-and-secrets) | Keeps the key out of a chat or a command line and keeps secret fields in answers and in bodies hidden. |

---

## Notes

- The skill's workflow and rules live in [`SKILL.md`](../../SKILL.md) and its request router in [`ROUTER.md`](../../ROUTER.md).
- The scenarios that try these features live in the [`manual testing playbook`](../../manual-testing-playbook/manual-testing-playbook.md).
- Server, container and VPN work on the machine that runs HolyArrs belongs to the NAS skill, not to this one.
