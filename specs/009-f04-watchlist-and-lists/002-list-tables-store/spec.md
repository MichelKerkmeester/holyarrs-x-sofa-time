---
title: "Feature Specification: Phase 2: List tables and store"
description: "Create the three personal list tables with nullable import-run columns and their store, person-delete cleanup and title link triggers so later list APIs have safe storage."
trigger_phrases:
  - "list tables and store"
  - "personal list schema and store"
  - "user_lists migration"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: List tables and store

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 11 |
| **Predecessor** | 001-research-watchlist-and-lists |
| **Successor** | 003-list-crud-api |
| **Handoff Criteria** | The three list tables exist in `migrations/fork/<next>_user_lists.sql` with nullable `import_run_id` columns, store helpers, person-delete cleanup and title link triggers, and the phase tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Watchlist and personal lists specification.

**Scope Boundary**: This phase adds only the three request-owned list tables and the store, cleanup and title link paths. It adds no HTTP route, no progress calculation, no Kid filter and no screen.

**Dependencies**:
- `specs/006-f01-watched-history/002-fork-migration-series/` builds `migrations/fork/` and the `fork_schema_migrations` table this phase writes into.
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` come first (shared decisions section 7.78).
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` builds the `*_user_plays.sql` fork file named in the readiness check.
- `specs/context/decisions/shared-decisions.md` fixes the fork migration series, table ownership and the nullable `import_run_id` rule.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- New fork migration `<next>_user_lists.sql` with `user_lists`, `user_list_items`, `user_list_people` and the title link triggers.
- New `requests/store_lists.go` with list storage helpers.
- Person-delete cleanup, and triggers on `titles` that link and unlink list items.
- Store, database and person-delete tests, plus one lesson in the general table recipe of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no tables for a Watchlist or personal lists, so no person can keep a list and no title can be stored on one. A person delete or title match change would also leave list rows behind because users and titles are marked instead of deleted.

### Purpose
Create the three list tables and every store path that keeps them correct, so the list APIs in later phases can work against safe storage.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/backend/internal/core/database/migrations && (rg -n 'user_lists|user_list_items|user_list_people' app/backend/tools/structurecheck/allow.go app/backend/internal/accounts/store_delete_person.go || echo "no list tables")
events
main
no list tables
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the fork migration `<next>_user_lists.sql` with three tables, column checks, foreign keys, indexes and the nullable `import_run_id` column on `user_lists` and `user_list_items`.
- Add `requests/store_lists.go` with row helpers for the three list tables.
- Clean up list rows and sharing rows when a person is deleted, and recompute `shared`.
- Keep `title_id` right at every moment (shared decisions section 7.43): triggers after INSERT and after UPDATE on `titles` link and unlink list items.
- Register the three tables as owned by `requests`, update the fork migration test and add to the general table recipe.

### Out of Scope
- HTTP routes, permissions, scopes and part owners - owned by `003-list-crud-api` and `004-list-items-api`.
- Progress counts, Kid title filtering and ticks - owned by `005-list-progress-and-kid` and feature 1.
- The fork migration runner and `fork_schema_migrations` - owned by `specs/006-f01-watched-history/002-fork-migration-series/`.
- `user_plays`, `user_unwatched` and play routes - owned by `specs/006-f01-watched-history/`.
- The `import_runs` table and the import and undo functions - owned by `specs/010-f05-import-history/`. Shared decisions section 6.4 has phase `010/confirmed-import-job` add the import and undo functions for lists in new files in `requests`. This phase stores nullable `import_run_id` columns on `user_lists` and `user_list_items` with no default and no foreign key.
- Screens, message files and design system pages - no screen or visual rule changes in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_lists.sql` | Create | Three list tables, checks, foreign keys, indexes and nullable import-run columns |
| `app/backend/internal/core/database/migrate_rules_test.go` | Modify | Accept the fork list migration by its `*_user_lists.sql` name |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add the three tables to `tableOwner` under `requests` |
| `app/backend/internal/requests/store_lists.go` | Create | List, item and sharing store helpers for the three list tables |
| `app/backend/internal/requests/store_lists_test.go` | Create | Store tests for constraints, title link triggers and nullable import columns |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Remove the deleted person's list rows and wrong sharing rows |
| `app/backend/internal/accounts/delete_person_lists_test.go` | Create | Person-delete cleanup test for lists and sharing |
| `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` | Modify | Add the general lesson on soft-removed rows, cleanup and link triggers |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Add `migrations/fork/<next>_user_lists.sql` with `user_lists`, `user_list_items` and `user_list_people`, their exact columns, checks, foreign keys and indexes. Take the first free fork number at build time per shared decisions section 6.2. Add no table owned by another feature. | `(rg -n 'CREATE TABLE (user_lists|user_list_items|user_list_people)' app/backend/internal/core/database/migrations/fork/*_user_lists.sql)` prints three lines. `(go test ./app/backend/internal/core/database/...)` exits 0. |
| REQ-002 | Add nullable `import_run_id INTEGER` without a default and without a foreign key on `user_lists` and `user_list_items`, each with a partial index `WHERE import_run_id IS NOT NULL`. NULL means added by hand. Do not add import or undo functions here. | `(rg -n 'import_run_id INTEGER' app/backend/internal/core/database/migrations/fork/*_user_lists.sql)` prints two lines. `(go test ./app/backend/internal/requests/...)` exits 0 with the import-column and constraint tests. |
| REQ-003 | Enforce one Watchlist per person with the partial unique index `user_lists_one_watchlist`, reject a duplicate item key `(list_id, kind, tmdb_id, ref)` and reject an item with both `tmdb_id` and `ref` empty. | `(go test ./app/backend/internal/requests/...)` exits 0 with the constraint test. |
| REQ-004 | In `removePersonRow`, delete the person's viewer rows, recompute `shared` to 0 on lists with no viewers left, delete the items and sharing rows of the person's own lists, then delete those lists. Items the person added to the lists of others stay. Do not rely on `ON DELETE CASCADE`. | `(go test ./app/backend/internal/accounts/...)` exits 0 with the delete-person list test. |
| REQ-005 | The migration adds `user_list_items_title_added` (AFTER INSERT ON `titles`), and `user_list_items_unlink` and `user_list_items_link` (AFTER UPDATE OF `state`, `source_ids`, `kind`). A title that is `removed` or no longer matches the key is unlinked. An unlinked item whose kind and key match a title that is not `removed` is linked. A saved item gets `title_id` at once. | `(go test ./app/backend/internal/requests/...)` exits 0 with tests that insert, rematch and remove a title. |
| REQ-006 | Add `user_lists`, `user_list_items` and `user_list_people` to `tableOwner` under `requests` so the structure check accepts store SQL and rejects SQL in other modules. | `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Update the fork migration check in `migrate_rules_test.go` so the `*_user_lists.sql` fork file is accepted without changing the main or events snapshots. | `(go test ./app/backend/internal/core/database/...)` exits 0. |
| REQ-008 | Add to the general table recipe that rows of a soft-removed person or title need explicit deletes and link triggers, and that an import column is nullable without a foreign key. This is a general recipe of topic 001 (shared decisions section 7.76). | `rg -n 'soft-removed' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` prints at least one line. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The migration creates the three tables and all constraints, and `(go test ./app/backend/internal/core/database/...)` passes.
- **SC-002**: Deleting a person removes their lists, items and sharing rows, and recomputes `shared`, proven by `(go test ./app/backend/internal/accounts/...)`.
- **SC-003**: A title match change or removal clears `title_id` and a title add or match change links list items, proven by `(go test ./app/backend/internal/requests/...)`.
- **SC-004**: `(go test -tags structure ./app/backend/tools/structurecheck)` passes with the three tables owned by `requests`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series/` adds `migrations/fork/` and `fork_schema_migrations` | Blocked until that phase lands | Wait for the dependency. Keep the SQL in a fork file so no main migration number is taken. |
| Dependency | `specs/010-f05-import-history/` owns `import_runs` and adds the import and undo functions in new files in `requests` per shared decisions section 6.4 | Undo cannot tag or remove rows yet | Store nullable `import_run_id` with no default and no foreign key on `user_lists` and `user_list_items`. Feature 5 phase `010/confirmed-import-job` owns the import and undo functions. |
| Risk | Users and titles are soft-removed, so `ON DELETE CASCADE` and `ON DELETE SET NULL` do not fire | Rows stay after a person delete or match change | Use explicit deletes in `removePersonRow`, triggers on `titles` for the link, and tests for each path. |
| Risk | A later feature names a fixed fork migration number | Duplicate fork numbers make the migration loader refuse all fork files | Take the first free fork number at build time for `<next>_user_lists.sql` per shared decisions section 6.2. Other features do the same. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which fork number does this migration use? Decision: the first free number in `migrations/fork/` at build time, per shared decisions section 6.2. No spec fixes a number. Checks find the file by `*_user_lists.sql`.
- Is `import_run_id` nullable or defaulted to 0? Decision: shared decisions section 6.3 requires a nullable `import_run_id` with no default and no foreign key. It exists on `user_lists` and `user_list_items`. `NULL` means added by hand. Each has a partial index `WHERE import_run_id IS NOT NULL`.
- How does an item stay linked? Decision: shared decisions section 7.43. The same trigger form as the plays tables in `006/003-plays-and-hidden-tables`, so no HolyArrs Go file is edited for it. Imports get the link the same way.
- Does deleting a person rely on foreign-key cascade? Decision: no. The delete list removes items, sharing rows and lists explicitly because the user row stays.
<!-- /ANCHOR:questions -->

---
