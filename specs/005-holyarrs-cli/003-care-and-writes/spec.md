---
title: "Feature Specification: Phase 3: care-and-writes"
description: "holyarrs-cli can only read. This phase adds every other method with the key groups of HolyArrs, a plan and yes for the risky groups, dry run, two step confirms, job waiting and long lists."
trigger_phrases:
  - "care and writes"
  - "phase 3 care and writes"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: care-and-writes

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
| **Phase** | 3 of 9 |
| **Predecessor** | 002-connect-and-read |
| **Successor** | 004-route-places-check |
| **Handoff Criteria** | Risky calls send no change without the plan id, all 920 group lines match, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: The group rules, plan and yes, dry run, the two step confirm, secret bodies, uploads, job waiting and paging, all through `api`. No everyday command and no skill.

**Dependencies**:
- Phase `002-connect-and-read`.
- `app/backend/internal/ai/mcpkeys/groups.go` and `testdata/route-groups.txt` of the release as the model of the rules.

**Deliverables**:
- `group.go` with the rules and overrides of HolyArrs.
- `plan.go`, `jobs.go`, `lists.go` and `api` for every method.
- A test that compares all 920 lines.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A program that sends changes must not delete a library, restore a backup or remove a person because an AI misread a sentence. The server asks a key no second question: a key with the `admin` scope does these things at once.

### Purpose
Let the program do everything the key may do, and make the risky part wait for a yes.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
awk '{print $3}' app/backend/internal/ai/mcpkeys/testdata/route-groups.txt | sort | uniq -c
  93 add
 205 admin
   2 approve
  67 control
  71 delete
   4 plugins
 299 see
 179 settings
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Work out the group of a route from the rules of `mcpkeys/groups.go`.
- Send `POST`, `PUT`, `PATCH` and `DELETE` with JSON, a file or standard input.
- Run every `GET` and `HEAD` at once, in every group, with secret fields hidden (shared decision 129).
- Ask for a plan and a yes for writes of `delete`, `settings`, `approve`, `plugins`, `admin` and unknown writes.
- Add `--dry-run`, the two step confirm, `--wait` for jobs and `--all` for long lists.

### Out of Scope
- Everyday commands - phases `005` and `006`.
- Refusing closed routes with a reason - phase `004-route-places-check`.
- Any change in HolyArrs.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/group.go` | Create | Groups, overrides and path rules, ported from `groups.go`, plus the list of known modules |
| `fork/holyarrs-cli/care.go` | Create | Run, plan or refuse by group; secret bodies |
| `fork/holyarrs-cli/plan.go` | Create | Plan id, plan store, previews, yes, dry run |
| `fork/holyarrs-cli/confirm.go` | Create | The 202 `confirm` second call |
| `fork/holyarrs-cli/jobs.go` | Create | `--wait` and `--timeout` |
| `fork/holyarrs-cli/lists.go` | Create | `--limit` and `--all` |
| `fork/holyarrs-cli/cmd_api.go` | Modify | Every method, `--body`, `--body-file`, `--upload`, `--content-type` |
| `fork/holyarrs-cli/cmd_routes.go` | Modify | Show the group and whether it needs a yes |
| `fork/holyarrs-cli/main.go` | Modify | `--dry-run`, `--yes`, `--wait`, `--timeout`, `--limit`, `--all`, `--reveal-to` |
| `fork/holyarrs-cli/output.go` | Modify | `--reveal-to` |
| `fork/holyarrs-cli/standin_test.go` | Modify | Routes of every group, a confirm control, a job and a paged list |
| `fork/holyarrs-cli/group_test.go` | Create | All lines of `route-groups.txt` |
| `fork/holyarrs-cli/care_test.go` | Create | Plan, yes, dry run, confirm and secret body tests |
| `fork/holyarrs-cli/jobs_test.go` | Create | Waiting and paging tests |
| `fork/holyarrs-cli/client.go` | Modify | One function sends requests; a 404 of a known route shows the server text (repair round) |
| `fork/holyarrs-cli/spec.go` | Modify | Dead `readScope` removed, gofmt (repair round) |
| `fork/holyarrs-cli/config.go` | Modify | gofmt only (repair round) |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | `group(method, path)` gives the same group as `route-groups.txt` for every line. | `(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups' -count=1)` prints `ok`. It reads `../../app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` and fails when the file is missing. |
| REQ-002 | Writes of group `see`, `add` and `control` run at once. Writes of group `delete`, `settings`, `approve`, `plugins` and `admin`, and any write whose module is not in the known list, send nothing that changes anything without `--yes <id>`. They print the plan and end with exit 10. | `(cd fork/holyarrs-cli && go test ./... -run 'TestPlanSendsNoChange' -count=1)` prints `ok`. The stand-in records no write. |
| REQ-003 | A plan id is a hash of server, method, path, query, body and preview. It works once, for 10 minutes, and only for the same request. A changed preview ends with a new plan and exit 10. | `(cd fork/holyarrs-cli && go test ./... -run 'TestPlanID' -count=1)` prints `ok`. |
| REQ-004 | `--dry-run` shows method, path, group, scope and body, shows the server preview where one exists, and sends no change for any group. | `(cd fork/holyarrs-cli && go test ./... -run 'TestDryRun' -count=1)` prints `ok`. |
| REQ-005 | A body with a non-empty `password`, `current`, `new`, `key`, `token`, `secret`, `apikey` or `api_key` field is refused in `--body` and taken from `--body-file <file>` or `--body-file -`. Plans show these fields as `(hidden)`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestSecretBody' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-006 | After the yes, a 202 answer with `confirm` is followed by the same call with `{"confirm": "<id>"}`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestConfirm' -count=1)` prints `ok`. |
| REQ-007 | `--wait` reads `GET /api/v1/jobs/{id}` for each id of `job_id` or `job_ids` until `done`, `failed` or `cancelled`. A failed job ends with exit 1, the time limit with exit 9, a 403 on the job with the queued text and exit 0. | `(cd fork/holyarrs-cli && go test ./... -run 'TestWait' -count=1)` prints `ok`. |
| REQ-008 | `--limit` sets the `limit` of a route that has one. `--all` pages with `offset` while the answer has `total`, stops at 10,000 rows and says so. For a route without paging the program says so and prints what came. | `(cd fork/holyarrs-cli && go test ./... -run 'TestPaging' -count=1)` prints `ok`. |
| REQ-009 | `--upload <file>` sends the file with `--content-type`. A 413 shows the server text. `--reveal-to <file>` writes the full answer to a new file with mode 0600. | `(cd fork/holyarrs-cli && go test ./... -run 'TestUploadAndReveal' -count=1)` prints `ok`. |
| REQ-010 | Every `GET` and `HEAD` runs at once, in every group, also `settings` and `admin`, and secret fields in the answer are hidden. A `GET` with `--reveal-to` in group `delete`, `settings`, `approve`, `plugins` or `admin` is not a plain read and still needs the plan and the yes. | `(cd fork/holyarrs-cli && go test ./... -run 'TestReadsRunAtOnce' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
- **SC-002**: Against a test server, `api DELETE /api/v1/hidden/1` prints a plan and changes nothing until the yes. This step is manual.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | The server does not enforce the groups for API keys | High | Say it in the skill. The scope of the key is the hard limit. |
| Risk | An AI passes `--yes` without asking | High | The skill rule and the playbook check it. The plan text says who must say yes. |
| Risk | A group changes in a newer release | Med | The test compares every line and names the route. |
| Risk | A preview is a POST | Med | Only the listed previews of the plan are sent, each with `apply` false or as a GET. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a GET in group `settings` or `admin` need a yes? Decision: no. Every plain read runs at once (shared decision 129).
- Should `POST /api/v1/rename` need a yes although it is `control`? Decision: no. It needs the hash of a preview, and the skill shows that preview first.
<!-- /ANCHOR:questions -->

---
