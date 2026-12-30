---
title: "Feature Specification: Phase 2: profile-tables-cleanup"
description: "HolyArrs has no tables for personal favourites or profile settings, and person deletion is a hand written list. This phase adds the two fork tables, their owners, their Go stores and the delete cleanup so later routes and feature 10 can read them."
trigger_phrases:
  - "profile tables cleanup"
  - "phase 2 profile tables cleanup"
  - "add favourites profile settings tables"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: profile-tables-cleanup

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
| **Phase** | 2 of 12 |
| **Predecessor** | 001-research-personal-profile |
| **Successor** | 003-own-profile-first-cut |
| **Handoff Criteria** | The fork migration creates `favourites` and `profile_settings`. Person deletion clears both. Exported stores for later routes and feature 10 exist with tests. The accounts, mediafiles, database and structure check commands pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Personal profile specification.

**Scope Boundary**: The fork migration, table owners, person delete cleanup and Go stores for two tables. No HTTP route, no screen, no message file and no design system or code skill change.

**Dependencies**:
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate`, which the first phase of every feature waits for (shared decision 78).
- `specs/006-f01-watched-history/002-fork-migration-series` for the fork migration folder `migrations/fork/` and its runner.
- `specs/context/decisions/shared-decisions.md` sections 1 and 2 for the separate fork series and table ownership.
- `specs/013-f08-personal-profile/001-research-personal-profile/research/research.md` sections 2.1, 2.2, 2.5 and 4.3.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- Fork migration `<next>_f08_profile.sql` with `favourites`, `profile_settings`, their checks and indexes.
- Two rows in `tableOwner` in `app/backend/tools/structurecheck/allow.go`.
- Two deletes in `removePersonRow` in `app/backend/internal/accounts/store_delete_person.go`.
- `accounts/store_profile_settings.go` and `mediafiles/store_favourites.go` with exported readers and writers and tests.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has no table for a person's favourites or profile settings. Its `media_favourites` table is a Jellyfin and Emby sync keyed by server and cannot hold a title outside the Library. Person deletion is a hand written list of deletes because rows stay after a soft delete. Any new table without an entry there keeps a removed person's rows.

### Purpose
Add the two fork tables with their owners, stores and person delete cleanup so later routes and feature 10 read and write them safely.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/backend/internal/core/database/migrations
ls app/backend/internal/core/database/migrations/fork 2>&1
rg -n 'CREATE TABLE (favourites|profile_settings)' app/backend/internal/core/database/migrations || echo 'no favourites or profile_settings table'
rg -n '"(favourites|profile_settings)"' app/backend/tools/structurecheck/allow.go || echo 'no tableOwner entries'
rg -n 'DELETE FROM (favourites|profile_settings)' app/backend/internal/accounts/store_delete_person.go || echo 'no person delete lines'
events
main
ls: app/backend/internal/core/database/migrations/fork: No such file or directory
no favourites or profile_settings table
no tableOwner entries
no person delete lines
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add a fork SQL file `app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql` with the next free four digit number at build time. It creates `favourites` and `profile_settings` with the exact columns, types, checks and indexes in `plan.md`.
- Add owner rows for the two tables to `tableOwner` in `app/backend/tools/structurecheck/allow.go`: `favourites` to `mediafiles` and `profile_settings` to `accounts`.
- Add `DELETE FROM favourites WHERE user_id = ?` and `DELETE FROM profile_settings WHERE user_id = ?` to `removePersonRow` in `app/backend/internal/accounts/store_delete_person.go`.
- Add `accounts/store_profile_settings.go` with `ProfileSettingsOf`, `PutProfileSettings`, `ProfileFactsOf`, the `ProfileSettings` and `ProfileFacts` types, and tests in `accounts/store_profile_settings_test.go`.
- Add `mediafiles/store_favourites.go` with `FavouriteKey`, `Favourite`, `FavouritesOf`, `FavouriteOf`, `AddFavourite`, `RemoveFavourite`, and tests in `mediafiles/store_favourites_test.go`.
- Add `accounts/delete_person_profile_test.go` to prove both tables are cleared while the user row stays.

### Out of Scope
- HTTP routes, request validation and answer shapes for favourites - owned by `../004-favourites-api-store/`.
- HTTP routes for profile settings and the other-person profile - owned by `../007-profile-edit-view-api/`.
- Screens, messages, design system pages and the code skill - phases 003, 005, 006, 008, 009 and 010 own them.
- The fork migration runner and `fork_schema_migrations` - owned by `specs/006-f01-watched-history/002-fork-migration-series`.
- Tables from other features in `specs/context/decisions/shared-decisions.md` section 2, such as lists, plays, ratings, import runs or public profiles.
- A cover upload, a `user_covers` table or a crop screen. Shared decision 53 makes the cover the backdrop of one of the person's favourites, kept as kind and TMDB id in `profile_settings`.
- Changes to upstream `migrations/main` or `user_profiles`, `user_avatars` or `media_favourites`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql` | Create | Two tables with checks and indexes and the next free number at build time |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add owners for the two tables to `tableOwner` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete both tables in `removePersonRow` |
| `app/backend/internal/accounts/delete_person_profile_test.go` | Create | Prove person deletion clears both tables |
| `app/backend/internal/accounts/store_profile_settings.go` | Create | Settings and facts types, readers and settings writer |
| `app/backend/internal/accounts/store_profile_settings_test.go` | Create | Default, write, isolation and facts tests |
| `app/backend/internal/mediafiles/store_favourites.go` | Create | Favourite types, list, single read, add and remove |
| `app/backend/internal/mediafiles/store_favourites_test.go` | Create | Schema checks, key matching, removed title and isolation tests |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The fork migration creates `favourites` and `profile_settings` with the exact columns, types, checks, primary keys and indexes in `plan.md`. | `(go test ./app/backend/internal/mediafiles -run TestFavouriteSchemaAndChecks)` and `(go test ./app/backend/internal/accounts -run TestProfileSettingsDefaultsAndUpsert)` pass. |
| REQ-002 | When a person has no row, `ProfileSettingsOf` returns `ShowFavourites` and `ShowLists` true, `ShowTotals`, `ShowActivity` and `ShowScores` false, and an empty cover (shared decision 54). `PutProfileSettings` upserts one row per person and keeps people apart. | `(go test ./app/backend/internal/accounts -run TestProfileSettingsDefaultsAndUpsert)` passes. |
| REQ-003 | `ProfileFactsOf` returns `ID`, `DisplayName`, `Username`, `AvatarURL`, `Role`, `MaxRating`, `State` and `Removed` for an existing person. It returns `sql.ErrNoRows` for a missing id. `AvatarURL` is nil without a picture and the avatar address with one. | `(go test ./app/backend/internal/accounts -run TestProfileFactsOf)` passes. |
| REQ-004 | The cover is kept as `cover_kind` and `cover_tmdb_id` in `profile_settings`. Both are empty or both are set, and the kind is `movie` or `show`. | `(go test ./app/backend/internal/accounts -run TestProfileSettingsCover)` passes. |
| REQ-005 | `favourites` keys a row by `(user_id, kind, tmdb_id, ref)` with `kind` in `movie` and `show` and at least one of `tmdb_id` or `ref` set. `FavouritesOf` lists one person's rows newest first and fills `title_id`, `name`, `year`, `poster` and `backdrop` from a non-removed Library title when the key matches. `on_server` is true only when that title has a present file in its main Version. A soft-removed title stays a favourite with `on_server` false and matches again when the title is active. A matched title with no file yet has `on_server` false. `TestFavouritesOfMatchesKeysAndKeepsRemovedTitle` covers all three. | `(go test ./app/backend/internal/mediafiles -run 'TestFavouriteSchemaAndChecks|TestFavouritesOfMatchesKeysAndKeepsRemovedTitle|TestFavouriteWritesArePerPersonAndIdempotent')` passes. |
| REQ-006 | `removePersonRow` deletes the removed person's rows from `favourites` and `profile_settings` in the same write. The `users` row stays with `state = 'disabled'` and `removed_at` set. | `(go test ./app/backend/internal/accounts -run TestDeletePersonClearsProfileTables)` passes. |
| REQ-007 | `tableOwner` names `mediafiles` for `favourites` and `accounts` for `profile_settings`. No store file names a table of another owner. | `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Later phases and feature 10 read the data through exported functions named `ProfileSettingsOf`, `ProfileFactsOf` and `FavouritesOf`. They never run SQL on `users`, `user_profiles`, `user_avatars`, `profile_settings` or `favourites` from another owner. | `(rg -n 'func (ProfileSettingsOf|ProfileFactsOf|FavouritesOf)' app/backend/internal/accounts/store_profile_settings.go app/backend/internal/mediafiles/store_favourites.go)` prints three lines and the structure check passes. |
| REQ-009 | `FavouriteOf` reads one key for one person and returns found false when absent. `AddFavourite` is idempotent and keeps the first `created_at`. `RemoveFavourite` deletes only that person and key. | `(go test ./app/backend/internal/mediafiles -run TestFavouriteWritesArePerPersonAndIdempotent)` passes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/...)` exits 0 and prints `ok` for both packages.
- **SC-002**: `(go test ./app/backend/internal/core/database/...)` exits 0 and a fresh database has both tables after open.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 with no new allowlist entry.
- **SC-004**: `route-table.txt` and `docs/dev/api-routes.md` stay unchanged because this phase adds no route.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series` for `migrations/fork/` | The migration file has no folder or runner without it | Wait for that phase. Pick the next free number at build time and never reserve one in this spec. |
| Risk | A newer release or another feature adds a fork file with the same number | The loader refuses duplicate numbers | Take the next free number when the file is created and check `ls app/backend/internal/core/database/migrations/fork` again after a repin. |
| Risk | A future table with a person is added without a delete line | A removed person's rows stay behind | `TestDeletePersonClearsProfileTables` checks both tables and names the file to edit beside `removePersonRow`. |
| Risk | A soft-removed title is joined as on server | A deleted title shows as present | The Library join filters `titles.state != 'removed'` and the store test removes and re-adds a title. |
| Risk | `accounts` cannot import `mediafiles` because accounts is layer 2 and mediafiles is layer 3 | Favourite reads from profile routes would break layering | `favourites` belongs to `mediafiles` layer 3. Profile view routes in phase 007 live in `mediafiles` and call `accounts.ProfileFactsOf`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `favourites` carry an `import_run_id` for import undo? Decision: no. Feature 5 does import favourites. It records them in its own table `import_run_favourites`, so an Undo removes only those (shared decisions 114 and 128).
- Should the stores live on `*sql.DB` or an interface? Decision: exported readers take `database.Querier` or `database.Lister` and writers take `database.Execer`. Both `*sql.DB` and `*sql.Tx` fit them, so later handlers keep one write transaction.
- Should a missing `profile_settings` row be inserted on read? Decision: no. `ProfileSettingsOf` returns the defaults of shared decision 54 without a write.
- Should favourite matching use the TMDB id or both id and ref? Decision: match by `tmdb_id` when set, else by `ref` split as `source:id` against `titles.source_ids`. Both parts stay in the key.
<!-- /ANCHOR:questions -->

---
