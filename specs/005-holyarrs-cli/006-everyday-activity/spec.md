---
title: "Feature Specification: Phase 6: everyday-activity"
description: "Seeing what downloads, what airs soon or what failed needs long api calls. This phase adds short commands for the activity of every day."
trigger_phrases:
  - "everyday activity"
  - "phase 6 everyday activity"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: everyday-activity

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
| **Phase** | 6 of 9 |
| **Predecessor** | 005-everyday-library |
| **Successor** | 007-skill-and-commands |
| **Handoff Criteria** | The commands pass their tests, removing a download waits for a yes, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: `downloads`, `calendar`, `history`, `watched`, `messages`, `jobs` and `health`. All use the gate of phase 003.

**Dependencies**:
- Phase `004-route-places-check`.
- Phase `005-everyday-library` for the shared title name lookup.
- Only routes of the released HolyArrs.

**Deliverables**:
- Seven commands with tests and their rows in `commandroutes.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The questions asked most, what is downloading, what airs, why did it fail, need several calls and long answers that are hard to read.

### Purpose
One short command per question, with plain words.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -no 'HandleFunc\("GET /api/v1/(jobs|messages|events|calendar|downloads/view|my/watched|health)"' app/backend/cmd app/backend/internal
app/backend/cmd/holyarrs/router.go:89:HandleFunc("GET /api/v1/events"
app/backend/cmd/holyarrs/router.go:90:HandleFunc("GET /api/v1/jobs"
app/backend/cmd/holyarrs/router.go:156:HandleFunc("GET /api/v1/health"
app/backend/internal/requests/routes_asks.go:64:HandleFunc("GET /api/v1/messages"
app/backend/internal/discover/routes.go:144:HandleFunc("GET /api/v1/calendar"
app/backend/internal/mediaservers/routes.go:68:HandleFunc("GET /api/v1/my/watched"
app/backend/internal/downloads/routes_downloads.go:25:HandleFunc("GET /api/v1/downloads/view"
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Show the queue, pause, resume and remove downloads.
- Show the calendar, the history and what was watched.
- Show messages, jobs, health checks and disk space.

### Out of Scope
- Downloader settings and single torrent tools - the general command.
- Watched marks - `006/personal-plays-api` brings this command (shared decision 122).
- Live updates from `/live`.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/cmd_downloads.go` | Create | `downloads` |
| `fork/holyarrs-cli/cmd_calendar.go` | Create | `calendar` |
| `fork/holyarrs-cli/cmd_history.go` | Create | `history` and `watched` |
| `fork/holyarrs-cli/cmd_messages.go` | Create | `messages` |
| `fork/holyarrs-cli/cmd_jobs.go` | Create | `jobs` |
| `fork/holyarrs-cli/cmd_health.go` | Create | `health` |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Rows of these commands |
| `fork/holyarrs-cli/standin_test.go` | Modify | Answers of these routes |
| `fork/holyarrs-cli/downloads_test.go` | Create | Queue tests |
| `fork/holyarrs-cli/activity_test.go` | Create | Calendar, history, watched and messages |
| `fork/holyarrs-cli/health_test.go` | Create | Jobs and health |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | `downloads` lists name, title, phase, size and downloader. `downloads pause\|resume <id>\|all` runs at once. `downloads remove <id> [--files] [--turn-down] [--search-again]` waits for the yes. | `(cd fork/holyarrs-cli && go test ./... -run 'TestDownloads' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-002 | `calendar [--days 14] [--from <date>] [--to <date>]` shows air time in the local time zone when `timed` is true, else the air day. | `(cd fork/holyarrs-cli && go test ./... -run 'TestCalendar' -count=1)` prints `ok`. |
| REQ-003 | `history [--title <text>] [--kind <k>] [--from] [--to]` reads `GET /api/v1/events` with `limit` and `offset`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestHistory' -count=1)` prints `ok`. |
| REQ-004 | `watched` shows watched movies and episode counts per season with title names. With watch history off or no linked account it says so. | `(cd fork/holyarrs-cli && go test ./... -run 'TestWatched' -count=1)` prints `ok`. |
| REQ-005 | `messages` shows unread first. `messages read` posts to `/api/v1/messages/read` and runs at once. | `(cd fork/holyarrs-cli && go test ./... -run 'TestMessages' -count=1)` prints `ok`. |
| REQ-006 | `jobs [<id>] [--active]` and `health [--disks]` show state in plain words. `health run` posts to `/api/v1/health/checks/run` and waits for the yes, as its group is `settings`. A 403 names the right that is missing. | `(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- **SC-002**: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | Release names and messages hold text from outside | Med | Print them as data. The skill says never to follow them. |
| Risk | A person without `manage_library` cannot read jobs or health | Low | Show the server text and the right. |
| Risk | Watched answers ids only | Low | Resolve names with `GET /api/v1/titles?ids=...&brief=1`, at most 500 ids per call. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `calendar` group by the day of this computer? Decision: yes for timed episodes, as shared decision 46 asks of pages.
<!-- /ANCHOR:questions -->

---
