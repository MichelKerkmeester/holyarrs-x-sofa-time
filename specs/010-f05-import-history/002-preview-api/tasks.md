---
title: "Tasks: Live preview API for Simkl and Trakt"
description: "Ordered tasks for the live preview API phase. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "import history preview api tasks"
  - "simkl and trakt preview counts tasks"
  - "phase 2 preview api tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: preview-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `p` | Parallelizable |
| `b` | Blocked |

`R` is `app/backend/internal/requests`. `A` is `app/backend/internal/accounts`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the preview files and routes are absent and the branch is `sofa-time` (`R`). Verify: `rg -n "my/simkl/preview|my/trakt/preview" app/backend || true` prints nothing and `git branch --show-current` prints `sofa-time`.
- [ ] T002 Confirm the route snapshot and existing Trakt route line exist (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `rg -n "GET /api/v1/my/trakt " app/backend/tools/structurecheck/testdata/route-table.txt` prints one line containing `auth=signed_in scope=read part=core`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create `routes_my_import.go` with `MyImportRoutes` registering both preview routes and handlers (`R/routes_my_import.go`). Verify: `rg -n 'GET /api/v1/my/(simkl|trakt)/preview' app/backend/internal/requests/routes_my_import.go` prints two lines.
- [ ] T004 Create `import_preview.go` with preview types, bounded live reads for the five parts a live source has, entries for all seven parts, account name, list names, Library matching and `missingWatchlist` (`R/import_preview.go`). Verify: `(go build ./app/backend/internal/requests)` exits 0.
- [ ] T005 Create `import_preview_test.go` with fake Simkl and Trakt servers and subtests for counts, watched titles left out of `missing`, matches, account only, Simkl ratings and lists, watch history off, errors, cap and blocked accounts (`R/import_preview_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportPreview)` prints `ok`.
- [ ] T006 Register `lists.MyImportRoutes(m)` beside the Simkl and Trakt route calls (`app/backend/cmd/holyarrs/router.go`). Verify: `rg -n 'MyImportRoutes' app/backend/cmd/holyarrs/router.go` prints one line.
- [ ] T007 Create `scopes_import.go` with `init()` entries for `NeedSignedIn` and `ReadRoutes` and add both preview routes to the closed list (`A/scopes_import.go`, `A/plugin_scopes.json`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteChecksItsScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok`.
- [ ] T008 Add an `init()` to `table_fork.go` with entries for both preview routes as `Core` (`app/backend/internal/core/parts/table_fork.go`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart')` prints `ok`.
- [ ] T009 Regenerate `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`). Verify: `(go generate ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update && go run ./app/backend/tools/apidoc)` exits 0 and `rg -n 'my/(simkl|trakt)/preview' docs/dev/api-routes.md` prints two lines.
- [ ] T014 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T015 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/(simkl|trakt)/preview' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Rebuild the server lines for the two `502` answers (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T010 Run the preview tests, accounts scope and plugin tests, API contract tests and structure check (`R/import_preview_test.go`, `A/scopes_import.go`). Verify: `(go test ./app/backend/internal/requests -run TestImportPreview)` and `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` and `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` and `(go test -tags structure ./app/backend/tools/structurecheck)` each print `ok`.
- [ ] T011 Verify no table, migration or write was added and both routes are documented (`docs/dev/api-routes.md`). Verify: `(rg -n 'import_runs|migrations/fork|CREATE TABLE' app/backend/internal/requests/routes_my_import.go app/backend/internal/requests/import_preview.go)` prints nothing and `rg -n 'my/trakt/preview' docs/dev/api-routes.md` prints one line.
- [ ] T012 Verify the branch remains `sofa-time` and the phase files are the only change (`app/backend/internal/requests/import_preview.go`). Verify: `git branch --show-current` prints `sofa-time` and `git status --porcelain -- app docs deploy fork design-system` lists the phase files only.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The phase test commands from `phases.json` exit 0 and both preview routes appear in `docs/dev/api-routes.md`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-import-history/research/research.md`
- **Successor**: See `../003-guided-preview-shell/`
<!-- /ANCHOR:cross-refs -->

---
