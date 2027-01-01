---
title: "Structure checks"
description: "The layer order, the size caps, the file name rules, the comment hygiene, the SQL placement and the snapshot update for the structure tests."
trigger_phrases:
  - "holyarrs structure check"
  - "structure test tags"
  - "snapshot update command"
  - "layer order module"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Structure checks

Open this file when a structure check fails or a snapshot must be rewritten on HolyArrs 1.4.26. Run the checks with `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: docs/dev/testing.md:45], from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file states the rules that the structure checks in `app/backend/tools/structurecheck` enforce [SOURCE: docs/dev/modules.md:118], so a failure points at the rule that broke. It holds rules and commands only. Copy-ready recipes stand in `references/recipes/`.

### When to Use

- A structure check fails and the rule behind it is needed.
- A snapshot in `app/backend/tools/structurecheck/testdata` must be rewritten.
- A file name, a comment or a SQL placement is checked before a commit.

---

## 2. LAYER ORDER

A module imports only modules on a lower layer, and only their root package [SOURCE: app/backend/tools/structurecheck/allow.go:10-12]. The layer map is `layers` in `allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:13]. Core packages sit below layer 1 and are ordered by `coreRows` [SOURCE: app/backend/tools/structurecheck/allow.go:41-43]. `TestModuleEdges` fails when a module imports a module on the same or a higher layer [SOURCE: app/backend/tools/structurecheck/modules_test.go:246-248].

---

## 3. SIZE CAPS

A `.go`, `.svelte` or `.ts` source file stays at 800 lines or fewer. Test files are excepted [SOURCE: app/backend/tools/structurecheck/structure_test.go:321-325]. The allowlist for oversized files stays empty [SOURCE: app/backend/tools/structurecheck/allow.go:3-4]. A core package holds at most 25 non-test files [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215].

---

## 4. NAMES

Go file names are lowercase with underscores [SOURCE: app/backend/tools/structurecheck/structure_test.go:259-266]. Banned package names are util, utils, common, shared, helpers, misc, http, log, fs, crypto, records and domain [SOURCE: app/backend/tools/structurecheck/structure_test.go:268]. `TestNoBannedPackageNames` fails on them [SOURCE: app/backend/tools/structurecheck/structure_test.go:270].

---

## 5. COMMENTS

`TestCommentHygiene` fails on comments that carry roadmap numbers, dates, names or em dashes, and on AI tool names outside the AI feature [SOURCE: app/backend/tools/structurecheck/comments_test.go:137-139]. The rules sit in `commentRules` [SOURCE: app/backend/tools/structurecheck/comments_test.go:44-53]. Frozen migrations, the metadata server, archives and test data are not checked [SOURCE: app/backend/tools/structurecheck/comments_test.go:19-21].

---

## 6. SQL PLACEMENT

SQL lives in store files only [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-208]. A table is named in SQL only by the package that owns it [SOURCE: app/backend/tools/structurecheck/modules_test.go:218-220]. The owners are listed in `tableOwner` in `allow.go` [SOURCE: app/backend/tools/structurecheck/allow.go:76-79]. Files that break the SQL rules today sit in the allowlist `testdata/sql-outside-store.txt` [SOURCE: app/backend/tools/structurecheck/modules_test.go:20]. `TestSQLAllowlistShrinks` fails when an allowlisted file no longer breaks a rule, and tells you to remove it from the list [SOURCE: app/backend/tools/structurecheck/modules_test.go:233-241].

---

## 7. SNAPSHOTS

The checks compare the repository against snapshot files in `app/backend/tools/structurecheck/testdata`. Never edit a snapshot by hand.

- `baseline-migrations.txt` holds one line per migration file with its hash, 251 lines at this release [SOURCE: app/backend/tools/structurecheck/testdata/baseline-migrations.txt:251]. `TestMigrationsUnchanged` fails when a migration file changes [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-71]. The comparison is at [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:104].
- `route-table.txt` holds one line per route with its permission, scope and part, 920 lines at this release [SOURCE: app/backend/tools/structurecheck/testdata/route-table.txt:920]. `TestRouteTableUnchanged` fails when a route is added, removed or moved [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-152]. The comparison is at [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:183].
- `header-literals.txt` holds the HTTP header names, 80 lines at this release [SOURCE: app/backend/tools/structurecheck/testdata/header-literals.txt:80]. `json-keys.txt` holds the JSON keys, 2825 lines at this release [SOURCE: app/backend/tools/structurecheck/testdata/json-keys.txt:2825]. `TestHeaderAndJSONLiteralsUnchanged` fails on any change to them [SOURCE: app/backend/tools/structurecheck/literals_test.go:103-106]. The comparisons are at [SOURCE: app/backend/tools/structurecheck/literals_test.go:111-112].
- `sql-outside-store.txt` is the SQL allowlist named above, 196 lines at this release [SOURCE: app/backend/tools/structurecheck/testdata/sql-outside-store.txt:196].

---

## 8. UPDATE A SNAPSHOT

Rewrite a snapshot with the `-update` flag, limited to one test with `-run` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21]. For example:

```sh
go test -tags structure ./app/backend/tools/structurecheck -update -run TestRouteTableUnchanged
```

Review the diff after the run. The SQL allowlist has its own `-seed` flag that rewrites it from the files that break the SQL rules today [SOURCE: app/backend/tools/structurecheck/modules_test.go:18].

---

## 9. BANNED WORDS

`TestNoBannedWords` lives in `app/backend/cmd/holyarrs`, not in the structure check package. It greps the web app source, the user docs, the README and every name and description in `openapi.json` for words HolyArrs does not use [SOURCE: app/backend/cmd/holyarrs/words_test.go:66-69]. It runs with the plain Go tests.
