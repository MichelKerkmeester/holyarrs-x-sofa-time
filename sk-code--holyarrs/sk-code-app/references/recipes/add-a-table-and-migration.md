---
title: "Recipe: add a table and its migration"
description: "Copy-ready steps for a new fork table: the fork migration file, the tableOwner row, the store file, the person cleanup and the snapshot checks. Worked example: example_labels."
trigger_phrases:
  - "holyarrs add a table"
  - "holyarrs new table migration"
  - "holyarrs fork migration file"
  - "holyarrs tableOwner row"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Recipe: add a table and its migration

This recipe gives the steps and a worked example for a new table in the fork. It repeats no rule. Read these references first and follow them:

- `references/backend-migrations-and-snapshots.md` for the loader rules, the snapshot test and the fork series rule.
- `references/backend-store-sql-and-transactions.md` for the SQL placement rule, the query helpers and the single writer.
- `references/backend-accounts-and-kids.md` for person removal.

All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26. Run every command from the root of the repository.

---

## 1. OVERVIEW

### Purpose

A reader finishes with a table that the structure tests accept: migration file, owner row, store functions and person cleanup all in place.

### When to Use

- A change adds a table to the fork.
- A migration file or an owner row fails a structure test.
- A person removal must clear the new table.

---

## 2. THE WORKED EXAMPLE

The worked table is `example_labels`. A person keeps short labels on titles. A label stands for one kind and one TMDB id, so a row can exist for a title outside the Library and stays when the title leaves [SOURCE: specs/context/decisions/shared-decisions.md:33]. The owner is the `mediafiles` module. The table is neutral. It is not a planned feature table. A real table keeps the owner and the columns its feature spec names [SOURCE: specs/context/decisions/shared-decisions.md:16-29].

| Column | Type and rule |
|--------|---------------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `kind` | `TEXT NOT NULL`, `movie` or `show` |
| `tmdb_id` | `INTEGER NOT NULL` |
| `title_id` | `INTEGER REFERENCES titles(id) ON DELETE SET NULL`, a link that may be empty |
| `label` | `TEXT NOT NULL` |
| `created_at` | `TEXT NOT NULL` |
| `updated_at` | `TEXT NOT NULL` |
| table rule | `UNIQUE (user_id, kind, tmdb_id, label)` |

The key is person, kind and TMDB id. The `title_id` column is only a link to a Library title. `ON DELETE SET NULL` empties the link when the title leaves. It never deletes the row.

---

## 3. CONFIRM THE TABLE IS YOURS

One feature defines each table [SOURCE: specs/context/decisions/shared-decisions.md:16]. If your feature spec owns the table, use the exact columns it names. The spec that creates a table owns its exact form [SOURCE: specs/context/decisions/shared-decisions.md:57]. Do not add a column to the table of another feature. Name the column as a request to that feature [SOURCE: specs/context/decisions/shared-decisions.md:29].

---

## 4. WRITE THE FORK MIGRATION FILE

Put the file in `app/backend/internal/core/database/migrations/fork/`. Never in `migrations/main` [SOURCE: specs/context/decisions/shared-decisions.md:5-14]. That series has its own bookkeeping table and runs after the main series [SOURCE: specs/context/decisions/shared-decisions.md:14]. At release 1.4.26 the folder does not exist yet. A new fork table depends on that one series. Do not create a second series.

Name the file `<next>_<name>.sql`. `<next>` is the first free number in `migrations/fork/` when you build. No spec fixes a number, except `0001` for the first file [SOURCE: specs/context/decisions/shared-decisions.md:58]. For the worked example the name is `<next>_example_labels.sql`.

The loader rules are in the migrations reference. In short: the name starts with a positive number and an underscore [SOURCE: app/backend/internal/core/database/migrate.go:162-166]. No two files share a number [SOURCE: app/backend/internal/core/database/migrate.go:167-169]. A file holds no PRAGMA, VACUUM, BEGIN, COMMIT, END TRANSACTION or ROLLBACK. A BEGIN inside a trigger is allowed [SOURCE: app/backend/internal/core/database/migrate.go:31-33]. The files run in version order [SOURCE: app/backend/internal/core/database/migrate.go:181-183].

Worked SQL for `<next>_example_labels.sql`:

```sql
CREATE TABLE example_labels (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind       TEXT NOT NULL CHECK (kind IN ('movie', 'show')),
    tmdb_id    INTEGER NOT NULL,
    title_id   INTEGER REFERENCES titles(id) ON DELETE SET NULL,
    label      TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (user_id, kind, tmdb_id, label)
);

CREATE INDEX example_labels_user ON example_labels(user_id);
CREATE INDEX example_labels_title ON example_labels(title_id);

-- A title added after the label links the row. Titles keep their TMDB id
-- in source_ids under $.tmdb, and titles_tmdb indexes that expression.
CREATE TRIGGER example_labels_title_added AFTER INSERT ON titles
BEGIN
    UPDATE example_labels SET title_id = NEW.id
    WHERE title_id IS NULL
      AND kind = NEW.kind
      AND tmdb_id = json_extract(NEW.source_ids, '$.tmdb');
END;

-- A match change clears the stale link and links the matching key again.
CREATE TRIGGER example_labels_title_updated AFTER UPDATE ON titles
BEGIN
    UPDATE example_labels SET title_id = NULL
    WHERE title_id = OLD.id
      AND (kind IS NOT NEW.kind OR tmdb_id IS NOT json_extract(NEW.source_ids, '$.tmdb'));
    UPDATE example_labels SET title_id = NEW.id
    WHERE title_id IS NULL
      AND kind = NEW.kind
      AND tmdb_id = json_extract(NEW.source_ids, '$.tmdb');
END;
```

The `titles` table keeps the TMDB id in `source_ids` under `$.tmdb` [SOURCE: app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql:26-36]. The triggers above follow that shape. They are a pattern. The feature spec that owns a real table owns its exact trigger form [SOURCE: specs/context/decisions/shared-decisions.md:57].

---

## 5. ADD THE OWNER ROW

Add one row to `tableOwner` in `app/backend/tools/structurecheck/allow.go`. The map starts at line 79. Its comment says only the owner's store files may name the table in SQL [SOURCE: app/backend/tools/structurecheck/allow.go:76-79]. The `mediafiles` module already owns tables there, so the value style is proven [SOURCE: app/backend/tools/structurecheck/allow.go:66-69].

```go
	"example_labels": "mediafiles",
```

Put the row in the section of the owner module, in the same style as its neighbours. SQL for the table lives only in `store*.go` files of the owner module. `TestSQLOnlyInStore` fails SQL outside a store file [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-216]. `TestTableOwnership` fails a file that names another owner's table [SOURCE: app/backend/tools/structurecheck/modules_test.go:218-231].

---

## 6. WRITE THE STORE FUNCTIONS

Write the reads and writes in a `store*.go` file of the owner module. Use the helpers and the single writer from the store reference. `Store.Write` runs your function in one transaction on the main database [SOURCE: app/backend/internal/core/database/store.go:260-264]. Every read of a person's rows uses `WHERE user_id = ?` with the id of the signed-in caller. Never use an id from the request.

---

## 7. CLEAR THE TABLE WITH ITS PERSON

Add one statement to the list in `removePersonRow` in `app/backend/internal/accounts/store_delete_person.go`. The function starts at line 25 and its statement list at line 26 [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-26].

```go
		"DELETE FROM example_labels WHERE user_id = ?",
```

This row is needed even with `ON DELETE CASCADE` on `users(id)`. Removing a person keeps the `users` row. The function renames it and marks it disabled [SOURCE: app/backend/internal/accounts/store_delete_person.go:69-72]. Because the row stays, no cascade fires. Every table with a person in it is cleared in `accounts/store_delete_person.go` [SOURCE: specs/context/decisions/shared-decisions.md:35]. The person removal section of the accounts and Kids reference explains the same rule.

---

## 8. LINK `title_id` AT EVERY MOMENT

Set `title_id` when the row is saved. Also link it through a trigger after INSERT and after UPDATE on `titles` [SOURCE: specs/context/decisions/shared-decisions.md:104]. The worked SQL above shows the pattern. When the title leaves the Library, `ON DELETE SET NULL` empties the link. The row stays, keyed by kind and TMDB id.

---

## 9. RUN THE CHECKS

The fork series brings its own tests for a fork file:

```sh
go test ./app/backend/internal/core/database -run 'TestFork'
```

At release 1.4.26 no fork test exists yet. `TestMigrationsUnchanged` scans only `migrations/main` and `migrations/events` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:85]. A fork file never changes `baseline-migrations.txt`. That snapshot is compared at line 104 [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:104]. Name it only when you touch a main or events file. Then rewrite it with the `-update` flag, which the snapshot test defines at line 21 [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21]:

```sh
go test -tags structure ./app/backend/tools/structurecheck -update -run TestMigrationsUnchanged
```

Then run the structure tests and the owner module tests:

```sh
go test -tags structure ./app/backend/tools/structurecheck
go test ./app/backend/internal/mediafiles ./app/backend/internal/accounts
```

Read the diff of every regenerated snapshot and commit it with the change.

---

## 10. SOURCES

- Table ownership and person shape: `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:16-29] [SOURCE: specs/context/decisions/shared-decisions.md:33] [SOURCE: specs/context/decisions/shared-decisions.md:35] [SOURCE: specs/context/decisions/shared-decisions.md:57] [SOURCE: specs/context/decisions/shared-decisions.md:58] [SOURCE: specs/context/decisions/shared-decisions.md:104]
- Fork series: `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:5-14] [SOURCE: specs/context/decisions/shared-decisions.md:14] [SOURCE: specs/context/decisions/shared-decisions.md:58]
- Loader: `app/backend/internal/core/database/migrate.go` [SOURCE: app/backend/internal/core/database/migrate.go:31-33] [SOURCE: app/backend/internal/core/database/migrate.go:162-169] [SOURCE: app/backend/internal/core/database/migrate.go:181-183]
- Owner map and SQL placement: `app/backend/tools/structurecheck/allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:66-69] [SOURCE: app/backend/tools/structurecheck/allow.go:76-79], `app/backend/tools/structurecheck/modules_test.go` [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-216] [SOURCE: app/backend/tools/structurecheck/modules_test.go:218-231]
- Person removal: `app/backend/internal/accounts/store_delete_person.go` [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-26] [SOURCE: app/backend/internal/accounts/store_delete_person.go:69-72]
- Writer: `app/backend/internal/core/database/store.go` [SOURCE: app/backend/internal/core/database/store.go:260-264]
- Snapshot test: `app/backend/tools/structurecheck/snapshot_test.go` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:85] [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:104]
- Titles TMDB id shape: `app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql` [SOURCE: app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql:26-36]
