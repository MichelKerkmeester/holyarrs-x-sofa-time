---
title: "Checklist: backend change"
description: "Short tick list for a backend change on the HolyArrs fork at release 1.4.26: table and store, route and permission, part owner, generated files, words and the people checks."
trigger_phrases:
  - "holyarrs backend change checklist"
  - "holyarrs backend tick list"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: backend change

Tick every box before you call a backend change done. The references and recipes hold the rules. This list only names them and points to them.

---

## 1. OVERVIEW

### Purpose

One list proves a backend change complete. Each item names the rule it checks, the file that enforces it and the command that proves it.

### Usage

Work down the list against the change in front of you. Follow the pointer of an item to its reference or recipe when the item needs steps. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. TABLE AND STORE

- [ ] A new table gets a `tableOwner` row that names its owning package [SOURCE: app/backend/tools/structurecheck/allow.go:76-86].
- [ ] SQL stays in the store files of the owning module [SOURCE: app/backend/tools/structurecheck/modules_test.go:206-244].
- [ ] Every table with a person in it is cleared in `accounts/store_delete_person.go` [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-72].
- [ ] A new migration is a new numbered file of the fork series in `migrations/fork/`, never in `migrations/main` [SOURCE: specs/context/decisions/shared-decisions.md:14]. Steps: `references/recipes/add-a-table-and-migration.md`. Shape: `assets/templates/migration.sql`.
- [ ] Store shape: `assets/templates/store-function.md`. Rules: `references/backend-store-sql-and-transactions.md`.

---

## 3. ROUTE AND PERMISSION

- [ ] The handler registers with a string literal in the `METHOD /api/v1/...` form [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:11-21].
- [ ] The route stands in the module's `routes.go` with its permission [SOURCE: docs/dev/modules.md:71].
- [ ] A `RoutePerms` row names what the route needs [SOURCE: app/backend/internal/accounts/scopes.go:10-12].
- [ ] A `RouteScopes` row or a `ReadRoutes` row names the key scope [SOURCE: app/backend/internal/accounts/scope_routes.go:10-12] [SOURCE: app/backend/internal/accounts/scope_routes.go:236-246].
- [ ] New rows go in a new `accounts/scopes_<name>.go` file with its own `init()`. `scopes.go` holds 800 lines, which is the cap [SOURCE: specs/context/decisions/shared-decisions.md:162] [SOURCE: app/backend/internal/accounts/scopes_calendar.go:5-12] [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328].
- [ ] A new package that registers routes joins `routePackages` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:18-22].
- [ ] A `routeOwners` row goes in the one fork parts file `core/parts/table_fork.go` with one `init()` per topic [SOURCE: specs/context/decisions/shared-decisions.md:146]. Follow `table_my.go` [SOURCE: app/backend/internal/core/parts/table_my.go:5-13]. `TestEveryRouteHasAPart` fails without the row [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-577].
- [ ] A new page gets a `screenOwners` row [SOURCE: app/backend/internal/core/parts/table_screens.go:10-13]. `TestEveryScreenHasAPart` walks the page files [SOURCE: app/backend/internal/core/parts/screens_test.go:14-17]. Run `go test ./app/backend/internal/core/parts`.
- [ ] The plugin answer is decided: a scope group or the closed list in `accounts/plugin_scopes.json` [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:16-31].
- [ ] The AI key group line goes into `route-groups.txt` with the group and the why [SOURCE: specs/context/decisions/shared-decisions.md:147]. The groups stand in `internal/ai/mcpkeys/groups.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:1-3].
- [ ] A new upload path gets a row in `ownLimit` [SOURCE: app/backend/cmd/holyarrs/httpguard.go:21-28].
- [ ] A new job kind gets a pool row and a part owner. Steps: `references/recipes/add-a-job-kind.md`. The part test covers every job kind, loop and stage [SOURCE: app/backend/cmd/holyarrs/parts_test.go:64-81].
- [ ] The Kid rule for the route is decided. Rules: `references/backend-accounts-and-kids.md`.
- [ ] Route shape: `assets/templates/route-handler.md`. Steps: `references/recipes/add-a-route-and-permission.md`.

---

## 4. GENERATED FILES

- [ ] `openapi.json` is regenerated with `go generate ./app/backend/cmd/holyarrs` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:34]. `TestOpenAPIGenerated` fails on drift [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-150].
- [ ] The API routes doc is rewritten with `go run ./app/backend/tools/apidoc` [SOURCE: docs/dev/modules.md:71].
- [ ] The migration loader rules hold: a positive number and an underscore in the name, no duplicate number, no forbidden statement [SOURCE: app/backend/internal/core/database/migrate.go:151-183].
- [ ] `baseline-migrations.txt` covers only the `main` and `events` folders, so a fork file never changes it [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-105].
- [ ] The route table snapshot `route-table.txt` is refreshed when a route changes [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-184].
- [ ] Full list of generated files: `references/generated-files.md`.

---

## 5. WORDS

- [ ] The word checks run. The banned list stands in `words_test.go` [SOURCE: app/backend/cmd/holyarrs/words_test.go:14-15] and in `app/frontend/scripts/check-words.mjs`. Never copy the list into a doc. Steps: `references/recipes/add-strings.md`.
- [ ] The names and summaries in `openapi.json` are checked too [SOURCE: app/backend/cmd/holyarrs/words_test.go:126-143].

---

## 6. PEOPLE CHECKS

- [ ] Open the app in two tabs as two different people. No row of the other person is read or changed.
- [ ] Remove a person. Every row that points at them is cleared [SOURCE: app/backend/internal/accounts/store_delete_person.go:25-72]. Rules: `references/backend-accounts-and-kids.md`.
