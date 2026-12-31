---
title: "Implementation Plan: Phase 5: everyday-library"
description: "Add eight short commands for finding, adding, asking, deciding, searching and deleting, all through the gate of the care phase."
trigger_phrases:
  - "everyday library plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: everyday-library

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
Each command builds one request and passes it to `care.go`. Ids come from lookup results, never from a guess.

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
- [ ] `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin commands over one client and one gate.

### Key Components
- **`cmd_add.go`**: Looks a name up, prints choices or posts one id.
- **`cmd_delete.go`**: Always shows the server's `RemovePlan` first.

### Data Flow
Command, route row, gate, client, table.

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### Commands

| Command | Route | Group |
|---|---|---|
| `find <words> [--kind]` | `GET /api/v1/library/search`, `GET /api/v1/search` | see |
| `library [movies\\|shows\\|artists]` | `GET /api/v1/titles` | see |
| `title <id>` | `GET /api/v1/titles/{id}` | see |
| `add movie <id\\|name> [--folder <id>] [--pick-rules <id>] [--search\\|--no-search] [--keep-up]` | `GET /api/v1/titles/lookup`, `POST /api/v1/titles` | add |
| `add show <id\\|name> [--seasons <v>] [--new-seasons <v>]` | `GET /api/v1/shows/lookup`, `POST /api/v1/shows` | add |
| `add artist <mbid\\|name>` | `GET /api/v1/artists/lookup`, `POST /api/v1/artists` | add |
| `ask movie\\|show\\|artist <id> [--seasons]` | `POST /api/v1/asks` | add |
| `asks [--state <s>] [--mine]` | `GET /api/v1/asks` | see |
| `asks approve <id>`, `asks turn-down <id> [--note]` | `POST /api/v1/asks/{id}/approve`, `.../turn-down` | approve |
| `search-now <id> [--season <n>]` | `POST /api/v1/titles/{id}/search` | control |
| `delete <id> [--files] [--never-add] [--season <n>]` | `POST /api/v1/titles/{id}/delete` | delete |

### English texts and states

| State | Text |
|---|---|
| Choices | More than one match. Run one of: add movie tmdb:<id>  <name> (<year>) |
| No match | Nothing found for <words>. |
| Already there | <name> is already in the Library (title <id>). |
| Added | Added <name> (title <id>). |
| Asked | Asked for <name>. |
| Joined | Someone asked for this already. You are added. |
| Weekly limit | Your weekly limit is reached. Try again after <retry_at>. |
| Approved | Approved request <id>. |
| Turned down | Turned down request <id>. |
| Nothing waiting | No requests are waiting. |
| Searching | Searching for <name>. |
| Delete plan | This would delete <name>: <files> files, <held> into the holding folder for <holding_days> days. |
| Deleted | Deleted <name>. |
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup reads the body schemas of the add routes. Implementation adds one command file at a time with its test. Verification runs all tests and a walk on a test server.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- Manual: find a movie, add it, `search-now` with `--wait`, then `delete` with plan and yes on a test server.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase `004-route-places-check`, which holds `commandroutes.go`.
- Only routes of the released HolyArrs.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a command changes the wrong title or skips the plan. Revert the commit of this phase with `git revert --no-edit <commit>`. The same jobs still work through `api`.
<!-- /ANCHOR:rollback -->

---
