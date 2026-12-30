---
title: "Tasks: Own ratings API"
description: "Task Format: T### Description (file path). Verify: command prints expected output"
trigger_phrases:
  - "own ratings API tasks"
  - "my ratings routes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: ratings-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 002 store helpers exist (`app/backend/internal/requests/store_ratings.go`). Verify: `(rg -c '^func (listRatings|titleRatings|saveRating|deleteRating)\(' app/backend/internal/requests/store_ratings.go)` prints `4`.
- [ ] T002 Confirm the rating route files are absent and `scopes.go` is at its cap (`app/backend/internal/requests`). Verify: `(test ! -e app/backend/internal/requests/routes_ratings.go && test ! -e app/backend/internal/accounts/scopes_ratings.go && wc -l < app/backend/internal/accounts/scopes.go)` prints `800`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the rating JSON types, validation and shared Kid view check (`app/backend/internal/requests/ratings.go`). Verify: `(rg -n 'func ratingViewAllows|func validateRating|type ratingInput' app/backend/internal/requests/ratings.go)` prints three lines.
- [ ] T004 Add `RatingsHandlers` with the `OwnsImportRun` field and the four route handlers, the `import_run_id` check on PUT, with no SQL and no exported score reader (`app/backend/internal/requests/routes_ratings.go`). Verify: `(rg -c 'api/v1/my/ratings' app/backend/internal/requests/routes_ratings.go)` prints `4`.
- [ ] T005 Add handler tests for own rows, save, delete, validation, Kid filtering, the import run check (`TestRatingImportRun`) and signed-out refusal (`app/backend/internal/requests/routes_ratings_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestRating' -v)` prints `PASS` for each named test and `ok`.
- [ ] T006 Add `ratings_wiring.go` with `Store`, `Person`, `KidMax` and `KidAllowed`, and register the routes beside `FollowHandlers` (`app/backend/cmd/holyarrs/ratings_wiring.go` and `app/backend/cmd/holyarrs/router.go`). Verify: `(go build ./app/backend/cmd/holyarrs)` exits 0.
- [ ] T007 Add the `Media` route owners in an `init()` (`app/backend/internal/core/parts/table_fork.go`). Verify: `(rg -c 'api/v1/my/ratings' app/backend/internal/core/parts/table_fork.go)` prints `4`.
- [ ] T008 Add the permission and read scope entries in `scopes_ratings.go` without editing `scopes.go` (`app/backend/internal/accounts/scopes_ratings.go`). Verify: `(rg -c 'api/v1/my/ratings' app/backend/internal/accounts/scopes_ratings.go)` prints `6`.
- [ ] T009 Add the four routes to the plugin closed list (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `(rg -c 'api/v1/my/ratings' app/backend/internal/accounts/plugin_scopes.json)` prints `4`.
- [ ] T010 Generate the OpenAPI entries, fill the four summaries and their responses (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` prints `ok`.
- [ ] T011 Update the route table snapshot from the new routes (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` prints `ok`.
- [ ] T012 Regenerate the API route document from the snapshot (`docs/dev/api-routes.md`). Verify: `(go test ./app/backend/tools/apidoc)` prints `ok`.
- [ ] T018 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T019 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T020 Bring `holyarrs-cli` and its skill up to date (shared decision 122, REQ-012 and REQ-013): the places in `route-places.txt`, the `rate` commands, the group overrides, the reference, `/holyarrs:rate`, the catalog entry and the tests (`fork/holyarrs-cli/cmd_rate.go`, `fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh && bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the requests, accounts and command tests. Verify: `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` prints `ok` for each package.
- [ ] T014 Run the permission, scope and plugin mapping tests. Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope')` prints `ok`.
- [ ] T015 Run the OpenAPI, part and permission tests. Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission')` prints `ok`.
- [ ] T016 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T017 Confirm `accounts/scopes.go` was not edited. Verify: `(wc -l < app/backend/internal/accounts/scopes.go)` prints `800`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Four signed-in rating routes work for own rows, Kids see and change only allowed titles, and the permission, scope, part and generated document tests pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../002-ratings-table-store/spec.md`
- **Next phase**: See `../004-score-tile-and-sheet/spec.md`
<!-- /ANCHOR:cross-refs -->

---
