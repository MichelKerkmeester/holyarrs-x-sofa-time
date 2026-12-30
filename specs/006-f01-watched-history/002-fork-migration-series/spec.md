---
title: "Feature Specification: Phase 2: fork-migration-series"
description: "Fork SQL files cannot use a number from the main migration list. This phase adds a fork migration folder and its own bookkeeping table so fork files run on holyarrs.db after the main migrations, with the same backup and checks."
trigger_phrases:
  - "fork migration series"
  - "phase 2 fork migration series"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: fork-migration-series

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
| **Phase** | 2 of 10 |
| **Predecessor** | 001-research-watched-history |
| **Successor** | 003-plays-and-hidden-tables |
| **Handoff Criteria** | Fork SQL files run in their own steps on holyarrs.db after the main migrations, with fork_schema_migrations, a pre-update backup, number collision refusal and tests that pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Watched history specification.

**Scope Boundary**: Only the fork migration runner and its bookkeeping table. No fork table, no HTTP route and no frontend change.

**Dependencies**:
- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass` and `specs/002-holyarrs-design-system/013-maintenance-release-gate` must be done first, and so must `specs/005-holyarrs-cli/009-fork-feature-commands` (`005/fork-feature-commands`). The first phase of a feature waits for all three (`shared-decisions.md` section 7 item 78 and section 8 item 117).
- `specs/006-f01-watched-history/001-research-watched-history/research/research.md` for the checked state of the migration loader and backup path.
- `specs/context/decisions/shared-decisions.md` section 1 for the separate migration folder and bookkeeping table.

**Deliverables**:
- A fork migration folder with the first file `0001_fork_schema.sql`.
- A fork migration runner in `forkmigrate.go`, hooked into `store.go`.
- Tests for clean start, upgrade, duplicate numbers, rollback, backup and newer data refusal.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs applies only files in `migrations/main` and books them in `schema_migrations`. A fork file placed in that folder would collide with a later upstream number or make an existing database skip upstream steps. A fork update needs its own numbered list on the same `holyarrs.db`, with the same backup and checks as the main list.

### Purpose
Run fork SQL files in their own numbered list after the main migrations, with their own bookkeeping table, backup and checks.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls app/backend/internal/core/database/migrations && rg -n 'schema_migrations|migrations/(main|events)' app/backend/internal/core/database/store.go app/backend/internal/core/database/migrate.go | head -10
events
main
app/backend/internal/core/database/migrate.go:133:// is "migrations/main" or "migrations/events". Tests of other packages use it
app/backend/internal/core/database/migrate.go:197:	if err := db.QueryRow("SELECT max(version) FROM schema_migrations").Scan(&v); err != nil {
app/backend/internal/core/database/migrate.go:217:// plan makes sure schema_migrations exists and returns the pending
app/backend/internal/core/database/migrate.go:225:		_, err := tx.Exec(`CREATE TABLE IF NOT EXISTS schema_migrations(
app/backend/internal/core/database/migrate.go:345:			if _, err := tx.Exec("INSERT INTO schema_migrations(version, name, applied_at) VALUES (?, ?, ?)",
app/backend/internal/core/database/store.go:180:		mainMig, _ = fs.Sub(embedded, "migrations/main")
app/backend/internal/core/database/store.go:183:		evMig, _ = fs.Sub(embedded, "migrations/events")
app/backend/internal/core/database/store.go:355:	for i, sub := range []string{"migrations/main", "migrations/events"} {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the folder `app/backend/internal/core/database/migrations/fork/` with `0001_fork_schema.sql` as the first fork file.
- Add `forkmigrate.go` to plan and apply fork SQL files in order, book them in `fork_schema_migrations`, refuse duplicate numbers and forbidden statements, refuse newer fork data, and expose the fork version.
- Hook the fork list into `Open` after the main and events migrations, with the same `backups` folder, pinned backup (decided by whether the database already held data, not by the fork version), sha256 file, step transaction, foreign key check and changed table check. The runner is the existing `migrate()`, told which bookkeeping table to write, not a copy of it.
- Add tests in `forkmigrate_test.go` and loader rules in `migrate_rules_test.go`.

### Out of Scope
- Personal tables and stores - phase `003-plays-and-hidden-tables` defines them.
- Changes to any file in `migrations/main` or `migrations/events` - upstream files stay untouched.
- HTTP routes and screens - this phase changes database startup only.
- Design system and code skill updates - no screen or app rule changes here.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/forkmigrate.go` | Create | Plan fork migrations, the series options and version helpers |
| `app/backend/internal/core/database/migrate.go` | Modify | `migrate()` takes optional series settings: bookkeeping table, copy name and whether data is held |
| `app/backend/internal/core/database/forkmigrate_test.go` | Create | Tests for the fork list, backup, rollback and refusal |
| `app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql` | Create | First fork step that records version 1 |
| `app/backend/internal/core/database/store.go` | Modify | Add the fork file set option, plan and run fork after main |
| `app/backend/internal/core/database/migrate_rules_test.go` | Modify | Add loader tests for the fork folder |
| `app/backend/internal/core/parts/table_fork.go` | Create | Empty home for the part owners of all fork routes: package clause and a comment. Each topic adds its own `init()` later |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Fork SQL files live in `migrations/fork` and are booked in `fork_schema_migrations` with columns `version INTEGER PRIMARY KEY`, `name TEXT NOT NULL`, `applied_at TEXT NOT NULL`. | `go test ./app/backend/internal/core/database -run TestForkMigrationsRunAfterMain` passes and `Store.ForkVersion` returns 1 on a fresh database. |
| REQ-002 | Fork steps run after the main and events migrations on `holyarrs.db`. A database at main version 0338 runs the fork files once and a second open runs none. | `go test ./app/backend/internal/core/database -run TestForkStartsAfterMainAndRunsOnce` passes. |
| REQ-003 | Duplicate fork numbers and forbidden statements are refused by the loader before any step runs. | `go test ./app/backend/internal/core/database -run TestForkLoaderRefusals` passes. |
| REQ-004 | A bad fork step rolls back the whole step and records no row in `fork_schema_migrations`. | `go test ./app/backend/internal/core/database -run TestForkBadStepIsUndone` passes. |
| REQ-005 | A database that already held data takes one pinned backup before pending fork steps run, also on the first fork run when the fork version is 0. The copy is named like a main copy, `main-pre-update-<main>-to-<main>-<time>.db` with the main version on both sides, because `backups/restore.go` only adopts `main` and `events` names. It has a matching sha256 file and disk space check. When the same start already took a main copy, no second copy is taken. | `go test ./app/backend/internal/core/database -run TestForkPreUpdateBackup` passes and covers a database at main 0338 with no fork rows, a later fork update, a start with main and fork steps pending (one copy), and a fresh database that takes no backup. `go test ./app/backend/internal/backups -run TestForkCopyIsAdopted` passes: the fork copy becomes a pre-update backup with `SchemaMain` equal to the main version. |
| REQ-006 | A database with a higher fork version than this build refuses to open with `NewerDataError` whose Label is `fork`. | `go test ./app/backend/internal/core/database -run TestForkNewerDataIsRefused` passes. |
| REQ-007 | Fork steps run with the same checks as main: one transaction per step, `foreign_key_check`, `integrity_check` on changed tables, `foreign_keys=ON` and normal `synchronous` restored after the run. | `go test ./app/backend/internal/core/database -run TestForkChecksAndPragmas` passes. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The fork schema version is readable for display by a new `ForkSchemaVersion()` function and by `Store.ForkVersion()` without changing the two return values of `SchemaVersions()`. | `go test ./app/backend/internal/core/database -run TestForkVersionHelpers` passes. |
| REQ-009 | A test that passes its own `Options.MainMigrations` and no `Options.ForkMigrations` runs no fork file, because fork files refer to real main tables that a fixture does not have. | `go test ./app/backend/internal/core/database -run TestForkSkippedWithFixtureMain` passes and the existing database tests pass unchanged. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/core/database/...)` exits 0 and prints `ok` for the database package.
- **SC-002**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-003**: On a fresh database, `fork_schema_migrations` holds version 1 and no fork file writes to `schema_migrations`.
- **SC-004**: A second `Open` on the same folder applies no fork step and writes no new backup.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phase `specs/006-f01-watched-history/001-research-watched-history` and the database test helpers in `app/backend/internal/core/database` | Blocked if upstream helpers change | Keep the fork runner in the database package and run the fork list through the existing `loadMigrations` and `migrate` functions. Check them after a repin. |
| Risk | Fork steps run in every test database and can change counts in existing database tests | Medium | Keep `0001_fork_schema.sql` to a comment only. Run the full database package tests and repair any test that counts only main tables. |
| Risk | The small change to `migrate()` alters how main migrations run | Medium | The new argument is variadic and empty for main and events. The existing migration and pre-update tests run unchanged. |
| Risk | A restored backup holds a newer fork version than the build, which `backups` cannot see because its metadata has only main and events versions | Low | Start refuses it with `NewerDataError`. The message names `fork`. Recording the fork version in backup metadata is left out of this phase. |
| Risk | `store.go` changes near the main and events plan loop conflict on a newer release | Medium | Keep the edits small and near `Options`, the `fs.Sub` calls, the migrate loop and `migrate()`. Reapply them by hand after `fork/repin.sh` reports a conflict and rerun the tests. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the fork version be shown in the owner UI in this phase? Decision: no UI change here. This phase exposes `ForkSchemaVersion()` and `Store.ForkVersion()` for a later display.
- Should the fork list run before the events list? Decision: keep the order main, events, fork. The fork list always runs after the main list on `holyarrs.db`.
- Should backup restore compare the fork version as well as main and events? Decision: not changed in this phase. `SchemaVersions()` keeps its two return values. The fork refused-open check protects a normal start, and restore comparison can follow in a later phase.
<!-- /ANCHOR:questions -->

---
