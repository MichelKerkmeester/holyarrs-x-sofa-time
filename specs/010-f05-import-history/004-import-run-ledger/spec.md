---
title: "Feature Specification: Import run ledger and cleanup"
description: "An import needs a record of each run, its parts, its unmatched titles, its missing titles and the favourites it added, so later phases can show progress and undo one run. This phase adds the import_runs, import_run_parts, import_matches, import_missing and import_run_favourites tables in the fork migration series, store functions, table ownership and person-deletion cleanup."
trigger_phrases:
  - "import run ledger"
  - "import run tables and store"
  - "phase 4 import run ledger"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: import-run-ledger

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
| **Phase** | 4 of 11 |
| **Predecessor** | 003-guided-preview-shell |
| **Successor** | 005-confirmed-import-job |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and the four phase test commands in `phases.json` exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Import watch history from Sofa Time, Simkl or Trakt specification. It adds the import run ledger only. It adds no HTTP route, no job and no screen.

**Scope Boundary**: Creates `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` in the fork migration series, their store functions in `requests/store_import.go`, table ownership in structurecheck and cleanup in `accounts/store_delete_person.go`. It does not touch the plays, list or ratings tables of features 1, 4 and 7.

**Dependencies**:
- `specs/006-f01-watched-history/002-fork-migration-series/` supplies the `migrations/fork/` folder, the fork loader and its bookkeeping table.
- `specs/context/decisions/shared-decisions.md` gives feature 5 the import runs tables and says how our migration series works.
- `specs/context/decisions/shared-decisions.md` sections 5 and 6.3 give other feature tables a nullable `import_run_id` column without a cross-feature foreign key. This phase requests those columns from features 1, 4 and 7. Phase 005 adds the import and undo functions for plays and lists in new files in the package that owns each table.

**Deliverables**:
- Create `migrations/fork/<next>_import_runs.sql` with the five tables and indexes.
- Create `requests/store_import.go` with types and store functions for runs, parts, matches, missing titles and added favourites.
- Add table ownership for the five tables in `tools/structurecheck/allow.go`.
- Add `DELETE FROM import_runs WHERE user_id = ?` in `accounts/store_delete_person.go` and add `delete_person_import_test.go`.
- Add `store_import_test.go` for schema, store functions, cascade and idempotent delete.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has no table or store to record an import run, its per-part progress or its unresolved matches. Without that ledger a later job cannot report progress, and Undo cannot find exactly the rows one import added. HolyArrs 1.4.26 also has no `migrations/fork/` folder and no `import_runs`, `import_run_parts`, `import_matches` or `import_missing` table.

### Purpose
Add the import run ledger in the fork migration series with store functions that create runs, track parts, record a stop, store matches and missing titles, and delete one run without touching other rows.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/backend/internal/core/database/migrations/fork 2>&1 || true
rg -n "import_runs|import_run_parts|import_matches" app/backend || true
ls app/backend/internal/core/database/migrations/main | tail -1
ls: app/backend/internal/core/database/migrations/fork: No such file or directory
0338_email_cleared.sql
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` in one fork migration file with the next free fork number at build time.
- Add store types and functions in `requests/store_import.go` for create, read, list, state change, part state, match save, match list, match resolve, missing title save and list, added favourite save and list, mark stopped, mark undone and delete one run.
- Add `tableOwner` entries for the five tables as `requests` in `tools/structurecheck/allow.go`.
- Clear a person's import runs in `accounts/store_delete_person.go` with one SQL delete, and rely on foreign key cascades for parts, matches and missing titles.
- Add Go tests for the schema and bookkeeping, store functions, cascade delete, idempotent delete and person deletion.

### Out of Scope
- HTTP routes to start, read or undo an import run - later phase `../005-confirmed-import-job/` adds them.
- The import job and its write calls into features 1, 4 and 7 - later phase `../005-confirmed-import-job/`.
- The `user_plays`, `user_list_items`, `user_lists` and `user_ratings` tables and their `import_run_id` columns - features 1, 4 and 7 own them. This phase records the request and adds no such column.
- Match chooser API or screen - later phase `../009-match-chooser/`.
- A Sofa Time file path parser - later phase `../007-sofa-time-reader/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_import_runs.sql` | Create | Create `import_runs`, `import_run_parts`, `import_matches`, `import_missing`, `import_run_favourites` and their indexes in the fork migration series. |
| `app/backend/internal/requests/store_import.go` | Create | Types and store functions for the import run ledger. All SQL for the five tables lives here. |
| `app/backend/internal/requests/store_import_test.go` | Create | Tests for schema, create, state changes, part counts, match upsert, delete cascade and idempotent delete. |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add `tableOwner` entries for the five tables as `requests`. |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Add `DELETE FROM import_runs WHERE user_id = ?` beside the Trakt and Simkl deletes. |
| `app/backend/internal/accounts/delete_person_import_test.go` | Create | Test that deleting a person removes only their runs, parts, matches and missing titles. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Add a fork migration with the next free fork number that creates `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` with the columns and constraints in `plan.md`. | `(go test ./app/backend/internal/core/database/...)` passes and `ls app/backend/internal/core/database/migrations/fork/*_import_runs.sql` prints one path. |
| REQ-002 | The migration applies once on a fresh database and is recorded in the fork bookkeeping table from `specs/006-f01-watched-history/002-fork-migration-series/`. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the schema and bookkeeping subtest. |
| REQ-003 | `store_import.go` defines `ImportRun`, `ImportRunPart`, `ImportMatch`, `ImportMissing` and functions to create a run with one part row for each of the seven parts, read one run for a person, list runs for a person and change run state. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the create and read subtests. |
| REQ-004 | Create refuses an unknown source, a zero user id and a run with no enabled part. Create writes one `import_run_parts` row for every part in `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`, with state `queued` for an enabled part and `skipped` for a part not chosen. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the validation and parts subtests. |
| REQ-005 | State functions set `updated_at`, set `started_at` on first run, set `finished_at` on done or failed, set `undone_at` when undone, and update part counters and part errors. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the state and part counters subtests. |
| REQ-006 | Match save upserts on `import_id + part + kind + source_title + source_year`, resolve sets `tmdb_id` and `resolved_at`, and list returns only unresolved or all matches for a run and part. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the match subtests. |
| REQ-007 | Delete by import run id removes that run and cascades its parts and matches, leaves another run and its rows intact, and never names the tables of features 1, 4 or 7. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the delete subtests and `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`. |
| REQ-008 | `allow.go` maps `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` to `requests` in `tableOwner`. | `rg -n '"import_(runs|run_parts|matches|missing|run_favourites)"' app/backend/tools/structurecheck/allow.go` prints five lines and structurecheck exits 0. |
| REQ-009 | `accounts/store_delete_person.go` deletes the person's `import_runs` and the cascade removes their parts, matches and missing titles, while another person's runs stay. | `(go test ./app/backend/internal/accounts -run TestDeletePersonDropsImportRuns)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | Delete by import run id is idempotent. A second delete for the same id returns no error and leaves other rows intact. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the idempotent delete subtest. |
| REQ-011 | This phase adds no HTTP route, no screen owner and no message file. | `(rg -n 'HandleFunc|screenOwners|jobOwners' app/backend/internal/requests/store_import.go)` prints nothing and `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`. |
| REQ-013 | A stopped run keeps the state list and gets `stopped_at`. A missing title is saved once per run, kind and TMDB id and keeps what was done with it in `action`. | `(go test ./app/backend/internal/requests -run TestImportRun)` passes the stop and missing title subtests. |
| REQ-014 | A person has at most one run that is `queued` or `running`. `CreateImportRun` checks and inserts in one write transaction and returns `ImportRunActiveError` with the id of that run. Another person, and a run that ended, do not count. | `TestImportRun` starts two creates for one person at once and gets one run and one `ImportRunActiveError`, then creates again after `done`. |
| REQ-015 | A run has the switches `with_favourites` and `with_dropped`, a part has the counter `undated`, and a favourite a run added is saved once with the creation time it was written with. Deleting the run removes these rows. | `TestImportRun` passes the seven part, undated and favourite ledger subtests. |
| REQ-012 | The plan records the request to features 1, 4 and 7 for a nullable indexed `import_run_id` column without a cross-feature foreign key and records that phase 005 adds the import and undo functions for plays and lists in new files in the package that owns each table. | `rg -n 'import_run_id' specs/010-f05-import-history/004-import-run-ledger/plan.md` prints lines for features 1, 4 and 7. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run TestImportRun)` prints `ok`.
- **SC-002**: `(go test ./app/backend/internal/core/database/...)` and `(go test ./app/backend/internal/accounts/...)` print `ok`.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- **SC-004**: Deleting one import run or one person leaves all rows that do not belong to that run or person intact.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Fork migration series from `specs/006-f01-watched-history/002-fork-migration-series/`. | There is no `migrations/fork/` folder or fork bookkeeping table to add our file to. | Build after that phase. Pick the next free fork number at build time with `ls` and never hardcode a number in the spec. |
| Dependency | SQLite foreign keys are on (`core/database/store.go:451`). | Child rows do not cascade if a test opens a connection without the pragma. | Use `database.Open` in tests, which sets `foreign_keys(1)`, and test the cascade. |
| Risk | A later feature table with `import_run_id` is given a foreign key to `import_runs`. | Deleting a run could delete or null rows of those features, including pre-existing rows. | Shared decisions forbid a cross-feature foreign key. Request a plain nullable integer, have phase 005 add delete-by-import functions in the owner packages, and name the rule in the plan. |
| Risk | A new table is missing from `tableOwner` in `allow.go`. | `go test -tags structure ./app/backend/tools/structurecheck` fails. | Add all five tables to `tableOwner` as `requests` in the same change. |
| Risk | A person delete misses `import_runs` because `users` rows are kept with `removed_at` instead of deleted. | Their runs remain after account deletion. | Add the explicit `DELETE FROM import_runs WHERE user_id = ?` in `removePersonRow` and test it with another person's run present. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Recorded choice: the migration file number is the next free number in `migrations/fork/` at build time, as shared decisions require. The file is named `<next>_import_runs.sql`.
- Recorded choice: `source_year` is `INTEGER NOT NULL DEFAULT 0` so the unique key on `import_id + part + kind + source_title + source_year` compares real values when the year is unknown.
- Recorded choice: `user_id` has `REFERENCES users(id) ON DELETE CASCADE`, and `removePersonRow` still deletes by `user_id` because it keeps the `users` row with `removed_at`.
- Recorded choice: the feature tables request an `import_run_id` name as shared decisions say, while the run id column in `import_run_parts` and `import_matches` is `import_id` as research says.
- Recorded choice: shared decision 52 makes episodes and movies separate choices and counts. So the plays part of shared decision 5 is two parts, `movies` and `episodes`, and a run had five part rows. Shared decision 114 adds favourites and dropped shows, so a run has seven.
- Recorded choice: a stopped run is no new state. It ends `done` or `failed` with `stopped_at` set, so the state lists stay.
- No question blocks this phase.
<!-- /ANCHOR:questions -->

---
