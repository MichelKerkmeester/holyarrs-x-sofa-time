---
title: "Feature Specification: Split days setting"
description: "The Up next split has no saved value today, so the Watch page cannot separate shows watched recently from shows left for a while. This phase adds the owner setting with a default of 30 days and a range check, and makes the Up next answer report the saved days."
trigger_phrases:
  - "split days setting"
  - "up next split days"
  - "phase 5 split days setting"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: split-days-setting

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 11 |
| **Predecessor** | 004-poster-grid-view |
| **Successor** | 006-watch-page-groups |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the mediaservers and accounts Go tests pass, and OpenAPI, route snapshots and API docs match the code. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Up next specification.

**Scope Boundary**: Add the owner's Up next split days setting with a default of 30 days and a range of 1 to 3650. Add `GET` and `PUT /api/v1/settings/up-next` and make `GET /api/v1/my/up-next` return the saved days. Do not add a table, a migration, a screen or a menu entry.

**Dependencies**:
- `specs/008-f03-up-next/002-up-next-backend/` supplies `store_upnext.go`, `routes_upnext.go` and the `days` field in `GET /api/v1/my/up-next`.
- `specs/001-holyarrs-code-skill/` supplies the backend route reference and recipe that this phase updates.
- `specs/008-f03-up-next/006-watch-page-groups/` reads the saved value through these routes.

**Deliverables**:
- Saved setting `links/up_next_split_days` with default 30 and range 1 to 3650.
- Owner routes `GET` and `PUT /api/v1/settings/up-next`.
- `GET /api/v1/my/up-next` reports the saved days.
- Updated permission, scope, part owner, plugin list, snapshots, OpenAPI, API docs and code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Up next answer carries a `days` value but no setting exists to change it, and no route reads or saves a split value. The owner cannot choose how many days count as watching recently, and an old or hand-edited value has no single rule.

### Purpose
Give the owner one saved, checked split days value that the Watch page and the Up next answer both report.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "up_next_split_days|settings/up-next|watchGroup, watchKey|GET /api/v1/settings/watch-history" app/backend/internal/mediaservers/store_watch.go app/backend/internal/mediaservers/routes.go app/backend/internal/accounts/scope_routes.go
app/backend/internal/mediaservers/routes.go:61:	m.HandleFunc("GET /api/v1/settings/watch-history", h.getWatchHistory)
app/backend/internal/mediaservers/store_watch.go:17:const watchGroup, watchKey = "links", "watch_history"
app/backend/internal/mediaservers/store_watch.go:27:	return database.SettingOr(ctx, q, watchGroup, watchKey, "") == "on"
app/backend/internal/mediaservers/store_watch.go:38:		if err := database.PutSetting(tx, watchGroup, watchKey, v, by, time.Now().UTC()); err != nil {
app/backend/internal/accounts/scope_routes.go:74:	"GET /api/v1/settings/watch-history":                         webserver.ScopeAdmin,
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `UpNextSplitDays` to read the saved value with default 30 and `SaveUpNextSplitDays` to write it in settings group `links` under key `up_next_split_days`.
- Add owner routes `GET /api/v1/settings/up-next` and `PUT /api/v1/settings/up-next` in `mediaservers/routes_upnext.go` and register them in `mediaservers/routes.go`.
- Validate the PUT body `{"days": <integer>}` between 1 and 3650 and reject anything else with status 400.
- Report the saved days in both settings answers and in `GET /api/v1/my/up-next`.
- Add permission, scope, part owner and plugin closed rows. Regenerate OpenAPI, route and JSON snapshots, API docs and update the code skill.

### Out of Scope
- Any new table or migration - the `links` settings group already exists in `0023_alert_settings.sql:6`.
- Any screen, control or hand-written message file - phase `006-watch-page-groups` owns the control. The generated `server-lines.json` is the one exception, so the refusal can be translated.
- Any grouping rule for recent and away shows - phase `006-watch-page-groups` owns that rule.
- Own plays and hidden plays in the Up next answer - phase `008-up-next-own-marks` owns that work.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/store_upnext.go` | Modify | Add split days constants, read and save helpers and use saved days in the Up next answer. |
| `app/backend/internal/mediaservers/store_upnext_test.go` | Modify | Test default, save, range check, invalid stored values and the days field in the answer. |
| `app/backend/internal/mediaservers/routes_upnext.go` | Modify | Add `getUpNextSetting` and `putUpNextSetting` handlers with body checks. |
| `app/backend/internal/mediaservers/routes_upnext_test.go` | Modify | Test GET, PUT, 400 cases, non-owner refusal and Kid refusal. |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | The new refusal line, written by `scripts/server-words.mjs`. |
| `app/backend/internal/mediaservers/routes.go` | Modify | Register the GET and PUT `/api/v1/settings/up-next` routes beside the watch history routes. |
| `app/backend/internal/accounts/scopes_upnext.go` | Modify | Append both `RoutePerms` rows with `NeedOwner` and the GET `RouteScopes` row with `ScopeAdmin` to the `init()` created in phase 2. |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both routes to the closed list so `TestEveryRouteMappedOrClosedForPlugins` passes. |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Append both routes to `routeOwners` with owner `Media` in the `init()` created in phase 2. |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate from the routes with `go generate ./app/backend/cmd/holyarrs`. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate with the structurecheck `-update` flag. |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerate with the same command. The key `days` already exists at line 573. |
| `docs/dev/api-routes.md` | Modify | Regenerate with `go run ./app/backend/tools/apidoc`. |
| `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Modify | Record the owner settings route pattern, the admin scope row and the plugin closed row. |
| `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` | Modify | Add this worked owner settings route with range validation and a closed plugin row. |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/holyarrs-cli/upnext_setting_test.go` | Create | Both routes through `api` |

`app/backend/internal/accounts/scopes.go` and `app/backend/internal/core/parts/table.go` are both at the 800-line cap today. They stay unedited. The rows go in the new `scopes_upnext.go` and `table_fork.go` files created in phase 2.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | With no saved setting, the split value is 30 days. | `go test ./app/backend/internal/mediaservers/... -run TestUpNextSplitDays` passes and GET answers `{"days":30}`. |
| REQ-002 | `GET /api/v1/settings/up-next` returns `{"days": n}` and `PUT /api/v1/settings/up-next` saves `{"days": n}` for n from 1 to 3650. | Route tests save 1, 30 and 3650, read each back and check `GET /api/v1/my/up-next` reports the same `days`. |
| REQ-003 | A PUT body with a missing days field, a non-integer, 0 or 3651 returns 400 and keeps the old value. | Route tests cover `{}`, `{"days":1.5}`, `{"days":0}`, `{"days":3651}` and check the saved value did not change. |
| REQ-004 | Both routes are owner only with the admin scope, the PUT needs a strong sign-in, the part owner is Media and plugins are closed out. | `go test ./app/backend/internal/accounts/...` passes, `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0, and `rg -n "settings/up-next" app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines with `auth=owner scope=admin` and `part=media`. |
| REQ-005 | No table or migration is added. The value lives in settings group `links` under key `up_next_split_days`, and a missing or invalid stored value reads as 30. | `rg -n "up_next_split_days" app/backend/internal/mediaservers/store_upnext.go` prints one line and a store test with value `bad` or `0` reads 30. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | OpenAPI, route table, JSON keys, API docs and the two code skill files match the new routes. | `go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` and `go test ./app/backend/tools/apidoc/...` exit 0, the skill contract check exits 0 and the citation checker exits 0. |
| REQ-007 | Both routes have a place in `fork/holyarrs-cli/route-places.txt`, with no new short command, the reference and a test (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestUpNextSetting' -count=1)` prints `ok` and `rg -l 'settings/up-next' fork/sk-cli--holyarrs` prints at least one file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` and `(go test ./app/backend/tools/apidoc/...)` exit 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: `rg -n "settings/up-next" app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines with `auth=owner scope=admin` and `part=media`.
- **SC-005**: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/008-f03-up-next/002-up-next-backend/` must land first with `store_upnext.go`, `routes_upnext.go` and the `days` field. | No place for helpers or handlers. | Wait for phase 2 and add to its files. Do not create a second Up next store. |
| Dependency | Phase 2 must add `GET /api/v1/my/up-next` to the closed list in `plugin_scopes.json`. | `go test ./app/backend/internal/accounts/...` fails before this phase starts. | Ask the phase 2 owner to add that row there. Phase 5 adds only its two settings rows. |
| Risk | `accounts/scopes.go` and `core/parts/table.go` sit at the 800-line cap and fail `TestFileSizeCap` if grown. | Structure check fails. | Put `RoutePerms` and `RouteScopes` rows in `scopes_upnext.go` and route owners in `table_fork.go` from phase 2. Both files stay at 800 lines. |
| Risk | A newer release adds routes near these rows in `routes.go`, `plugin_scopes.json`, OpenAPI, route snapshot and API docs. | Merge conflicts on a move to a newer release. | Keep logic in `store_upnext.go` and `routes_upnext.go`, and registry rows in the fork-owned `scopes_upnext.go` and `table_fork.go`. Rebase, keep both route sets and rerun the three generator commands. |
| Risk | A caller let in without a password by the local network rule changes the owner setting. | Wrong access level. | Call `webserver.RequireStrong` in `putUpNextSetting` as `putWatchHistory` does. It accepts a password session or an API key and refuses the rest with 403 (`webserver/caller.go:130-149`). Test the 403 answer. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does an invalid stored value read as? Decision: 30 days, the same as a missing value.
- Can a member or Kid change the setting? Decision: no. Both routes are owner only and the Watch page control is owner only.
- Where do the new registry rows go while `scopes.go` and `table.go` are at 800 lines? Decision: append them to the new `scopes_upnext.go` and `table_fork.go` files created in phase 2.
<!-- /ANCHOR:questions -->

---
