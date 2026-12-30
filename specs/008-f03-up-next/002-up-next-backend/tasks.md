---
title: "Tasks: Up next backend"
description: "Ordered tasks to add GET /api/v1/my/up-next, the watch-row store, the library next-episode helper, permission, scope, part owner, Kid filter, generated docs and code skill pointers."
trigger_phrases:
  - "up next backend tasks"
  - "phase 2 up next backend checklist"
  - "my up-next route tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: up-next-backend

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every Verify command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the existing `my/watched` route and permission lines (`app/backend/internal/mediaservers/routes.go`, `app/backend/internal/accounts/scopes.go`, `app/backend/internal/core/parts/table.go`). Verify: `rg -n 'GET /api/v1/my/watched' app/backend/internal/mediaservers/routes.go app/backend/internal/accounts/scopes.go app/backend/internal/core/parts/table.go` prints three lines.
- [ ] T002 Confirm the four watch tables exist in main migrations (`app/backend/internal/core/database/migrations/main`). Verify: `rg -n 'CREATE TABLE (watch_state|trakt_watch_state|simkl_watch_state|watched_local)' app/backend/internal/core/database/migrations/main` prints four lines.
- [ ] T003 Confirm the code skill files this phase points to exist (`fork/sk-code--holyarrs`). Verify: `ls fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md fork/sk-code--holyarrs/recipes/add-a-kid-check.md` prints four paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the library next-episode helper with types `UpNextShow`, `UpNextEpisode`, `UpNextWatch` and function `UpNext` (`app/backend/internal/library/upnext.go`). Include show `backdrop`, `logo`, `genres` and `single_season`, show `tmdb_id` and `ref` from `titles.source_ids`, and raw `tmdb_season` and `tmdb_episode` from `items.numbers`, in the types. Verify: `(go build ./app/backend/internal/library)` exits 0.
- [ ] T005 Add helper tests for next episode, counts, specials, episode groups, no next episode and batching. `TestUpNextNextEpisode` covers an item with only `air_day`, one airing today (counts) and one airing tomorrow (does not count), with a fixed today (`app/backend/internal/library/upnext_test.go`). Verify: `(go test ./app/backend/internal/library -run 'TestUpNext(NextEpisode|Counts|EpisodeGroup|NoNext|Batched)')` prints `ok`.
- [ ] T006 Create the watch-row store and answer types `UpNextAnswer` and function `UpNextBy` (`app/backend/internal/mediaservers/store_upnext.go`). Verify: `(go build ./app/backend/internal/mediaservers)` exits 0.
- [ ] T007 Add store tests for watch history off, linked state, answer order (newest first, null last, then name), dedupe across sources and owner Kodi and local marks (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestUpNextStore)` prints `ok`.
- [ ] T008 Create the `myUpNext` handler with Kid filter and empty answer rules (`app/backend/internal/mediaservers/routes_upnext.go`). Verify: `(go build ./app/backend/internal/mediaservers)` exits 0.
- [ ] T009 Add handler tests for answer shape with `backdrop`, `logo`, `genres`, `single_season`, `tmdb_id`, `ref`, `tmdb_season` and `tmdb_episode`, watch history off, no linked account, no next episode, removed title and Kid filter (`app/backend/internal/mediaservers/routes_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestUpNext(WatchHistoryOff|AnswerShape|NoLinked|NoNext|RemovedTitle|KidFilter)')` prints `ok`.
- [ ] T010 Add `KidMax` and `AllowedTitleIDs` fields to `Handlers` and register `GET /api/v1/my/up-next` beside `my/watched` (`app/backend/internal/mediaservers/routes.go`). Verify: `rg -n 'GET /api/v1/my/up-next' app/backend/internal/mediaservers/routes.go` prints one line.
- [ ] T011 Wire `a.media.KidMax = a.kidMax` and `a.media.AllowedTitleIDs = a.allowedTitleIDs` in `buildHandlers` (`app/backend/cmd/holyarrs/routes.go`). Verify: `rg -n 'a\.media\.(KidMax|AllowedTitleIDs)' app/backend/cmd/holyarrs/routes.go` prints two lines.
- [ ] T012 Create `accounts/scopes_upnext.go` with `init()` setting `RoutePerms["GET /api/v1/my/up-next"] = webserver.NeedSignedIn` and `ReadRoutes["GET /api/v1/my/up-next"] = true` (`app/backend/internal/accounts/scopes_upnext.go`). Verify: `rg -n 'GET /api/v1/my/up-next' app/backend/internal/accounts/scopes_upnext.go` prints two lines.
- [ ] T013 Add `GET /api/v1/my/up-next` to the closed list and run the plugin route check (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n 'my/up-next' app/backend/internal/accounts/plugin_scopes.json` prints one line and `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0.
- [ ] T014 Extend `core/parts/table_fork.go` with an `init()` giving `GET /api/v1/my/up-next` part owner `Media` in `routeOwners` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n '"GET /api/v1/my/up-next"' app/backend/internal/core/parts/table_fork.go` prints one line.
- [ ] T015 Regenerate `openapi.json` from the code and review its diff (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(cd app/backend/cmd/holyarrs && go test -run TestOpenAPIGenerated -update .)` exits 0 and `rg -n '"/api/v1/my/up-next"' app/backend/cmd/holyarrs/openapi.json` prints one line.
- [ ] T016 Regenerate the route table and JSON keys snapshots and review the diff (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -update)` exits 0 and `rg -n 'GET /api/v1/my/up-next' app/backend/tools/structurecheck/testdata/route-table.txt` prints one line with `part=media`.
- [ ] T017 Regenerate the API routes document from the route snapshot (`docs/dev/api-routes.md`). Verify: `(go run ./app/backend/tools/apidoc)` exits 0 and `rg -n '/api/v1/my/up-next' docs/dev/api-routes.md` prints one line.
- [ ] T018 Update the code skill route, permission, Kid and test references with this read route example (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`, `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`, `fork/sk-code--holyarrs/recipes/add-a-kid-check.md`). Verify: `rg -l 'my/up-next' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md fork/sk-code--holyarrs/recipes/add-a-kid-check.md | wc -l` prints `4`.
- [ ] T023 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.

- [ ] T024 Add the CLI part: the route place, `upnext` with `/holyarrs:upnext`, the reference, the catalog entry and their tests (`fork/holyarrs-cli/route-places.txt`, `fork/holyarrs-cli/cmd_upnext.go`, `fork/holyarrs-cli/commandroutes.go`, `fork/holyarrs-cli/main.go`, `fork/holyarrs-cli/standin_test.go`, `fork/holyarrs-cli/upnext_test.go`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/sk-cli--holyarrs/commands/holyarrs/upnext.md`, `fork/sk-cli--holyarrs/feature-catalog/mine/watched-and-up-next.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestUpNext' -count=1)` prints `ok` and `rg -l 'my/up-next' fork/sk-cli--holyarrs` prints at least one file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run build, vet, the three module test trees and the plugin route check (`app/backend`). Verify: `(go build ./... && go vet ./... && go test ./app/backend/internal/library/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/... && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0.
- [ ] T020 Run the OpenAPI, API docs and structure checks (`app/backend/tools`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test ./app/backend/tools/apidoc/... && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T021 Run the full Go test suite with the repository 25 minute limit (`Makefile`). Verify: `(make test)` exits 0 within 25 minutes.
- [ ] T022 Check the code skill contract and citations (`fork/sk-code--holyarrs`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `GET /api/v1/my/up-next` stands in `route-table.txt` with `auth=signed_in scope=read` and `part=media`, and every Verify line in `tasks.md` passes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../001-research-up-next/spec.md`
- **Successor phase**: See `../003-watch-page-list-view/spec.md`
- **Later own marks phase**: See `../008-up-next-own-marks/spec.md`
- **Watched history topic**: See `../../006-f01-watched-history/spec.md`
- **Code skill topic**: See `../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
