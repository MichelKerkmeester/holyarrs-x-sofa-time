---
title: "Feature Specification: Phase 3: plays-and-hidden-tables"
description: "HolyArrs stores only owner watched marks in watched_local, with one mark per item and no person or dated play rows. This phase adds user_plays and user_unwatched, their stores, person delete and match change handling, and copies the owner's watched_local marks once."
trigger_phrases:
  - "plays and hidden tables"
  - "phase 3 plays and hidden tables"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: plays-and-hidden-tables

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
| **Phase** | 3 of 10 |
| **Predecessor** | 002-fork-migration-series |
| **Successor** | 004-personal-plays-api |
| **Handoff Criteria** | Both personal tables, their stores, person delete and title re-match handling exist, the owner's watched_local marks are copied once, and the listed Go tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Watched history specification.

**Scope Boundary**: Both personal tables, their store functions, the owner mark copy, person delete handling, title match change handling and table ownership entries. No HTTP route and no screen.

**Dependencies**:
- `specs/006-f01-watched-history/002-fork-migration-series` for the fork migration folder and `fork_schema_migrations`.
- `specs/context/decisions/shared-decisions.md` sections 2, 3 and 5 for table ownership, Kid rules and the nullable `import_run_id` column.

**Deliverables**:
- Fork migration `<next>_user_plays.sql` with both tables, checks, indexes, triggers and the owner copy.
- Store functions in `store_plays.go` and tests in `store_plays_test.go`.
- Person delete lines in `accounts/store_delete_person.go` with a test in `accounts/delete_person_test.go`.
- Match change handling in `mediaservers/store_change_match.go`.
- Table owner entries in `tools/structurecheck/allow.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs keeps watched marks for the owner only in `watched_local`, keyed by title id, with no person, no rewatch rows and no way to hide a synced play. A personal history needs per-person rows keyed by kind and TMDB id or ref, and those rows must survive a person delete and a title match change without leaking or being deleted by mistake.

### Purpose
Store every person's plays and hidden plays in two fork tables with stores, cleanup and re-match handling, and copy the owner's existing `watched_local` marks once.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -n 'CREATE TABLE (watched_local|user_plays|user_unwatched)|user_plays|user_unwatched' app/backend/internal/core/database/migrations/main app/backend/internal/accounts/store_delete_person.go app/backend/internal/mediaservers/store_change_match.go
app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3:CREATE TABLE watched_local (
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add fork migration `<next>_user_plays.sql` with `user_plays` and `user_unwatched`, their checks, indexes, title link triggers on `titles` after insert and after update, and the one-time copy from `watched_local`.
- Add `store_plays.go` with the Go types and all SQL for both tables, key lookup by kind and TMDB id or ref (also against `titles.source_ids`), saving `title_id` with every play and hidden row, hidden row upsert, and unlink and relink helpers for title changes.
- Copy owner `watched_local` rows with `watched=1` to `user_plays` and rows with `watched=0` to `user_unwatched` with `hidden_before` equal to `last_watched_at`.
- Add both tables to the delete list in `accounts/store_delete_person.go`.
- Clear `title_id` on personal rows in `mediaservers/store_change_match.go` instead of deleting the rows, then relink rows to any current Library title with the same key.
- Add both tables to `tableOwner` in `app/backend/tools/structurecheck/allow.go`.

### Out of Scope
- HTTP routes, JSON request fields and route permissions - phase `004-personal-plays-api` adds them.
- Synced rows from `watch_state`, Trakt, Simkl or Kodi and the 24 hour dedupe - phase `005-synced-join-and-dedupe`.
- The `import_runs` table and its foreign key - feature 5 owns that table. This phase adds only nullable `import_run_id` with no default, an index and no foreign key, as `shared-decisions.md` section 5 says.
- Frontend parts, the history page and message files - later phases.
- Watch duration - `user_plays` has no `watch_ms` column. Hours are worked out from Library runtime by feature 9 and marked as an estimate, as `shared-decisions.md` section 6 item 7 says.
- Import and undo functions for plays - feature 5 phase `010/confirmed-import-job` adds them in a new file in `mediaservers`, as `shared-decisions.md` section 6 item 4 says.
- Design system and code skill updates - no screen or app rule change here.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_plays.sql` | Create | Both tables, checks, indexes, triggers and owner copy |
| `app/backend/internal/mediaservers/store_plays.go` | Create | Go types and store functions for both tables |
| `app/backend/internal/mediaservers/store_plays_test.go` | Create | Schema, copy, store, match change and removed title tests |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete both tables for a removed person |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Check that both tables are cleared on person delete |
| `app/backend/internal/mediaservers/store_change_match.go` | Modify | Clear and relink personal rows on a match change |
| `app/backend/tools/structurecheck/allow.go` | Modify | Name mediaservers as owner of both tables |

Release 1.4.26 has no `accounts/store_delete_person_test.go`. Its person delete tests live in `accounts/delete_person_test.go`, so this phase adds the case there and `phases.json` names that file.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `<next>_user_plays.sql` creates `user_plays` and `user_unwatched` with the columns, checks, audit columns, unique hidden key and indexes in `plan.md`. Bad key and bad shape rows are refused by SQLite checks. | `go test ./app/backend/internal/mediaservers -run 'TestUserPlaysSchemaAndChecks|TestUserUnwatchedSchemaAndChecks'` passes. |
| REQ-002 | On the first open after the user plays migration, owner `watched_local` rows with `watched=1` become `user_plays` rows and rows with `watched=0` become `user_unwatched` rows with `hidden_before=last_watched_at`. A second open copies nothing. | `go test ./app/backend/internal/mediaservers -run TestOwnerWatchedLocalCopyRunsOnce` passes. |
| REQ-003 | The copy uses `titles.source_ids` tmdb id only when it is numeric and does not equal the `tvdb` or `tvmaze` id. When that TMDB id is not valid, the copy uses a ref of `tvmaze:id`, `tvdb:id` or `imdb:id` from the first present id in that order. A title with state `removed` gets `title_id` NULL. | `go test ./app/backend/internal/mediaservers -run TestOwnerWatchedLocalCopyKeys` passes and covers a copied TMDB id equal to the `tvdb` or `tvmaze` id. |
| REQ-004 | `store_change_match.go` clears `title_id` on both personal tables for the changed title instead of deleting rows, and relinks rows to another current Library title with the same key when one exists. | `go test ./app/backend/internal/mediaservers -run TestMatchChangeKeepsPlaysAndClearsTitleID` passes. |
| REQ-005 | A title whose state becomes `removed` clears `title_id` on both personal tables without deleting rows. A title restored to another non-removed state relinks matching rows. | `go test ./app/backend/internal/mediaservers -run TestRemovedTitleClearsLinks` passes. |
| REQ-006 | `removePersonRow` deletes the person's rows in `user_plays` and `user_unwatched`. | `go test ./app/backend/internal/accounts -run TestDeletedPersonPlaysAreRemoved` passes. |
| REQ-007 | Both tables are owned by `mediaservers` in `structurecheck/allow.go`, and their `title_id` foreign keys have indexes. | `go test -tags structure ./app/backend/tools/structurecheck` and `go test ./app/backend/internal/core/database -run TestForeignKeysToBigTablesHaveAnIndex` pass. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | `user_plays.import_run_id` is INTEGER NULL, with no default, index `user_plays_import_run` and no foreign key until feature 5 defines `import_runs`. | `go test ./app/backend/internal/mediaservers -run TestUserPlaysImportRunColumnNoForeignKey` passes. |
| REQ-009 | A play or hidden row gets its `title_id` when it is saved, for a TMDB id and for a ref. A title added after the mark links the row through the `AFTER INSERT ON titles` trigger, and an update links it through the `AFTER UPDATE` trigger, as `shared-decisions.md` section 7 item 43 says. | `go test ./app/backend/internal/mediaservers -run 'TestTitleAddedLinksPlays|TestSaveSetsTitleID' -count=1` passes, marks first and adds the title afterwards, and checks both tables. |
| REQ-010 | The owner copy never stops the update. A mark with no usable key or a wrong shape is left out. Two Library titles with the same key give one hidden row with the newer `hidden_before`. With no owner account nothing is copied. | `go test ./app/backend/internal/mediaservers -run TestOwnerCopyOddRows` passes. |
| REQ-011 | A play without a known day is stored with `watched_at = ''`. The store writes `''` for a zero time, reads it back as a zero time, and lists such plays after every dated play. | `go test ./app/backend/internal/mediaservers -run TestUndatedOwnPlay` passes: one dated and one undated play, the undated one comes last and reads back with a zero time. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0 and prints `ok` for both packages.
- **SC-002**: `(go test ./app/backend/internal/core/database/...)` exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: A database opened twice after the user plays migration has one copy of each owner `watched_local` mark and no duplicate rows.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series` | Blocked until fork migrations run | Build on `ForkMigrations` and `fork_schema_migrations` from that folder. Run its tests before this phase. |
| Dependency | Feature 5 import undo reads `import_run_id` and owns `import_runs` | Medium | Use the shared-decisions name `import_run_id`, keep it nullable with no default and no foreign key, and add the index now. |
| Risk | Copy SQL sees bad or removed titles and fails a check | Medium | Filter to `kind IN ('movie', 'show')` with valid shape, set `title_id` NULL for `removed`, and test odd rows. |
| Risk | A match change runs before the title gets its new ids | High | Clear `title_id` in `ForgetMatchTx` and exclude the changed title from relink. Database triggers on `titles` clear stale links and link matching keys after the update. |
| Risk | Upstream edits in `store_delete_person.go`, `store_change_match.go` and `allow.go` conflict on a newer release | Medium | Keep each edit to an append or one helper call, then rerun the mediaservers and accounts tests after `fork/repin.sh`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Research used another name for the import undo column, while `shared-decisions.md` sections 5 and 6.3 call it `import_run_id`. Decision: use `import_run_id` everywhere.
- Which ref is stored when a show has no valid TMDB id? Decision: a tmdb value counts only when it is numeric and not equal to `tvdb` or `tvmaze`, matching phase 6 `playTarget`. Otherwise choose the first present id in the order `tvmaze`, `tvdb`, `imdb` and store `source:id`, as `asks.ref` does.
- What audit actor does the SQL copy write? Decision: write `{"kind":"system"}` in `created_by` and `updated_by`, matching `database.System`.
- Should `user_unwatched` carry `import_run_id`? Decision: no. Shared decisions name own plays, list items and ratings only.
<!-- /ANCHOR:questions -->

---
