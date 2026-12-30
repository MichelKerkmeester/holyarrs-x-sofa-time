---
title: "Tasks: Phase 3: plays-and-hidden-tables"
description: "Task Format: T### with optional P or B marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "plays and hidden tables tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: plays-and-hidden-tables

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

- [ ] T001 Confirm the fork migration folder holds `0001_fork_schema.sql` (`app/backend/internal/core/database/migrations/fork`). Verify: `(ls app/backend/internal/core/database/migrations/fork)` prints `0001_fork_schema.sql`.
- [ ] T002 Confirm no user plays fork migration exists yet (`app/backend/internal/core/database/migrations/fork/<next>_user_plays.sql`, where `<next>` is the first free number in that folder). Verify: `(! ls app/backend/internal/core/database/migrations/fork/*_user_plays.sql >/dev/null 2>&1 && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the user plays fork migration at the next free number with both tables, checks, indexes, triggers and the owner copy (`app/backend/internal/core/database/migrations/fork/<next>_user_plays.sql`). Verify: `(rg -c 'CREATE TABLE' app/backend/internal/core/database/migrations/fork/*_user_plays.sql)` prints `2`.
- [ ] T004 Add the Go types and store functions for both tables with all SQL in one store file (`app/backend/internal/mediaservers/store_plays.go`). Verify: `(go build ./app/backend/internal/mediaservers)` exits 0.
- [ ] T005 Call `clearPersonalTitleLinksTx` from `ForgetMatchTx` so a match change clears and relinks personal rows (`app/backend/internal/mediaservers/store_change_match.go`). Verify: `rg -n 'clearPersonalTitleLinksTx' app/backend/internal/mediaservers/store_change_match.go` prints one line.
- [ ] T006 Add both tables to the person delete list (`app/backend/internal/accounts/store_delete_person.go`). Verify: `rg -n 'DELETE FROM user_(plays|unwatched)' app/backend/internal/accounts/store_delete_person.go` prints two lines.
- [ ] T007 Add both table names to the mediaservers table owner block (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"user_(plays|unwatched)"' app/backend/tools/structurecheck/allow.go` prints two lines.
- [ ] T008 Add schema, copy, store, match change, removed title, save-time link and mark-before-add tests (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestUserPlays|TestUserUnwatched|TestOwnerWatchedLocal|TestMatchChange|TestRemovedTitle|TestTitleAdded|TestSaveSetsTitleID' -v)` prints `PASS` for each named test.
- [ ] T009 Add rows in both tables to the person delete test (`app/backend/internal/accounts/delete_person_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestDeletedPersonPlaysAreRemoved -v)` prints `PASS`.
- [ ] T014 Add the odd row copy test: unkeyed mark, wrong shape, two titles with one key, no owner (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestOwnerCopyOddRows -v)` prints `PASS`.
- [ ] T015 Store and read plays without a date as `plan.md` says, with `TestUndatedOwnPlay` (`app/backend/internal/mediaservers/store_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestUndatedOwnPlay -count=1)` exits 0. Rollback: revert the phase commit.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run mediaservers and accounts tests. Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` prints `ok` for both packages.
- [ ] T011 Run database tests including the big table foreign key index check. Verify: `(go test ./app/backend/internal/core/database/...)` prints `ok` for the database package.
- [ ] T012 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T013 Check the copy runs once on reopen. Verify: `(go test ./app/backend/internal/mediaservers -run TestOwnerWatchedLocalCopyRunsOnce -v)` prints `PASS`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Both tables exist, the owner copy runs once, person delete clears both tables, and the listed tests pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../002-fork-migration-series/spec.md`
<!-- /ANCHOR:cross-refs -->

---
