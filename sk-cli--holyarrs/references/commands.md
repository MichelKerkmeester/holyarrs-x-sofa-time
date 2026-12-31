---
title: "Commands"
description: "Every short command of holyarrs-cli with its route, its group and what it changes."
trigger_phrases:
  - "holyarrs cli commands"
  - "holyarrs cli list commands"
  - "holyarrs cli find add ask"
importance_tier: normal
contextType: general
version: 0.2.0.0
---

# Commands

Open this when the request names a job the program does with a short command.

---

## 1. OVERVIEW

### Purpose

One table holds every short command, the route it calls and the group the program sorts it into.

### When to Use

- The person asks what is downloading, what airs soon, or what is in the Library.
- The person asks to add, ask for, pause or remove something.

### Core Principle

A read runs at once. A write in a risky group prints a plan and waits for the yes. A write in a free group runs at once, and the skill carries the care for it, like a rename.

---

## 2. THE COMMANDS

| Command | Route | Group | Changes |
|---------|-------|-------|---------|
| `status` | `GET /api/v1/auth/me`, `GET /api/v1/health`, `GET /api/v1/health/checks`, `GET /api/v1/openapi.json` | see | nothing |
| `find <words>` | `GET /api/v1/library/search`, `GET /api/v1/search` | see | nothing |
| `library [movies\|shows\|artists]` | `GET /api/v1/titles?brief=1` | see | nothing |
| `title <id>` | `GET /api/v1/titles/{id}` | see | nothing |
| `add movie\|show\|artist <id\|name>` | `POST /api/v1/titles`, `POST /api/v1/shows`, `POST /api/v1/artists` | add | adds after the person picked |
| `ask movie\|show\|artist <id>` | `POST /api/v1/asks` | add | asks |
| `asks [--state <s>] [--mine]` | `GET /api/v1/asks` | see | nothing |
| `asks approve <id>` | `POST /api/v1/asks/{id}/approve` | approve | after the plan and the yes |
| `asks turn-down <id>` | `POST /api/v1/asks/{id}/turn-down` | approve | after the plan and the yes |
| `search-now <title id>` | `POST /api/v1/titles/{id}/search` | control | runs at once |
| `delete <title id>` | `POST /api/v1/titles/{id}/delete` | delete | after the plan and the yes |
| `downloads` | `GET /api/v1/downloads/view` | see | nothing |
| `downloads pause\|resume <id>\|all` | `POST /api/v1/downloads/{id}/pause`, `POST /api/v1/downloads/{id}/resume`, `POST /api/v1/downloads/pause-all`, `POST /api/v1/downloads/resume-all` | control | runs at once |
| `downloads remove <id>` | `POST /api/v1/downloads/{id}/remove` | delete | after the plan and the yes |
| `calendar [--days <n>] [--from <date>] [--to <date>]` | `GET /api/v1/calendar` | see | nothing |
| `history [--title <t>] [--kind <k>] [--from <date>] [--to <date>]` | `GET /api/v1/events` | see | nothing |
| `watched` | `GET /api/v1/my/watched` | see | nothing |
| `messages` | `GET /api/v1/messages` | see | nothing |
| `messages read` | `POST /api/v1/messages/read` | see | runs at once |
| `jobs [<id>] [--active]` | `GET /api/v1/jobs`, `GET /api/v1/jobs/active`, `GET /api/v1/jobs/{id}` | see | nothing |
| `health [--disks]` | `GET /api/v1/health/checks`, `GET /api/v1/health/disks` | see | nothing |
| `health run` | `POST /api/v1/health/checks/run` | settings | after the plan and the yes |
| `server add\|list\|use\|remove` | local settings | local | the person runs `server add` |
| `routes [words]` | `GET /api/v1/openapi.json` (cached) | see | nothing |
| `route <METHOD> <path>` | `GET /api/v1/openapi.json` (cached) | see | nothing |
| `api <METHOD> <path>` | any route | depends | see `general-command.md` |

A name given to `add` first reads the lookup route of its kind and lists the choices. The command never picks one.

---

## 3. GLOBAL FLAGS

| Flag | Does |
|------|------|
| `--server <name>` | work with that server instead of the default |
| `--json` | print answers as JSON, errors as one JSON object |
| `--timeout <seconds>` | give up a call after that many seconds, from 1 to 3600 (default 60) |
| `--dry-run` | show what a call would send and send no change |
| `--yes <id>` | run the plan with that id after the person said yes |
| `--wait` | wait for the jobs an answer queues (default limit 10 minutes) |
| `--limit <rows>` | rows to ask for, for `api`, `asks`, `history`, `jobs` and `messages`. Every other command refuses it with exit 2 |
| `--all` | page a list with offset until it is whole (at most 10000 rows) |
| `--reveal-to <file>` | write the full answer, secrets included, to a new file |

A table prints at most 20 rows. With `--all` or `--limit` it prints every row that comes. Without them its last line names the flags that show more, like `Showing 20 of 98. Use --all or --limit.`

---

## 4. RELATED RESOURCES

- [care-and-yes.md](./care-and-yes.md) - what the groups mean for a write.
- [general-command.md](./general-command.md) - `api`, `routes` and `route` in detail.
- [errors-and-exit-codes.md](./errors-and-exit-codes.md) - what each exit code means.
