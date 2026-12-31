---
title: "Implementation Plan: Phase 3: care-and-writes"
description: "Port the key group rules, add every method to the general command with plan and yes, dry run, confirm, jobs and paging, proven against the stand-in server and the 920 group lines."
trigger_phrases:
  - "care and writes plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: care-and-writes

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
The group rules are copied from `mcpkeys/groups.go` into `group.go` and checked line by line. Every write goes through one gate in `care.go`, so no command can skip it.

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
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One gate before every write.

### Key Components
- **`group.go`**: Overrides, `adminPrefixes`, `controlPrefixes`, `settingsPrefixes` and `deleteWords`, as in `groups.go`. The overrides of the fork are added here when a feature adds them there. The group comes from the pattern of the matched route and from the real path, and the stricter of the two wins.
- **`care.go`**: The one gate. It decides run, plan or refuse for every call. Everyday commands call it too.
- **`client.go`**: `doBody` is the one function that sends requests. `do` calls it without a body. A 404 of a route that stands in the route list shows the text of the server.
- **`plan.go`**: Stores `plans/<id>.json` with the hash and end time only, never a body. The plan is claimed by a rename before the write is sent. The preview of a move is the result of the job its 202 answer queues.
- **`jobs.go`**: Polls after 1, 2 and then every 5 seconds.

### Data Flow
The command builds a request. The path is validated and decoded first, and a path that reads differently here and on the server is refused with exit 2 before anything is sent. `care.go` asks `group.go`. A read, or a write of a free group, sends at once. Another group reads the preview, prints the plan and stops. The same command with `--yes` checks the id, claims the plan, sends, and only then answers a confirm question and waits for jobs when asked. A 202 confirm question without a yes prints the text of the server, stores and shows a plan, and ends with exit 10.

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### Care table

Every `GET` and `HEAD` runs at once in every group, with secret fields hidden (shared decision 129). The column Runs is about writes.

| Group | Runs | Lines in `route-groups.txt` |
|---|---|---|
| `see` | at once | 299 |
| `add` | at once | 93 |
| `control` | at once | 67 |
| `delete` | plan and yes | 71 |
| `settings` | plan and yes | 179 |
| `approve` | plan and yes | 2 |
| `plugins` | plan and yes | 4 |
| `admin` | plan and yes | 205 |

### Previews, for the plan and for --dry-run

| Call | Preview sent |
|---|---|
| `POST /api/v1/titles/{id}/delete`, `POST /api/v1/titles/delete` | Same route with `apply` false |
| `POST /api/v1/titles/{id}/move` | Same route with `apply` false. The route answers 202 with a new job id, so the preview is the result of that job, read with GET only for at most 30 seconds |
| `POST /api/v1/titles/{id}/rename`, `POST /api/v1/rename` | `GET` of the same path |
| `POST /api/v1/library-folders/{id}/tidy` | `GET` of the same path |
| `POST /api/v1/library-folders/{id}/disk-check` | `GET` of the same path |
| `POST /api/v1/collections/{id}/remove` | `.../remove/preview` |

### English texts and states

| State | Text | Exit |
|---|---|---|
| Plan | Plan: <METHOD> <path> on <server>. Group: <group>. Nothing is changed yet. To run it after the person says yes, add --yes <id>. | 10 |
| Plan of a reveal | Plan: this writes the secrets of <path> to <file>, in group <group>. Add --yes <id> after the person says yes. | 10 |
| Old or unknown id | That plan is unknown, used or older than 10 minutes. Run the command without --yes. | 10 |
| Changed | The plan changed since it was shown. Read the new one. | 10 |
| Dry run | Dry run: nothing was sent that changes anything. | 0 |
| Secret on command line | Put secrets in a file: --body-file <file> or --body-file - | 2 |
| Queued | Queued job <id>. | 0 |
| Done | Job <id> done. | 0 |
| Failed | Job <id> failed: <error> | 1 |
| Time limit | Job <id> still runs after <time>. Check it with: holyarrs-cli api GET /api/v1/jobs/<id> | 9 |
| No right to read jobs | Queued job <id>. Your account may not read jobs. | 0 |
| Cut list | Showing <n> of <total>. Use --all or --limit. | 0 |
| Cap | Stopped at 10000 rows. | 0 |
| Confirm question without a yes | The text of the server, then the plan. | 10 |
| Confirm body not an object | The confirm question cannot be answered: the body is not a JSON object. No second call was sent. | 1 |
| Preview job failed | The preview job <id> failed: <error>. No plan was made. | 1 |
| Preview job still running | The preview job <id> still runs after <time>. No plan was made. Check it with: holyarrs-cli api GET /api/v1/jobs/<id> | 9 |
| `--all` with a write | Flag --all works with GET only. It would send the call again for every page. | 2 |
| Path refused | The path must not contain #. Everything behind # is not sent to the server. And the other path refusals, each with its reason. | 2 |
| Output file exists | <file> exists. --reveal-to writes a new file. Choose another path. | 2 |
| Output folder not writable | Cannot write in the folder of <file>: <error> | 2 |
| Missing title or wrong id | The text of the server, for example `no such Title`. | 5 |
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup reads the group rules. Implementation writes the group test first, then the gate, plan, confirm, jobs and lists. Verification runs all tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- Manual: on a test server, hide a title with `api POST /api/v1/hidden`, then remove it with `api DELETE /api/v1/hidden/<id>`, with plan and yes.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase `002-connect-and-read`.
- `app/backend/internal/ai/mcpkeys/groups.go` and `testdata/route-groups.txt` of the release as the model of the rules.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a call changes something without a yes where it needs one. Revert the commit of this phase with `git revert --no-edit <commit>`. The program then reads only, as after phase 002.
<!-- /ANCHOR:rollback -->

---
