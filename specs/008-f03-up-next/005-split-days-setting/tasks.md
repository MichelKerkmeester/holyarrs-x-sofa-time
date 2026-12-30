---
title: "Tasks: Split days setting"
description: "Ordered tasks to add the Up next split days owner setting, its two routes, the registry rows, generated files and skill notes."
trigger_phrases:
  - "split days setting tasks"
  - "up next split days tasks"
  - "phase 5 split days setting tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: split-days-setting

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

`R` is `.`, the root of the repository. `K` is `fork/sk-code--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command with its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 2 Up next files exist and the settings routes are absent (`app/backend/internal/mediaservers/store_upnext.go`). Verify: `test -f app/backend/internal/mediaservers/store_upnext.go && test -f app/backend/internal/mediaservers/routes_upnext.go` exits 0 and `rg -n "settings/up-next" app/backend` prints nothing.
- [ ] T002 Confirm the settings group `links` is allowed and the two central files are at the 800-line cap (`app/backend/internal/core/database/migrations/main/0023_alert_settings.sql`). Verify: `rg -n "'links'" app/backend/internal/core/database/migrations/main/0023_alert_settings.sql` prints line 6 and `wc -l app/backend/internal/accounts/scopes.go app/backend/internal/core/parts/table.go` prints 800 for each file.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the split days constants, `UpNextSplitDays`, `SaveUpNextSplitDays` and use the saved value for the `days` field of the Up next answer (`app/backend/internal/mediaservers/store_upnext.go`). Verify: `rg -n "DefaultUpNextSplitDays|UpNextSplitDays|SaveUpNextSplitDays" app/backend/internal/mediaservers/store_upnext.go` prints at least four lines.
- [ ] T004 Add store tests for default 30, save and read, range rejection, invalid stored values and the answer `days` field (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run "TestUpNextSplitDays|TestUpNextAnswerDays")` prints `ok`.
- [ ] T005 Add `getUpNextSetting` and `putUpNextSetting` with `RequireStrong`, a 1 KiB body limit and the 1 to 3650 check (`app/backend/internal/mediaservers/routes_upnext.go`). Verify: `rg -n "getUpNextSetting|putUpNextSetting|RequireStrong" app/backend/internal/mediaservers/routes_upnext.go` prints at least three lines.
- [ ] T006 Register the GET and PUT `/api/v1/settings/up-next` routes beside the watch history routes (`app/backend/internal/mediaservers/routes.go`). Verify: `rg -n "settings/up-next" app/backend/internal/mediaservers/routes.go` prints two lines.
- [ ] T007 Add route tests for GET default, PUT save, 400 cases, strong-session refusal and registry rows (`app/backend/internal/mediaservers/routes_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run "TestUpNextSetting")` prints `ok`.
- [ ] T008 Append the two `NeedOwner` permission rows and the GET `ScopeAdmin` row to `scopes_upnext.go`, add the two plugin closed rows, and append the two `Media` route owner rows to `table_fork.go` (`app/backend/internal/accounts/scopes_upnext.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n "settings/up-next" app/backend/internal/accounts/scopes_upnext.go app/backend/internal/accounts/plugin_scopes.json app/backend/internal/core/parts/table_fork.go` prints seven lines and `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0.
- [ ] T009 Regenerate the OpenAPI file from the routes (`app/backend/cmd/holyarrs/openapi.json`). Verify: `rg -n '"/api/v1/settings/up-next"' app/backend/cmd/holyarrs/openapi.json` prints one line.
- [ ] T010 Update the route table and JSON key snapshots (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`). Verify: `rg -n "settings/up-next" app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines with `auth=owner scope=admin` and `part=media`.
- [ ] T011 Regenerate the API routes document from the route table (`docs/dev/api-routes.md`). Verify: `rg -n "settings/up-next" docs/dev/api-routes.md` prints two lines.
- [ ] T012 Update the code skill route reference and recipe in the same commit as the route (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `rg -n "up-next|owner settings" fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` prints at least two lines. This backend phase changes no design system page.
- [ ] T018 Write the new refusal line into the server words file and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs && node scripts/server-words.mjs --check)` exits 0 from a path without spaces.
- [ ] T019 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.

- [ ] T020 Give both routes their place, add them to the reference and test them through `api` (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/upnext_setting_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestUpNextSetting' -count=1)` prints `ok` and `rg -l 'settings/up-next' fork/sk-cli--holyarrs` prints at least one file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the mediaservers and accounts Go tests (`app/backend/internal/mediaservers`). Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0 and prints `ok` for both packages.
- [ ] T014 Run the OpenAPI and API doc tests (`app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` exits 0 and `(go test ./app/backend/tools/apidoc/...)` exits 0.
- [ ] T015 Run the structure check with its tag (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T016 Run the skill contract check and the citation checker (`fork/sk-code--holyarrs`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T017 Confirm the route table rows carry the owner, admin scope, Media part and plugin closed rows (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n "settings/up-next" app/backend/tools/structurecheck/testdata/route-table.txt app/backend/internal/accounts/plugin_scopes.json` prints four lines in total.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Both settings routes answer the saved days, `GET /api/v1/my/up-next` reports the saved `days`, and the route snapshot, OpenAPI and API doc tests pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-up-next/research/research.md`
- **Predecessor**: See `../004-poster-grid-view/`
- **Successor**: See `../006-watch-page-groups/`
<!-- /ANCHOR:cross-refs -->

---
