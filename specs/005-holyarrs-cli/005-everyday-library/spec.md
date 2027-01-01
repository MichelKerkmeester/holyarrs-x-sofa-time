---
title: "Feature Specification: Phase 5: everyday-library"
description: "Adding, asking for or deleting a title needs long api calls with ids and bodies. This phase adds short commands for the library work of every day, with the same groups and yes rules."
trigger_phrases:
  - "everyday library"
  - "phase 5 everyday library"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: everyday-library

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 9 |
| **Predecessor** | 004-route-places-check |
| **Successor** | 006-everyday-activity |
| **Handoff Criteria** | The commands pass their tests against the stand-in server, deletes and approvals wait for a yes, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: `find`, `library`, `title`, `add`, `ask`, `asks`, `search-now` and `delete`. All use the gate of phase 003.

**Dependencies**:
- Phase `004-route-places-check`, which holds `commandroutes.go`.
- Only routes of the released HolyArrs.

**Deliverables**:
- Eight commands with tests and their rows in `commandroutes.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
An AI would have to read the route list and build a body for each daily job. That costs time and invites mistakes, such as a delete without the preview.

### Purpose
One short command per daily library job, safe by default.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -n '^\s"POST /api/v1/(titles|shows|asks|titles/\{id\}/search|titles/\{id\}/delete)":' app/backend/internal/accounts/scopes.go
297:	"POST /api/v1/asks":                      webserver.PermAsk,
381:	"POST /api/v1/titles":           webserver.PermManageLibrary,
385:	"POST /api/v1/shows":                                  webserver.PermManageLibrary,
421:	"POST /api/v1/titles/{id}/delete":      webserver.PermManageLibrary,
442:	"POST /api/v1/titles/{id}/search":             webserver.PermManageLibrary,
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Search the Library and in plain words, list the Library and show one title.
- Add a movie, show or artist, or ask for one, after picking from lookup results.
- List, approve and turn down requests.
- Search now and delete with the server's plan.

### Out of Scope
- Downloads, calendar and history - phase `006-everyday-activity`.
- Rename, tidy, match and settings - the general command.
- Watched marks and lists - the feature topics bring these commands (shared decision 122).

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/cmd_find.go` | Create | `find` |
| `fork/holyarrs-cli/cmd_library.go` | Create | `library` and `title` |
| `fork/holyarrs-cli/cmd_add.go` | Create | `add` and `ask` |
| `fork/holyarrs-cli/cmd_asks.go` | Create | `asks`, `asks approve`, `asks turn-down` |
| `fork/holyarrs-cli/cmd_search.go` | Create | `search-now` |
| `fork/holyarrs-cli/cmd_delete.go` | Create | `delete` |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Rows of these commands |
| `fork/holyarrs-cli/standin_test.go` | Modify | Lookup, add, ask, approve and delete answers |
| `fork/holyarrs-cli/library_test.go` | Create | Find, library and title |
| `fork/holyarrs-cli/add_test.go` | Create | Add, ask and pick |
| `fork/holyarrs-cli/asks_delete_test.go` | Create | Requests, search and delete |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | `add movie\|show\|artist <tmdb:id\|mbid:id>` posts to `/api/v1/titles`, `/api/v1/shows` or `/api/v1/artists`. A name instead of an id looks it up and lists up to 10 choices with their ids, sends nothing and ends with exit 2. | `(cd fork/holyarrs-cli && go test ./... -run 'TestAdd' -count=1)` prints `ok`. |
| REQ-002 | `delete <title id>` reads the plan of `POST /api/v1/titles/{id}/delete` with `apply` false, prints it and ends with exit 10. With the yes it sends `apply` true. `--files`, `--never-add` and `--season <n>` set `delete_files`, `never_add` and `season`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestDelete' -count=1)` prints `ok` and shows no `apply` true before the yes. |
| REQ-003 | `asks approve <id>` and `asks turn-down <id>` are group `approve` and wait for the yes. | `(cd fork/holyarrs-cli && go test ./... -run 'TestAsks' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-004 | `ask movie\|show\|artist <id> [--seasons 1,2]` posts `kind`, `id` and `seasons`. The answer says joined or already asked when the server says so. A 429 shows `retry_at`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestAsk' -count=1)` prints `ok`. |
| REQ-005 | `find <words> [--kind movie\|show\|music\|people]` shows the Library hits of `GET /api/v1/library/search` and, without `--kind`, the titles of `GET /api/v1/search`, each with its id to add. | `(cd fork/holyarrs-cli && go test ./... -run 'TestFind' -count=1)` prints `ok`. |
| REQ-006 | `library [movies\|shows\|artists]` reads `GET /api/v1/titles` with `brief=1`. `title <id>` shows name, year, kind, folder, state and versions. | `(cd fork/holyarrs-cli && go test ./... -run 'TestLibrary' -count=1)` prints `ok`. |
| REQ-007 | `search-now <title id> [--season n] [--wait]` posts to `/api/v1/titles/{id}/search`, group `control`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestSearchNow' -count=1)` prints `ok`. |
| REQ-008 | Every route of these commands is in `commandroutes.go` and passes the place check. | `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- **SC-002**: On a test server a movie can be found, added, searched and deleted with these commands. This step is manual.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | `add` picks the wrong title from a name | Med | Never pick. Show the choices with year and id. |
| Risk | The lookup answers 429 or 503 | Low | Show the server text and `Retry-After`. |
| Risk | The body of an add differs in a newer release | Med | Read the body fields from `openapi.json` in the tests and send only the fields the person set. |
| Dependency | A person without `manage_library` | `add`, `delete` and `search-now` are refused | Say the server text and name `ask` for a title that is not in the Library. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `add` search right away? Decision: the server default holds. `--search` and `--no-search` set `search_on_add`.
<!-- /ANCHOR:questions -->

---
