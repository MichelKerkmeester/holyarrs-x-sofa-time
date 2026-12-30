---
title: "Implementation Plan: Split days setting"
description: "Add one owner setting in settings group links for the Up next split days. Provide GET and PUT /api/v1/settings/up-next with a 1 to 3650 range check, report the saved days in GET /api/v1/my/up-next, and prove it with Go route tests, snapshots, OpenAPI and API docs."
trigger_phrases:
  - "split days setting plan"
  - "up next split days plan"
  - "phase 5 split days setting plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: split-days-setting

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend with `net/http` and `database/sql` on SQLite |
| **Framework** | HolyArrs backend `mediaservers` module on the core settings store |
| **Storage** | Existing `settings` table, group `links`, key `up_next_split_days`, no new table |
| **Testing** | Go handler and store tests, structurecheck, OpenAPI test and apidoc test |

### Overview
Add split days constants, `UpNextSplitDays` and `SaveUpNextSplitDays` to `mediaservers/store_upnext.go`, and use the saved value for the `days` field of the Up next answer. Add owner handlers for `GET` and `PUT /api/v1/settings/up-next` in `routes_upnext.go` with a 1 to 3650 range check. Prove it with Go tests, the route and JSON snapshots, the OpenAPI test and the API doc test.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/backend/internal/mediaservers/store_upnext.go && test -f app/backend/internal/mediaservers/routes_upnext.go` exits 0 from phase `002-up-next-backend`.
- [ ] `rg -n "settings/up-next" app/backend` prints nothing before the change.
- [ ] `wc -l app/backend/internal/accounts/scopes.go app/backend/internal/core/parts/table.go` prints 800 for each file.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` and `(go test ./app/backend/tools/apidoc/...)` exit 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Owner settings route over the core settings store

### Key Components
- **`mediaservers/store_upnext.go`**: Holds `upNextSettingGroup = "links"`, `upNextSplitDaysKey = "up_next_split_days"`, `DefaultUpNextSplitDays = 30`, `MinUpNextSplitDays = 1`, `MaxUpNextSplitDays = 3650`. `UpNextSplitDays(ctx, q)` reads the decimal string and returns 30 for a missing, unparseable or out of range value. `SaveUpNextSplitDays(ctx, s, days, by)` rejects out of range days and writes with `database.PutSetting` inside `s.Write`. The Up next answer uses `UpNextSplitDays` for its `days` field.
- **`mediaservers/routes_upnext.go`**: `getUpNextSetting` answers `{"days": n}`. `putUpNextSetting` calls `webserver.RequireStrong` first, decodes `{"days": *int}` with a 1 KiB body limit, rejects nil or out of range days with 400, saves with `SaveUpNextSplitDays` and answers the saved days.
- **`mediaservers/routes.go`**: Registers `GET /api/v1/settings/up-next` and `PUT /api/v1/settings/up-next` beside the watch history routes at lines 61 and 62. Each registration has a short comment for the API doc purpose column.
- **`accounts/scopes_upnext.go`**: Appends `RoutePerms` rows with `webserver.NeedOwner` for both routes and the `RouteScopes` row for GET with `webserver.ScopeAdmin` to the `init()` created in phase 2. `accounts/scopes.go` stays at 800 lines.
- **`accounts/plugin_scopes.json`**: Adds both routes to the closed list beside the watch history routes at lines 590 and 860. Plugins never call owner settings routes.
- **`core/parts/table_fork.go`**: Appends both routes to `routeOwners` with owner `Media` in the `init()` created in phase 2, like `table_trailers.go`. `core/parts/table.go` stays at 800 lines.
- **Generated files and skill**: `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt`, `tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`, `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` and `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. No migration. Existing `settings` row uses group `links`, key `up_next_split_days`, value TEXT holding a decimal integer. Migration `0023_alert_settings.sql:6` already allows group `links`. |
| Table columns and types | Existing `settings` columns only: `grp TEXT`, `key TEXT`, `value TEXT`, plus audit columns. No column changes. |
| Route methods | `GET /api/v1/settings/up-next` and `PUT /api/v1/settings/up-next`. |
| Request fields | GET has no body. PUT takes JSON `{"days": integer}` with `days` from 1 to 3650 inclusive. Body limit 1 KiB. Missing, fractional, string or out of range values return 400 with `days must be a whole number from 1 to 3650`. |
| Answer fields | Both settings routes answer `{"days": integer}`. GET answers 30 when no valid value exists. PUT answers the saved value. `GET /api/v1/my/up-next` keeps the phase 2 shape and its `days` field is the saved split days. |
| Permission | Both routes are owner only through `webserver.NeedOwner`. `PUT` also calls `webserver.RequireStrong`, as `putWatchHistory` does in `mediaservers/routes_watch.go:23`. It returns 403 only to a caller with neither a password session nor an API key, which means one let in by the local network rule (`webserver/caller.go:130-149`). It does not ask for the password again. |
| Scope | Admin scope through `RouteScopes["GET /api/v1/settings/up-next"] = webserver.ScopeAdmin`. PUT defaults to admin because its permission is `NeedOwner` in `accounts/scope_routes.go:248`. |
| Part owner | `Media`, through `routeOwners` for both routes. The part-owner test needs both rows. |
| Kid rule | Owner only, so a member or Kid gets 403. The routes carry no title data and add no title filter. |
| Components and message files | No Svelte component. The refusal line is new server text, so run `node scripts/server-words.mjs` in `app/frontend` and keep its one new line in `messages/en/server-lines.json`. The i18n tests run its `--check`. |
| Upstream files edited | `mediaservers/routes.go`, `mediaservers/store_upnext.go`, `mediaservers/routes_upnext.go`, `accounts/plugin_scopes.json`, `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt`, `tools/structurecheck/testdata/json-keys.txt` and `docs/dev/api-routes.md`. The new fork files `accounts/scopes_upnext.go` and `core/parts/table_fork.go` from phase 2 are also modified. The code skill files are fork files too. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new release. If upstream adds settings routes near ours in `routes.go` or `plugin_scopes.json`, keep both sides and rerun `go generate ./app/backend/cmd/holyarrs`, `go test -tags structure ./app/backend/tools/structurecheck -update` and `go run ./app/backend/tools/apidoc`. For `openapi.json` and `route-table.txt` take both route sets then regenerate rather than hand merge. Logic stays in `store_upnext.go` and `routes_upnext.go`, and registry rows stay in `scopes_upnext.go` and `table_fork.go`. These files are not owned by upstream at 1.4.26. |

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `settings`: `GET /api/v1/settings/up-next`. Why: a settings answer, which HolyArrs keeps in Settings.
- `settings`: `PUT /api/v1/settings/up-next`. Why: it changes a setting of the person, so Settings is meant here.

### HolyArrs CLI

Both routes work through the general `api` command, because the owner changes this setting rarely. The read runs at once. The write is in the group for settings, so it shows a plan and waits for a yes (shared decisions 116 and 129). The routes need their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. `005/route-places-check` defines the file and `005/fork-feature-commands` the recipe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup checks the phase 2 files exist, the routes are absent and the two 800-line files are full. Implementation adds the helpers, handlers, route rows, regenerated files and skill notes. Verification runs the Go tests, snapshot checks, OpenAPI and API doc tests, skill contract check and citation checker.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Unit tests in `store_upnext_test.go` cover: no row reads 30, stored `14` reads 14, stored `0`, `3651` and `bad` read 30, saving 1, 30 and 3650 reads back, saving 0 or 3651 returns an error, and a full `GET /api/v1/my/up-next` answer reports the saved `days`.

Handler tests in `routes_upnext_test.go` cover: GET answers `{"days":30}` with no row, PUT `{"days":14}` answers `{"days":14}` and a later GET answers 14, PUT `{}`, `{"days":0}`, `{"days":3651}`, `{"days":1.5}` and `{"days":"14"}` answer 400 and keep the old value, and a caller without a strong session (the local network rule) gets 403. A registry assertion checks `accounts.RoutePerms` has `NeedOwner` for both routes, `accounts.RouteScope` is `admin`, and both routes are in `PluginClosed`.

Run `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` and expect `ok` for both packages. Run `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` and expect `ok`. Run `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` and expect `ok`. Run `(go test ./app/backend/tools/apidoc/...)` and expect `ok`. Run `(go test -tags structure ./app/backend/tools/structurecheck)` and expect `ok`. Run `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` and expect exit 0. Run `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and expect exit 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phase `specs/008-f03-up-next/002-up-next-backend/` must exist with `store_upnext.go` and `routes_upnext.go`. The Go toolchain, `rg` for the SKILL.md checks and `node` for the citation checker. No new Go module or npm package. The code skill files come from `specs/001-holyarrs-code-skill/`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a route answers the wrong status, the range check lets a value outside 1 to 3650 through, a non-owner can change the setting, or the generated snapshots stay out of step. Revert the commits of this phase. The two routes and their registry rows disappear. A saved row with key `up_next_split_days` in group `links` can stay: the Up next answer falls back to 30 when the setting is absent. Run the three generator commands after the revert so the snapshots match. If phase `006-watch-page-groups` is already merged, revert it first or keep the split control read-only until this phase returns.
<!-- /ANCHOR:rollback -->

---
