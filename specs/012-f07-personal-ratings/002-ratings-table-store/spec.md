---
title: "Feature Specification: Personal ratings table and store"
description: "HolyArrs has no table or store for a person's own score of a movie, show or season. This phase adds user_ratings through the fork migration series, keeps one private score per person, title and season, clears rows when a person is deleted, and exports helpers for imports and public profiles."
trigger_phrases:
  - "ratings table and store"
  - "user_ratings migration"
  - "personal rating store"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: ratings-table-store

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
| **Phase** | 2 of 6 |
| **Predecessor** | 001-research-personal-ratings |
| **Successor** | 003-ratings-api |
| **Handoff Criteria** | Fork migration `<next>_user_ratings.sql` exists, `requests/store_ratings.go` passes its schema, store, import, profile reader and validation tests, person delete clears `user_ratings`, the table owner entry exists in `structurecheck/allow.go`, and the listed Go tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Personal ratings specification.

**Scope Boundary**: The fork migration for `user_ratings`, its SQL store and exported helpers, person delete cleanup, the delete test seed and the structure check table owner entry. No HTTP route, no screen, no message file and no design system or code skill change.

**Dependencies**:
- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/`, the groundwork that the first phase of every feature waits for (shared decisions section 7 item 78).
- `specs/006-f01-watched-history/002-fork-migration-series/` for the `migrations/fork/` folder, the `fork_schema_migrations` bookkeeping table and its backup and checks.
- `specs/context/decisions/shared-decisions.md` sections 2, 3, 5 and 6 for table ownership, the `user_ratings` name, Kid rules and the nullable `import_run_id` column with no default and no foreign key.
- `specs/012-f07-personal-ratings/001-research-personal-ratings/` for the checked 1.4.26 code paths.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- Fork migration `<next>_user_ratings.sql` with the exact `user_ratings` columns, checks and indexes.
- `requests/store_ratings.go` with Go types, validation, SQL, list, title, save, delete, import and profile reader helpers.
- `requests/store_ratings_test.go` covering schema checks, upsert, reads, import and undo, profile reader and validation.
- One delete line in `accounts/store_delete_person.go` and a check in `accounts/delete_person_test.go`.
- `user_ratings` mapped to the `requests` owner in `tools/structurecheck/allow.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 keeps scores only from other places such as TMDB, OMDb and Trakt. There is no table or store for a person's own score, so every later ratings route and screen has nowhere to save or read it. A removed person's future ratings must also be cleared with their other private rows.

### Purpose
Add one private `user_ratings` row per person, title kind, TMDB id and season in the fork migration series, with store helpers that routes, imports and public profile readers can call, and clear those rows when a person is deleted.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (ls app/backend/internal/core/database/migrations && ls app/backend/internal/core/database/migrations/main | tail -3 && rg -n 'user_ratings' app/backend || echo 'no user_ratings')
events
main
0291_iptorrents_cookie_site.sql
0305_downloader_plugin.sql
0338_email_cleared.sql
no user_ratings
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add fork migration `<next>_user_ratings.sql` with `user_ratings`, its primary key, checks and three indexes. `<next>` is the first free number in `migrations/fork/` when the phase is built. No spec fixes a number except `0001_fork_schema.sql` from feature 1. Check the folder at build time.
- Add `requests/store_ratings.go` with the `Rating`, `RatingInput`, `RatingImportRow`, `ProfileRating` and `RatingDB` types plus the SQL and functions named in `plan.md`. `Rating` and `RatingInput` carry the optional `import_run_id` (shared decisions section 7 items 74 and 77).
- Add `requests/store_ratings_test.go` with tests for schema checks, input validation, upsert and import clearing, own reads and delete, import and undo, and the profile reader.
- Add `DELETE FROM user_ratings WHERE user_id = ?` to the statement list in `accounts/store_delete_person.go` and seed and check a rating row in `accounts/delete_person_test.go`.
- Add `"user_ratings": "requests"` to `tableOwner` in `tools/structurecheck/allow.go`.

### Out of Scope
- HTTP routes, JSON request validation responses, permissions, scopes, part owners, OpenAPI and route snapshots - phase `003-ratings-api` adds the four routes.
- Still to rate, the rating tile and sheet, the prompt and the `/profile/ratings` page - phases `004-score-tile-and-sheet`, `005-still-to-rate` and `006-rating-prompt` own them.
- The `import_runs` table and its foreign key - feature 5 owns `import_runs`. This phase stores only a plain nullable `import_run_id` INTEGER with no default and no foreign key, as shared decisions sections 5 and 6 say.
- Sharing, public visibility and household averages - features 8 and 10 own visibility and the later optional phase owns averages. Notes stay private.
- Main migration edits or the main migration snapshot - the new file lives in `migrations/fork/` and feature 1 owns its migration checks. Do not edit `baseline-migrations.txt`.
- Design system and code skill changes - no screen or app rule changes in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_ratings.sql` | Create | `user_ratings` table, checks and indexes |
| `app/backend/internal/requests/store_ratings.go` | Create | Rating types, validation and all rating SQL |
| `app/backend/internal/requests/store_ratings_test.go` | Create | Schema, store, import, profile reader and validation tests |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete a removed person's rating rows |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Seed and assert a removed person's rating row |
| `app/backend/tools/structurecheck/allow.go` | Modify | Name `requests` as owner of `user_ratings` |

The phase list names `accounts/store_delete_person_test.go`, but 1.4.26 has no such file. The person delete tests live in `accounts/delete_person_test.go`, so this phase edits that file. Check `ls app/backend/internal/core/database/migrations/fork` before the migration is created, choose the first free number as `<next>`, and update every reference in this folder in the same change.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The fork migration `*_user_ratings.sql` creates `user_ratings` with the exact columns, primary key, checks and three indexes in `plan.md`. Bad kind, empty TMDB id, negative season, score outside 1 to 10, note over 280 characters and a movie with nonzero season fail SQLite checks. Show rows with season 0 and with season 1 pass. | `(go test ./app/backend/internal/requests -run TestUserRatingsSchemaAndChecks -v)` prints `PASS` and `ok`. |
| REQ-002 | Store validation rejects bad kind, nonnumeric or empty TMDB id, negative season, movie with nonzero season, score outside 1 to 10 and notes over 280 characters. A save replaces score, note and `import_run_id` for the same key while keeping `created_at`. A save without an `import_run_id` clears it. A save with one keeps it, so an Undo puts the row back with its origin. | `(go test ./app/backend/internal/requests -run 'TestRatingInputValidation|TestUpsertRatingUpdatesRowAndClearsImportRunID' -v)` prints `PASS` for both tests. |
| REQ-003 | Own rows read by `user_id` only. The history list is newest first with a stable kind, TMDB id and season tie break. The title read returns every season row for that kind and TMDB id. Delete removes one season row and reports no error when no row matches. | `(go test ./app/backend/internal/requests -run TestRatingListAndTitle -v)` prints `PASS` and `ok`. |
| REQ-004 | `ImportRatings` inserts only keys with no existing rating, sets `import_run_id` and never overwrites a manual rating. `DeleteRatingsByImport` deletes only rows for that person and import run id. Imported rows count as rated. A batch with one invalid row returns an error and inserts nothing. A manual save clears `import_run_id` so import undo keeps the edited row. An Undo that sends the id back makes import undo remove it again. | `(go test ./app/backend/internal/requests -run TestImportRatingsAndDeleteByImport -v)` prints `PASS` and `ok`. |
| REQ-005 | `RatingsForProfile` returns `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` and never reads `note`. It rejects an unknown, disabled or removed person with `ErrRatingPersonUnavailable`. `ImportRatings` rejects those people the same way. | `(go test ./app/backend/internal/requests -run TestRatingsForProfileHidesNotesAndRejectsInactivePeople -v)` prints `PASS` and `ok`. |
| REQ-006 | Removing a person deletes their rows in `user_ratings` while the soft-deleted user row stays. | `(go test ./app/backend/internal/accounts -run TestDeletedPersonRatingsAreRemoved -v)` prints `PASS` and `ok`. |
| REQ-007 | `user_ratings` is owned by `requests` in `tools/structurecheck/allow.go`. All SQL for it stays in `requests/store_ratings.go`. | `(go test -tags structure ./app/backend/tools/structurecheck -run 'TestTableOwnership|TestSQLOnlyInStore|TestFileSizeCap')` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The migration number is the first free fork number. At build time, before creating the file, `ls app/backend/internal/core/database/migrations/fork` shows no file ending `_user_ratings.sql`, and `migrations/main` stays unchanged at 0338. | `(ls app/backend/internal/core/database/migrations/main | tail -1)` prints `0338_email_cleared.sql` and `rg -n 'user_ratings' app/backend/internal/core/database/migrations/main` prints nothing. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` exits 0 and prints `ok` for each package.
- **SC-002**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- **SC-003**: A movie row with season 1, a score of 0, a score of 11, a note of 281 characters and an empty TMDB id each fail a database check.
- **SC-004**: Saving the same key twice leaves one row with the new score and note, a cleared `import_run_id` and the first `created_at`.
- **SC-005**: Deleting a person leaves zero `user_ratings` rows for that person and keeps the soft-deleted user row.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series/` | Blocked until fork migrations load and apply files after main migrations | Build on its loader and bookkeeping table. Run its database tests before this phase and confirm `0001_fork_schema.sql` exists. |
| Dependency | Feature 5 import runs calls `ImportRatings` and `DeleteRatingsByImport` | Medium | Keep the exported helpers in `requests/store_ratings.go`, pass a transaction through `RatingDB`, keep `import_run_id` nullable with no default and no foreign key, and test undo behavior now. Feature 5 calls these functions exactly as defined here, as shared decisions section 6 item 4 says. |
| Risk | Another phase takes the next free fork number before this phase | Medium | Check `ls app/backend/internal/core/database/migrations/fork` as the first task and choose the first free number. Update the file path, plan and tests in the same change. |
| Risk | A store function ignores `user_id` or returns another person's row | High | Scope every SELECT, UPDATE and DELETE by `user_id`. Test two people with the same title and season and assert each reads only their own row. |
| Risk | Upstream edits in `store_delete_person.go`, `delete_person_test.go` and `allow.go` conflict on a newer release | Medium | Keep each edit to one DELETE line or one map entry. Reapply after `fork/repin.sh` and rerun the requests, accounts and structure tests. |
| Risk | The note limit counts bytes in Go but characters in SQLite | Low | Validate notes with `utf8.RuneCountInString` and keep the SQLite `length(note) <= 280` check. Test a 280-character multi-byte note and a 281-character note. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What is the table name? Decision: `user_ratings`, as `specs/context/decisions/shared-decisions.md` says. Feature 5 must use this name and not `ratings`.
- Which migration number is used? Decision: the first free number in `migrations/fork/` when the phase is built, named `<next>_user_ratings.sql`. No spec fixes the number except `0001_fork_schema.sql` from feature 1. Check the folder at build time.
- Is `import_run_id` a foreign key? Decision: no. It is a plain nullable INTEGER with no default and no foreign key, with an index, because feature 5 builds after this phase and shared decisions sections 5 and 6 ask for no foreign key.
- Does `RatingsForProfile` include notes? Decision: no. It never selects `note` and includes `imported` from `import_run_id IS NOT NULL` so feature 10 can apply its imported-history rule.
- What do exported helpers do for a removed or disabled person? Decision: return `ErrRatingPersonUnavailable`. Store reads and writes for signed-in routes remain scoped by `user_id`.
- Should `baseline-migrations.txt` change? Decision: no. The new file lives in `migrations/fork/`, and feature 1 owns the fork migration baseline and snapshot.
<!-- /ANCHOR:questions -->

---
