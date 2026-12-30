---
title: "Implementation Plan: Phase 2: List tables and store"
description: "Add the three personal list tables with nullable import-run columns in the fork migration series and the store, cleanup and title link paths that keep them correct."
trigger_phrases:
  - "list tables and store plan"
  - "personal list migration and store"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: List tables and store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite with `modernc.org/sqlite` v1.60.1 |
| **Framework** | HolyArrs backend modules, `database.Store` and `database.Querier` |
| **Storage** | `holyarrs.db` through the fork migration series in `migrations/fork/` |
| **Testing** | Go `testing` package, structure check with `-tags structure` |

### Overview
This phase adds `<next>_user_lists.sql`, using the first free fork number at build time, with the three tables `user_lists`, `user_list_items` and `user_list_people` and nullable `import_run_id` columns on `user_lists` and `user_list_items`. It adds `requests/store_lists.go` for list storage, extends the person-delete path, and adds triggers on `titles` that keep `title_id` right. Prove it with database, requests, accounts and structure-check tests.

Message files: none. This phase adds no screen text. Design system folder: unchanged, because no screen or visual rule changes.
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/006-f01-watched-history/002-fork-migration-series/` and `specs/006-f01-watched-history/003-plays-and-hidden-tables/` are present and `(go test ./app/backend/internal/core/database/...)` passes.
- [ ] `migrations/fork/` holds `0001_fork_schema.sql` and the `*_user_plays.sql` file from feature 1 phase `003-plays-and-hidden-tables`, and no `*_user_lists.sql` file.
- [ ] `tableOwner` in `app/backend/tools/structurecheck/allow.go` has no list table rows.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/internal/core/database/...)` prints `ok` for every package and exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0.
- [ ] Docs updated in `spec.md`, `plan.md` and `tasks.md`, and the general table recipe holds the new lesson.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module monolith

### Key Components
- **`migrations/fork/<next>_user_lists.sql`**: Creates the three list tables, checks, foreign keys, indexes the nullable `import_run_id` columns and the title link triggers. The number is the first free fork number at build time. It runs through the fork migration runner from feature 1.
- **`requests/store_lists.go`**: Owns all SQL for the three list tables. Holds row types and list, item and sharing helpers.
- **`accounts/store_delete_person.go`**: Appends explicit list and sharing deletes to `removePersonRow` and recomputes `shared`.
- **Triggers on `titles`**: Link and unlink list items after INSERT and after UPDATE of `state`, `source_ids` or `kind` (shared decisions section 7.43).
- **`structurecheck/allow.go`**: Adds the three tables to `tableOwner` under `requests`.

### Data Flow
The fork migration runner applies `<next>_user_lists.sql` after the main migrations and books it in `fork_schema_migrations`. Store helpers read and write `user_lists`, `user_list_items` and `user_list_people`. A person delete runs explicit deletes and updates `user_lists.shared`. A title add, match change or removal fires the triggers in the same transaction. There is no HTTP flow in this phase.

### Exact Table Columns and Types

`user_lists` holds one row per list, including the optional Watchlist.

| Column | Type and rule |
|--------|---------------|
| `id` | `INTEGER PRIMARY KEY` |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `name` | `TEXT NOT NULL CHECK (length(trim(name)) > 0)` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('watchlist','personal'))` |
| `shared` | `INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0,1))` |
| `cover_kind` | `TEXT NOT NULL DEFAULT '' CHECK (cover_kind IN ('','movie','show'))` |
| `cover_tmdb_id` | `TEXT NOT NULL DEFAULT ''` |
| `cover_ref` | `TEXT NOT NULL DEFAULT ''` |
| `sort` | `INTEGER NOT NULL DEFAULT 0` |
| `import_run_id` | `INTEGER` nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | `TEXT NOT NULL` |
| `created_by` | `TEXT NOT NULL` |
| `updated_at` | `TEXT NOT NULL` |
| `updated_by` | `TEXT NOT NULL` |

Cover check: all three cover fields empty, or `cover_kind <> ''` and at least one of `cover_tmdb_id` or `cover_ref` is non-empty. Indexes: `CREATE UNIQUE INDEX user_lists_one_watchlist ON user_lists(user_id) WHERE kind = 'watchlist'`, `CREATE INDEX user_lists_user ON user_lists(user_id, sort, id)` and partial `user_lists_import ON user_lists(import_run_id) WHERE import_run_id IS NOT NULL`.

`user_list_items` holds one title per list.

| Column | Type and rule |
|--------|---------------|
| `id` | `INTEGER PRIMARY KEY` |
| `list_id` | `INTEGER NOT NULL REFERENCES user_lists(id) ON DELETE CASCADE` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('movie','show'))` |
| `tmdb_id` | `TEXT NOT NULL DEFAULT ''` |
| `ref` | `TEXT NOT NULL DEFAULT ''` |
| `title_id` | `INTEGER REFERENCES titles(id) ON DELETE SET NULL` |
| `position` | `INTEGER NOT NULL` |
| `added_at` | `TEXT NOT NULL` |
| `import_run_id` | `INTEGER` nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | `TEXT NOT NULL` |
| `created_by` | `TEXT NOT NULL` |
| `updated_at` | `TEXT NOT NULL` |
| `updated_by` | `TEXT NOT NULL` |

Checks: `CHECK (tmdb_id <> '' OR ref <> '')` and `UNIQUE (list_id, kind, tmdb_id, ref)`. Indexes: `user_list_items_order ON user_list_items(list_id, position, id)` non-unique for transaction swaps, `user_list_items_key ON user_list_items(kind, tmdb_id, ref)`, `user_list_items_title ON user_list_items(title_id)` and partial `user_list_items_import ON user_list_items(import_run_id) WHERE import_run_id IS NOT NULL`.

`user_list_people` holds picked viewers.

| Column | Type and rule |
|--------|---------------|
| `list_id` | `INTEGER NOT NULL REFERENCES user_lists(id) ON DELETE CASCADE` |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `added_at` | `TEXT NOT NULL` |
| `added_by` | `TEXT NOT NULL` |

Primary key: `(list_id, user_id)`. Index: `user_list_people_viewer ON user_list_people(user_id, list_id)`. The owner is never stored as a member. `user_lists.shared` is 1 only while at least one viewer row exists.

No other feature table is defined here. The fork runner owns `fork_schema_migrations`, feature 1 owns `user_plays` and `user_unwatched`, and feature 5 owns `import_runs`.

### Store and Cleanup Behavior
- The import and undo functions for lists live in `specs/010-f05-import-history/005-confirmed-import-job/`, in new files in `requests`, per shared decisions section 6.4. This phase adds the nullable `import_run_id` columns on `user_lists` and `user_list_items` and no import functions. Per shared decisions section 6.3, undo deletes the items of the run first, then a list of the run only when it has no items left.
- Triggers follow the form in `specs/006-f01-watched-history/003-plays-and-hidden-tables/plan.md`. A title matches an item when the kind is the same and either `tmdb_id` equals `json_extract(source_ids, '$.tmdb')`, or `tmdb_id` is empty and `ref` equals `source:id` for the `tvmaze`, `tvdb` or `imdb` id of the title. A `removed` title never matches.
- Saving an item sets `title_id` when a matching title exists. The triggers only cover later title changes.
- Every helper that adds, removes or orders items also sets `updated_at` and `updated_by` of the list. Phase 011 picks its featured list by `updated_at`.
- `removePersonRow` appends these statements before the `UPDATE users` line: delete `user_list_people` for the person, set `shared = 0` on lists with no viewer rows left, delete `user_list_items` for the person's lists, delete `user_list_people` for the person's lists, then delete the person's `user_lists`. Items the person added to the lists of others stay. No cascade is required.
- `TestTableOwnership` sees `store_lists.go` as a store file in `requests` and the three tables owned by `requests`. The accounts delete file stays on the existing SQL allowlist row in `testdata/sql-outside-store.txt`.

### Upstream Edits and Newer Release Conflicts
Upstream files edited: `app/backend/internal/core/database/migrate_rules_test.go`, `app/backend/tools/structurecheck/allow.go` and `app/backend/internal/accounts/store_delete_person.go`. New files hold the migration and almost all store code.

On a move to a newer release, keep each upstream edit to an appended row or one added call. Re-apply the additions on the new upstream file, keep the new files unchanged, and rerun the test commands and the structure check. The migration lives in `migrations/fork/`, so an upstream main migration number never collides with it. If upstream changes `store_delete_person.go`, keep the five list statements together before the user update and inside the same transaction.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the fork series and baseline tests. Implementation adds the migration, table owners, store helpers, cleanup and title link triggers. Verification runs the database, requests, accounts and structure-check commands.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run each command from the root of the repository:
- `(go test ./app/backend/internal/core/database/...)` must print `ok` and proves the fork migration loads and applies.
- `(go test ./app/backend/internal/requests/...)` must print `ok` and proves constraints, nullable import columns and the title link triggers.
- `(go test ./app/backend/internal/accounts/...)` must print `ok` and proves person-delete cleanup.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok` and proves table ownership and SQL placement.
- The full Go suite uses `make test` with its 25 minute limit because plain `go test ./...` stops at 10 minutes.

Store tests in `store_lists_test.go` cover the unique Watchlist index, duplicate item key, empty item key, cover check, nullable `import_run_id` columns with no default and no foreign key, linking by TMDB key and `ref` after insert and after a match change, and a removed title unlinking. The person-delete test in `delete_person_lists_test.go` seeds list rows, sharing rows and a list that loses its last viewer, deletes the person, and checks the remaining counts and `shared` flag.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/002-fork-migration-series/` for the fork migration runner, `fork_schema_migrations` and `migrations/fork/` embedding.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` for the `*_user_plays.sql` fork file named in the readiness check.
- Go 1.27.5 and the existing `modernc.org/sqlite` dependency. No new package.
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` (shared decisions section 7.78).
- The code skill folder `fork/sk-code--holyarrs/` from the skill work of topics 001 and 002.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the migration fails on an existing database, a cleanup path removes rows of another person, or the structure check fails after the table-owner change. Revert the phase commit. On a test database, remove the test folder. On a database that already applied `<next>_user_lists.sql`, restore the pre-update backup taken by the fork runner, or drop `user_list_people`, `user_list_items` and `user_lists` and delete its version row from `fork_schema_migrations`. The three tables hold no data from another feature.
<!-- /ANCHOR:rollback -->

---
