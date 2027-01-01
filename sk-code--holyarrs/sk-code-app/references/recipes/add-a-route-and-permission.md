---
title: "Recipe: add a route and its permission"
description: "Copy-ready steps for a new backend route: registration, RoutePerms and ReadRoutes rows in a new scopes file, the part owner, the plugin closed list, the AI key group, the Kid rule for /my/* routes and the generated files. Worked example: example-labels."
trigger_phrases:
  - "holyarrs add a route"
  - "holyarrs new route permission"
  - "holyarrs RoutePerms row"
  - "holyarrs route scope part owner"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Recipe: add a route and its permission

This recipe gives the steps and a worked example for a new backend route. It repeats no rule. Read these references first and follow them:

- `references/backend-routes-permissions-scopes.md` for registration, the permission and scope tables, the plugin list, the AI key group and the generated docs.
- `references/backend-accounts-and-kids.md` for roles, permissions and the Kid rules.
- `references/backend-store-sql-and-transactions.md` for the store and the single writer.

All paths are from the root of the repository. All line numbers are for HolyArrs release 1.4.26. Run every command from the root of the repository.

---

## 1. OVERVIEW

### Purpose

A reader finishes with a route that every permission, scope, part, plugin and generated-file test accepts.

### When to Use

- A feature needs a new backend route.
- A route fails the permission, scope, part or plugin test.
- A generated file drifts after a route change.

---

## 2. THE WORKED EXAMPLE

The worked routes serve the `example_labels` table of the table recipe. A person lists their own labels and changes one label. The routes are neutral. They are not planned feature routes.

| Method and path | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|-----------------|----------------|---------------|------------|-------|------------|----------|
| `GET /api/v1/my/example-labels` | none | `200 {"labels":[{"id":1,"kind":"movie","tmdb_id":550,"title_id":7,"label":"example"}]}`, or `200 {"labels":[]}` when there is none | `webserver.NeedSignedIn` in `RoutePerms` | `read`, listed in `ReadRoutes` | `Media`, in `routeOwners` | the handler filters its own rows |
| `PUT /api/v1/my/example-labels/{id}` | `{"label":"example"}` | `200 {"id":1,"kind":"movie","tmdb_id":550,"title_id":7,"label":"example"}`, `400 {"error":"bad label"}`, `404 {"error":"not found"}` | `webserver.NeedSignedIn` | `write`, the default for a non-GET route | `Media` | a missing row, another person's row and a hidden title all answer `404 {"error":"not found"}` |

Every route has a permission, a scope, a part owner and a Kid account rule [SOURCE: specs/context/decisions/shared-decisions.md:36]. A route without a permission is for the owner only.

---

## 3. REGISTER THE ROUTE

Register the handler in the module's `routes.go` with `m.HandleFunc` and a string literal pattern, like `"GET /api/v1/auth/state"` [SOURCE: app/backend/internal/accounts/routes.go:11-20]. `TestNoHiddenRoutes` fails a route registered any other way [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:12-18].

---

## 4. ADD THE PERMISSION ROW IN A NEW SCOPES FILE

`accounts/scopes.go` and `core/parts/table.go` both hold exactly 800 lines at this release. The check allows no more [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328]. So no row is added to those two files. New rows go in new files [SOURCE: specs/context/decisions/shared-decisions.md:66].

Create `app/backend/internal/accounts/scopes_<name>.go` with its own `init()`. That is the naming rule for new files in `accounts/` [SOURCE: specs/context/decisions/shared-decisions.md:162]. Follow `scopes_themes.go`, whose `init()` sets `RoutePerms`, `ReadRoutes` and `RouteScopes` entries [SOURCE: app/backend/internal/accounts/scopes_themes.go:7-16].

```go
package accounts

import "github.com/HolyArrs/holyarrs/app/backend/internal/core/webserver"

// Example labels: each person keeps their own labels on titles.
func init() {
	RoutePerms["GET /api/v1/my/example-labels"] = webserver.NeedSignedIn
	RoutePerms["PUT /api/v1/my/example-labels/{id}"] = webserver.NeedSignedIn
	ReadRoutes["GET /api/v1/my/example-labels"] = true
}
```

`RoutePerms` says what each route needs. A route missing from the table is owner-only [SOURCE: app/backend/internal/accounts/scopes.go:10-12]. `NeedSignedIn` means anyone signed in [SOURCE: app/backend/internal/core/webserver/perms.go:41]. `TestEveryRouteHasAPermission` reads every registered route and checks the table names what it needs [SOURCE: app/backend/cmd/holyarrs/perms_test.go:25-28].

---

## 5. DECIDE THE SCOPE

A GET stands in exactly one of `ReadRoutes` or `RouteScopes`. `TestEveryGETHasAnExplicitScope` fails until someone decides [SOURCE: app/backend/internal/accounts/scope_closed_test.go:39-59]. `ReadRoutes` lists the GET routes a read key may use [SOURCE: app/backend/internal/accounts/scope_routes.go:236-240]. A non-GET route needs no row. `RouteScope` gives it `write` by default [SOURCE: app/backend/internal/accounts/scope_routes.go:246-261].

---

## 6. ADD THE PART OWNER ROW

`routeOwners` gives every route the server registers its owner [SOURCE: app/backend/internal/core/parts/table.go:43-45]. `TestEveryRouteHasAPart` fails a registered route missing there [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-561].

All part rows of the fork go in one file, `app/backend/internal/core/parts/table_fork.go`, with one `init()` per topic [SOURCE: specs/context/decisions/shared-decisions.md:146]. The file does not exist at release 1.4.26. The first route that needs a row creates it, and every later route extends it. Follow `table_my.go`, whose `init()` sets `routeOwners` entries [SOURCE: app/backend/internal/core/parts/table_my.go:5-13]. A core package may hold 25 files that are no tests, and `core/parts` holds 22 [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215]. When the file nears 800 lines, `table_fork_2.go` follows [SOURCE: specs/context/decisions/shared-decisions.md:146].

```go
package parts

// Example labels: each person's own labels on titles.
func init() {
	for _, r := range []string{
		"GET /api/v1/my/example-labels",
		"PUT /api/v1/my/example-labels/{id}",
	} {
		routeOwners[r] = Media
	}
}
```

`Media` is one of the owners the parts package declares [SOURCE: app/backend/internal/core/parts/table.go:30-31].

---

## 7. DECIDE THE PLUGIN ANSWER

Every new route is listed in `app/backend/internal/accounts/plugin_scopes.json`, in exactly one of two places. The plugin scope map says a plugin may call it. The closed list says no plugin scope ever reaches it [SOURCE: app/backend/internal/accounts/plugin_scopes.go:31-38]. `TestEveryRouteMappedOrClosedForPlugins` fails a new route until someone decides which [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:15-30]. The shared decision is that a change that adds a route also adds it to the closed list [SOURCE: specs/context/decisions/shared-decisions.md:67]. A `/my/*` route that holds a person's own data stays closed.

---

## 8. CHECK THE AI KEY GROUP

Every route needs a group in `app/backend/internal/ai/mcpkeys/groups.go`, the tick boxes an AI key holds [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:15-25]. `GroupFor` works out the group of a pattern [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:158-160].

The default rules for `/my/*` routes:

- A GET under `/api/v1/my` gets the group See, because a read that is not under `/api/v1/settings` is See [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:190-195].
- A POST or PUT under `/api/v1/my` gets the group Settings, because `/api/v1/my` sits in the settings prefixes [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:146-149] and the settings case returns Settings [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:207-208].

If the path alone says the wrong thing, add a row to `overrides`, the map that pins single routes [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:60-61].

`TestEveryRouteHasAGroup` fails a route with no group [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:56-57]. Every route's group is pinned in `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, which holds 920 lines today [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:83-85]. Regenerate it and say which group the new route takes and why [SOURCE: specs/context/decisions/shared-decisions.md:147]:

```sh
go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update
```

The `-update` flag is defined in the test file [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:14].

---

## 9. APPLY THE KID RULE

`KidMax(r)` returns what the signed-in person may see, their age-rating limit and the Library parts hidden from them [SOURCE: app/backend/internal/accounts/kid_max.go:11-22]. `View.Allows(kind, rating)` says whether the person may see a title of that kind and rating [SOURCE: app/backend/internal/metadata/view.go:28-30].

`KidGate` answers 404 for a title route of a title over the limit or missing, for every album route under an age limit, and for every route a hidden part owns [SOURCE: app/backend/internal/mediafiles/kid.go:388-429]. It checks ratings only on title and album routes. It never filters the rows of a list. Routes the person may not use pass on, so the permission gate still answers 403 first [SOURCE: app/backend/internal/mediafiles/kid.go:392-393].

So a `/my/*` route filters its own rows. The handler reads `KidMax(r)` and drops the rows whose title fails `View.Allows(kind, rating)`. It answers 404 for one hidden title. A missing row, another person's row and a hidden title all answer the same 404, so no lookup tells them apart [SOURCE: specs/context/decisions/shared-decisions.md:74].

Two rules for the store behind the route:

- Read every row with `WHERE user_id = ?` of the signed-in caller. Never use an id from the request.
- Answer a list in a fixed number of queries. Do not ask one title at a time. `AllowedTitleIDs` runs one query per id [SOURCE: app/backend/internal/mediafiles/kid.go:372-386].

The write is one statement in `Store.Write` [SOURCE: app/backend/internal/core/database/store.go:260-264]. Two tabs at once are safe. A repeated add hits the `UNIQUE` rule and answers like the first.

---

## 10. MIND THE REQUEST BODY LIMIT

API request bodies are limited to 1 MiB [SOURCE: app/backend/cmd/holyarrs/httpguard.go:18-19]. A new upload path that needs a larger limit sets its own and is named in `ownLimit` [SOURCE: app/backend/cmd/holyarrs/httpguard.go:23-28]. A plain JSON route needs no change there.

---

## 11. ADD A SCREEN OWNER ROW FOR A NEW PAGE

Every frontend page belongs to a part or is marked core. `TestEveryScreenHasAPart` walks all `+page.svelte` files and fails a page with no part [SOURCE: app/backend/internal/core/parts/screens_test.go:17-40]. Add the screen owner row in the same parts file as the part owner row above. Check it with:

```sh
go test ./app/backend/internal/core/parts
```

---

## 12. REGENERATE THE GENERATED FILES

`openapi.json` is generated from the code. Regenerate it, then write the summary and the answers of the new route by hand in the file. A new route gets an empty entry that fails the check until it is described [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:36-43]. `TestOpenAPIGenerated` fails when the file and the code disagree, and when an operation has no summary or no answers [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-155].

```sh
go generate ./app/backend/cmd/holyarrs
```

The `go:generate` directive sits in `openapi.go` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15].

`TestRouteTableUnchanged` pins every route's method, path, permission, key scope, fresh-password rule and part in `app/backend/tools/structurecheck/testdata/route-table.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-183]. Rewrite that snapshot with the `-update` flag [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21]:

```sh
go test -tags structure ./app/backend/tools/structurecheck -update -run TestRouteTableUnchanged
```

`docs/dev/api-routes.md` is generated from that snapshot. Do not edit it by hand [SOURCE: docs/dev/api-routes.md:10-12]. Rewrite it with:

```sh
go run ./app/backend/tools/apidoc
```

---

## 13. RUN THE CHECKS

```sh
go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys ./app/backend/internal/core/parts ./app/backend/cmd/holyarrs
go test -tags structure ./app/backend/tools/structurecheck
```

Read the diff of every regenerated file and commit it with the change.

---

## 14. FILES A BUILDER EDITS WHEN APPLYING THIS RECIPE

- the module's `routes*.go` and `store*.go`
- a new `app/backend/internal/accounts/scopes_<name>.go`
- `app/backend/internal/accounts/plugin_scopes.json`
- `app/backend/internal/core/parts/table_fork.go`
- `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`
- `app/backend/tools/structurecheck/testdata/route-table.txt`
- `app/backend/cmd/holyarrs/openapi.json`
- `docs/dev/api-routes.md`
- `app/backend/cmd/holyarrs/httpguard.go`, only for a new upload path

New files are better than edits in upstream files, because each edited upstream file can conflict on a move to a newer release [SOURCE: specs/context/decisions/shared-decisions.md:38].

---

## 15. SOURCES

- Route rules: `specs/context/decisions/shared-decisions.md` [SOURCE: specs/context/decisions/shared-decisions.md:36] [SOURCE: specs/context/decisions/shared-decisions.md:38] [SOURCE: specs/context/decisions/shared-decisions.md:66] [SOURCE: specs/context/decisions/shared-decisions.md:67] [SOURCE: specs/context/decisions/shared-decisions.md:74] [SOURCE: specs/context/decisions/shared-decisions.md:146] [SOURCE: specs/context/decisions/shared-decisions.md:147] [SOURCE: specs/context/decisions/shared-decisions.md:162]
- Registration: `app/backend/internal/accounts/routes.go` [SOURCE: app/backend/internal/accounts/routes.go:11-20], `app/backend/cmd/holyarrs/hiddenroutes_test.go` [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:12-18]
- Permissions and scopes: `app/backend/internal/accounts/scopes.go` [SOURCE: app/backend/internal/accounts/scopes.go:10-12], `app/backend/internal/accounts/scopes_themes.go` [SOURCE: app/backend/internal/accounts/scopes_themes.go:7-16], `app/backend/internal/accounts/scope_routes.go` [SOURCE: app/backend/internal/accounts/scope_routes.go:236-240] [SOURCE: app/backend/internal/accounts/scope_routes.go:246-261], `app/backend/internal/accounts/scope_closed_test.go` [SOURCE: app/backend/internal/accounts/scope_closed_test.go:39-59], `app/backend/internal/core/webserver/perms.go` [SOURCE: app/backend/internal/core/webserver/perms.go:41], `app/backend/cmd/holyarrs/perms_test.go` [SOURCE: app/backend/cmd/holyarrs/perms_test.go:25-28]
- Part owners: `app/backend/internal/core/parts/table.go` [SOURCE: app/backend/internal/core/parts/table.go:30-31] [SOURCE: app/backend/internal/core/parts/table.go:43-45], `app/backend/internal/core/parts/table_my.go` [SOURCE: app/backend/internal/core/parts/table_my.go:5-13], `app/backend/cmd/holyarrs/controls_test.go` [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-561], `app/backend/internal/core/parts/screens_test.go` [SOURCE: app/backend/internal/core/parts/screens_test.go:17-40]
- File caps: `app/backend/tools/structurecheck/structure_test.go` [SOURCE: app/backend/tools/structurecheck/structure_test.go:208-215] [SOURCE: app/backend/tools/structurecheck/structure_test.go:317-328]
- Plugin list: `app/backend/internal/accounts/plugin_scopes.go` [SOURCE: app/backend/internal/accounts/plugin_scopes.go:31-38], `app/backend/internal/accounts/plugin_scopes_test.go` [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:15-30]
- AI key groups: `app/backend/internal/ai/mcpkeys/groups.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:15-25] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:60-61] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:146-149] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:158-160] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:190-195] [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:207-208], `app/backend/internal/ai/mcpkeys/groups_test.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:14] [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:56-57] [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:83-85]
- Kid rules: `app/backend/internal/accounts/kid_max.go` [SOURCE: app/backend/internal/accounts/kid_max.go:11-22], `app/backend/internal/metadata/view.go` [SOURCE: app/backend/internal/metadata/view.go:28-30], `app/backend/internal/mediafiles/kid.go` [SOURCE: app/backend/internal/mediafiles/kid.go:372-386] [SOURCE: app/backend/internal/mediafiles/kid.go:388-429] [SOURCE: app/backend/internal/mediafiles/kid.go:392-393]
- Writer: `app/backend/internal/core/database/store.go` [SOURCE: app/backend/internal/core/database/store.go:260-264]
- Body limit: `app/backend/cmd/holyarrs/httpguard.go` [SOURCE: app/backend/cmd/holyarrs/httpguard.go:18-19] [SOURCE: app/backend/cmd/holyarrs/httpguard.go:23-28]
- Generated files: `app/backend/cmd/holyarrs/openapi.go` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15], `app/backend/cmd/holyarrs/openapi_test.go` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:36-43] [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-155], `app/backend/tools/structurecheck/snapshot_test.go` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-183], `docs/dev/api-routes.md` [SOURCE: docs/dev/api-routes.md:10-12]
