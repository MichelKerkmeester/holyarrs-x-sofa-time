---
title: "Implementation Plan: Phase 2: profile-tables-cleanup"
description: "Add one fork SQL file with favourites and profile_settings, name their owners, clear them when a person is deleted, and add the accounts and mediafiles stores with tests."
trigger_phrases:
  - "profile tables cleanup plan"
  - "favourites profile settings migration plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: profile-tables-cleanup

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite through the HolyArrs database package |
| **Framework** | HolyArrs backend modules `accounts` (layer 2) and `mediafiles` (layer 3) |
| **Storage** | Two new tables in the fork migration series on `holyarrs.db` |
| **Testing** | `go test` in accounts, mediafiles and database, plus the structure check with `-tags structure` |

### Overview
Add `app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql` with `favourites` and `profile_settings`. Name the table owners in `tools/structurecheck/allow.go`, add the two deletes to `removePersonRow`, and write the store files with unit tests. The phase adds no HTTP route, no screen and no message file.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are built
- [ ] Fork migration folder `app/backend/internal/core/database/migrations/fork` exists from feature 1 and the next free four digit number is known

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/...)` prints `ok` for both packages
- [ ] `(go test ./app/backend/internal/core/database/...)` prints `ok`
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Fork schema with owner stores

### Key Components
- **`app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql`**: One fork step that creates the two tables, their checks and indexes. The file number is the next free four digit number in `migrations/fork/` at build time. Feature 1 owns `0001_fork_schema.sql` and the runner. Other features create their own SQL files beside it, so the build check reads the folder and takes the next number. No other number is fixed here.
- **`app/backend/tools/structurecheck/allow.go`**: Two new rows in `tableOwner`. `TestTableOwnership` lets only the owner package name a table in SQL. `accounts` is layer 2 and cannot import `mediafiles` layer 3, so `favourites` belongs to `mediafiles` beside `titles` and the Kid helpers.
- **`app/backend/internal/accounts/store_delete_person.go`**: Two lines in the statement list of `removePersonRow`. A person delete is a soft delete, so `ON DELETE CASCADE` never fires. The file is already allowlisted in `app/backend/tools/structurecheck/testdata/sql-outside-store.txt`.
- **`app/backend/internal/accounts/store_profile_settings.go`**: The `ProfileSettings` and `ProfileFacts` types, readers and settings writer. `ProfileSettingsOf` and `ProfileFactsOf` are the read contract for phase 007 routes and feature 10.
- **`app/backend/internal/mediafiles/store_favourites.go`**: The `FavouriteKey` and `Favourite` types, the read contract `FavouritesOf`, single read `FavouriteOf`, and the idempotent `AddFavourite` and `RemoveFavourite` helpers.

### Tables and exact columns

`favourites` in the fork migration:

| Column | Type and rule |
|--------|---------------|
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (`kind IN ('movie','show')`) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' (`source:id`, for example `tvmaze:82`) |
| `created_at` | TEXT NOT NULL, written with `database.FormatTime` |

Primary key: `PRIMARY KEY (user_id, kind, tmdb_id, ref)`.
Table check: `CHECK (tmdb_id <> '' OR ref <> '')`.
Indexes: `favourites_title ON favourites(kind, tmdb_id, ref)` and `favourites_user ON favourites(user_id, created_at DESC)`.
No `title_id` column and no `import_run_id` column exist on this table.

`profile_settings` in the fork migration (shared decisions 53 and 54):

| Column | Type and rule |
|--------|---------------|
| `user_id` | INTEGER PRIMARY KEY REFERENCES `users(id)` ON DELETE CASCADE |
| `show_favourites` | INTEGER NOT NULL DEFAULT 1 CHECK (`show_favourites IN (0,1)`) |
| `show_lists` | INTEGER NOT NULL DEFAULT 1 CHECK (`show_lists IN (0,1)`) |
| `show_totals` | INTEGER NOT NULL DEFAULT 0 CHECK (`show_totals IN (0,1)`) |
| `show_activity` | INTEGER NOT NULL DEFAULT 0 CHECK (`show_activity IN (0,1)`) |
| `show_scores` | INTEGER NOT NULL DEFAULT 0 CHECK (`show_scores IN (0,1)`) |
| `cover_kind` | TEXT NOT NULL DEFAULT '' CHECK (`cover_kind IN ('','movie','show')`) |
| `cover_tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `updated_at` | TEXT NOT NULL DEFAULT '' |

Table check: `CHECK ((cover_kind = '') = (cover_tmdb_id = ''))`.
There is no overall visibility column. Name and picture are visible to every signed-in person who is not a Kid, and each switch opens one part.

`shared-decisions.md` section 2 gives the fork migration series to feature 1, so this phase creates no `fork_schema_migrations` table and changes no runner. It defines no table of another feature.

### Go types and store functions

In `accounts/store_profile_settings.go`:

| Symbol | Type or signature | Rule |
|--------|-------------------|------|
| `ProfileSettings` | struct with `ShowFavourites`, `ShowLists`, `ShowTotals`, `ShowActivity`, `ShowScores` bool, `CoverKind string` and `CoverTMDBID string` | Settings of one person |
| `ProfileSettingsOf` | `func ProfileSettingsOf(ctx context.Context, q database.Querier, userID int64) (ProfileSettings, error)` | With no row returns favourites and lists true, the other switches false and an empty cover |
| `PutProfileSettings` | `func PutProfileSettings(ctx context.Context, q database.Execer, userID int64, s ProfileSettings, at string) error` | Upserts one row, writes booleans as 1 or 0 and sets `updated_at` to `at` |
| `ProfileFacts` | struct with `ID int64`, `DisplayName string`, `Username string`, `AvatarURL *string`, `Role string`, `MaxRating string`, `HiddenParts []string`, `State string`, `Removed bool` | Facts read by phase 007 and feature 10 |
| `ProfileFactsOf` | `func ProfileFactsOf(ctx context.Context, q database.Querier, userID int64) (ProfileFacts, error)` | Reads `users` left joined to `user_profiles` and `user_avatars`. `HiddenParts` comes from `users.hidden_parts`, so that `014/stored-month-summaries` can tell a limited person. Returns `sql.ErrNoRows` for a missing id. `AvatarURL` uses the existing `avatarURL` helper with the avatar etag. `Removed` is true when `removed_at <> ''`. |

In `mediafiles/store_favourites.go`:

| Symbol | Type or signature | Rule |
|--------|-------------------|------|
| `FavouriteKey` | struct with `Kind string`, `TMDBID string` with JSON name `tmdb_id`, `Ref string` | Key of one favourite |
| `Favourite` | struct with `Kind`, `TMDBID`, `Ref`, `TitleID *int64` omitted when nil, `Name string` omitted when empty, `Year *int` omitted when nil, `Poster string` omitted when empty, `Backdrop string` omitted when empty (from `titles.backdrop`), `OnServer bool`, `CreatedAt string`, and `Rating string` with JSON `-` (the matched Library title's rating, for the Kid check) | Answer item shape for phase 004 and 005 |
| `FavouritesOf` | `func FavouritesOf(ctx context.Context, q database.Lister, userID int64) ([]Favourite, error)` | Returns a non-nil empty slice when none and orders by `created_at DESC, kind, tmdb_id, ref` |
| `FavouriteOf` | `func FavouriteOf(ctx context.Context, q database.Lister, userID int64, key FavouriteKey) (Favourite, bool, error)` | Same fields for one key, found false when absent |
| `AddFavourite` | `func AddFavourite(ctx context.Context, q database.Execer, userID int64, key FavouriteKey, createdAt string) error` | `INSERT ... ON CONFLICT (user_id, kind, tmdb_id, ref) DO NOTHING`, so the first `created_at` stays |
| `RemoveFavourite` | `func RemoveFavourite(ctx context.Context, q database.Execer, userID int64, key FavouriteKey) error` | Deletes only that person and key |

Library match rule for a favourite row: join a `titles` row with the same `kind` and `state != 'removed'` where `json_extract(t.source_ids, '$.tmdb') = f.tmdb_id` when `f.tmdb_id` is non-empty. When `f.tmdb_id` is empty, split `f.ref` on the first colon as `source:id` and match `json_extract(t.source_ids, '$.' || source) = id`. When more than one title matches, take the lowest `titles.id` as `TitleByTMDB` does. `on_server` is true only when that title has at least one present file in its main Version, the first of `is_main DESC, id` (`EXISTS` over that version's `slots` joined to `files` with `files.state = 'present'`, the rule the Calendar uses and the Watchlist of feature 4 follows), in the same query and not one query per row. A title in the Library that still waits for its first file has `title_id` and `on_server` false. Fill `title_id`, `name`, `year`, `poster`, `backdrop` and `rating` from that title. A favourite without a Library title gets its name and pictures in the route of phase 004, not in the store. `poster` is the first entry of `titles.artwork` after conversion by the existing `artworkLinks` helper. When the title is soft-removed, the row still lists with `on_server` false and no title fields. When the title is active again with the same key, the same row lists with `on_server` true.

### Routes, permissions, parts and message files

This phase adds no route, no permission, no scope, no part owner, no screen, no component and no message file. The upstream route table and `docs/dev/api-routes.md` stay unchanged.

### Upstream files edited and release-move conflicts

The two upstream edits are `app/backend/tools/structurecheck/allow.go` (two map rows) and `app/backend/internal/accounts/store_delete_person.go` (two delete lines). Both are lists of independent lines. On a move to a newer release, `fork/repin.sh` runs `git rebase --onto <new> <old> sofa-time` and aborts when both sides changed the same file. Keep the newer release text and append our map rows or delete lines again in the new position. The new migration, store files and tests are new files and rarely conflict. After a repin, rerun the next-free-number check for `migrations/fork/`, then `go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/... ./app/backend/internal/core/database/...` and `go test -tags structure ./app/backend/tools/structurecheck`.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the fork migration folder, the next free number and the missing table names. Implementation writes the migration, map rows, delete lines and two store files with their tests. Verification runs the package tests, database tests and structure check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root:
- `(go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/...)` prints `ok` for both packages.
- `(go test ./app/backend/internal/core/database/...)` prints `ok` for the database package.
- `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0.

The tests cover the two table shapes and checks, default settings, settings upsert and isolation, profile facts with and without an avatar, the cover pair check, favourite key checks, matching by TMDB id and ref, soft-removed title handling, per-person writes and idempotent add and remove. The structure check uses the build tag from the review notes. Build tests from a clone path without spaces when the frontend build is also run.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` (shared decision 78).
- `specs/006-f01-watched-history/002-fork-migration-series` for `migrations/fork/`, `forkmigrate.go` and `fork_schema_migrations`.
- `specs/context/decisions/shared-decisions.md` sections 1 and 2 for the fork series and table ownership.
- Go toolchain 1.27.5 and the existing `database`, `webserver` packages. No new Go module or npm package.
- Later phases `../003-own-profile-first-cut/`, `../004-favourites-api-store/`, `../007-profile-edit-view-api/` and feature 10 read these stores. No message file changes in this phase.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the migration fails to apply on a fresh database, `TestTableOwnership` fails, a person delete leaves rows behind, or a store test fails. Revert the single phase commit. If a test or development database already applied the fork step, copy back the pinned `backups/fork-pre-update-*.db` file named by feature 1 before start, or drop `favourites` and `profile_settings` in a disposable test database. No HTTP route, screen or data from a user is served in this phase, so no live data restore is needed.
<!-- /ANCHOR:rollback -->

---
