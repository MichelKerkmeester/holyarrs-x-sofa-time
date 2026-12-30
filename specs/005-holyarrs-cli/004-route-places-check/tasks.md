---
title: "Tasks: Phase 4: route-places-check"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "route places check tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: route-places-check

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

- [ ] T001 Confirm the counts of the source (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `wc -l < app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` prints `920`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the place list with the source line of each closed route (`fork/holyarrs-cli/route-places.txt`). Verify: `rg -c '^closed:browser ' fork/holyarrs-cli/route-places.txt` prints a number above 0.
- [ ] T003 Write the reader and the refusal texts (`fork/holyarrs-cli/places.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute' -count=1)` prints `ok`.
- [ ] T004 Write the command route table with the rows of status, routes and server (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`.
- [ ] T005 Refuse closed routes in api and show the place in route (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute|TestRoutes' -count=1)` prints `ok`.
- [ ] T006 Test every route (`fork/holyarrs-cli/places_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestEveryRouteHasAPlace' -count=1)` prints `ok`.
- [ ] T007 Write the release check (`fork/holyarrs-cli/check-release.sh`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Run the release check (`fork/holyarrs-cli/check-release.sh`). Verify: `bash fork/holyarrs-cli/check-release.sh` prints `666 api` and exits 0.
- [ ] T009 Prove the check fails on an unknown module (`fork/holyarrs-cli/places_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestUnknownModuleFails' -count=1)` prints `ok`.
- [ ] T010 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Every one of the 920 routes has one place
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
