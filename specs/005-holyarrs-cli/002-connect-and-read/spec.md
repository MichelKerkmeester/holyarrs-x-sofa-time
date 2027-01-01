---
title: "Feature Specification: Phase 2: connect-and-read"
description: "Nothing on the command line can talk to HolyArrs with an API key. This phase builds holyarrs-cli so far that it adds a server, keeps the key safe, learns the routes and reads any of them, on the released HolyArrs."
trigger_phrases:
  - "connect and read"
  - "phase 2 connect and read"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: connect-and-read

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 9 |
| **Predecessor** | 001-research-holyarrs-cli |
| **Successor** | 003-care-and-writes |
| **Handoff Criteria** | `holyarrs-cli status`, `routes`, `route` and `api GET` work against the stand-in server, no key appears in any output, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: The program skeleton, servers and keys, the HTTP client, the route list of the server, output and exit codes, and only read calls (methods `GET` and `HEAD` with scope `read`, `health_read` or `calendar_read`). No write, no plan, no skill.

**Dependencies**:
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` sets up `fork/` as a plain folder of the repository with its own ignore rules (shared decision 139).
- `specs/004-holyarrs-git-skill/006-playbook-and-final-pass`, because the git skill comes before the CLI and every later phase commits with it (shared decision 121).
- A released HolyArrs 1.4.26. No fork feature is needed.

**Deliverables**:
- The module `fork/holyarrs-cli/` with `server`, `status`, `routes`, `route` and `api GET`.
- A stand-in server test file and tests for keys, client, routes and output.
- `build.sh` for four built files.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs can only be used through its web app, its phone apps and the held back AI connection, which allows 60 reads a minute and a few tools. An AI that helps its person has no safe way to read HolyArrs with a key.

### Purpose
Give the person and the AI one program that reads everything the key may read, without the key ever showing.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls fork/holyarrs-cli
ls: fork/holyarrs-cli: No such file or directory
rg -n 'HandleFunc\("GET /(api/v1/openapi.json|ping)"' app/backend/cmd/holyarrs/router.go
155:	m.HandleFunc("GET /api/v1/openapi.json", a.openapi)
160:	m.HandleFunc("GET /ping", ping)
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add, list, pick and remove servers, with the key in the macOS keychain or a file with mode 0600.
- Read `GET /api/v1/openapi.json` and cache it per server for one hour.
- List and describe routes, and call any read route.
- Print tables for people and the server answer with `--json`, with secret fields hidden.
- End with the exit codes of the research.

### Out of Scope
- Writes, plan, yes, dry run, jobs - phase `003-care-and-writes`.
- Everyday commands - phases `005-everyday-library` and `006-everyday-activity`.
- The AI connection `/api/v1/mcp` - it needs another key and is held back.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/go.mod` | Create | Module `holyarrs-cli`, `go 1.27.5`, no requirements |
| `fork/holyarrs-cli/.gitignore` | Create | Ignores `dist/` |
| `fork/holyarrs-cli/build.sh` | Create | Builds `dist/holyarrs-cli-<os>-<arch>` for darwin and linux on arm64 and amd64 |
| `fork/holyarrs-cli/main.go` | Create | Arguments, global flags, command table, help, key on command line refused |
| `fork/holyarrs-cli/exit.go` | Create | Exit codes 0 to 10 and the one error printer |
| `fork/holyarrs-cli/config.go` | Create | Settings folder and `servers.json` |
| `fork/holyarrs-cli/key.go` | Create | Keychain through `security`, key file, hidden prompt |
| `fork/holyarrs-cli/client.go` | Create | HTTP with `X-Api-Key`, no redirects, time limits, status to exit code |
| `fork/holyarrs-cli/spec.go` | Create | Fetch, cache and match `openapi.json` |
| `fork/holyarrs-cli/output.go` | Create | Tables, `--json`, hidden secret fields, `--out` for files |
| `fork/holyarrs-cli/cmd_server.go` | Create | `server add\|list\|use\|remove` |
| `fork/holyarrs-cli/cmd_status.go` | Create | `status` |
| `fork/holyarrs-cli/cmd_routes.go` | Create | `routes` and `route` |
| `fork/holyarrs-cli/cmd_api.go` | Create | `api GET\|HEAD <path>` |
| `fork/holyarrs-cli/standin_test.go` | Create | Stand-in server with an invented `openapi.json` that records every request |
| `fork/holyarrs-cli/connect_test.go` | Create | Server, key and redirect tests |
| `fork/holyarrs-cli/read_test.go` | Create | Status, routes, api and output tests |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | `server add <name> <url>` reads the key from a hidden prompt, or from standard input when it is not a terminal. It checks `GET /ping`, then `GET /api/v1/auth/me`, then saves. A key that does not start with `hak_` or that the server refuses saves nothing. An existing name needs `--replace`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestServerAdd' -count=1)` prints `ok`. |
| REQ-002 | On macOS the key is written with `security -i` through standard input and read with `security find-generic-password -s holyarrs-cli -a <name> -w`. Elsewhere, or with `--key-file`, it is in `<settings>/keys/<name>` with mode 0600. A key file that group or others can read is refused. | `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyStore' -count=1)` prints `ok`. The test replaces `security` with a script that records its arguments and fails when one holds `hak_`. |
| REQ-003 | Any argument that starts with `hak_` ends with exit 2 and the text of the table below, and nothing is sent. | `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyOnCommandLine' -count=1)` prints `ok`. |
| REQ-004 | The client follows no redirect and never sends the key to another host. | `(cd fork/holyarrs-cli && go test ./... -run 'TestNoRedirect' -count=1)` prints `ok` and shows that the second host got no request. |
| REQ-005 | `api GET <path>` calls any path that the route list of the server holds with scope `read`, `health_read` or `calendar_read`, with `-q name=value` pairs. Other methods and other scopes answer that they come with the next phase, exit 2. A path that is not in the list reads the list once more, then ends with exit 5. | `(cd fork/holyarrs-cli && go test ./... -run 'TestApiGet' -count=1)` prints `ok`. |
| REQ-006 | No output, error or cache file holds the key or the value of a secret field (`key`, `token`, `secret`, `password`, `backup_codes`, `apikey`, `api_key`) or a text that starts with `hak_`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestNoSecretsShown' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-007 | `routes [words]` prints method, path and summary of the routes that match all words. `route <METHOD> <path>` prints summary, description, permission, scope, part, parameters and body fields. | `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`. |
| REQ-008 | `status` shows the server, name, role, rights, Kid limit, version and health. Without `manage_library` it shows the rest and says why health is missing. | `(cd fork/holyarrs-cli && go test ./... -run 'TestStatus' -count=1)` prints `ok`. |
| REQ-009 | `build.sh` makes four files and the darwin one for this Mac runs. | `bash fork/holyarrs-cli/build.sh && ls fork/holyarrs-cli/dist \| wc -l` prints `4`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- **SC-002**: `bash fork/holyarrs-cli/build.sh` exits 0 and makes four files.
- **SC-003**: Against a HolyArrs 1.4.26 test server, `server add`, `status` and `api GET /api/v1/titles -q brief=1` work. This step is manual.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | Go forwards custom headers on a redirect | High | Set `CheckRedirect` to stop, and test it. |
| Risk | The key shows in the process list | High | Never pass it as an argument. Keychain writes go through `security -i`. |
| Risk | A plain `http` address sends the key unencrypted | Med | Print the warning of the table for an address that is not private or local. |
| Dependency | `openapi.json` of the server | Without it no route is known | Say what failed and end with exit 8 or 3. Keep the last good copy for `routes` only. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- May `HOLYARRS_CLI_KEY_FILE` point to a key file for one call? Decision: no. The server entry names the file.
- Should a failed `security` call fall back to a file? Decision: no. The person runs `server add --key-file`.
<!-- /ANCHOR:questions -->

---
