---
title: "Tasks: Phase 2: month-read-api"
description: "Ordered tasks for the personal month read API, from dependency checks and the store to route registration, generated snapshots and verification."
trigger_phrases:
  - "personal month read api tasks"
  - "month read api tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: month-read-api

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

**Task Format**: `T###`, optional `P`, description, `(file path)` and `Verify: <command>` with its expected output. This phase declares no Watch Set, so no commit tag is appended to a task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the groundwork is done and the reader of Feature 1 exists with bounds and a zone (`app/backend/internal/mediaservers/plays_merge.go`). The phases `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are complete first. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. Verify: `rg -n 'func ProfilePlays\(.*from, to time.Time, loc \*time.Location' app/backend/internal/mediaservers/plays_merge.go` prints one line.
- [ ] T002 Confirm the title lookup of Feature 8 exists (`app/backend/internal/mediaservers/`). Verify: `rg -n 'ProfileTitle ' app/backend/internal/mediaservers` prints the field.
- [ ] T003 Confirm the three generated route files exist (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `test -f app/backend/tools/structurecheck/testdata/route-table.txt && test -f app/backend/cmd/holyarrs/openapi.json && test -f docs/dev/api-routes.md && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the route file with `monthRoutes` and the `month` handler (`app/backend/internal/mediaservers/routes_month.go`). Verify: `rg -n 'GET /api/v1/my/month|func .*monthRoutes|func .*month' app/backend/internal/mediaservers/routes_month.go` prints the route, `monthRoutes` and `month` lines. Rollback: delete the file and task T007.
- [ ] T024 Write the playback viewing and double rules with their tests (`app/backend/internal/mediaservers/month_viewings.go`, `month_viewings_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMonthViewings)` prints `ok`.
- [ ] T005 Create `readMonths` and `readMonth` with the reader plays, playback rows, `exact_days`, Kid filter, running time, top show, art and genre (`app/backend/internal/mediaservers/store_month.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` as the month start minus 24 hours, `to` as the month end plus 24 hours, and the requested zone as `loc`, and `title` as nil. Verify: `rg -n 'func \(h \*Handlers\) readMonths?|func readMonths?|ProfilePlays|plex_playbacks|ProfileTitle|MonthGenres' app/backend/internal/mediaservers/store_month.go` prints at least six lines.
- [ ] T006 Add the route tests for request, shape, time zone, empty, summary, deleted title, rewatches, exact days, last-watched fallback, doubles, top show, genre and art, Kid, watch time and about hours (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `rg -n 'func TestMonth' app/backend/internal/mediaservers/routes_month_test.go` prints one line for each `TestMonth` function.
- [ ] T029 Move the source reading into `monthPlays` and write `readDay` (`app/backend/internal/mediaservers/store_month.go`, `month_day.go`). Verify: `rg -n 'func \(h \*Handlers\) (monthPlays|readDay)|func (monthPlays|readDay)' app/backend/internal/mediaservers` prints two lines. Rollback: delete `month_day.go` and inline `monthPlays`.
- [ ] T030 Add the `monthDay` handler and route (`app/backend/internal/mediaservers/routes_month.go`). Verify: `rg -n 'GET /api/v1/my/month/day' app/backend/internal/mediaservers/routes_month.go` prints one line. Rollback: remove the route and handler.
- [ ] T031 Write the day tests named in REQ-014 to REQ-017 (`app/backend/internal/mediaservers/month_day_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMonthDay)` prints `ok`. Rollback: delete the file.
- [ ] T032 Register the day route: permission and `ReadRoutes` in `accounts/scopes_month.go`, part owner in `core/parts/table_fork.go`, closed entry in `plugin_scopes.json` (`app/backend/internal/accounts/scopes_month.go`). Verify: `rg -c '"GET /api/v1/my/month/day"' app/backend/internal/accounts/scopes_month.go app/backend/internal/core/parts/table_fork.go app/backend/internal/accounts/plugin_scopes.json` prints counts 2, 1 and 1. Rollback: remove the four entries.
- [ ] T007 Call `h.monthRoutes(m)` before the vault guard (`app/backend/internal/mediaservers/routes.go`). Verify: `rg -n 'monthRoutes' app/backend/internal/mediaservers/routes.go` prints one line with `h.monthRoutes(m)`.
- [ ] T025 Set the genre lookup (`app/backend/cmd/holyarrs/routes.go`). Verify: `rg -n 'MonthGenres' app/backend/cmd/holyarrs/routes.go` prints one line.
- [ ] T026 Add the tests for `readMonths`, a future month, `tz=Local` and a blocking lookup (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestMonthReadMonths|TestMonthSlowLookup|TestMonthRequest')` prints `ok`.
- [ ] T008 Create `accounts/scopes_month.go` with an `init()` adding `GET /api/v1/my/month` with `webserver.NeedSignedIn` to `RoutePerms` (`app/backend/internal/accounts/scopes_month.go`). Verify: `rg -n '"GET /api/v1/my/month"' app/backend/internal/accounts/scopes_month.go` prints one line with `webserver.NeedSignedIn`.
- [ ] T009 Add `GET /api/v1/my/month` to `ReadRoutes` in the same `init()` of `accounts/scopes_month.go` (`app/backend/internal/accounts/scopes_month.go`). Verify: `rg -c '"GET /api/v1/my/month"' app/backend/internal/accounts/scopes_month.go` prints `2` and `rg -c '"GET /api/v1/my/month"' app/backend/internal/accounts/scope_routes.go` exits 1.
- [ ] T010 Add an `init()` to `core/parts/table_fork.go` setting `GET /api/v1/my/month` with owner `Media` in `routeOwners` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n '"GET /api/v1/my/month"' app/backend/internal/core/parts/table_fork.go` prints one line with `Media`.
- [ ] T011 Add `GET /api/v1/my/month` to the `closed` list (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `node -e "console.log(require('./app/backend/internal/accounts/plugin_scopes.json').closed.includes('GET /api/v1/my/month'))"` prints `true`.
- [ ] T012 Regenerate the route table snapshot (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -update && rg -n 'GET /api/v1/my/month auth=signed_in scope=read assurance=false part=media' app/backend/tools/structurecheck/testdata/route-table.txt)` prints one matching line.
- [ ] T013 Regenerate the OpenAPI file and describe the operation summary, query parameters, permission and answer fields (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go generate ./app/backend/cmd/holyarrs && rg -n '"/api/v1/my/month"' app/backend/cmd/holyarrs/openapi.json)` prints one matching line.
- [ ] T014 Regenerate the API route docs (`docs/dev/api-routes.md`). Verify: `(go run ./app/backend/tools/apidoc && rg -n '/api/v1/my/month' docs/dev/api-routes.md)` prints two matching lines, the month and the day route. Rollback: revert the file.
- [ ] T027 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T028 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T033 Give both routes their place in the CLI, with the reference and a test that calls them through `api` (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/month_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -l 'my/month' fork/sk-cli--holyarrs` prints at least one file, and the route place check of topic 005 exits 0. Rollback: remove the two places.

<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T034 Run all day view tests (`app/backend/internal/mediaservers/month_day_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestMonthDayRequest|TestMonthDayMatchesMonth|TestMonthDayTimeZone|TestMonthDayUndated|TestMonthDayKid|TestMonthDayShape|TestMonthDayMany')` prints `ok`. Rollback: none, it only reads.
- [ ] T015 Run the request and ownership tests (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run TestMonthRequest)` prints `ok` and exits 0.
- [ ] T016 Run the shape, time zone and empty month tests (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run 'TestMonthShape|TestMonthTimeZone|TestMonthEmpty')` prints `ok` and exits 0.
- [ ] T017 Run the summary, deleted title and rewatch tests (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run 'TestMonthSummary|TestMonthDeletedTitle|TestMonthRewatches')` prints `ok` and exits 0.
- [ ] T018 Run the Kid filtering test (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run TestMonthKid)` prints `ok` and exits 0.
- [ ] T019 Run the watch time, about hours, exact days, fallback, playback, double, top show and genre tests (`app/backend/internal/mediaservers/routes_month_test.go`). Verify: `(go test ./app/backend/internal/mediaservers/... -run 'TestMonthWatchTime|TestMonthAboutHours|TestMonthViewings|TestMonthTopShow|TestMonthGenreAndArt|TestMonthExactDays|TestMonthFallback|TestMonthPlexPlays|TestMonthDedupe')` prints `ok` and exits 0.
- [ ] T020 Run the account, plugin closed-list, OpenAPI, hidden route, banned word and structure checks (`app/backend`). Verify: `(go test ./app/backend/internal/accounts/... && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords' && go test ./app/backend/internal/core/parts && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` lines and exits 0.
- [ ] T021 Run Go vet. Verify: `(go vet ./...)` exits 0 with no diagnostics.
- [ ] T022 Run the full Go test suite with the Makefile timeout (`Makefile`). Verify: `(make test)` exits 0.
- [ ] T023 Prove the store duplicates no Feature 1 SQL, reads `plex_playbacks` directly and adds no migration (`app/backend/internal/mediaservers/store_month.go`). Verify: `rg -n 'user_plays|user_unwatched|CREATE TABLE|ALTER TABLE' app/backend/internal/mediaservers/store_month.go app/backend/internal/mediaservers/routes_month.go` exits 1 and prints no lines, and `rg -n 'plex_playbacks' app/backend/internal/mediaservers/store_month.go` prints at least one line.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
