---
title: "Tasks: Phase 6: everyday-activity"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "everyday activity tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: everyday-activity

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

- [ ] T001 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write downloads (`fork/holyarrs-cli/cmd_downloads.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestDownloads' -count=1)` prints `ok`.
- [ ] T003 Write calendar (`fork/holyarrs-cli/cmd_calendar.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCalendar' -count=1)` prints `ok`.
- [ ] T004 Write history and watched (`fork/holyarrs-cli/cmd_history.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestHistory|TestWatched' -count=1)` prints `ok`.
- [ ] T005 Write messages (`fork/holyarrs-cli/cmd_messages.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestMessages' -count=1)` prints `ok`.
- [ ] T006 Write jobs (`fork/holyarrs-cli/cmd_jobs.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1)` prints `ok`.
- [ ] T007 Write health (`fork/holyarrs-cli/cmd_health.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1)` prints `ok`.
- [ ] T008 Add the commands to the table, help and route rows (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run all tests and the release check (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./...) && bash fork/holyarrs-cli/check-release.sh` exits 0.
- [ ] T010 Check the read commands on a test server (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli downloads` exits 0.
- [ ] T011 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The daily questions have one command each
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
