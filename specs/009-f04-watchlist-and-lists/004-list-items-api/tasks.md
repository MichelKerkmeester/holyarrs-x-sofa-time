---
title: "Tasks: Phase 4: List items and order API"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "list items and order api tasks"
  - "personal list item routes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: List items and order API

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

- [ ] T001 Confirm the phase 003 routes and store are present (`$R/app/backend/internal/requests/routes_my_lists.go` and `$R/app/backend/internal/requests/store_lists.go`). Verify: `ls $R/app/backend/internal/requests/routes_my_lists.go $R/app/backend/internal/requests/store_lists.go` prints both paths.
- [ ] T002 Confirm the requests tests pass before the change. Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add item membership, add, remove and order store helpers to `user_list_items`, with `visibleItemIDs` (`$R/app/backend/internal/requests/store_lists.go`). Membership gives own and shared lists with `owner_id` and `owner_display_name`. A delete moves the rows below up by one, hidden rows too. Verify: `rg -n 'func .*(ListItem|ForTitle|Order)' $R/app/backend/internal/requests/store_lists.go` prints at least four function lines.
- [ ] T004 Add the four literal routes and handlers to `ListHandlers` (`$R/app/backend/internal/requests/routes_my_lists.go`). Item add checks `import_run_id` with the `OwnsImportRun` field. Verify: `rg -c 'HandleFunc' $R/app/backend/internal/requests/routes_my_lists.go` prints `10`.
- [ ] T005 Add the membership GET route to `ReadRoutes` (`$R/app/backend/internal/accounts/scopes_lists.go`). Verify: `rg -n 'for-title' $R/app/backend/internal/accounts/scopes_lists.go` prints one line.
- [ ] T006 Add the four routes to `routeOwners` as `Media` and to the closed list (`$R/app/backend/internal/core/parts/table_fork.go`, `$R/app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -c 'api/v1/my/lists' $R/app/backend/internal/core/parts/table_fork.go` prints `10` and `rg -c '/api/v1/my/lists' $R/app/backend/internal/accounts/plugin_scopes.json` prints at least `10`.
- [ ] T007 Add route and store tests for membership, the Watchlist made by `for-title`, add by owner and picked viewer, duplicate, remove, title link and order with a hidden row (`$R/app/backend/internal/requests/routes_my_lists_test.go` and `$R/app/backend/internal/requests/store_lists_test.go`). Include shared lists in membership, the run owner check and positions after a delete. Verify: `cd $R && go test ./app/backend/internal/requests/...` prints `ok` and exits 0.
- [ ] T008 Regenerate the route table snapshot, the OpenAPI contract and the API routes document, then describe every new operation (`$R/app/backend/tools/structurecheck/testdata/route-table.txt`, `$R/app/backend/cmd/holyarrs/openapi.json`, `$R/docs/dev/api-routes.md`). Verify: `rg -c 'api/v1/my/lists' $R/app/backend/tools/structurecheck/testdata/route-table.txt` prints `10`.
- [ ] T009 Add the lesson on duplicate keys and hidden rows in an order save to the general route recipe (`$K`). No design system file changes because this phase adds no screen or visual rule. Verify: `rg -n 'duplicate key' $K` prints at least one line.
- [ ] T014 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T015 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T016 Bring `holyarrs-cli` and its skill up to date (shared decision 122, REQ-010 and REQ-011): the places in `route-places.txt`, the `lists` commands, the group overrides, the reference, `/holyarrs:lists`, the catalog entry and the tests. Texts: `You have no lists.`, `Added to <list>.` and `It is already on <list>.` (`fork/holyarrs-cli/cmd_lists.go`, `fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh && bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the requests, accounts and cmd tests. Verify: `cd $R && go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs/...` prints `ok` for each package and exits 0.
- [ ] T011 Run the structure check and the route table test. Verify: `cd $R && go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged` prints `ok` and exits 0.
- [ ] T012 Run the route contract tests and the plugin closed-list test. Verify: `cd $R && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` prints `ok` and exits 0.
- [ ] T013 Confirm the route snapshot lists ten list routes. Verify: `rg -c 'api/v1/my/lists' $R/app/backend/tools/structurecheck/testdata/route-table.txt` prints `10`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Ten `/api/v1/my/lists` routes exist in `routes_my_lists.go`, in the regenerated route table snapshot and in the closed list of `plugin_scopes.json`, and all phase tests pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `specs/009-f04-watchlist-and-lists/003-list-crud-api/`
- **Successor**: `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid/`
<!-- /ANCHOR:cross-refs -->

---
