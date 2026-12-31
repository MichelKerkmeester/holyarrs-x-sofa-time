---
title: "General Command"
description: "The api, routes and route commands of holyarrs-cli, with worked calls for rename, settings, people and backups."
trigger_phrases:
  - "holyarrs cli api command"
  - "holyarrs cli routes route"
  - "holyarrs cli general command call"
importance_tier: normal
contextType: general
version: 0.2.0.0
---

# General Command

Open this when the request needs a route that no short command covers.

---

## 1. OVERVIEW

### Purpose

Three commands reach every route of the server: `routes` finds them, `route` describes one, `api` calls one.

### When to Use

- The person asks for something no short command does.
- A newer release added a route the program does not know yet.

### Core Principle

The program reads the route list of the server itself. A route that a newer release adds works through `api` with no new code.

Every call below runs from the root of the repository with the built program. Build it once as `SKILL.md` says.

---

## 2. ROUTES AND ROUTE

`routes [words]` lists the routes that match all words. Every word must stand in the method, path or summary.

```
fork/holyarrs-cli/dist/holyarrs-cli routes health
fork/holyarrs-cli/dist/holyarrs-cli routes rename
```

`route <METHOD> <path>` describes one route: its summary, permission, scope, part, place, group and care.

```
fork/holyarrs-cli/dist/holyarrs-cli route GET /api/v1/health/checks
fork/holyarrs-cli/dist/holyarrs-cli route POST /api/v1/titles/{id}/rename
```

Both read the route list the server publishes at `GET /api/v1/openapi.json`. The program keeps a copy per server for one hour and reads it again when a route is missing. `--refresh` reads it again at once.

---

## 3. API

`api <METHOD> <path>` calls one route. The methods are GET, HEAD, POST, PUT, PATCH and DELETE.

```
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/health/checks
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/titles -q brief=1
fork/holyarrs-cli/dist/holyarrs-cli api POST /api/v1/titles/{id}/rename --body-file rename.json
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/backups --out backups.json
```

| Flag | Does |
|------|------|
| `-q name=value` | add a query pair, as often as needed |
| `--body <json>` | send a JSON body. A secret field is refused here |
| `--body-file <file>` | read the body from a file, or `-` for standard input |
| `--upload <file>` | send a file as the body |
| `--content-type <type>` | set the content type |
| `--out <file>` | write the answer to a file with mode 0600 |

A body with a password, key, token or secret field is read from `--body-file`, never from `--body`. The program refuses a secret on the command line, where a shell history can read it.

---

## 4. WORKED CALLS

### Rename a title

A rename runs at once in the program. `POST /api/v1/titles/{id}/rename` sits in group `add`, and `POST /api/v1/rename` sits in group `control`. Both are free groups, so the program prints no plan and asks no yes for them. The owner chose this because the server refuses a rename whose body carries no plan_hash. The hash comes from the preview, so a rename cannot run without one. The care is the skill's job:

```
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/titles/3/rename
```

The answer holds the steps and the plan_hash. Show the steps to the person and wait for a yes in the chat. Only then send the rename with that plan_hash in the body:

```
fork/holyarrs-cli/dist/holyarrs-cli api POST /api/v1/titles/3/rename --body-file rename.json
```

`rename.json` holds `{"plan_hash": "<the hash the preview gave>"}`. Never send the rename without the yes of the person for the preview shown. A dry run shows the call and its preview and sends nothing:

```
fork/holyarrs-cli/dist/holyarrs-cli api POST /api/v1/titles/3/rename --body-file rename.json --dry-run
```

For a choice of titles the preview is `POST /api/v1/rename/preview` with a body `{"title_ids": [3, 4]}`, and its plan_hash fits `POST /api/v1/rename` with the same title_ids. For the whole Library the preview is `GET /api/v1/rename`. `references/care-and-yes.md` holds the full rule.

### Read a setting

```
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/settings/health
```

A read runs at once, also in group `settings`. Secrets in the answer print as `(hidden)`.

### List people

```
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/users
```

A read runs at once, also in group `admin`. The answer hides every key text.

### List backups

```
fork/holyarrs-cli/dist/holyarrs-cli api GET /api/v1/backups
```

A read runs at once. A write to a backup route prints a plan and waits for the yes.

---

## 5. RELATED RESOURCES

- [care-and-yes.md](./care-and-yes.md) - what the gate does with each call, and the care a rename carries.
- [commands.md](./commands.md) - the short commands for everyday work.
- [errors-and-exit-codes.md](./errors-and-exit-codes.md) - what each exit code means.
