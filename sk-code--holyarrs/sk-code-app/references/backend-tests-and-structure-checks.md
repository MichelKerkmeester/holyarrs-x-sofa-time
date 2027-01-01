---
title: "Backend Tests and Structure Checks"
description: "Test placement, structure check rules, snapshot refresh commands and the banned-word test for the HolyArrs 1.4.26 Go backend."
trigger_phrases:
  - "holyarrs backend tests"
  - "holyarrs structure check"
  - "holyarrs banned words"
  - "holyarrs test placement"
importance_tier: important
contextType: implementation
version: 1.0.0.0
---

# Backend Tests and Structure Checks

Open this file when the backend tests change on HolyArrs 1.4.26.

---

## 1. OVERVIEW

### Purpose

The file states where backend tests sit, what the structure checks enforce, the everyday check commands and the banned-word test, so a test change runs in the right place with the right command.

### When to Use

- A test is added.
- The structure checks are run.
- Wording rules are checked.

---

## 2. TEST PLACEMENT

The backend has 3273 test files, counted with `find app/backend -name '*_test.go' | wc -l`. Tests sit next to the code they cover in the same package.

A store-backed test opens a temporary database with `database.Open`, seeds what it needs through `s.Write` and `database.Insert`, and closes the store on cleanup. The API test setup in `cmd/holyarrs/api_test.go` shows the pattern. [SOURCE: app/backend/cmd/holyarrs/api_test.go:26-44]

A scope test builds a small mux, wraps it in `Gate` and walks routes with different callers. `TestUpdateRoutesScopes` is the pattern for one route. [SOURCE: app/backend/internal/accounts/scope_update_test.go:12-42]

`TestEveryRouteChecksItsScope` walks the whole route table and checks every route against every key scope. [SOURCE: app/backend/internal/accounts/scope_test.go:44-61]

---

## 3. STRUCTURE CHECKS

No file in `tools/structurecheck` has a build tag. A plain `go test ./...` runs these tests too. The documented form is `go test -tags structure ./app/backend/tools/structurecheck`.

The structure rules include:

- A core package holds at most 25 non-test Go files. `core/parts` holds 22 today. [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215]
- A core package imports no module package. [SOURCE: app/backend/tools/structurecheck/structure_test.go:217-227]
- A module imports only its own root package from another module. Test-only helper packages are exempt. [SOURCE: app/backend/tools/structurecheck/structure_test.go:232-255]
- Go file names are lowercase with underscores. [SOURCE: app/backend/tools/structurecheck/structure_test.go:259-266]
- Package names like `util`, `common`, `shared`, `helpers` and `misc` are banned. [SOURCE: app/backend/tools/structurecheck/structure_test.go:270-271]
- Non-test Go, Svelte and TypeScript files cap at 800 lines. [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328]

Comment hygiene bans issue numbers, dates, person names and em dashes in comments. It also bans AI tool names. [SOURCE: app/backend/tools/structurecheck/comments_test.go:44-54]

HTTP header names and JSON keys stay the same. `TestHeaderAndJSONLiteralsUnchanged` compares them against pinned files. A mechanical rename fails here. [SOURCE: app/backend/tools/structurecheck/literals_test.go:103-113]

The allow lists stay empty: `oversized` for files over the line cap and `bannedNameAllowed` for folders that keep a banned name. [SOURCE: app/backend/tools/structurecheck/allow.go:4-9]

The module layer order and core package rows live in `allow.go`. A module imports only a lower layer. [SOURCE: app/backend/tools/structurecheck/allow.go:11-58]

---

## 4. EVERYDAY CHECKS

Run these from the repository root:

```sh
npm --prefix app/frontend ci
npm --prefix app/frontend run build
go vet ./...
go test ./...
go test -tags structure ./app/backend/tools/structurecheck
npm --prefix app/frontend run check
npm --prefix app/frontend run lint
npm --prefix app/frontend run test
```

[SOURCE: AGENTS.md:37-50]

Rebuild the embedded web app before running Go checks that serve it. [SOURCE: docs/dev/testing.md:16-52]

`make test` sets a 25 minute timeout. Go's default is 10 minutes and the api package alone runs past it. [SOURCE: docs/dev/testing.md:50-52]

---

## 5. BANNED WORDS

`TestNoBannedWords` in `app/backend/cmd/holyarrs/words_test.go` checks the app, the docs and the README for words HolyArrs does not use. The banned list lives in that test file. Do not copy it into docs. Point to the test file instead. [SOURCE: app/backend/cmd/holyarrs/words_test.go:14-15]

The test also walks `openapi.json` and fails when a name, summary, description or operation id uses a banned word. [SOURCE: app/backend/cmd/holyarrs/words_test.go:126-143]

Put new app text in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`. Use the words the app shows on screen.

---

## 6. SOURCES

- [SOURCE: app/backend/cmd/holyarrs/api_test.go:26-44]
- [SOURCE: app/backend/internal/accounts/scope_update_test.go:12-42]
- [SOURCE: app/backend/internal/accounts/scope_test.go:44-61]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:217-227]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:232-255]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:259-266]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:270-271]
- [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328]
- [SOURCE: app/backend/tools/structurecheck/comments_test.go:44-54]
- [SOURCE: app/backend/tools/structurecheck/literals_test.go:103-113]
- [SOURCE: app/backend/tools/structurecheck/allow.go:4-9]
- [SOURCE: app/backend/tools/structurecheck/allow.go:11-58]
- [SOURCE: AGENTS.md:37-50]
- [SOURCE: docs/dev/testing.md:16-52]
- [SOURCE: docs/dev/testing.md:50-52]
- [SOURCE: app/backend/cmd/holyarrs/words_test.go:14-15]
- [SOURCE: app/backend/cmd/holyarrs/words_test.go:126-143]
