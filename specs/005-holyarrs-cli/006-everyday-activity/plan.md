---
title: "Implementation Plan: Phase 6: everyday-activity"
description: "Add the activity commands for downloads, calendar, history, watched, messages, jobs and health through the same client and gate."
trigger_phrases:
  - "everyday activity plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: everyday-activity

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
Each command reads one or two routes and prints a small table. The only risky actions are removing a download and running the health checks.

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
- **`cmd_history.go`**: Holds `history` and `watched`.
- **`cmd_downloads.go`**: Uses `can_act` of each row and says when a download cannot be changed.

### Data Flow
Command, route row, gate, client, table.

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### Commands

| Command | Route | Group |
|---|---|---|
| `downloads` | `GET /api/v1/downloads/view` | see |
| `downloads pause\\|resume <id>` | `POST /api/v1/downloads/{id}/pause`, `.../resume` | control |
| `downloads pause\\|resume all` | `POST /api/v1/downloads/pause-all`, `/resume-all` | control |
| `downloads remove <id>` | `POST /api/v1/downloads/{id}/remove` | delete |
| `calendar` | `GET /api/v1/calendar` | see |
| `history` | `GET /api/v1/events` | see |
| `watched` | `GET /api/v1/my/watched`, `GET /api/v1/titles` | see |
| `messages`, `messages read` | `GET /api/v1/messages`, `POST /api/v1/messages/read` | see |
| `jobs` | `GET /api/v1/jobs`, `/jobs/active`, `/jobs/{id}` | see |
| `health`, `health --disks` | `GET /api/v1/health/checks`, `/health/disks` | see |
| `health run` | `POST /api/v1/health/checks/run` | settings |

### English texts and states

| State | Text |
|---|---|
| Queue empty | Nothing is downloading. |
| Paused | Paused <name>. |
| Not changeable | HolyArrs may not change this download. |
| No dates | Nothing airs between <from> and <to>. |
| No history | No history entries match. |
| History off | Watch history is off on this server. |
| Not linked | No Plex, Jellyfin or Emby account is linked to you. |
| No messages | No messages. |
| Marked | Marked all messages read. |
| No jobs | No jobs are running or waiting. |
| Healthy | All health checks are fine. |
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Implementation adds one command file at a time with its test. Verification runs all tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- Manual: `downloads`, `calendar`, `history` and `health` on a test server.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase `004-route-places-check`.
- Phase `005-everyday-library` for the shared title name lookup.
- Only routes of the released HolyArrs.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a command shows wrong data or changes without the person asking. Revert the commit of this phase with `git revert --no-edit <commit>`. The same jobs still work through `api`.
<!-- /ANCHOR:rollback -->

---
