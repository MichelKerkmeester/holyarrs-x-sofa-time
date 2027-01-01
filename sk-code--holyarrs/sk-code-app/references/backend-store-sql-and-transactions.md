---
title: "Backend store, SQL and transactions"
description: "The two SQLite files, the rule that SQL lives only in the store files of the table owner, the query helpers, and the single writer with its time cap. Read before any database work."
trigger_phrases:
  - "holyarrs store sql"
  - "table owner sql rule"
  - "database transaction write"
  - "holyarrs.db holyarrs-events.db"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Backend store, SQL and transactions

Open this file when a query must find its home on HolyArrs 1.4.26. All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file states the two database files, the SQL placement rule, the query helpers and the single writer with its time cap, so a table is touched only by its owner and only through the writer.

### When to Use

- A change reads or writes a table.
- SQL is placed or a table is named in a query.
- A write is planned or a transaction misbehaves.

---

## 2. THE TWO DATABASE FILES

The config folder holds two SQLite files. `holyarrs.db` holds the Library, requests, settings and everything else that matters. `holyarrs-events.db` holds history and other event rows. It grows and is trimmed without touching the main file [SOURCE: docs/dev/architecture.md:114-123]. The Go constants are `MainFile` and `EventsFile` [SOURCE: app/backend/internal/core/database/store.go:26-30].

---

## 3. THE SQL PLACEMENT RULE

SQL lives in store files only. A store file is a file whose name starts with `store`, or any file under `core/database/` or `store/` [SOURCE: app/backend/tools/structurecheck/modules_test.go:61-67]. `TestSQLOnlyInStore` fails any SQL outside a store file [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-216].

Each table has one owner. The map is `tableOwner` in `app/backend/tools/structurecheck/allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:79-221]. Only the owner's store files may name the table in SQL [SOURCE: app/backend/tools/structurecheck/allow.go:76-78]. `TestTableOwnership` fails a file that names another owner's table. The `migrate` package is exempt, as the orchestrator of its own multi-table writes [SOURCE: app/backend/tools/structurecheck/modules_test.go:218-231].

The shared tables belong to core. `settings` and `events` belong to `core/database`. `schedules` and `jobs` belong to `core/jobs`. `secrets` and `secrets_retired` belong to `core/secrets` [SOURCE: app/backend/tools/structurecheck/allow.go:80-86].

Some files have not moved yet. They sit in an allowlist, `app/backend/tools/structurecheck/testdata/sql-outside-store.txt`, which holds 196 lines today [SOURCE: app/backend/tools/structurecheck/testdata/sql-outside-store.txt:1-196]. The allowlist only shrinks. `TestSQLAllowlistShrinks` fails when a listed file no longer breaks the rules, so the entry must be removed [SOURCE: app/backend/tools/structurecheck/modules_test.go:233-244].

To read another module's rows, call its service by ID. Do not write SQL against its tables [SOURCE: docs/dev/modules.md:92]. When `TestSQLOnlyInStore` or `TestTableOwnership` fails, the fix is to move the query into the owner's store and call the owner's service by ID [SOURCE: docs/dev/modules.md:83-85].

---

## 4. THE QUERY HELPERS

Store functions take a `database.Querier`, which is a pool or a transaction [SOURCE: app/backend/internal/core/database/rows.go:27-30]. The helpers are built on three small interfaces. `Lister` is what `Select` needs [SOURCE: app/backend/internal/core/database/query.go:9-12]. `Execer` is what a write needs [SOURCE: app/backend/internal/core/database/query.go:14-17]. `Querier` is what `Get` needs [SOURCE: app/backend/internal/core/database/rows.go:27-30].

The helpers live in `core/database`. `Select` reads every row of a table that matches a where clause [SOURCE: app/backend/internal/core/database/query.go:19-45]. `Get` reads one row by id [SOURCE: app/backend/internal/core/database/rows.go:202]. `Insert` adds a row [SOURCE: app/backend/internal/core/database/rows.go:92]. `Update` changes a row [SOURCE: app/backend/internal/core/database/rows.go:129]. `FormatTime` formats a time in UTC with `TimeLayout`, the layout times are stored in [SOURCE: app/backend/internal/core/database/rows.go:45].

---

## 5. THE SINGLE WRITER

All writes go through one writer per database. The entry points are methods on `Store`. `Read` and `ReadEvents` return the read-only pools [SOURCE: app/backend/internal/core/database/store.go:254-258]. `Write` runs a function in one transaction on the main database [SOURCE: app/backend/internal/core/database/store.go:260-264]. `WriteCore` does the same for core writes such as sign-in and sessions. It goes ahead of every write still waiting, so a busy queue never holds up sign-in [SOURCE: app/backend/internal/core/database/store.go:266-271]. `WriteEvents` runs a function in one transaction on the events database [SOURCE: app/backend/internal/core/database/store.go:273-276].

An error from the write function rolls the transaction back and is returned [SOURCE: app/backend/internal/core/database/store.go:260-264].

A write function must not call `Write` again. The one writer is busy running it, so waiting would never end. The error is `ErrNestedWrite` [SOURCE: app/backend/internal/core/database/writer.go:21-23].

Every write has a time cap. `DefaultWriteCap` is 20 seconds [SOURCE: app/backend/internal/core/database/writer.go:30-31]. A write that runs past the cap is rolled back with `ErrWriteTooLong`, so one slow write never holds up the others [SOURCE: app/backend/internal/core/database/writer.go:25-28]. Big one-off saves run under `WithLongWrite`, which raises the cap to `LongWriteCap`, 5 minutes [SOURCE: app/backend/internal/core/database/writer.go:33-43].

`AfterCommit` runs a function once the transaction has committed, on the goroutine that asked for the write. A rolled-back transaction drops the function. The transaction must come from `Write` or `WriteEvents` [SOURCE: app/backend/internal/core/database/writer.go:88-91].

---

## 6. SOURCES

- The two files: `docs/dev/architecture.md` [SOURCE: docs/dev/architecture.md:114-123], `app/backend/internal/core/database/store.go` [SOURCE: app/backend/internal/core/database/store.go:26-30]
- SQL placement and owners: `app/backend/tools/structurecheck/allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:76-86] [SOURCE: app/backend/tools/structurecheck/allow.go:79-221], `app/backend/tools/structurecheck/modules_test.go` [SOURCE: app/backend/tools/structurecheck/modules_test.go:61-67] [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-244], `app/backend/tools/structurecheck/testdata/sql-outside-store.txt` [SOURCE: app/backend/tools/structurecheck/testdata/sql-outside-store.txt:1-196]
- Query helpers: `app/backend/internal/core/database/rows.go` [SOURCE: app/backend/internal/core/database/rows.go:27-30] [SOURCE: app/backend/internal/core/database/rows.go:45] [SOURCE: app/backend/internal/core/database/rows.go:92] [SOURCE: app/backend/internal/core/database/rows.go:129] [SOURCE: app/backend/internal/core/database/rows.go:202], `app/backend/internal/core/database/query.go` [SOURCE: app/backend/internal/core/database/query.go:9-17] [SOURCE: app/backend/internal/core/database/query.go:19-45]
- Writer: `app/backend/internal/core/database/store.go` [SOURCE: app/backend/internal/core/database/store.go:254-276], `app/backend/internal/core/database/writer.go` [SOURCE: app/backend/internal/core/database/writer.go:21-43] [SOURCE: app/backend/internal/core/database/writer.go:88-91]
- Reading another module's rows: `docs/dev/modules.md` [SOURCE: docs/dev/modules.md:92] [SOURCE: docs/dev/modules.md:83-85]
