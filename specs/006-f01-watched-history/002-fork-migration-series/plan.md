---
title: "Implementation Plan: Phase 2: fork-migration-series"
description: "Add a fork migration list in its own folder and bookkeeping table. Run it on holyarrs.db after the main migrations with the same backup, step transaction and checks, and prove it with Go tests."
trigger_phrases:
  - "fork migration series plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: fork-migration-series

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `database/sql`, `modernc.org/sqlite` |
| **Framework** | Go standard library, HolyArrs `internal/core/database` package |
| **Storage** | SQLite file `holyarrs.db` with bookkeeping table `fork_schema_migrations` |
| **Testing** | Go `testing` package and `fstest.MapFS` migration fixtures |

### Overview
Create `forkmigrate.go` with fork plan, version and refusal logic, run the steps through the existing `migrate()` with a small optional argument, and add `migrations/fork/0001_fork_schema.sql`. Edit `store.go` to embed the fork folder, accept `Options.ForkMigrations` for tests, plan the fork list with main and events before any change, and run it after them with the label `fork`. Prove the behaviour with database tests for clean start, upgrade, duplicate numbers, rollback, backup, checks and newer data refusal.

Also create `core/parts/table_fork.go` with only the package clause and a comment. Every later phase that adds a route puts its part owners there, because `core/parts` may hold 25 files and has 22.

### Upstream Edits and Newer Release Conflicts

Three upstream files are edited:
- `app/backend/internal/core/database/store.go`: add `ForkMigrations fs.FS` to `Options`, add `fs.Sub(embedded, "migrations/fork")`, and plan and run the fork list after the loop over main and events.
- `app/backend/internal/core/database/migrate.go`: give `migrate()` a variadic `series` argument (below). The one existing test caller compiles unchanged.
- `app/backend/internal/core/database/migrate_rules_test.go`: add table-driven loader cases for the fork folder.

New files are `forkmigrate.go`, `forkmigrate_test.go` and `migrations/fork/0001_fork_schema.sql`. They hold no main migration number and never collide with an upstream main or events file. On a move to a newer release, `fork/repin.sh` stops on a conflict in `store.go`, `migrate.go` or the test file. Keep the upstream main and events blocks as they are, reapply the small fork edits, then rerun `go test ./app/backend/internal/core/database/...` and the structure check.

### Components and Message Files

No UI component and no message file changes in this phase. English messages belong to the UI phases `specs/006-f01-watched-history/006-episode-tick` and later.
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
- [ ] `(go test ./app/backend/internal/core/database/...)` prints `ok` for the database package
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for the structure check
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Go monolith with package store functions and embedded SQL migrations.

### Key Components
- **`forkmigrate.go`**: Holds `planFork`, `ForkSchemaVersion`, `Store.ForkVersion` and the `series` type. `planFork` creates `fork_schema_migrations`, refuses newer fork data and returns the pending steps.
- **`migrate()` in `migrate.go`**: takes `opts ...series`, where `series{table string; copyVersion int; held bool}`. With no option it behaves as today. With one it books into `table`, treats the data as held when `held` is true, and names the copy `main-pre-update-<copyVersion>-to-<copyVersion>-<time>.db`. Steps, checks, pragmas and the cut-off copy reuse stay the same code.
- **`store.go`**: Holds `Options.ForkMigrations`, loads `migrations/fork` from the embedded file set, plans the fork list before any change and runs it after main and events.
- **`migrations/fork/0001_fork_schema.sql`**: Comment-only first step. It records fork version 1 and proves the list runs without changing upstream tables.

### Data Flow
`Open` reads the fork file set and calls `planFork` on the main writer before any step runs, so newer fork data is refused before anything changes. Main, events and fork steps then run in that order.

- Fork file set: `Options.ForkMigrations` when set. Else the embedded `migrations/fork`, but only when `Options.MainMigrations` is nil. A test with its own main fixture has no `users` or `titles` table, so it runs no fork file.
- Held data: the main version read at open is above 0, or the fork version is above 0. A fresh database is neither.
- One copy per start: when the main run returned a copy, run the fork steps with `held` false and name that copy in a check failure. It is older than every fork step.
- Else, with held data, `migrate()` checks disk space and takes the copy. Append it to `Store.checked`, so `backups` turns it into a pre-update backup or removes it when backups are off, as for main.
- A failed step is rolled back and `Open` returns the error.

### Bookkeeping Table

| Column | Type and rule |
|---|---|
| `version` | INTEGER PRIMARY KEY |
| `name` | TEXT NOT NULL |
| `applied_at` | TEXT NOT NULL |

The table name is `fork_schema_migrations`. The fork folder path is `migrations/fork`. Log lines and errors use the label `fork`; the copy file uses `main`, since it is a copy of `holyarrs.db`. The upgrade order is main, events, then fork on `holyarrs.db`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup reads the current migration folder and main version. Implementation adds the fork SQL file, `store.go` hooks, `forkmigrate.go` and tests. Verification runs the database tests, the structure check and the unchanged main migration check.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root:
- `(go test ./app/backend/internal/core/database/...)` must print `ok` for `github.com/HolyArrs/holyarrs/app/backend/internal/core/database`.
- `(go test ./app/backend/internal/core/database -run 'TestFork' -v)` must print `PASS` for each fork test and `ok` at the end.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok` for `github.com/HolyArrs/holyarrs/app/backend/tools/structurecheck`.

Tests cover fresh start with no backup, a main version 0338 upgrade with no fork rows that writes `main-pre-update-0338-to-0338-<time>.db` with its sha256 file, duplicate numbers, forbidden statements, bad step rollback, backup name and sha256, newer fork data refusal, pragma restoration and version helpers.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/001-research-watched-history` for the checked migration loader and backup findings.
- `specs/context/decisions/shared-decisions.md` section 1 for the fork folder and bookkeeping table decision.
- Go toolchain and standard library only. No new module or package.
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are done first (`shared-decisions.md` section 7 item 78), and so is `005/fork-feature-commands` (section 8 item 117).
- Later phases `specs/006-f01-watched-history/003-plays-and-hidden-tables` and the other features with fork tables depend on this folder.
- No message files change in this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a fork step fails to apply, refuses a valid database, or writes a wrong bookkeeping row. Revert the phase commit with `git revert <commit>`. If a development database already applied a fork step, stop HolyArrs, run `holyarrs restore --pre-update` with the previous build.
<!-- /ANCHOR:rollback -->

---
