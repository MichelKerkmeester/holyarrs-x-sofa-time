---
title: "Tasks: Optional download for missing titles"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "optional download tasks"
  - "download missing imported titles tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Optional download for missing titles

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the clone root.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the job and the missing store exist (`app/backend/internal/requests/import_job.go`). Verify: `rg -n "SaveImportMissing" app/backend/internal/requests/import_job.go` prints at least one line.
- [ ] T002 Read the defaults of the movie and show add routes and write them in a comment for `SendMissing` (`app/backend/internal/discover/title_routes.go`). Verify: `rg -n "AddOptions" app/backend/internal/discover/title_routes.go` prints at least one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create `MissingSender` and `SendMissing` with the six send rules (`app/backend/internal/requests/import_download.go`). Verify: `rg -n "func .*SendMissing" app/backend/internal/requests/import_download.go` prints one line.
- [ ] T004 Call it from the job after the Watchlist part (`app/backend/internal/requests/import_job.go`). Verify: `rg -n "SendMissing" app/backend/internal/requests/import_job.go` prints at least one line.
- [ ] T005 Save and send a matched Watchlist title (`app/backend/internal/requests/import_matches.go`). Verify: `rg -n "SaveImportMissing|SendMissing" app/backend/internal/requests/import_matches.go` prints two lines.
- [ ] T006 Accept `download_missing` on the run start (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n "download_missing" app/backend/internal/requests/routes_my_import.go` prints at least one line.
- [ ] T007 Wire the sender to the job and, through `router.go`, to the handlers (`app/backend/cmd/holyarrs/wire_history_import.go`). Verify: `rg -n "MissingSender|ImportSender" app/backend/cmd/holyarrs` prints at least two lines.
- [ ] T008 Write the tests of the testing strategy (`app/backend/internal/requests/import_download_test.go`). Verify: `go test ./app/backend/internal/requests -run TestImportDownload` prints `ok`.
- [ ] T009 Regenerate the API contract (`app/backend/cmd/holyarrs/openapi.json`). Verify: `go generate ./app/backend/cmd/holyarrs && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` prints `ok`.
- [ ] T012 Set the kind defaults and `SearchOnAdd` on every add, check the run and person before each title, give `missing_failed` in the run view and test all three (`app/backend/internal/requests/import_download.go`, `import_job.go`, `import_download_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportDownload)` prints `ok`.
- [ ] T013 Let the CLI show the number of missing titles that failed (`missing_failed`) and take `download_missing` through the general command and let its test know it (shared decision 136) (`fork/holyarrs-cli/features_test.go`, `fork/sk-cli--holyarrs/references/commands.md`). Verify: `(cd fork/holyarrs-cli && go test ./...)` exits 0 and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the Requests tests (`app/backend/internal/requests`). Verify: `go test ./app/backend/internal/requests/...` prints `ok`.
- [ ] T011 Run the command and structure checks (`app/backend/tools/structurecheck`). Verify: `go test ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `TestImportDownload` passes and a run without the choice sends nothing.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->
---
