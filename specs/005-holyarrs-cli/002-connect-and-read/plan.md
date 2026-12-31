---
title: "Implementation Plan: Phase 2: connect-and-read"
description: "Build the module fork/holyarrs-cli with servers, hidden keys, a client without redirects, the route list of the server and read calls, proven with a stand-in server."
trigger_phrases:
  - "connect and read plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: connect-and-read

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 standard library only, `CGO_ENABLED=0` |
| **Framework** | None. Own module `holyarrs-cli` in `fork/holyarrs-cli/` |
| **Storage** | The settings folder of section Servers and keys |
| **Testing** | go test with `net/http/httptest` as the stand-in server |

### Overview
A new Go module in `fork/holyarrs-cli/` builds one file per system. It talks only to the HTTP API with `X-Api-Key`. A stand-in server in the tests proves every behaviour without a real HolyArrs.

### Upstream Edits and Newer Release Conflicts

No file of HolyArrs is changed. All new files stand in `fork/`, a folder that HolyArrs does not have (shared decision 139). A move to a newer release with `fork/repin.sh` cannot conflict with them.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok`
- [ ] `bash fork/holyarrs-cli/build.sh` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One small command line program.

### Key Components
- **`client.go`**: One `do(method, path, query, body)` call. All commands use it.
- **`spec.go`**: Holds the routes of the server: pattern, summary, description, permission, scope, part, parameters, body schema. Matches a real path to a `{}` pattern, literal segments first.
- **`output.go`**: The only place that writes answers, so hiding secrets happens once.
- **`key.go`**: The only place that reads or writes a key.

### Data Flow
Arguments pick a server. `key.go` reads its key. `spec.go` loads the route list from the cache or the server. The command calls `client.go` and `output.go` prints the answer.

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### Servers and keys

Settings folder: `$HOLYARRS_CLI_CONFIG`, else `~/.config/holyarrs-cli/`, mode 0700. `servers.json` (0600) is `{"default": "home", "servers": {"home": {"url": "http://nas:8787", "key": "keychain"}}}`. `key` is `keychain` or a file path. The route cache is `cache/<name>.json`. `--server <name>` or `HOLYARRS_CLI_SERVER` picks a server. The address may hold a URL base such as `/holyarrs`.

### Commands

| Command | Route | Notes |
|---|---|---|
| `server add <name> <url> [--key-file <path>] [--replace]` | `GET /ping`, `GET /api/v1/auth/me` | First server becomes the default |
| `server list` | none | Name, address, default, where the key is |
| `server use <name>`, `server remove <name>` | none | Remove also deletes the stored key and cache |
| `status` | `GET /api/v1/auth/me`, `GET /api/v1/health`, `GET /api/v1/health/checks`, `GET /api/v1/openapi.json` | Health needs `manage_library` |
| `routes [words]`, `route <METHOD> <path>` | `GET /api/v1/openapi.json` | Cache one hour, `--refresh` reads again |
| `api GET <path> [-q k=v] [--out <file>]` | the given route | Binary answers need `--out` |

### English texts and states

| State | Text | Exit |
|---|---|---|
| Not yet | This needs phase 003: only reads with scope read work now. | 2 |
| Added | Added server <name> at <url>. The key is in the keychain. | 0 |
| Prompt | Paste the API key (it stays hidden): | 0 |
| Key on command line | A key never goes on the command line. Remove this key in My account and run server add. | 2 |
| Name taken | A server named <name> exists. Add --replace to change it. | 2 |
| No server | No server is set up. Run: holyarrs-cli server add <name> <address> | 2 |
| 401 | The server did not accept the key. | 3 |
| 403 | The server's own text, for example: this API key's scope does not cover this route | 4 |
| 404 or unknown route | This server has no such route. Try: holyarrs-cli routes <words> | 5 |
| 409 | The server's own text, for example: this part is off | 6 |
| 429 | Too many tries. Wait <Retry-After> seconds. | 7 |
| Not reached | Cannot reach <url>: <reason> | 8 |
| Redirect | The server points to <location>. Add the server with that address. | 8 |
| Plain http | Warning: <url> is plain http. The key travels without encryption. | 0 |
| Open key file | Others can read <path>. Run: chmod 600 <path> | 2 |
| Empty answer list | Nothing found. | 0 |
| Waiting | No spinner. A call gives up after 60 seconds. | 8 |

### Output

Tables have a head row and at most 20 rows, then `Showing 20 of <n>.` With `--json` the answer of the server is printed with secret fields replaced by `(hidden)`. With `--json`, an error is `{"error": "...", "status": 403, "exit": 4}` on standard error.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks `fork/` and Go. Implementation goes from config and key to client, route list, output and commands, with tests beside them. Verification runs vet, tests and the build.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `(cd fork/holyarrs-cli && go vet ./...)` exits 0.
- `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- `fork/holyarrs-cli/` is a Go module of its own, so `go test ./...` at the root of the repository does not take it along. The two commands above test the CLI. HolyArrs is tested at the root as before.
- `go test ./app/backend/tools/structurecheck -run 'TestCommentHygiene' -count=1` exits 0. It reads every tracked `.go` and `.sh` file, ours too. Such a file names no AI tool, and has no date, issue number or em dash in a comment (shared decision 139).
- Manual: a test HolyArrs, a key with scope `read`, `server add`, `status`, `routes calendar`, `api GET /api/v1/calendar`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` sets up `fork/` as a plain folder of the repository with its own ignore rules (shared decision 139).
- `specs/004-holyarrs-git-skill/006-playbook-and-final-pass`: every phase of this topic commits with that git skill (shared decision 121).
- A released HolyArrs 1.4.26. No fork feature is needed.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a command prints or passes a key. Revert the commit of this phase with `git revert --no-edit <commit>`. Then run `holyarrs-cli server remove <name>` for each server and remove the key in My account.
<!-- /ANCHOR:rollback -->

---
