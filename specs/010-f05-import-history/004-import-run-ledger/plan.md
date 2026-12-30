---
title: "Implementation Plan: Import run ledger and cleanup"
description: "Add four import ledger tables in the fork migration series and store functions in the requests package. Put all ledger SQL in store_import.go, register table ownership in structurecheck and clear import runs on person deletion."
trigger_phrases:
  - "import run ledger plan"
  - "import run tables and store plan"
  - "phase 4 import run ledger plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: import-run-ledger

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27 (`go.mod` line 3), SQLite through `core/database` |
| **Framework** | HolyArrs `requests` module store functions and `accounts` person cleanup |
| **Storage** | Four new tables in `holyarrs.db` through `migrations/fork/<next>_import_runs.sql` |
| **Testing** | Go `testing` with `database.Open`, structurecheck with `-tags structure` |

### Overview
Add `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` in one fork migration file with the next free fork number. Add the matching Go types and store functions in `requests/store_import.go`, with all SQL for the four tables in that store file. Register the tables as owned by `requests`, clear a person's runs in `accounts/store_delete_person.go` and prove migration, store, cascade, idempotent delete and person cleanup with Go tests.
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/requests -run TestImportRun)` prints `ok`
- [ ] `(go test ./app/backend/internal/core/database/...)` and `(go test ./app/backend/internal/accounts/...)` print `ok`
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Store-owned ledger tables with cascade cleanup

### Key Components
- **`migrations/fork/<next>_import_runs.sql`**: Fork migration file, numbered with the next free fork number after the fork migration series exists. It creates the five tables, indexes and checks listed below and contains no `PRAGMA`, `BEGIN`, `COMMIT` or `VACUUM`.
- **`requests/store_import.go`**: Types `ImportRun`, `ImportRunInput`, `ImportRunPart`, `ImportPartCounts`, `ImportMatch`, `ImportMatchInput`, `ImportMissing`, `ImportFavourite` and store functions. It is a `store*.go` file in `requests` so structurecheck allows its SQL. Other request files call these functions and do not name the five tables.
- **`tools/structurecheck/allow.go`**: Adds five `tableOwner` entries as `requests`.
- **`accounts/store_delete_person.go`**: Adds `"DELETE FROM import_runs WHERE user_id = ?"` to the explicit SQL loop in `removePersonRow` beside the Trakt and Simkl deletes.
- **Tests**: `requests/store_import_test.go` and `accounts/delete_person_import_test.go`.

Table `import_runs`:

| Column | Type and rule |
|---|---|
| `id` | `INTEGER PRIMARY KEY` |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `source` | `TEXT NOT NULL CHECK (source IN ('simkl', 'trakt', 'sofa_time'))` |
| `state` | `TEXT NOT NULL CHECK (state IN ('queued', 'running', 'done', 'failed', 'undone'))` |
| `with_movies` | `INTEGER NOT NULL DEFAULT 1` |
| `with_episodes` | `INTEGER NOT NULL DEFAULT 1` |
| `with_ratings` | `INTEGER NOT NULL DEFAULT 0` |
| `with_watchlist` | `INTEGER NOT NULL DEFAULT 1` |
| `with_lists` | `INTEGER NOT NULL DEFAULT 0` |
| `with_favourites` | `INTEGER NOT NULL DEFAULT 0` |
| `with_dropped` | `INTEGER NOT NULL DEFAULT 0` |
| `download_missing` | `INTEGER NOT NULL DEFAULT 0` |
| `upload_path` | `TEXT NOT NULL DEFAULT ''` |
| `upload_bytes` | `INTEGER NOT NULL DEFAULT 0` |
| `error` | `TEXT NOT NULL DEFAULT ''` |
| `created_at` | `TEXT NOT NULL` |
| `updated_at` | `TEXT NOT NULL` |
| `started_at` | `TEXT` nullable |
| `finished_at` | `TEXT` nullable |
| `undone_at` | `TEXT` nullable |
| `stopped_at` | `TEXT` nullable, set when the person stops the run |
| Index | `import_runs_user_created ON import_runs(user_id, created_at DESC, id DESC)` |
| Index | `import_runs_user_state ON import_runs(user_id, state)` |

The run has no totals column. Totals are the sum of its part rows, so they cannot drift.

Table `import_run_parts`:

| Column | Type and rule |
|---|---|
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` |
| `part` | `TEXT NOT NULL CHECK (part IN ('movies', 'episodes', 'ratings', 'watchlist', 'lists', 'favourites', 'dropped'))` |
| `state` | `TEXT NOT NULL CHECK (state IN ('queued', 'running', 'done', 'failed', 'skipped'))` |
| `total` | `INTEGER NOT NULL DEFAULT 0` |
| `imported` | `INTEGER NOT NULL DEFAULT 0` |
| `skipped` | `INTEGER NOT NULL DEFAULT 0` |
| `unmatched` | `INTEGER NOT NULL DEFAULT 0` |
| `failed` | `INTEGER NOT NULL DEFAULT 0` |
| `undated` | `INTEGER NOT NULL DEFAULT 0`, items written with no date |
| `error` | `TEXT NOT NULL DEFAULT ''` |
| `updated_at` | `TEXT NOT NULL` |
| Key | `PRIMARY KEY (import_id, part)` |

Table `import_matches`:

| Column | Type and rule |
|---|---|
| `id` | `INTEGER PRIMARY KEY` |
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` |
| `part` | `TEXT NOT NULL CHECK (part IN ('movies', 'episodes', 'ratings', 'watchlist', 'lists'))` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` |
| `source_title` | `TEXT NOT NULL` |
| `source_year` | `INTEGER NOT NULL DEFAULT 0` |
| `candidates` | `TEXT NOT NULL DEFAULT '[]'` JSON text |
| `tmdb_id` | `INTEGER` nullable |
| `resolved_at` | `TEXT` nullable |
| Unique key | `UNIQUE (import_id, part, kind, source_title, source_year)` |
| Index | `import_matches_import ON import_matches(import_id, part)` |

Table `import_missing`, the titles a run could not find on the server:

| Column | Type and rule |
|---|---|
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` |
| `tmdb_id` | `TEXT NOT NULL` |
| `name` | `TEXT NOT NULL DEFAULT ''` |
| `year` | `INTEGER NOT NULL DEFAULT 0` |
| `action` | `TEXT NOT NULL DEFAULT ''`, then `added`, `searched`, `requested`, `skipped` or `failed` |
| Key | `PRIMARY KEY (import_id, kind, tmdb_id)` |

Table `import_run_favourites`, the favourites a run added. The `favourites` table of feature 8 has no `import_run_id`, so Undo reads this:

| Column | Type and rule |
|---|---|
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` |
| `tmdb_id` | `TEXT NOT NULL DEFAULT ''` |
| `ref` | `TEXT NOT NULL DEFAULT ''` |
| `created_at` | `TEXT NOT NULL`, the value written to `favourites.created_at` |
| Key | `PRIMARY KEY (import_id, kind, tmdb_id, ref)` |

A match is only kept for the first five parts. Favourites and dropped titles without a key count as `unmatched`.

Store functions in `requests/store_import.go`:
- `CreateImportRun(ctx, s *database.Store, in ImportRunInput) (ImportRun, error)`. Validates `UserID > 0`, `Source` in `simkl`, `trakt` or `sofa_time`, and at least one of `WithMovies`, `WithEpisodes`, `WithRatings`, `WithWatchlist`, `WithLists`, `WithFavourites`, `WithDropped`. Keeps `DownloadMissing`. In the same write transaction it first looks for a run of this person with state `queued` or `running` and returns `ImportRunActiveError{RunID}` when there is one, so two tabs or a double press never make two runs. Inserts the run with state `queued`, timestamps `started_at`, `finished_at`, `undone_at` empty, and inserts one `import_run_parts` row for each of the seven parts in the order `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`. An enabled part starts in state `queued`. A part not chosen starts in state `skipped`.
- `ImportRunForPerson(ctx, q database.Querier, userID, id int64) (ImportRun, error)`. Returns `ErrImportRunNotFound` when the run is missing or belongs to another person.
- `ImportRunsForPerson(ctx, q database.Lister, userID int64, limit int) ([]ImportRun, error)`. Returns newest first, with limit capped to 50.
- `SetImportRunState(ctx, s *database.Store, id int64, state, errorText string, now time.Time) error`. Allows `queued`, `running`, `done`, `failed`, `undone`, sets `updated_at`, sets `started_at` on first `running`, sets `finished_at` on `done` or `failed`, sets `undone_at` on `undone`.
- `SetImportPartState(ctx, s *database.Store, id int64, part, state, errorText string, n ImportPartCounts, now time.Time) error`. Updates one part row and `import_runs.updated_at`.
- `ImportRunParts(ctx, q database.Lister, id int64) ([]ImportRunPart, error)`. Returns parts ordered `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`.
- `SaveImportMatch(ctx, s *database.Store, in ImportMatchInput) (ImportMatch, error)`. Upserts on the unique key. An existing row keeps its `tmdb_id` and `resolved_at` unless the input supplies them. `candidates` is JSON text.
- `ListImportMatches(ctx, q database.Lister, id int64, part string, onlyUnresolved bool) ([]ImportMatch, error)`. Orders by `id`.
- `ResolveImportMatch(ctx, s *database.Store, id, matchID int64, tmdbID *int64, now time.Time) error`. Requires the match to belong to run `id`. A nil `tmdbID` records a skipped title by setting `resolved_at` with `tmdb_id` NULL.
- `MarkImportRunUndone(ctx, s *database.Store, id int64, now time.Time) error`. Sets state `undone` and `undone_at`.
- `DeleteImportRun(ctx, s *database.Store, id int64) error`. Deletes the run row. Its parts, matches and missing titles go through `ON DELETE CASCADE`. A missing id is a no-op, so a second call returns nil.
- `StopImportRun(ctx, s *database.Store, userID, id int64, now time.Time) error`. Sets `stopped_at` once on an owned run.
- `SaveImportFavourite(ctx, q database.Execer, id int64, f ImportFavourite) error` ignores a key it already has. It takes a transaction, so the favourite and its row are written together.
- `ListImportFavourites(ctx, q database.Lister, id int64) ([]ImportFavourite, error)`.
- `SaveImportMissing(ctx, s *database.Store, id int64, rows []ImportMissing) error` ignores a key it already has.
- `ListImportMissing(ctx, q database.Lister, id int64) ([]ImportMissing, error)` and `SetImportMissingAction(ctx, s *database.Store, id int64, kind, tmdbID, action string) error`.

Data flow: a later job calls `CreateImportRun`, then `SetImportRunState`, then `SetImportPartState` and `SaveImportMatch` while it writes owner rows in features 1, 4 and 7 with `import_run_id`. Undo in phase 005 calls the delete-by-import functions that phase 005 adds in the owner packages for plays and lists and the functions from feature 7 for ratings, then calls `MarkImportRunUndone`. This phase adds no HTTP handler and no job.

| Contract item | Value |
|---|---|
| Tables, columns and types | `import_runs`, `import_run_parts`, `import_matches`, `import_missing` and `import_run_favourites` as above. |
| Route methods, request fields and answer fields | None. No HTTP route, no request body and no answer body in this phase. Phase 005 adds `POST /api/v1/my/import/runs`, `GET /api/v1/my/import/runs/{id}` and `POST /api/v1/my/import/runs/{id}/undo` over these store functions. |
| Permission, scope, part owner and Kid rule | None for routes in this phase. Table owner is `requests` in `tools/structurecheck/allow.go`. The later job kind `history_import` and its routes get their part owner and permission in phase 005. No Kid rule changes here. |
| Components and message files | None. No screen component and no file under `app/frontend/src/lib/core/i18n/messages/en/`. |
| Upstream files edited | `app/backend/tools/structurecheck/allow.go` and `app/backend/internal/accounts/store_delete_person.go`. The fork migration file, `store_import.go`, `store_import_test.go` and `delete_person_import_test.go` are new files. `app/backend/internal/accounts/store_delete_person.go` already stands in `app/backend/tools/structurecheck/testdata/sql-outside-store.txt`, so adding the `import_runs` delete needs no allowlist change. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new tag with `git rebase --onto` (`fork/repin.sh:41`) and aborts on conflict (`fork/repin.sh:42-45`). New files `migrations/fork/<next>_import_runs.sql`, `store_import.go`, `store_import_test.go` and `delete_person_import_test.go` do not conflict. In `allow.go` keep upstream `tableOwner` rows and add the four entries under the `requests` block. In `store_delete_person.go` keep upstream deletes and add the `import_runs` line beside the Simkl and Trakt deletes. If upstream changes the migration loader or the fork series from `specs/006-f01-watched-history/002-fork-migration-series/`, re-check the fork number with `ls` and then run the four phase tests. |

Requests to other features recorded here:
- Feature 1 (`specs/006-f01-watched-history/`): `user_plays` has a nullable indexed `import_run_id` column from its first migration, with no foreign key to `import_runs`. Phase 005 adds `ImportPlay`, `ImportPlays` and `DeletePlaysByImport` in a new file in `mediaservers`, the package that owns the table. Delete-by-import deletes only rows with that `import_run_id` and leaves pre-existing rows intact.
- Feature 4 (`specs/009-f04-watchlist-and-lists/`): `user_list_items` and `user_lists` have a nullable indexed `import_run_id` column from the start, with no foreign key. Phase 005 adds `ImportTitleInput`, `ImportListInput`, `ImportWriteCounts`, `ImportWatchlistItems`, `ImportLists`, `DeleteWatchlistByImport` and `DeleteListsByImport` in a new file in `requests`, the package that owns the tables.
- Feature 7 (`specs/012-f07-personal-ratings/`): `user_ratings` has a nullable indexed `import_run_id` column from the start, with no foreign key. Phase 005 uses the exported `ImportRatings` and `DeleteRatingsByImport` functions of `012/ratings-table-store` as they are.
- Shared decision 77: a save of a play or a score accepts an `import_run_id` only when the run belongs to the same person. `ImportRunForPerson` is the check for that. Feature 7 calls it in the same package. Feature 1 sits below `requests` and gets it wired in as a function. Both routes belong to those features.
- Features 1 and 4 read `import_runs` for Undo. Their modules sit below `requests` in `app/backend/tools/structurecheck/allow.go` layers (`requests` is layer 10), so they receive the run id and source as arguments and do not import `requests`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the fork migration series exists and the import tables are missing. Implementation adds the migration, store functions, table ownership, person cleanup and tests. Verification runs the four phase test commands and checks that no route or feature table was added.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `(go test ./app/backend/internal/requests -run TestImportRun)` and expect `ok`. The test opens a fresh `database.Open` store, checks that the four tables exist and the fork migration is recorded once, then covers validation, part rows, state timestamps, part counters, match upsert and resolve, stop, missing titles, cascade delete leaving another run intact and a second delete returning nil. Run `(go test ./app/backend/internal/core/database/...)` and expect `ok`. Run `(go test ./app/backend/internal/accounts/...)` and expect `ok`. The new `TestDeletePersonDropsImportRuns` inserts runs for two people, deletes one, and checks their runs, parts and matches are gone while the other person's stay. Run `(go test -tags structure ./app/backend/tools/structurecheck)` and expect `ok`. For the full Go suite use `make test` with its 25 minute limit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Go 1.27, SQLite through existing `core/database`, and existing `database.Open`, `database.FormatTime`, `database.Select` helpers. No new Go package. Depends on `specs/006-f01-watched-history/002-fork-migration-series/` for `migrations/fork/` and the fork bookkeeping table. Test fixtures use `database.Open` and `database.Options{}`, which sets `foreign_keys(1)` at `core/database/store.go:451`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the migration is not recorded in the fork bookkeeping table, the cascade deletes another run's rows, or structurecheck reports a table-owner or SQL rule failure. Revert the phase commit with `git revert <phase-commit-sha>`. This removes the migration file, store file and tests and restores `allow.go` and `store_delete_person.go`. A database that already applied the fork migration keeps the four empty tables until the fork is rebuilt or a later cleanup migration drops them, and no feature rows are affected because this phase writes none.
<!-- /ANCHOR:rollback -->

---
