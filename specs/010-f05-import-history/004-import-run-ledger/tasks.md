---
title: "Tasks: Import run ledger and cleanup"
description: "Ordered tasks for the import run ledger phase. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "import run ledger tasks"
  - "import run tables and store tasks"
  - "phase 4 import run ledger tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: import-run-ledger

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `p` | Parallelizable |
| `b` | Blocked |

`M` is `app/backend/internal/core/database/migrations/fork`. `R` is `app/backend/internal/requests`. `A` is `app/backend/internal/accounts`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the fork migration series from `specs/006-f01-watched-history/002-fork-migration-series/` exists and the branch is `sofa-time` (`M`). Verify: `test -d app/backend/internal/core/database/migrations/fork` exits 0 and `git branch --show-current` prints `sofa-time`.
- [ ] T002 Confirm the five import tables are absent and record the next free fork number (`M`). Verify: `rg -n "import_runs|import_run_parts|import_matches|import_missing" app/backend || true` prints nothing and `ls app/backend/internal/core/database/migrations/fork | tail -1` prints the highest existing fork migration file.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create `migrations/fork/<next>_import_runs.sql` with the next free fork number, the five tables, their checks, unique key and indexes from `plan.md` (`M/<next>_import_runs.sql`). Verify: `ls app/backend/internal/core/database/migrations/fork/*_import_runs.sql` prints one path and `rg -n 'CREATE TABLE import_(runs|run_parts|matches|missing|run_favourites)' app/backend/internal/core/database/migrations/fork/*_import_runs.sql` prints five lines.
- [ ] T004 Create `store_import.go` with the ledger types and store functions for runs, parts, matches, missing titles, added favourites, stop, mark undone and delete (`R/store_import.go`). Verify: `rg -n 'func (CreateImportRun|ImportRunForPerson|ImportRunsForPerson|SetImportRunState|SetImportPartState|ImportRunParts|SaveImportMatch|ListImportMatches|ResolveImportMatch|MarkImportRunUndone|DeleteImportRun|StopImportRun|SaveImportMissing|ListImportMissing|SetImportMissingAction|SaveImportFavourite|ListImportFavourites)' app/backend/internal/requests/store_import.go` prints seventeen lines.
- [ ] T005 Create `store_import_test.go` with `TestImportRun` subtests for schema, bookkeeping, validation, parts, state, counters, matches, stop, missing titles, the seven parts, `undated`, added favourites, cascade delete and idempotent delete (`R/store_import_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportRun)` prints `ok`.
- [ ] T006 Add the five tables to `tableOwner` as `requests` in `allow.go` (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"import_(runs|run_parts|matches|missing|run_favourites)"' app/backend/tools/structurecheck/allow.go` prints five lines.
- [ ] T007 Add `DELETE FROM import_runs WHERE user_id = ?` in `removePersonRow` beside the Trakt and Simkl deletes (`A/store_delete_person.go`). Verify: `rg -n 'DELETE FROM import_runs WHERE user_id = \?' app/backend/internal/accounts/store_delete_person.go` prints one line.
- [ ] T008 Create `delete_person_import_test.go` with `TestDeletePersonDropsImportRuns` for two people and their parts, matches and missing titles (`A/delete_person_import_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestDeletePersonDropsImportRuns)` prints `ok`.
- [ ] T013 Refuse a second active run of one person inside the create transaction and test two creates at once (`app/backend/internal/requests/store_import.go`, `store_import_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportRun -count=5)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run the store tests, database tests, accounts tests and structure check (`R/store_import_test.go`, `A/delete_person_import_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportRun)` and `(go test ./app/backend/internal/core/database/...)` and `(go test ./app/backend/internal/accounts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` each print `ok`.
- [ ] T010 Verify no route, screen owner, job owner or feature table was added in this phase (`R/store_import.go`, `app/backend/internal/core/database/migrations/fork/<next>_import_runs.sql`). Verify: `rg -n 'HandleFunc|screenOwners|jobOwners' app/backend/internal/requests/store_import.go` prints nothing and `rg -n 'user_plays|user_list_items|user_lists|ratings' app/backend/internal/core/database/migrations/fork/*_import_runs.sql` prints nothing.
- [ ] T011 Verify the feature-table request is recorded in the plan (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n 'import_run_id' specs/010-f05-import-history/004-import-run-ledger/plan.md` prints lines that name features 1, 4 and 7.
- [ ] T012 Verify the branch is `sofa-time` and the five tables are recorded in the fork migration bookkeeping table (`R/store_import_test.go`). Verify: `git branch --show-current` prints `sofa-time` and `(go test ./app/backend/internal/requests -run TestImportRun)` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The five ledger tables exist in the fork migration series, all store tests and person-delete tests pass, and deleting one run leaves other rows intact.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-import-history/research/research.md`
- **Predecessor**: See `../003-guided-preview-shell/`
- **Successor**: See `../005-confirmed-import-job/`
<!-- /ANCHOR:cross-refs -->

---
