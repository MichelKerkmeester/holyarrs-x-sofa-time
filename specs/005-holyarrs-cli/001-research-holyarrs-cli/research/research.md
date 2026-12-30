---
title: "Research: HolyArrs CLI and its skill"
description: "What HolyArrs 1.4.23 offers a command line program with an API key, the jobs a person has, the design and the build phases."
trigger_phrases:
  - "holyarrs cli research"
  - "holyarrs cli design"
importance_tier: "important"
contextType: "planning"
---

# Research: HolyArrs CLI and its skill

Source: `fork/holyarrs/` at release 1.4.23. Paths below are relative to `fork/holyarrs/app/backend/` unless they start with `fork/`, `specs/` or `ref/`. API version in `cmd/holyarrs/openapi.json`: 5.15.

---

## 1. SHORT ANSWER

An API key with the scopes `all` and `control` reaches most of HolyArrs over HTTP. 665 of the 919 routes are reachable with a key. The other 254 are closed for a clear reason (section 5). The server publishes its own route list at `GET /api/v1/openapi.json`, so a program can learn the routes of the server it talks to. That list has no key group, so the program works out the group itself.

The care levels of decision 116 are a rule of the program. The server does not enforce them for API keys. The real limit on a key is its scope and the rights of its person.

---

## 2. HOW ACCESS WORKS

### Keys

- A key starts with `hak_` and is sent in `X-Api-Key` (`internal/accounts/service.go:36-37`). A bearer token also counts off the AI route only for app sign-ins (`internal/accounts/middleware.go`, `bearerOffAI`), so the program uses the header.
- A person makes a key in My account. The value is shown once (`internal/accounts/keys.go`, `makeKey`). A person holds at most 50 keys by default (`keys.go`, `defaultAPIKeyLimit`).
- A key never does more than its person. A changed role or Kid limit holds at once, because it is read on each request (`internal/core/webserver/caller.go`).
- A key sent with a wrong value gets 401. It does not fall back to the home network skip (`middleware.go`, the `k != ""` branch).
- A visit that came in through the public Tailscale Funnel accepts AI keys only (`internal/accounts/funnel.go:54-56`). A normal key does not work there. It works on the home network, a VPN and a reverse proxy.

### Scopes

`internal/core/webserver/caller.go` and `internal/accounts/scope_routes.go` (`RouteScope`):

| Scope | What it opens | Routes in `openapi.json` |
|---|---|---|
| `read` | GET routes that hand out no secrets | 192 |
| `write` | Changes that are not admin or control | 264 |
| `admin` | People, keys, backups, sign-in, and every GET not marked read | 295 |
| `control` | Part switches, stages, restart, shut down | 11 |
| `mcp` | The AI route only | 2 |
| `calendar_read`, `health_read` | One feed each | 2 |

`all` covers `read`, `write` and `admin`, not `control` (`ScopesCover`). Only the owner and admins may make a `control` key (`keys.go`, `makeKey`). Making someone an admin also needs `control` (`internal/accounts/users.go`, `MayMakeAdmin`).

### Rights

`accounts.RoutePerms` in `internal/accounts/scopes.go` names the right per route. A route that is missing there is for the owner only. In `openapi.json`: `manage_library` 193, `signed_in` 164, `owner` 149, `settings` 133, `users` 74, `self` 32, `public` 14, `ask` 3, `approve` 3, `save_files` 1. `GET /api/v1/auth/me` answers the person, the role, the rights and the Kid limit (`internal/accounts/signin.go:341`). It does not answer the scopes of the key.

A browser session must prove the password again before risky routes. An API key is never asked (`internal/accounts/assurance.go`, `needsRecentLocal` returns false for `api_key`). So a key with `admin` can delete a person or restore a backup with no further question.

### Key groups

`internal/ai/mcpkeys/groups.go` sorts each route into `see`, `add`, `control`, `settings`, `delete`, `admin`, `approve` or `plugins`. A list of fixed overrides wins, then path rules. `internal/ai/mcpkeys/testdata/route-groups.txt` holds one line per route, 919 lines. A test keeps it equal to the code.

- The server applies these groups to AI keys (`mcp`) only (`middleware.go` and `keys.go`, `MCPGroups`). For a normal API key they change nothing.
- A GET under `/api/v1/settings` is in `settings`. A GET under an admin prefix, such as `/api/v1/users`, `/api/v1/parts` or `/api/v1/plugins`, is in `admin`.
- `PUT /api/v1/settings/search` is in `control`, not in `settings`, because of the path rule for `/search`.
- `route-groups.txt` is test data. The server does not publish it.

### The AI plugin (held back)

HolyArrs has its own AI connection at `/api/v1/mcp` with tools in `internal/ai/`. It needs an `mcp` key, which reaches nothing else. It allows 60 reads a minute and 5 actions an hour per key, and each action waits for a yes in the browser (`internal/ai/limits.go`, `approvals.go`). It offers a small set of tools. It cannot do everything, so the program does not use it. A key can never approve an AI action (`internal/ai/approvals.go`, `browserOnly`).

---

## 3. HOW THE API ANSWERS

| Topic | Fact | Source |
|---|---|---|
| Errors | `{"error": "text"}`, sometimes with `code` | `internal/core/webserver/respond.go` |
| 401 | `API key not accepted` | `middleware.go` |
| 403 | Wrong scope (the text names the scope), missing right, or `reauth` | `internal/accounts/scopes.go`, `Gate` |
| 409 | `this part is off`, safe mode, or a conflict | `GET /api/v1/parts` description |
| 429 | Too many lookups, or the weekly limit of requests with `retry_at` | `internal/discover/details.go:43`, `internal/requests/routes_asks.go:89` |
| Body size | 1 MiB, 413 above it | `cmd/holyarrs/httpguard.go` |
| Slow jobs | 202 with `job_id` or `job_ids` | for example `internal/library/routes_organise.go:88` |
| Job state | `queued`, `running`, `done`, `failed`, `cancelled` | `internal/core/jobs/records.go:22` |
| Reading a job | Needs `manage_library` | `internal/accounts/scopes.go:414` |
| Two steps | 202 with `confirm`, send the same request again within 60 seconds | `internal/core/webserver/confirm.go` |
| Two steps used by | app restart, safe mode, shut down, part off, part restart | `openapi.json`, `ConfirmInput` |
| Built in preview | title delete, many titles delete and title move take `apply`, false by default | `openapi.json` |
| Preview by hash | rename and Tidy my folders: read the preview, send its hash | `openapi.json` |
| Long lists | `limit` and `offset` with `total`, or `limit` only, or `page`, or none | `openapi.json` |

`GET /api/v1/titles` has no paging. It answers every visible title, with `brief=1` in a short form.

---

## 4. THE JOBS OF A PERSON

Counts are routes reachable with a key, per area, from `route-groups.txt`.

| Area (modules) | Reachable | Jobs a person has |
|---|---|---|
| Find (`search`, `library`, `explore`, `discover`, `people`, `metadata`, `collections`, `wiki`, `trailer`) | 79 | Look for a title, read details, see what is new, see missing movies of a series |
| Library (`titles`, `shows`, `artists`, `albums`, `episodes`, `library-folders`, `storage-groups`, `rename`, `manual-import`, `files`, `holding`) | 99 | Add, change, match, move, delete, rename, tidy, restore deleted files |
| Getting files (`downloads`, `downloaders`, `releases`, `release-files`, `sources`, `bridges`, `needs-decision`, `held`, `turned-down`, `pick-rules`, `own-traits`, `followed-groups`) | 115 | Watch the queue, pause, resume, remove, choose a release, set up Sources and download apps |
| Requests (`asks`, `ask-limits`, `asked-by`, `reports`, `never-add`, `outside-lists`) | 25 | Ask, approve, turn down, report a problem, follow lists from outside |
| Subtitles (`subtitles`, `subtitle-sites`) | 15 | Find missing subtitles, search, fix timing, set up sites |
| Watching and me (`calendar`, `home`, `hidden`, `my`, `account`, `messages`) | 48 | What airs, what I watched, my messages, my language, theme and outside sign-ins |
| Media servers (`media-servers`) | 9 | Add and test Plex, Jellyfin, Emby, pick libraries |
| Settings (`settings`) | 87 | Every setting page |
| Running the app (`app`, `system`, `health`, `logs`, `support`, `storage`, `parts`, `stages`, `links`, `schedules`, `jobs`, `events`, `backups`) | 44 | Health, history, logs, backups, updates, restart, part switches |
| People and plugins (`users`, `auth`, `plugins`, `plugin-pages`, `migrate`, `data-packs`) | 100 | Invite and change people, keys, plugins, move in from an old app |

Together that is 621. The other 44 are alerts, art, music pages, themes, languages, public files, tags, lists of running searches and imports, `openapi.json` and the four health probes. They work through the general command.

---

## 5. WHAT A KEY CANNOT DO

| Class | Routes | What | Source |
|---|---|---|---|
| `closed:arr` | 136 | The old app API under `/sonarr/`, `/radarr/`, `/lidarr/`. Only its own keys | `middleware.go`, `ArrSide` |
| `closed:browser` | 39 | Needs a signed-in browser | handlers below |
| `closed:plugin` | 37 | `/api/v1/plugin-hooks/*`, a plugin token only | `internal/accounts/scopes.go` |
| `closed:signin` | 25 | Sign in, invites, first run, owner reset, cookie hand-off | `middleware.go`, `public` |
| `closed:ai` | 10 | `/mcp`, `/api/v1/mcp`, `/oauth/*`, `/.well-known/*` | `scope_routes.go` |
| `closed:page` | 7 | The web app, the live stream and plugin page files | `middleware.go` |

`closed:browser` in words: the key kit (`internal/backups/key_kit.go:99`), the own calendar link (`internal/accounts/calendar_link.go:40`), turning on two-factor sign-in (`two_factor.go:261`), the own password (`users.go:496`), signing out other devices (`sessions.go:148`), AI approvals (`internal/ai/approvals.go:64`), allowing an AI app (`ai_signin.go:477`), plugin links (`plugin_links.go:218`), app sign-ins (`app_tokens.go:88`), first run steps (`setup_account.go:18`, `assurance.go:260`), password proof (`assurance.go:178`), the owner's Plex server list (`plex_servers.go:32`), playback monitoring (`internal/mediaservers/routes_playback.go`), single sign-on setup and every link of an outside sign-in (`sso.go:214`, `sso_settings.go:182`, `media_link.go:340`, `plex_tokens.go:271`), changing an AI key (`keys_edit.go:25`) and playing a plugin stream (`internal/plugins/hooks/routes.go:459`).

Some reachable routes refuse single fields: allowed host names and trusted proxies (`outside_settings.go:303`, `trusted_proxies.go:111`), and a saved old app key or the Plex sign-in in a move (`internal/migrate/seerr_arrs.go:76`, `key_lookup.go:352`). Making or removing a key with a key works only for the owner and admins (`keys.go`, `canManageKeys`).

These classes come from reading the handlers. They were not tested against a running server. The build phase `004-route-places-check` turns them into a list that a test reads.

---

## 6. DESIGN

### Language

Go, standard library only, built into one file per system. A Mac and a NAS need nothing installed to run it. Python would be easier to read, but a NAS does not always have Python, and the NAS model is not known. A shell script cannot read JSON without extra tools. The fork already needs Go (`fork/holyarrs/go.mod`, `go 1.27.5`).

- Source: `fork/holyarrs-cli/`, its own module. The HolyArrs tree is not touched.
- Built files: `fork/holyarrs-cli/dist/holyarrs-cli-<os>-<arch>` for darwin and linux, arm64 and amd64, with `CGO_ENABLED=0`.

### Servers and keys

- Settings folder: `$HOLYARRS_CLI_CONFIG`, else `~/.config/holyarrs-cli/`, mode 0700. `servers.json` holds names, addresses and where each key is. It never holds a key.
- `server add <name> <url>` reads the key from a hidden prompt or from standard input. A key as an argument is refused.
- On macOS the key goes into the keychain through `security -i`, so it stands on standard input and not on a command line. Elsewhere it goes into `keys/<name>` with mode 0600. A file that others can read is refused.
- `--server <name>` or `HOLYARRS_CLI_SERVER` picks one. Else the default.
- The program follows no redirect, so the key never travels to another host. It warns when the address is plain `http` and not a home address.

### Learning the routes

The program reads `GET /api/v1/openapi.json`, keeps a copy per server for one hour and reads it again when a route is missing. A route that a newer release or our fork adds works through the general command with no new code. Summary, scope, right and part come from the same file.

### Commands

| Command | Does |
|---|---|
| `server add\|list\|use\|remove` | Servers and keys |
| `status` | Who the key is, rights, Kid limit, version and health |
| `routes [words]`, `route <METHOD> <path>` | Search and read the routes of this server |
| `api <METHOD> <path>` | The general command: `-q name=value`, `--body`, `--body-file`, `--upload`, `--out` |
| `find`, `library`, `title`, `add`, `ask`, `asks`, `search-now`, `delete` | Everyday library work |
| `downloads`, `calendar`, `history`, `watched`, `messages`, `jobs`, `health` | Everyday activity |
| `watched mark`, `upnext`, `lists`, `rate` | After our features are built |

Global flags: `--server`, `--json`, `--limit`, `--all`, `--wait`, `--timeout`, `--dry-run`, `--yes <plan>`, `--reveal-to <file>`.

### Care, plan and yes

| Group | What the program does |
|---|---|
| `see` | Runs at once |
| `add`, `control` | Runs at once. The skill runs it only when the person asked for that thing |
| `delete`, `settings`, `approve`, `plugins`, `admin` | Sends nothing that changes anything. It prints a plan with a plan id and ends with exit 10. The same command with `--yes <id>` runs it |
| A write in a module the program does not know | Treated like the last row |

- The plan id covers the server, method, path, query, body and the server preview. It works once and for ten minutes. A changed preview gives a new plan.
- Where HolyArrs has a preview, the plan shows it (section 3).
- A two step confirm is done by the program after the yes.
- `--dry-run` shows what would be sent, for every command, and sends no change.
- An AI could pass `--yes` by itself. The program cannot stop that. The skill says the yes comes from the person, and the scope of the key is the hard limit.

### Output, lists, jobs and exit codes

- People get short tables, 20 rows by default, with a line that says how many are left out. `--json` gives the answer of the server.
- `--limit` uses the route's own `limit`. `--all` pages with `offset` and `total`, up to 10,000 rows.
- `--wait` reads `GET /api/v1/jobs/{id}` until the job ends, default 10 minutes. A person who may not read jobs is told the job was queued.
- Values of fields named `key`, `token`, `secret`, `password`, `backup_codes`, `apikey` or `api_key`, and every text that starts with `hak_`, print as `(hidden)`. `--reveal-to <file>` writes the full answer to a new file with mode 0600.
- A body with a secret field is taken from a file or standard input, never from the command line.

| Exit | Meaning |
|---|---|
| 0 | Done |
| 1 | The server or a job failed |
| 2 | Wrong use of the program |
| 3 | Key refused (401) |
| 4 | Not allowed (403), or closed for keys |
| 5 | Not found, or this server has no such route |
| 6 | Conflict: part off, safe mode, stale plan on the server (409) |
| 7 | Too many tries (429) |
| 8 | Server not reached |
| 9 | Job still running at the time limit |
| 10 | A yes is needed. The plan was printed |

### Tests

Go tests run the program against a stand-in server in `standin_test.go` (`net/http/httptest`). It serves a small invented `openapi.json` and records each request, so a test can prove that a plan sent no change. One test reads `route-groups.txt` and `openapi.json` of `fork/holyarrs` and compares all 919 lines.

### The skill

`fork/sk-cli--holyarrs/`, linked at `.skilled/skills/local-sk-cli--holyarrs`, in the form of `ref/transcriber-cli/` and `ref/transcriber-commands/`: `SKILL.md`, `ROUTER.md`, `references/`, `feature-catalog/`, `manual-testing-playbook/` and `commands/`. The `name` inside `SKILL.md` is `sk-cli-holyarrs`, as decision 13 does for the code skill. Server, container and VPN work stay with the skill for the NAS. That skill is not in this repository.

### Staying right

- New release: run `fork/repin.sh`, then `bash fork/holyarrs-cli/check-release.sh`. It runs the tests. A changed group fails with the route named. A new module fails until `route-places.txt` says where it belongs. A changed API version is printed.
- Fork features 004 to 013: their routes appear in `openapi.json` and work through `api` at once. Decision 86 makes each of them add a line to `route-groups.txt`, and `groups.go` overrides. The same test then asks for the override in the program. Until then the program is more careful, not less: an unknown write under `/api/v1/my` counts as `settings`.
- A feature that wants a short command adds it with its help, catalog entry and playbook scenario. Phase `009-fork-feature-commands` does this for watched marks, Up next, lists and scores.

---

## 7. BUILD PHASES

| Phase | Outcome | Needs |
|---|---|---|
| `002-connect-and-read` | Add a server, see status, learn and call every read route. Works on a released HolyArrs | `001/scaffold-surface-detection` |
| `003-care-and-writes` | Every other method with groups, plan and yes, dry run, jobs, long lists, hidden secrets | 002 |
| `004-route-places-check` | Every route has a place, closed routes say why, one command after a release | 003 |
| `005-everyday-library` | Find, add, ask, approve, search now, delete | 004 |
| `006-everyday-activity` | Downloads, calendar, history, watched, messages, jobs, health | 004 |
| `007-skill-and-commands` | The skill and the slash commands | 005, 006 |
| `008-catalog-and-playbook` | Feature catalog and hand test playbook | 007 |
| `009-fork-feature-commands` | Short commands for our own features | 008 and features 004, 006, 007, 010 |

---

## 8. OPEN QUESTIONS

- Reading a setting or the list of people is in `settings` or `admin`, so it needs a yes, as decision 116 says. Should a plain GET in these groups run at once? Kept: it needs a yes.
- Which NAS is it? The design does not depend on it, as long as it is Linux on amd64 or arm64.

---

## 9. NOT CHECKED

- No running server was used. No route was called.
- The closed classes come from reading handlers. A handler may check more than the lines found.
- The request and answer bodies of most of the 766 `openapi.json` operations were not read.
- The keychain commands were not run.
- The skill for the NAS was not seen.

## Corrections after review
- Every plain read runs at once, also in the groups `settings` and `admin` (shared decision 129). Watched marks, Up next, lists and scores get their commands in the feature topics, not in `009-fork-feature-commands` (shared decision 122).
