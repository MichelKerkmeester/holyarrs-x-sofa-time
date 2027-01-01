---
title: "Template: route handler"
description: "Copy-ready shape for a new Go route on the HolyArrs fork at release 1.4.26: string literal registration, RoutePerms and scope rows in a new scopes file, the fork part owner, the plugin list, the AI key group and the generated files."
trigger_phrases:
  - "holyarrs route handler template"
  - "holyarrs new route shape"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Template: route handler

Copy this shape for a new backend route. The example route `GET /api/v1/my/example-notes` is made up. It names no app table.

---

## 1. OVERVIEW

### Purpose

One copy-ready shape carries a new route from its registration to its generated files. Each part shows the code to copy and the rule that checks it.

### Usage

Copy each block into the file it names and replace the example names with the names of your route. The rules stand in `references/backend-routes-permissions-scopes.md` and the steps in `references/recipes/add-a-route-and-permission.md`. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. REGISTER THE HANDLER

```go
mux.HandleFunc("GET /api/v1/my/example-notes", h.listExampleNotes)
```

A route is a string literal in the `METHOD /api/v1/...` form [SOURCE: app/backend/cmd/holyarrs/hiddenroutes_test.go:11-21]. Register it in the module's `routes.go` with its permission [SOURCE: docs/dev/modules.md:71].

---

## 3. PERMISSION AND SCOPE ROWS

New rows go in a new file `app/backend/internal/accounts/scopes_<name>.go` with its own `init()` [SOURCE: specs/context/decisions/shared-decisions.md:162]. Follow `scopes_calendar.go` [SOURCE: app/backend/internal/accounts/scopes_calendar.go:5-12]:

```go
package accounts

import "github.com/HolyArrs/holyarrs/app/backend/internal/core/webserver"

// Example notes: each person keeps their own notes on titles.
func init() {
	RoutePerms["GET /api/v1/my/example-notes"] = webserver.NeedSignedIn
	ReadRoutes["GET /api/v1/my/example-notes"] = true
}
```

`RoutePerms` says what each route needs. A route missing from the table is owner only [SOURCE: app/backend/internal/accounts/scopes.go:10-12]. A GET route a read key may use goes in `ReadRoutes`. Any other scope exception goes in `RouteScopes` [SOURCE: app/backend/internal/accounts/scope_routes.go:236-246].

---

## 4. PART OWNER

All fork part rows go in one file `app/backend/internal/core/parts/table_fork.go` with one `init()` per topic [SOURCE: specs/context/decisions/shared-decisions.md:146]. The file does not exist at release 1.4.26. The first route that needs a row creates it, and every later route extends it. Follow `table_my.go` [SOURCE: app/backend/internal/core/parts/table_my.go:5-13]:

```go
func init() {
	routeOwners["GET /api/v1/my/example-notes"] = Media
}
```

`TestEveryRouteHasAPart` fails without the row [SOURCE: app/backend/cmd/holyarrs/controls_test.go:557-577].

---

## 5. PLUGIN ANSWER

Add the route to a scope group or to the closed list in `app/backend/internal/accounts/plugin_scopes.json`. `TestEveryRouteMappedOrClosedForPlugins` fails until exactly one of the two lists names it [SOURCE: app/backend/internal/accounts/plugin_scopes_test.go:16-31].

---

## 6. AI KEY GROUP

Add a line to `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` and say which group and why [SOURCE: specs/context/decisions/shared-decisions.md:147]. The groups stand in `groups.go` [SOURCE: app/backend/internal/ai/mcpkeys/groups.go:1-3].

---

## 7. NEW PACKAGE

A package that registers routes joins `routePackages` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:18-22].

---

## 8. GENERATED FILES

- Regenerate `openapi.json` with `go generate ./app/backend/cmd/holyarrs` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:34]. Add the summary and the answers in the spec [SOURCE: specs/context/decisions/shared-decisions.md:147]. `TestOpenAPIGenerated` fails on drift [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:120-150].
- Rewrite the API routes doc with `go run ./app/backend/tools/apidoc` [SOURCE: docs/dev/modules.md:71].
