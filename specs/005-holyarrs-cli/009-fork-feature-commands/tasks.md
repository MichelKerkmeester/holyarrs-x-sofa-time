---
title: "Tasks: Phase 9: fork-feature-commands"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "fork feature commands tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: fork-feature-commands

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

- [ ] T002 Confirm the earlier phases pass (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go build ./...)` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T008 Add the mark of a fork route and the missing route answer (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing|TestCommandRoutes|TestGroupsMatchRouteGroups' -count=1)` prints `ok`.
- [ ] T013 Write the worked example on invented routes (`fork/holyarrs-cli/example_feature_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestExampleFeature' -count=1)` prints `ok`.
- [ ] T015 Create the test file that every feature extends, with one test that the table of feature cases is well formed (`fork/holyarrs-cli/features_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run TestFeatureCases)` prints `ok`.
- [ ] T014 Write the recipe and route to it (`fork/sk-cli--holyarrs/references/add-feature-commands.md`, `fork/sk-cli--holyarrs/ROUTER.md`). The recipe also covers a phase that only adds fields to an answer (shared decision 136). Verify: `rg -n 'route-places.txt|commandroutes.go|group.go|check-release.sh|references/commands.md|_test.go' fork/sk-cli--holyarrs/references/add-feature-commands.md` prints every term and `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run all checks (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh && bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
- [ ] T012 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli fork/sk-cli--holyarrs)" && test -z "$(git status --porcelain -- fork/holyarrs-cli fork/sk-cli--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] A feature phase can add its commands from the recipe alone
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Research**: See `../001-research-holyarrs-cli/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`, decisions 116 and 122
<!-- /ANCHOR:cross-refs -->

---
