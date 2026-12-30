---
title: "Tasks: Phase 3: List CRUD and sharing API"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "list crud and sharing api tasks"
  - "my lists routes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: List CRUD and sharing API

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

**Variables**: `R` is `.`, the root of the repository. `K` is `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 002 tables and store are present (`$R/app/backend/internal/core/database/migrations/fork/*_user_lists.sql` and `$R/app/backend/internal/requests/store_lists.go`). Verify: `ls $R/app/backend/internal/core/database/migrations/fork/*_user_lists.sql $R/app/backend/internal/requests/store_lists.go` prints both paths.
- [ ] T002 Confirm the requests tests pass before the change. Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add list CRUD and sharing store helpers to `user_lists`, `user_list_items` and `user_list_people`, and `ensureWatchlist` (`$R/app/backend/internal/requests/store_lists.go`). Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
- [ ] T004 Create the permission and read-scope entries, exported shown-name person-card helpers and closed list entries for the six routes (`$R/app/backend/internal/accounts/scopes_lists.go`, `$R/app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -c '/api/v1/my/lists' $R/app/backend/internal/accounts/scopes_lists.go` prints `6` and `rg -c '/api/v1/my/lists' $R/app/backend/internal/accounts/plugin_scopes.json` prints at least `6`.
- [ ] T005 Create `ListHandlers` and the six literal routes with handlers (`$R/app/backend/internal/requests/routes_my_lists.go`). Verify: `rg -c 'HandleFunc' $R/app/backend/internal/requests/routes_my_lists.go` prints `6`.
- [ ] T006 Assign the six routes to `Media` (`$R/app/backend/internal/core/parts/table_fork.go`). Verify: `rg -c 'api/v1/my/lists' $R/app/backend/internal/core/parts/table_fork.go` prints `6`.
- [ ] T007 Register `ListHandlers` in the router (`$R/app/backend/cmd/holyarrs/router.go`). Verify: `rg -n 'ListHandlers' $R/app/backend/cmd/holyarrs/router.go` prints one line.
- [ ] T008 Add route and store tests for CRUD, access, sharing, the Watchlist made at first read (`TestWatchlistMadeAtFirstRead`), its refused rename and delete, `by_name`, `shared_with_names` and removed sessions (`$R/app/backend/internal/requests/routes_my_lists_test.go` and `$R/app/backend/internal/requests/store_lists_test.go`). Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
- [ ] T017 Add `cutListName` and the test `TestImportedList` (`app/backend/internal/requests/store_lists.go`, `store_lists_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportedList)` prints `ok`.
- [ ] T009 Regenerate the route table snapshot, the OpenAPI contract and the API routes document, then describe every new operation (`$R/app/backend/tools/structurecheck/testdata/route-table.txt`, `$R/app/backend/cmd/holyarrs/openapi.json`, `$R/docs/dev/api-routes.md`). Verify: `rg -c 'api/v1/my/lists' $R/app/backend/tools/structurecheck/testdata/route-table.txt` prints `6`.
- [ ] T010 Add the lesson on a row made at first read and on 404 against 403 to the general route recipe (`$K`). No design system file changes because this phase adds no screen or visual rule. Verify: `rg -n 'first read' $K` prints at least one line.
- [ ] T015 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T016 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T018 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/lists' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Run the requests, accounts and cmd tests. Verify: `cd $R && go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...` prints `ok` for each package and exits 0.
- [ ] T012 Run the structure check and the route table test. Verify: `cd $R && go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged` prints `ok` and exits 0.
- [ ] T013 Run the route contract tests and the plugin closed-list test. Verify: `cd $R && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` prints `ok` and exits 0.
- [ ] T014 Run the API docs consistency test. Verify: `cd $R && go test ./app/backend/tools/apidoc/...` prints `ok` and exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The six list CRUD and sharing routes answer in tests, appear in `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md`, and are in the closed list of `plugin_scopes.json`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `specs/009-f04-watchlist-and-lists/002-list-tables-store/`
- **Successor**: `specs/009-f04-watchlist-and-lists/004-list-items-api/`
<!-- /ANCHOR:cross-refs -->

---
