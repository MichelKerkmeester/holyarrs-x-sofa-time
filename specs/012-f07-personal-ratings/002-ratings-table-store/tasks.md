---
title: "Tasks: Personal ratings table and store"
description: "Task Format: T### Description (file path). Verify: command prints expected output"
trigger_phrases:
  - "ratings table and store tasks"
  - "user_ratings store tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: ratings-table-store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the groundwork phases `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are done, then confirm the fork migration folder exists and holds `0001_fork_schema.sql` (`app/backend/internal/core/database/migrations/fork`). Verify: `(test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && ls app/backend/internal/core/database/migrations/fork)` lists the current fork files including `0001_fork_schema.sql`.
- [ ] T002 Confirm the first free fork number and that the new files are absent (`app/backend/internal/core/database/migrations/fork`). Verify: `(test -z "$(ls app/backend/internal/core/database/migrations/fork/*_user_ratings.sql 2>/dev/null)" && test ! -e app/backend/internal/requests/store_ratings.go && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create fork migration `<next>_user_ratings.sql` with the exact `user_ratings` columns, checks and three indexes (`app/backend/internal/core/database/migrations/fork/<next>_user_ratings.sql`). Verify: `(rg -c 'CREATE (TABLE|INDEX)' app/backend/internal/core/database/migrations/fork/*_user_ratings.sql)` prints `4`.
- [ ] T004 Add the rating types, validation, all rating SQL and the exported `ImportRatings`, `DeleteRatingsByImport` and `RatingsForProfile` helpers (`app/backend/internal/requests/store_ratings.go`). Verify: `(rg -c '^func (ImportRatings|DeleteRatingsByImport|RatingsForProfile)\(' app/backend/internal/requests/store_ratings.go)` prints `3`.
- [ ] T005 Add schema, validation, upsert, read, import and profile reader tests (`app/backend/internal/requests/store_ratings_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestUserRatingsSchemaAndChecks|TestRatingInputValidation|TestUpsertRatingUpdatesRowAndClearsImportRunID|TestRatingListAndTitle|TestImportRatingsAndDeleteByImport|TestRatingsForProfileHidesNotesAndRejectsInactivePeople' -v)` prints `PASS` for each named test and `ok`.
- [ ] T006 Add the `user_ratings` delete statement to `removePersonRow` (`app/backend/internal/accounts/store_delete_person.go`). Verify: `rg -n 'DELETE FROM user_ratings WHERE user_id = \?' app/backend/internal/accounts/store_delete_person.go` prints one line.
- [ ] T007 Seed a rating row and assert person delete removes it while the user row stays (`app/backend/internal/accounts/delete_person_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestDeletedPersonRatingsAreRemoved -v)` prints `PASS` and `ok`.
- [ ] T008 Add `"user_ratings": "requests"` to `tableOwner` under the requests tables (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"user_ratings": "requests"' app/backend/tools/structurecheck/allow.go` prints one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run the requests, accounts and database test packages. Verify: `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` prints `ok` for each package.
- [ ] T010 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T011 Run the table ownership and file size checks. Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run 'TestTableOwnership|TestSQLOnlyInStore|TestFileSizeCap')` prints `ok`.
- [ ] T012 Confirm the main migration series is untouched. Verify: `(ls app/backend/internal/core/database/migrations/main | tail -1)` prints `0338_email_cleared.sql`.
- [ ] T013 Confirm the exported import and profile helpers pass their focused tests. Verify: `(go test ./app/backend/internal/requests -run 'TestImportRatingsAndDeleteByImport|TestRatingsForProfileHidesNotesAndRejectsInactivePeople' -v)` prints `PASS` for both tests and `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `user_ratings` exists in the fork migration series, its store and exported helpers pass tests, person delete clears rows, and the table owner check passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../001-research-personal-ratings/spec.md`
- **Next phase**: See `../003-ratings-api/spec.md`
<!-- /ANCHOR:cross-refs -->

---
