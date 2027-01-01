---
title: "Template: module test"
description: "Copy-ready shape for a Go test beside its module file on the HolyArrs fork at release 1.4.26: database.Open on a temp dir, Store.Write seeding, an httptest server and an optional scope gate."
trigger_phrases:
  - "holyarrs module test template"
  - "holyarrs go test shape"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Template: module test

Copy this shape for a Go test beside the module file it tests. The example table `example_notes` is made up.

---

## 1. OVERVIEW

### Purpose

One copy-ready shape shows a Go test from its test database to its optional scope gate. Each block names the helper it copies.

### Usage

Copy each block into the test file and replace the example names. A test never calls a real outside service [SOURCE: docs/dev/testing.md:96]. Test placement: beside the file it tests [SOURCE: docs/dev/testing.md:88-94]. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. OPEN A TEST DATABASE

```go
s, err := database.Open(t.TempDir(), database.Options{})
if err != nil {
	t.Fatal(err)
}
t.Cleanup(func() { _ = s.Close() })
```

The shape follows the test helper in `cmd/holyarrs` [SOURCE: app/backend/cmd/holyarrs/api_test.go:26-44].

---

## 3. SEED WITH `Store.Write`

```go
err = s.Write(context.Background(), func(tx *sql.Tx) error {
	_, err := database.Insert(tx, "example_notes", &ExampleNote{UserID: 1, Body: "example"}, domain.System)
	return err
})
```

`Store.Write` runs the seeding in one transaction [SOURCE: app/backend/internal/core/database/store.go:260-264]. The helper seeds the same way [SOURCE: app/backend/cmd/holyarrs/api_test.go:26-44].

---

## 4. SERVE THE APP (OPTIONAL)

```go
srv := httptest.NewServer(routes(buildHandlers(services{Store: s /* ... */}), config{}))
t.Cleanup(srv.Close)
```

The helper builds the server the same way [SOURCE: app/backend/cmd/holyarrs/api_test.go:26-44].

---

## 5. SCOPE GATE (OPTIONAL)

Inside the `accounts` package a scope check wraps the mux with `Gate` and crafts a caller:

```go
gate := Gate(mux)
who := webserver.Caller{UserID: 1, Role: webserver.RoleOwner, Via: "api_key", Scopes: []string{webserver.ScopeRead}}
```

`TestEveryRouteChecksItsScope` shows the full pattern [SOURCE: app/backend/internal/accounts/scope_test.go:44-70].
