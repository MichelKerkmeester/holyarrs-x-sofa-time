---
title: "Tasks: Phase 2: List tables and store"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "list tables and store tasks"
  - "personal list migration tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: List tables and store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

**Variables**: `R` is `.`, the root of the repository. `M` is `$R/app/backend/internal/core/database/migrations/fork/*_user_lists.sql`. `K` is `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md`. Take the first free fork number for the new file at build time per shared decisions section 6.2.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the fork migration folder holds the feature 1 files and no list file. Verify: `ls $R/app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql $R/app/backend/internal/core/database/migrations/fork/*_user_plays.sql` prints two paths.
- [ ] T002 Confirm the database tests pass before the change. Verify: `cd $R && go test ./app/backend/internal/core/database/...` prints `ok` and exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the three list tables with checks, foreign keys, indexes and nullable `import_run_id` columns on `user_lists` and `user_list_items`, and the three title link triggers (`$R/app/backend/internal/core/database/migrations/fork/<next>_user_lists.sql`). Verify: `rg -c 'CREATE TABLE' $M` prints `3` `rg -c 'import_run_id INTEGER' $M` prints `2` and `rg -c 'CREATE TRIGGER' $M` prints `3`.
- [ ] T004 Add `user_lists`, `user_list_items` and `user_list_people` to `tableOwner` under `requests` (`$R/app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"user_(lists|list_items|list_people)"' $R/app/backend/tools/structurecheck/allow.go` prints three lines.
- [ ] T005 Accept the `*_user_lists.sql` fork file in the fork migration check without changing main or events snapshots (`$R/app/backend/internal/core/database/migrate_rules_test.go`). Verify: `rg -n 'migrations/fork' $R/app/backend/internal/core/database/migrate_rules_test.go` prints at least one line.
- [ ] T006 Create the list store with row helpers. A saved item gets `title_id`, and item writes set the list's `updated_at` (`$R/app/backend/internal/requests/store_lists.go`). Verify: `cd $R && go build ./app/backend/internal/requests/` exits 0.
- [ ] T007 Add store tests for the Watchlist index, duplicate key, cover check, nullable import columns and the title link after insert, match change and removal (`$R/app/backend/internal/requests/store_lists_test.go`). Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
- [ ] T008 Confirm the triggers follow the trigger form of the plays tables (`$R/app/backend/internal/core/database/migrations/fork/<next>_user_lists.sql`). Verify: `rg -n 'user_list_items_(title_added|unlink|link)' $M` prints three lines.
- [ ] T009 Add the store test that a list item linked to a title follows a rematch and a removal (`$R/app/backend/internal/requests/store_lists_test.go`). Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
- [ ] T010 Append the list and sharing deletes and the `shared` recompute to `removePersonRow` (`$R/app/backend/internal/accounts/store_delete_person.go`). Verify: `rg -c 'DELETE FROM user_list|UPDATE user_lists' $R/app/backend/internal/accounts/store_delete_person.go` prints `5`.
- [ ] T011 Add the person-delete test for lists, items and sharing rows (`$R/app/backend/internal/accounts/delete_person_lists_test.go`). Verify: `cd $R && go test ./app/backend/internal/accounts/...` prints `ok` and exits 0.
- [ ] T012 Add the lesson on soft-removed rows, explicit cleanup, link triggers and nullable import columns to the general table recipe (`$K`). No design system file changes because this phase adds no screen or visual rule. Verify: `rg -n 'soft-removed' $K` prints at least one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the database, requests and accounts tests. Verify: `cd $R && go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/internal/core/database/...` prints `ok` for each package and exits 0.
- [ ] T014 Run the structure check. Verify: `cd $R && go test -tags structure ./app/backend/tools/structurecheck` prints `ok` and exits 0.
- [ ] T015 Confirm the migration defines only the three list tables. Verify: `rg -n 'CREATE TABLE' $M` prints exactly three lines naming `user_lists`, `user_list_items` and `user_list_people`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The `*_user_lists.sql` fork file creates the three list tables with nullable import-run columns and all four test commands in `spec.md` pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Dependency**: `specs/006-f01-watched-history/002-fork-migration-series/`
- **Later consumer**: `specs/010-f05-import-history/`
<!-- /ANCHOR:cross-refs -->

---
