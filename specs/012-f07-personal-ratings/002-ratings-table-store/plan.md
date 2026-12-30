---
title: "Implementation Plan: Personal ratings table and store"
description: "Add user_ratings through the next free fork migration with its exact columns, checks and indexes. Add the requests store with private list, title, save, delete, import and profile reader helpers, plus person delete cleanup, table ownership and tests."
trigger_phrases:
  - "ratings table and store plan"
  - "user_ratings schema plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: ratings-table-store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `database/sql`, `modernc.org/sqlite` |
| **Framework** | Go standard library, `internal/requests` and `internal/accounts` |
| **Storage** | SQLite `holyarrs.db` table `user_ratings` in the fork migration series |
| **Testing** | Go `testing`, temporary database through `database.Open`, structure check with `-tags structure` |

### Overview
Create fork migration `<next>_user_ratings.sql` with the `user_ratings` table, its key, checks and indexes. `<next>` is the first free number in `migrations/fork/` when the phase is built. Add `requests/store_ratings.go` with Go types, validation, SQL and exported import and profile reader helpers. Add the delete line and delete test, map the table to `requests` in `allow.go`, and prove the work with requests, accounts, database and structure tests.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/internal/accounts/store_delete_person.go`: append `"DELETE FROM user_ratings WHERE user_id = ?"` to the statement list in `removePersonRow` beside the `user_views` line at 49.
- `app/backend/internal/accounts/delete_person_test.go`: add the test `TestDeletedPersonRatingsAreRemoved`, which seeds a `user_ratings` row, removes the person and asserts zero rows remain for that user.
- `app/backend/tools/structurecheck/allow.go`: add `"user_ratings": "requests"` in the `tableOwner` block under the `requests` comment at 181-197.

New files are `migrations/fork/<next>_user_ratings.sql`, `requests/store_ratings.go` and `requests/store_ratings_test.go`. `fork/repin.sh` stops on a conflict in the three edited upstream files. Reapply each one-line addition beside the current upstream list, keep upstream code around it, then rerun `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` and `(go test -tags structure ./app/backend/tools/structurecheck)`. Reopen `migrations/fork` after the move, confirm no upstream file uses `user_ratings`, and take the then first free fork number with no duplicate. Do not edit `migrations/main` or `baseline-migrations.txt`, which belong to upstream and feature 1.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(ls app/backend/internal/core/database/migrations/fork)` lists `0001_fork_schema.sql` and no file ending `_user_ratings.sql`.
- [ ] `(rg -n 'user_ratings' app/backend/internal/core/database/migrations/main app/backend/internal/requests app/backend/internal/accounts)` prints `no user_ratings` or no code match.
- [ ] Problem statement clear and scope documented.
- [ ] Success criteria measurable.
- [ ] Dependencies identified.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` prints `ok` for each package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Go monolith with store-owned SQL and a separate fork migration series.

### Key Components
- **`<next>_user_ratings.sql`**: Defines `user_ratings`, its primary key, checks and indexes in `migrations/fork/`.
- **`requests/store_ratings.go`**: Owns every SQL statement that names `user_ratings`. It provides Go types, validation, signed-in store operations, import helpers and the public profile reader.
- **`accounts/store_delete_person.go`**: Deletes a removed person's rating rows in `removePersonRow`.
- **`accounts/delete_person_test.go`**: `TestDeletedPersonRatingsAreRemoved` seeds a rating row and proves person delete removes it while the user row stays.
- **`tools/structurecheck/allow.go`**: Maps `user_ratings` to the `requests` table owner.

### Data Flow
Fork migration `<next>_user_ratings.sql` runs once after the fork bookkeeping table exists. The phase 003 handlers call the store functions for list, title, save and delete. Feature 5 calls `ImportRatings` and `DeleteRatingsByImport` exactly as this phase defines them, with its `import_run_id`, in its undo transaction (shared decisions section 6 item 4). Feature 10 calls `RatingsForProfile` through a higher-layer reader or callback and receives no notes. Removing a person calls `removePersonRow`, which deletes their rows in `user_ratings` beside their other private rows.

### Table `user_ratings`

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (`kind IN ('movie', 'show')`) |
| `tmdb_id` | TEXT NOT NULL CHECK (`tmdb_id <> ''`) |
| `season` | INTEGER NOT NULL DEFAULT 0 CHECK (`season >= 0`) |
| `score` | INTEGER NOT NULL CHECK (`score BETWEEN 1 AND 10`) |
| `note` | TEXT NOT NULL DEFAULT '' CHECK (`length(note) <= 280`) |
| `import_run_id` | INTEGER NULL, no default and no foreign key |
| `created_at` | TEXT NOT NULL, UTC time in `database.TimeLayout` |
| `updated_at` | TEXT NOT NULL, UTC time in `database.TimeLayout` |

Keys and extra checks:
- Primary key: `(user_id, kind, tmdb_id, season)`.
- Shape check: `CHECK (kind = 'show' OR season = 0)`. A movie always has season 0. A show accepts season 0 for the whole show and season 1 or higher for one season.

Indexes:
- `user_ratings_title ON user_ratings(kind, tmdb_id)`.
- `user_ratings_user_history ON user_ratings(user_id, created_at)`.
- `user_ratings_import ON user_ratings(import_run_id) WHERE import_run_id IS NOT NULL`.

Exact migration SQL:

```sql
CREATE TABLE user_ratings (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind       TEXT    NOT NULL CHECK (kind IN ('movie', 'show')),
    tmdb_id    TEXT    NOT NULL CHECK (tmdb_id <> ''),
    season     INTEGER NOT NULL DEFAULT 0 CHECK (season >= 0),
    score      INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
    note       TEXT    NOT NULL DEFAULT '' CHECK (length(note) <= 280),
    import_run_id INTEGER,
    created_at TEXT    NOT NULL,
    updated_at TEXT    NOT NULL,
    PRIMARY KEY (user_id, kind, tmdb_id, season),
    CHECK (kind = 'show' OR season = 0)
);
CREATE INDEX user_ratings_title ON user_ratings(kind, tmdb_id);
CREATE INDEX user_ratings_user_history ON user_ratings(user_id, created_at);
CREATE INDEX user_ratings_import ON user_ratings(import_run_id) WHERE import_run_id IS NOT NULL;
```

### Go Types and Store Functions in `store_ratings.go`

Types:
- `Rating`: JSON fields `kind` string, `tmdb_id` string, `season` int, `score` int, `note` string, `import_run_id` optional int64 (omitted when NULL), `created_at` string, `updated_at` string.
- `RatingInput`: `Season int`, `Score int`, `Note string`, `ImportRunID *int64` (nil means added by hand).
- `RatingImportRow`: `Kind string`, `TMDBID string`, `Season int`, `Score int`, `Note string`.
- `ProfileRating`: `Kind string`, `TMDBID string`, `Season int`, `Score int`, `Imported bool`, `UpdatedAt string`. It has no note field.
- `RatingDB` interface: `database.Lister`, `database.Querier` and `database.Execer`, so exported helpers accept a pool or a transaction.
- Errors: `ErrRatingKind`, `ErrRatingSeason`, `ErrRatingScore`, `ErrRatingNote`, `ErrRatingPersonUnavailable`.

Functions:
- `validateRating(kind, tmdbID string, season, score int, note string) error` checks kind `movie` or `show`, a numeric positive TMDB id using `tmdbIDOK`, season 0 or higher, movie season 0, score 1 to 10 and note length by `utf8.RuneCountInString` of at most 280.
- `listRatings(ctx context.Context, q database.Lister, userID int64) ([]Rating, error)` returns the person's rows ordered by `created_at DESC, kind, tmdb_id, season`. Empty is an empty slice.
- `titleRatings(ctx context.Context, q database.Lister, userID int64, kind, tmdbID string) ([]Rating, error)` returns every own row for that title ordered by `season ASC`.
- `saveRating(ctx context.Context, s *database.Store, userID int64, kind, tmdbID string, in RatingInput, at time.Time) (Rating, error)` validates, then upserts on the primary key in one `s.Write`, the normal person write and not `WriteCore`, and returns the stored row from the same statement (`RETURNING`). It updates `score`, `note`, `updated_at` and sets `import_run_id` to `in.ImportRunID`, NULL when nil. It keeps `created_at`. The store does not check who owns the run. Phase 003 does that before the call.
- `deleteRating(ctx context.Context, s *database.Store, userID int64, kind, tmdbID string, season int) error` validates the key and deletes one row by user, kind, TMDB id and season in one `s.Write`. A missing row is not an error.
- `ImportRatings(ctx context.Context, q RatingDB, userID, importRunID int64, rows []RatingImportRow) (int, error)` checks the person is active, validates every row before the first insert (one bad row returns its error and writes nothing), then inserts only missing keys with `ON CONFLICT (user_id, kind, tmdb_id, season) DO NOTHING`, `import_run_id` set, and `created_at` and `updated_at` set to the current UTC time. It returns the inserted count. It never overwrites a manual rating.
- `DeleteRatingsByImport(ctx context.Context, q RatingDB, userID, importRunID int64) (int64, error)` deletes rows for that person and import run id and returns rows removed. Manual updates cleared `import_run_id`, so edited rows stay. A row that an Undo put back with its id is removed.
- `RatingsForProfile(ctx context.Context, q RatingDB, userID int64) ([]ProfileRating, error)` checks the person is active, then selects `kind`, `tmdb_id`, `season`, `score`, `import_run_id IS NOT NULL AS imported` and `updated_at` ordered by `updated_at DESC, kind, tmdb_id, season`. It never selects `note`.
- `personActive(ctx context.Context, q database.Querier, userID int64) (bool, error)` checks `users` for `id = ? AND state != 'disabled' AND removed_at = ''`. Exported helpers return `ErrRatingPersonUnavailable` when it is false.

### Data Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | Adds `user_ratings`. It defines no table owned by another feature from `specs/context/decisions/shared-decisions.md`. |
| Table columns and types | As in sections `Table user_ratings` and `Go Types and Store Functions in store_ratings.go` above. |
| Route methods | None. Phase 003 registers four routes. |
| Request and answer fields | None over HTTP. Go request type is `RatingInput` and Go answer types are `Rating` and `ProfileRating`. |
| Permission | None. No route is added. |
| Scope | None. No route is added. |
| Part owner | None. No route or screen is added. |
| Kid rule | None in this phase. Phase 003 applies `metadata.View` filtering at the handlers. Exported import and profile helpers reject inactive people. |
| Component names | None. |
| Message files | None. |

All SQL strings stay in `requests/store_ratings.go`. Phase 003 `routes_ratings.go` and `ratings.go` call these functions and contain no SQL.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks the fork migration folder and absent files. Implementation adds the migration, store, tests, person delete line, delete test seed and table owner. Verification runs requests, accounts, database and structure tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root:
- `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` must print `ok` for each package.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(go test ./app/backend/internal/requests -run 'TestUserRatingsSchemaAndChecks|TestRatingInputValidation|TestUpsertRatingUpdatesRowAndClearsImportRunID|TestRatingListAndTitle|TestImportRatingsAndDeleteByImport|TestRatingsForProfileHidesNotesAndRejectsInactivePeople' -v)` must print `PASS` for each named test.
- `(go test ./app/backend/internal/accounts -run TestDeletedPersonRatingsAreRemoved -v)` must print `PASS`.

The store tests open a temporary database with `database.Open`, seed users with `domain.User`, and execute raw SQL to prove checks fail. Two people with the same title and season prove row scope. The upsert test also saves with an `import_run_id` and checks that the row keeps it. The import test passes one batch with a valid row and a score of 11 to the pool, not a transaction, and finds no row. It uses a transaction through `RatingDB` and checks that undo removes only imported rows while a manually saved row stays.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/`, the groundwork (shared decisions section 7 item 78).
- `specs/006-f01-watched-history/002-fork-migration-series/` for `migrations/fork/` and `fork_schema_migrations`.
- `specs/context/decisions/shared-decisions.md` sections 2, 3, 5 and 6 for table ownership, the `user_ratings` name and the nullable `import_run_id` column with no default and no foreign key.
- `specs/012-f07-personal-ratings/001-research-personal-ratings/` for the checked 1.4.26 store and delete code.
- Go toolchain and standard library only. No new module or package.
- Phases `003-ratings-api`, `005-still-to-rate` and `006-rating-prompt` read these rows through the store. Feature 5 calls `ImportRatings` and `DeleteRatingsByImport`. Feature 10 calls `RatingsForProfile` through its allowed layer or a wiring callback.
- No message files change in this phase.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the fork migration fails on a clean or 1.4.26 database, a check rejects a valid score or note, a manual save does not clear `import_run_id`, a save with an id loses it, or person delete leaves rows. Revert the phase commit. If a development database already ran this phase's fork migration, stop HolyArrs and either leave the empty `user_ratings` table in place, because 1.4.26 code does not read it, or copy the pinned pre-update backup that feature 1 wrote for that fork update back to `holyarrs.db` and remove the newer `-wal` and `-shm` files before start.
<!-- /ANCHOR:rollback -->

---
