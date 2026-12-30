---
title: "Tasks: Phase 3: care-and-writes"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "care and writes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: care-and-writes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Read the rules to port (`app/backend/internal/ai/mcpkeys/groups.go`). Verify: `rg -n 'var (overrides|roots|adminPrefixes|controlPrefixes|settingsPrefixes|deleteWords)' app/backend/internal/ai/mcpkeys/groups.go` prints six lines.
- [ ] T002 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Port the groups and write the line by line test (`fork/holyarrs-cli/group.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups' -count=1)` prints `ok`.
- [ ] T004 Write the gate and the secret body rule (`fork/holyarrs-cli/care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestSecretBody' -count=1)` prints `ok`.
- [ ] T005 Write plan, previews, yes and dry run (`fork/holyarrs-cli/plan.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPlan|TestDryRun' -count=1)` prints `ok`.
- [ ] T006 Write the second confirm call (`fork/holyarrs-cli/confirm.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfirm' -count=1)` prints `ok`.
- [ ] T007 Write job waiting (`fork/holyarrs-cli/jobs.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestWait' -count=1)` prints `ok`.
- [ ] T008 Write paging (`fork/holyarrs-cli/lists.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPaging' -count=1)` prints `ok`.
- [ ] T009 Open every method in api, with upload and reveal (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestUploadAndReveal' -count=1)` prints `ok`.
- [ ] T010 Show group and yes in route (`fork/holyarrs-cli/cmd_routes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`.
- [ ] T011 Add the flags (`fork/holyarrs-cli/main.go`). Verify: `(cd fork/holyarrs-cli && go build ./...)` exits 0.
- [ ] T015 Run every read at once and keep the plan for a reveal (`fork/holyarrs-cli/care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestReadsRunAtOnce' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run vet and all tests (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok`.
- [ ] T013 Check by hand on a test server with a key of scope all (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli api DELETE /api/v1/hidden/<id>` prints a plan and exit 10, and the entry is still there.
- [ ] T014 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] No risky call runs without its plan id and the 920 lines match
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Research**: See `../001-research-holyarrs-cli/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`, decision 116
<!-- /ANCHOR:cross-refs -->

---
