---
title: "Tasks: Phase 5: everyday-library"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "everyday library tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: everyday-library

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

- [ ] T001 Read the add body fields (`app/backend/cmd/holyarrs/openapi.json`). Verify: `rg -n '"Add(Title|Show|Artist)": \{' app/backend/cmd/holyarrs/openapi.json` prints three lines.
- [ ] T002 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write find (`fork/holyarrs-cli/cmd_find.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestFind' -count=1)` prints `ok`.
- [ ] T004 Write library and title (`fork/holyarrs-cli/cmd_library.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestLibrary' -count=1)` prints `ok`.
- [ ] T005 Write add and ask with lookup choices (`fork/holyarrs-cli/cmd_add.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestAdd|TestAsk$' -count=1)` prints `ok`.
- [ ] T006 Write the request commands (`fork/holyarrs-cli/cmd_asks.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestAsks' -count=1)` prints `ok`.
- [ ] T007 Write search now (`fork/holyarrs-cli/cmd_search.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestSearchNow' -count=1)` prints `ok`.
- [ ] T008 Write delete with the server plan (`fork/holyarrs-cli/cmd_delete.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestDelete' -count=1)` prints `ok`.
- [ ] T009 Add the commands to the table, help and route rows (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run all tests and the release check (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./...) && bash fork/holyarrs-cli/check-release.sh` exits 0.
- [ ] T011 Walk through find, add, search and delete on a test server (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli delete <id>` prints a plan and exit 10 and the title is still there.
- [ ] T012 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The library jobs work with short commands and deletes wait for a yes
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
