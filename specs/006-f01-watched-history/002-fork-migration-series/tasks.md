---
title: "Tasks: Phase 2: fork-migration-series"
description: "Task Format: T### with optional P or B marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "fork migration series tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: fork-migration-series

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

- [ ] T001 Confirm the fork migration folder does not exist yet (`app/backend/internal/core/database/migrations`). Verify: `(test ! -d app/backend/internal/core/database/migrations/fork && echo absent)` prints `absent`.
- [ ] T002 Confirm the highest main migration is 0338 (`app/backend/internal/core/database/migrations/main`). Verify: `(ls app/backend/internal/core/database/migrations/main | tail -1)` prints `0338_email_cleared.sql`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the first fork step as a comment-only SQL file (`app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql`). Verify: `(test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && echo present)` prints `present`.
- [ ] T004 Add `ForkMigrations`, the `migrations/fork` sub file set (skipped when a test gives its own `MainMigrations`) and the fork plan and run in `Open` (`app/backend/internal/core/database/store.go`). Verify: `rg -n 'ForkMigrations|migrations/fork' app/backend/internal/core/database/store.go` prints lines with both names.
- [ ] T005 Add the `series` type, the fork plan, version and refusal functions with `fork_schema_migrations`, and the variadic argument of `migrate()` in `migrate.go` (`app/backend/internal/core/database/forkmigrate.go`). Verify: `(go build ./app/backend/internal/core/database)` exits 0.
- [ ] T006 Add tests for clean start with no backup, main 0338 upgrade with a backup while the fork version is 0, loader refusal, bad step rollback, backup, newer data, checks and version helpers (`app/backend/internal/core/database/forkmigrate_test.go`). Verify: `(go test ./app/backend/internal/core/database -run 'TestFork' -v)` prints `PASS` for each fork test.
- [ ] T007 Add fork folder loader cases to the migration rule tests (`app/backend/internal/core/database/migrate_rules_test.go`). Verify: `(go test ./app/backend/internal/core/database -run 'TestLoaderRejectsSessionStatements|TestForkLoaderRefusals')` exits 0.
- [ ] T011 Test that a fork copy is adopted into a pre-update backup with `SchemaMain` set (`app/backend/internal/backups/fork_copy_test.go`). Verify: `(go test ./app/backend/internal/backups -run TestForkCopyIsAdopted)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Create the file for the part owners of all fork routes with only the package clause and a comment that says each topic adds one `init()` (`app/backend/internal/core/parts/table_fork.go`). Verify: `(go build ./app/backend/internal/core/parts)` exits 0
- [ ] T008 Run all database package tests. Verify: `(go test ./app/backend/internal/core/database/...)` prints `ok` for the database package.
- [ ] T009 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for the structure check package.
- [ ] T010 Verify no main migration file changed. Verify: `(git diff --name-only -- app/backend/internal/core/database/migrations/main | wc -l | tr -d ' ')` prints `0`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `go test ./app/backend/internal/core/database/...` passes and a fresh database holds version 1 in `fork_schema_migrations`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-watched-history/research/research.md`
<!-- /ANCHOR:cross-refs -->

---
