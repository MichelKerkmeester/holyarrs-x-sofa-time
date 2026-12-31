---
title: "Backend migrations and snapshots"
description: "How numbered SQL migrations are loaded and applied, what a migration must not contain, the counts at release 1.4.26, the snapshot test, and the rule that fork tables live in migrations/fork and never in migrations/main."
trigger_phrases:
  - "holyarrs migration"
  - "new migration file number"
  - "migrations fork main"
  - "baseline-migrations snapshot"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Backend migrations and snapshots

Open this file when a migration is written, loaded or pinned by a snapshot test. All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26. Run every command from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file states where the numbered migrations live, how the loader applies them, what a migration must not contain and what the snapshot test pins, so a migration change is verified against the real loader.

### When to Use

- A change adds a table or touches a migration number.
- The loader refuses a file or a snapshot test fails.
- A fork table needs its own migration series.

---

## 2. WHERE MIGRATIONS LIVE

Migrations are numbered SQL files in `app/backend/internal/core/database/migrations/main/` and `app/backend/internal/core/database/migrations/events/`. They run at start [SOURCE: docs/dev/architecture.md:123].

At release 1.4.26 the main folder holds 247 files and the events folder holds 4 files. Count them from the repository root:

```sh
ls app/backend/internal/core/database/migrations/main | wc -l
ls app/backend/internal/core/database/migrations/events | wc -l
```

These print `247` and `4`. The highest main migration is `0338_email_cleared.sql`. The highest events migration is `0004_events_via_plugin.sql`.

---

## 3. THE LOADER RULES

`loadMigrations` reads a migrations folder [SOURCE: app/backend/internal/core/database/migrate.go:151-183]. It enforces four rules.

1. A file name must start with a positive number and an underscore [SOURCE: app/backend/internal/core/database/migrate.go:162-166].
2. No two files may share a number [SOURCE: app/backend/internal/core/database/migrate.go:167-169].
3. A migration must not hold PRAGMA, VACUUM, BEGIN, COMMIT, END TRANSACTION or ROLLBACK. Migrations run in a transaction on a managed connection. A BEGIN inside a trigger (BEGIN ... END) is allowed [SOURCE: app/backend/internal/core/database/migrate.go:31-33] [SOURCE: app/backend/internal/core/database/migrate.go:176-178].
4. The files are applied in version order [SOURCE: app/backend/internal/core/database/migrate.go:181-183].

---

## 4. WHICH MIGRATIONS RUN

`plan` makes sure the `schema_migrations` table exists and returns the pending migrations [SOURCE: app/backend/internal/core/database/migrate.go:216-249]. The recorded version is the highest version in `schema_migrations` [SOURCE: app/backend/internal/core/database/migrate.go:195-201]. Only migrations with a version above the recorded one run [SOURCE: app/backend/internal/core/database/migrate.go:243-247].

If the database holds a higher version than the build knows, nothing is changed. The error is `NewerDataError`, which says the data is from a newer HolyArrs and names both versions [SOURCE: app/backend/internal/core/database/migrate.go:58-63] [SOURCE: app/backend/internal/core/database/migrate.go:80-82] [SOURCE: app/backend/internal/core/database/migrate.go:240-241].

---

## 5. THE SNAPSHOT TEST

`TestMigrationsUnchanged` walks the repository, hashes every migration file and compares the list with `app/backend/tools/structurecheck/testdata/baseline-migrations.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-105]. The baseline holds 251 lines today, one per migration file, with the database name, the file name and the sha256 of its bytes [SOURCE: app/backend/tools/structurecheck/testdata/baseline-migrations.txt:1-251]. The comparison fails on a line that is missing now and on a line that is new or changed [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:42-64]. It also fails when fewer than 50 migration files are found [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:100-101].

After an intentional migration change, rewrite the baseline from the repository root:

```sh
go test -tags structure ./app/backend/tools/structurecheck -update -run TestMigrationsUnchanged
```

The `-update` flag is defined in the snapshot test file [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21]. Read the diff and commit it with the change.

---

## 6. THE FORK RULE

Our tables never stand in `migrations/main`. They go in `migrations/fork/`, a series of its own [SOURCE: specs/context/decisions/shared-decisions.md:5-14].

The reason is how `plan` works. HolyArrs applies only migrations whose number is higher than the highest one in the database. A fork file in `migrations/main` would either collide with a later upstream number or sit below the applied maximum and never run [SOURCE: specs/context/decisions/shared-decisions.md:7-12] [SOURCE: app/backend/internal/core/database/migrate.go:243-247].

The fork series runs after the main series, on the same `holyarrs.db`, with its own bookkeeping table [SOURCE: specs/context/decisions/shared-decisions.md:14]. The folder does not exist yet at release 1.4.26. The first fork migration creates it.

A fork migration file is named `<next>_<name>.sql`. `<next>` is the first free number in `migrations/fork/` when the file is written. No spec fixes a number, except `0001` for the first file [SOURCE: specs/context/decisions/shared-decisions.md:58].

Note what this means for upstream numbers. The highest main migration at this release is `0338`. A new file in `migrations/main` would need a number above the maximum an existing database has applied, so the safe upstream number moves with every release. Do not hardcode one. Recheck the folder after every repin.

---

## 7. SOURCES

- Migration folders: `docs/dev/architecture.md` [SOURCE: docs/dev/architecture.md:123]
- Loader: `app/backend/internal/core/database/migrate.go` [SOURCE: app/backend/internal/core/database/migrate.go:31-33] [SOURCE: app/backend/internal/core/database/migrate.go:151-183]
- Plan and versions: `app/backend/internal/core/database/migrate.go` [SOURCE: app/backend/internal/core/database/migrate.go:58-63] [SOURCE: app/backend/internal/core/database/migrate.go:80-82] [SOURCE: app/backend/internal/core/database/migrate.go:195-201] [SOURCE: app/backend/internal/core/database/migrate.go:216-249]
- Snapshot test: `app/backend/tools/structurecheck/snapshot_test.go` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:42-64] [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-105], `app/backend/tools/structurecheck/testdata/baseline-migrations.txt` [SOURCE: app/backend/tools/structurecheck/testdata/baseline-migrations.txt:1-251]
- Fork series rule: `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:5-14] [SOURCE: specs/context/decisions/shared-decisions.md:58]
