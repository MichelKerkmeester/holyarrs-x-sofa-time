---
title: "Tasks: Play dates and month history API"
description: "Ordered tasks to add the date edit and month read routes, extend the season batch add, register permissions and part owner rows, regenerate the API files, add tests and verify the phase."
trigger_phrases:
  - "play dates and month api tasks"
  - "change play date tasks"
  - "phase 7 watched history tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Play dates and month history API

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.

Shell variables: `R` is `.`, the root of the repository. `S` is `fork/sk-code--holyarrs`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 4 and 5 backend files exist (`app/backend/internal/mediaservers/routes_plays.go`, `store_plays.go`, `plays_merge.go`, `accounts/scopes_plays.go`). Verify: `test -f app/backend/internal/mediaservers/routes_plays.go && test -f app/backend/internal/mediaservers/plays_merge.go && test -f app/backend/internal/accounts/scopes_plays.go && echo ok` prints `ok`.
- [ ] T002 Confirm the two new routes are absent from the route table snapshot before the change (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `! rg -q '^(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays) ' app/backend/tools/structurecheck/testdata/route-table.txt && echo absent` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add update and batch insert to the plays store and reuse the phase 5 `monthOwnPlays` and `hiddenBeforeFor` lookups without redefining them (`app/backend/internal/mediaservers/store_plays.go`). Verify: `rg -n 'func updateOwnPlay|func addOwnPlays|func monthOwnPlays|func hiddenBeforeFor' app/backend/internal/mediaservers/store_plays.go` prints four lines.
- [ ] T004 Extend the phase 5 month branch for 24 hour lookback, source flags, the `rewatch` flag, removed titles, `import_run_id` and display mapping without declaring a second `monthEntry` type (`app/backend/internal/mediaservers/plays_merge.go`). Verify: `(test "$(rg -c 'type monthEntry' app/backend/internal/mediaservers/plays_merge.go)" = 1 && rg -n 'func mergeMonthPlays' app/backend/internal/mediaservers/plays_merge.go)` prints one line.
- [ ] T005 Add the PUT and GET routes, extend the POST date and season list, and add the shared date helper in the play routes (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `rg -n 'PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays|func parsePlayTime' app/backend/internal/mediaservers/routes_plays.go` prints at least three lines.
- [ ] T006 Add both routes to the play scope file with signed-in permission and the GET in `ReadRoutes` (`app/backend/internal/accounts/scopes_plays.go`). Verify: `rg -n 'PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays' app/backend/internal/accounts/scopes_plays.go` prints three lines.
- [ ] T007 Add both routes as `Media` in the new part owner file from phase 4, leaving `core/parts/table.go` at 800 lines (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n '"(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays)"' app/backend/internal/core/parts/table_fork.go` prints two lines.
- [ ] T008 Extend the plays store tests for date update, batch transaction, duplicate keys and a month range (`app/backend/internal/mediaservers/store_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestOwnPlay -count=1)` prints `ok` and exits 0.
- [ ] T009 Extend the route tests for date validation, single play `season` and `episode`, season POST with answer `ids`, `title_id` and `watched_at`, one list posted twice without `watched_at` giving the same ids and no new row, the month answer with `tz`, `import_run_id` and `rewatch`, source and date ordering, another person and a Kid filter (`app/backend/internal/mediaservers/routes_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestUpdatePlayDate|TestAddSeasonPlays|TestMonthPlays' -count=1)` prints `ok` and exits 0.
- [ ] T010 Extend the merge tests for month hidden rows, own plus synced dedupe, the 24 hour lookback across the month start, own rewatch rows and display number mapping (`app/backend/internal/mediaservers/plays_merge_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMergeMonth -count=1)` prints `ok` and exits 0.
- [ ] T011 Regenerate the OpenAPI file and describe both new routes and the POST extension (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go generate ./app/backend/cmd/holyarrs)` exits 0, then after editing the summaries `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok` and exits 0.
- [ ] T012 Regenerate the route table snapshot (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)` exits 0 and `rg -n '^(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays) ' app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines.
- [ ] T013 Regenerate the API route docs (`docs/dev/api-routes.md`). Verify: `(go run ./app/backend/tools/apidoc)` exits 0 and `rg -n 'my/plays' docs/dev/api-routes.md` prints the route lines.
- [ ] T014 Record the 5 minute date rule and route scope choice in the code skill when a shared rule changes (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`). Verify: `rg -n '5 minute' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` prints one line.
- [ ] T015 Confirm no screen or shared UI rule changed, so the design system folder is not edited (`design-system`). Verify: `test -d design-system && echo unchanged` prints `unchanged`.
- [ ] T022 Add both routes to the plugin closed list beside the phase 4 play routes (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n '"(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays)"' app/backend/internal/accounts/plugin_scopes.json` prints two lines.
- [ ] T024 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T025 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T026 Add the date floor to `parsePlayTime` with `TestPlayDateFloor` (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestPlayDateFloor -count=1)` exits 0. Rollback: revert the phase commit.
- [ ] T027 Build the client server lines again (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(node app/frontend/scripts/server-words.mjs && rg -q 'from 1900 on' app/frontend/src/lib/core/i18n/messages/en/server-lines.json && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T028 Add `date_unknown` to `PUT`, `month=none` and `undated`, with `TestUndatedPlays`, and describe them in `openapi.json` (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestUndatedPlays -count=1)` exits 0. Rollback: revert the phase commit.
- [ ] T029 Give both routes their place, describe `date_unknown` and `month=none` in the reference and test them through `api` (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/fork_routes_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestForkPlayRoutes' -count=1)` prints `ok` and `rg -l 'my/plays' fork/sk-cli--holyarrs` prints at least one file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Run the mediaservers package tests from `phases.json` (`app/backend/internal/mediaservers`). Verify: `(go test ./app/backend/internal/mediaservers/...)` prints `ok` and exits 0.
- [ ] T017 Run the OpenAPI and hidden route tests from `phases.json` (`app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok` and exits 0.
- [ ] T018 Run the structure check from `phases.json` (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0.
- [ ] T019 Run the apidoc test (`app/backend/tools/apidoc`). Verify: `(go test ./app/backend/tools/apidoc/...)` prints `ok` and exits 0.
- [ ] T020 Run vet on the changed packages (`app/backend/internal/mediaservers`, `app/backend/cmd/holyarrs`). Verify: `(go vet ./app/backend/internal/mediaservers/... ./app/backend/cmd/holyarrs)` prints no output and exits 0.
- [ ] T021 Confirm no table or main migration file is added (`app/backend/internal/core/database/migrations`). Verify: `! rg -n 'CREATE TABLE' app/backend/internal/mediaservers && echo clean` prints `clean`.
- [ ] T023 Run the plugin closed route test (`app/backend/internal/accounts`). Verify: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok` and exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Mediaservers tests, OpenAPI and hidden route tests, structure check and apidoc test all pass, and both route table lines are present
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../006-episode-tick/spec.md`
- **Next phase**: See `../008-mark-controls-and-sheets/spec.md`
<!-- /ANCHOR:cross-refs -->

---
