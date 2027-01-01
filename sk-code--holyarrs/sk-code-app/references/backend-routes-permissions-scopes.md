---
title: "Backend routes, permissions and scopes"
description: "How a route is registered, the RoutePerms and scope tables that gate it, the part owner, the plugin list, the AI key group, and the generated openapi.json. Read before adding any route."
trigger_phrases:
  - "holyarrs new route"
  - "RoutePerms permission"
  - "route scope readroutes"
  - "openapi.json route"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Backend routes, permissions and scopes

Open this file when a new endpoint needs its permission, scope and owner rows. All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26. Run every command from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file states every row a new route needs before it works: the permission, the scope, the part owner, the plugin list entry, the AI key group and the generated docs, so a route is not registered half-decided.

### When to Use

- A new endpoint is registered.
- A route fails a permission, scope, part or group test.
- The generated API docs must be rewritten.

---

## 2. REGISTRATION

A module registers its routes in its `routes.go` with `m.HandleFunc` and a string literal pattern, like `"GET /api/v1/auth/state"` [SOURCE: app/backend/internal/accounts/routes.go:11-20]. The pattern must be a string literal in the form the spec generator reads. `TestNoHiddenRoutes` fails a route registered any other way, or outside the packages that register `/api/v1` routes [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:12-18]. Those packages are listed in `routePackages` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:18-22].

---

## 3. THE PERMISSION TABLE

`RoutePerms` in `app/backend/internal/accounts/scopes.go` says what each route needs [SOURCE: app/backend/internal/accounts/scopes.go:10-12]. A route missing from the table is owner-only, so a new route is closed until someone decides who may use it. `TestEveryRouteHasAPermission` reads every registered route and checks the table names what it needs [SOURCE: app/backend/cmd/holyarrs/perms_test.go:25-28].

`Gate` checks every signed-in request against `RoutePerms`. It must sit between the sign-in middleware and the mux [SOURCE: app/backend/internal/accounts/scopes.go:756-800]. A signed-in request to a route missing from the table gets the owner permission, which fails closed [SOURCE: app/backend/internal/accounts/scopes.go:774-777]. The chain that wraps the mux is built in `cmd/holyarrs/router.go` [SOURCE: app/backend/cmd/holyarrs/router.go:189-199].

---

## 4. THE SCOPE TABLES

An API key carries a scope. `RouteScopes` names the routes whose scope is not the one the method and `RoutePerms` give them [SOURCE: app/backend/internal/accounts/scope_routes.go:10-12]. `ReadRoutes` lists the GET routes a read key may use [SOURCE: app/backend/internal/accounts/scope_routes.go:236-240]. `RouteScope` works out the scope of a pattern: the `RouteScopes` entry first, then admin for a route only the owner or admins may use, then read for a GET in `ReadRoutes`, admin for any other GET, and write for every other method [SOURCE: app/backend/internal/accounts/scope_routes.go:242-261].

Every GET must stand in exactly one of `ReadRoutes` or `RouteScopes`. `TestEveryGETHasAnExplicitScope` fails until someone decides [SOURCE: app/backend/internal/accounts/scope_closed_test.go:39-59]. A GET listed in neither needs the admin scope, which fails closed.

---

## 5. THE 800 LINE CAP

`accounts/scopes.go` and `core/parts/table.go` both have exactly 800 lines at this release. `TestFileSizeCap` allows no more than 800 lines in a non-test source file [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328]. So no row is added to those two files. New rows go in new files [SOURCE: specs/context/decisions/shared-decisions.md:66].

---

## 6. WHERE NEW ROWS GO

A new route gets its permission and scope rows in a new file `accounts/scopes_<name>.go` with its own `init()`. That is the naming rule for new files in `accounts/` [SOURCE: specs/context/decisions/shared-decisions.md:162]. Follow `accounts/scopes_themes.go`, whose `init()` sets `RoutePerms`, `ReadRoutes` and `RouteScopes` entries [SOURCE: app/backend/internal/accounts/scopes_themes.go:7-16]. A new GET also needs its `ReadRoutes` or `RouteScopes` row there.

The part owner row goes in the fork's own parts file, `core/parts/table_fork.go`, with one `init()` per topic. All new routes of all fork topics go in that one file. When it nears 800 lines, a second file `table_fork_2.go` follows [SOURCE: specs/context/decisions/shared-decisions.md:146]. These files do not exist yet at release 1.4.26. The first fork route creates `table_fork.go`, and every later fork route extends it. Follow the pattern of `core/parts/table_my.go`, whose `init()` sets `routeOwners` entries [SOURCE: app/backend/internal/core/parts/table_my.go:5-13].

Every route the server registers needs an owner in the parts table. `routeOwners` gives every route its owner, and a test in `cmd/holyarrs` fails for a registered route missing there [SOURCE: app/backend/internal/core/parts/table.go:43-45]. That test is `TestEveryRouteHasAPart` [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-561]. The parts package and its owners are described at the top of the table file [SOURCE: app/backend/internal/core/parts/table.go:1-11].

---

## 7. THE PLUGIN LIST

Every new route is also listed in `app/backend/internal/accounts/plugin_scopes.json`, in exactly one of two places. The plugin scope map says a plugin may call it. The closed list says no plugin scope ever reaches it [SOURCE: app/backend/internal/accounts/plugin_scopes.go:34-37]. `TestEveryRouteMappedOrClosedForPlugins` fails a new route until someone decides which [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:15-30]. Every route that is added makes this decision as well [SOURCE: specs/context/decisions/shared-decisions.md:67].

---

## 8. THE AI KEY GROUP

Every route also needs a group in `app/backend/internal/ai/mcpkeys/groups.go`, the tick boxes an AI key holds. The groups are See, Add, Control, Settings, Delete, Admin, Approve and Plugins [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:16-25]. `GroupFor` works out the group of a pattern [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:158-160].

The default rules surprise people. A GET under `/api/v1/my` gets the group See, because every read that is not under `/api/v1/settings` is See [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:190-195]. A POST or PUT under `/api/v1/my` gets the group Settings, because `/api/v1/my` sits in the settings prefixes [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:146-149] and the settings case returns Settings [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:207-208]. So an everyday action may need a row in `overrides`, the map that pins single routes whose path alone says the wrong thing [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:60-61].

`TestEveryRouteHasAGroup` fails a route with no group [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:56-57]. Every route's group is pinned in `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, which holds 920 lines today, so a new or regrouped route is a reviewed change [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:83-85]. Adding a route includes adding its line there and saying which group and why [SOURCE: specs/context/decisions/shared-decisions.md:147].

---

## 9. THE GENERATED API DOCS

`openapi.json` is generated from the code. The `go:generate` directive runs the contract test with `-update` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15]. Regenerate from the repository root:

```sh
go generate ./app/backend/cmd/holyarrs
```

`TestOpenAPIGenerated` fails when `openapi.json` does not match the code, and when an operation has no summary or no answers [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-155]. The generator keeps the written parts (summaries, descriptions, bodies, answers) from the current file. A new route gets an empty entry that fails the check until it is described [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:36-43]. So a new route gets an empty entry in `openapi.json`, and the summary and answers are written by hand there. The next `go generate` keeps them.

The route table itself is pinned too. `TestRouteTableUnchanged` compares every route's method, path, permission, key scope, fresh-password rule and part with `app/backend/tools/structurecheck/testdata/route-table.txt`, which holds 920 lines today [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-183]. `docs/dev/api-routes.md` is generated from that snapshot. Do not edit it by hand. Rewrite it from the repository root:

```sh
go run ./app/backend/tools/apidoc
```

The header of the generated doc says the same [SOURCE: docs/dev/api-routes.md:10-12].

---

## 10. THE REQUEST BODY LIMIT

API request bodies are limited to 1 MiB (`maxBody = 1 << 20`). `limitBodies` answers 413 above that [SOURCE: app/backend/cmd/holyarrs/httpguard.go:18-22]. A few handlers set their own larger limits. They are named in `ownLimit` [SOURCE: app/backend/cmd/holyarrs/httpguard.go:23-28].

---

## 11. THE CORE PARTS FILE CAP

A core package may hold at most 25 non-test files. `TestCorePackageSize` fails above that [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215]. `core/parts` holds 22 today, so the fork's parts file has room, and the shared decision counts on that room [SOURCE: specs/context/decisions/shared-decisions.md:146].

---

## 12. SOURCES

- Registration: `app/backend/internal/accounts/routes.go` [SOURCE: app/backend/internal/accounts/routes.go:11-20], `app/backend/cmd/holyarrs/hiddenroutes_test.go` [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:12-18], `app/backend/cmd/holyarrs/openapi_test.go` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:18-22]
- Permissions and gate: `app/backend/internal/accounts/scopes.go` [SOURCE: app/backend/internal/accounts/scopes.go:10-12] [SOURCE: app/backend/internal/accounts/scopes.go:756-800], `app/backend/cmd/holyarrs/perms_test.go` [SOURCE: app/backend/cmd/holyarrs/perms_test.go:25-28], `app/backend/cmd/holyarrs/router.go` [SOURCE: app/backend/cmd/holyarrs/router.go:189-199]
- Scopes: `app/backend/internal/accounts/scope_routes.go` [SOURCE: app/backend/internal/accounts/scope_routes.go:10-12] [SOURCE: app/backend/internal/accounts/scope_routes.go:236-261], `app/backend/internal/accounts/scope_closed_test.go` [SOURCE: app/backend/internal/accounts/scope_closed_test.go:39-59]
- File caps: `app/backend/tools/structurecheck/structure_test.go` [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215] [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328], `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:66] [SOURCE: specs/context/decisions/shared-decisions.md:146] [SOURCE: specs/context/decisions/shared-decisions.md:162]
- New row files: `app/backend/internal/accounts/scopes_themes.go` [SOURCE: app/backend/internal/accounts/scopes_themes.go:7-16], `app/backend/internal/core/parts/table_my.go` [SOURCE: app/backend/internal/core/parts/table_my.go:5-13], `app/backend/internal/core/parts/table.go` [SOURCE: app/backend/internal/core/parts/table.go:1-11] [SOURCE: app/backend/internal/core/parts/table.go:43-45], `app/backend/cmd/holyarrs/controls_test.go` [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-561]
- Plugin list: `app/backend/internal/accounts/plugin_scopes.go` [SOURCE: app/backend/internal/accounts/plugin_scopes.go:34-37], `app/backend/internal/accounts/plugin_scopes_test.go` [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:15-30], `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:67]
- AI key groups: `app/backend/internal/ai/mcpkeys/groups.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:16-25] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:60-61] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:146-149] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:158-160] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:190-195] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:207-208], `app/backend/internal/ai/mcpkeys/groups_test.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:56-57] [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:83-85], `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:147]
- Generated docs: `app/backend/cmd/holyarrs/openapi.go` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15], `app/backend/cmd/holyarrs/openapi_test.go` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:36-43] [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-155], `app/backend/tools/structurecheck/snapshot_test.go` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-183], `docs/dev/api-routes.md` [SOURCE: docs/dev/api-routes.md:10-12]
- Body limit: `app/backend/cmd/holyarrs/httpguard.go` [SOURCE: app/backend/cmd/holyarrs/httpguard.go:18-28]
