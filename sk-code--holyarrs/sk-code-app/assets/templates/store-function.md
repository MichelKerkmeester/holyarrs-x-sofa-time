---
title: "Template: store function"
description: "Copy-ready shape for a store function on the HolyArrs fork at release 1.4.26: the conn pattern, database.Querier, Select, Get, Insert, Update, Store.Write and the table owner row."
trigger_phrases:
  - "holyarrs store function template"
  - "holyarrs store shape"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Template: store function

Copy this shape for a store function in a `store*.go` file of the owning module. The example table `example_notes` is made up.

---

## 1. OVERVIEW

### Purpose

One copy-ready shape shows a store function from its `conn` parameter to its transaction. Each block names the helper it uses.

### Usage

Copy each block into the store file of the module that owns the table and replace the example names. The rules stand in `references/backend-store-sql-and-transactions.md`. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. THE CONN PATTERN

```go
type conn interface {
	database.Querier
	database.Lister
	database.Execer
}
```

A store function takes a `conn`, so it runs on the pool or on the transaction the caller holds [SOURCE: app/backend/internal/accounts/store.go:5-12]. `database.Querier` is what `Get` needs [SOURCE: app/backend/internal/core/database/rows.go:27-30]. `Lister` and `Execer` are what `Select` and a write need [SOURCE: app/backend/internal/core/database/query.go:9-17].

---

## 3. READ

```go
func listExampleNotes(ctx context.Context, q conn, userID int64) ([]ExampleNote, error) {
	return database.Select[ExampleNote](ctx, q, "example_notes", "user_id = ? ORDER BY id", userID)
}
```

`Select` reads every matching row [SOURCE: app/backend/internal/core/database/query.go:19-21]. `Get` reads one row by id [SOURCE: app/backend/internal/core/database/rows.go:201-202].

---

## 4. WRITE

```go
func insertExampleNoteTx(tx *sql.Tx, n *ExampleNote, by domain.Actor) (int64, error) {
	return database.Insert(tx, "example_notes", n, by)
}
```

`Insert` stamps the who and when fields and sets the id [SOURCE: app/backend/internal/core/database/rows.go:90-92]. The call shape follows `insertUserTx` [SOURCE: app/backend/internal/accounts/store_users.go:25-28]. `Update` writes every column of a record found by its id [SOURCE: app/backend/internal/core/database/rows.go:128-129]. `FormatTime` formats a time column [SOURCE: app/backend/internal/core/database/rows.go:44-45].

---

## 5. TRANSACTION

`Store.Write` runs one function in one transaction on the main database through the single writer [SOURCE: app/backend/internal/core/database/store.go:260-264]:

```go
err := store.Write(ctx, func(tx *sql.Tx) error {
	_, err := insertExampleNoteTx(tx, n, by)
	return err
})
```

---

## 6. OWNERSHIP

SQL stays in the store files of the module that owns the table [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-244]. A new table gets a `tableOwner` row that names its owner [SOURCE: app/backend/tools/structurecheck/allow.go:76-86].
