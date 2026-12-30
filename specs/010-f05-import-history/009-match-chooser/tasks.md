---
title: "Tasks: Match chooser for ambiguous titles"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "match chooser tasks"
  - "resolve import matches tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Match chooser for ambiguous titles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[ P ]` | Parallelizable |
| `[ B ]` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the clone root with paths relative to it.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T034 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0.
- [ ] T001 Confirm the import run routes and job files from phases 004 and 005 exist (`app/backend/internal/requests/routes_my_import.go`, `import_job.go`, `store_import.go`). Verify: `test -f app/backend/internal/requests/routes_my_import.go && test -f app/backend/internal/requests/import_job.go && test -f app/backend/internal/requests/store_import.go && echo present` prints `present`.
- [ ] T002 Confirm the shared page, done view and placeholder from phase 006 exist (`app/frontend/src/lib/historyimport/MatchPlaceholder.svelte`, `app/frontend/src/lib/historyimport/DoneUndo.svelte`, `app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `test -f app/frontend/src/lib/historyimport/MatchPlaceholder.svelte && test -f app/frontend/src/lib/historyimport/DoneUndo.svelte && test -f app/frontend/src/routes/settings/import-history/+page.svelte && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add store functions to list open matches, fetch a match and resolve all open rows of one source title in a transaction (`app/backend/internal/requests/store_import.go`). Verify: `rg -n 'OpenImportMatches|ResolveImportTitle' app/backend/internal/requests/store_import.go` prints both function lines.
- [ ] T004 Call `matchByName` for items without a usable key, write a single hit and save pending rows and options of an ambiguous title (`app/backend/internal/requests/import_job.go`). Verify: `rg -n 'matchByName|SaveImportMatch' app/backend/internal/requests/import_job.go` prints at least two lines.
- [ ] T027 Add `Countries` to `metadata.Show` from TMDB `origin_country` (`app/backend/internal/metadata/shows.go`, `app/backend/internal/metadata/tmdb_tv.go`). Verify: `rg -n 'origin_country|Countries' app/backend/internal/metadata/shows.go app/backend/internal/metadata/tmdb_tv.go` prints at least three lines and `go test ./app/backend/internal/metadata` prints `ok`.
- [ ] T028 Add `ImportListItems` for a chosen list item (`app/backend/internal/requests/store_lists_import.go`). Verify: `rg -n 'func .*ImportListItems' app/backend/internal/requests/store_lists_import.go` prints one line.
- [ ] T005 Create `matchByName` and the match list and match resolve handlers with validation, account gate, run ownership and owner insert calls (`app/backend/internal/requests/import_matches.go`). Verify: `rg -n 'func .*listMatches|func .*resolveMatch|mayUseTrakt' app/backend/internal/requests/import_matches.go` prints the handler and gate lines.
- [ ] T006 Register the match list and resolve routes (`app/backend/internal/requests/routes_my_import.go`). Verify: `rg -n 'GET /api/v1/my/import/runs/\{id\}/matches|PUT /api/v1/my/import/matches/\{match_id\}' app/backend/internal/requests/routes_my_import.go` prints both route lines.
- [ ] T007 Add `NeedSignedIn` for both routes, the GET read scope and both routes to the closed list in `accounts/plugin_scopes.json` (`app/backend/internal/accounts/scopes_import.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n 'matches' app/backend/internal/accounts/scopes_import.go` prints the permission and read scope lines and `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` prints `ok`.
- [ ] T008 Add both routes to `routeOwners` as `Core` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n 'matches' app/backend/internal/core/parts/table_fork.go` prints both route owner lines.
- [ ] T009 Regenerate the OpenAPI contract for the two routes (`app/backend/cmd/holyarrs/openapi.json`). Verify: `go generate ./app/backend/cmd/holyarrs && rg -n 'my/import/matches' app/backend/cmd/holyarrs/openapi.json` prints the new path lines.
- [ ] T010 Regenerate the route table snapshot (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update && rg -n 'my/import/matches' app/backend/tools/structurecheck/testdata/route-table.txt` prints the new route lines.
- [ ] T011 Regenerate the route docs (`docs/dev/api-routes.md`). Verify: `go run ./app/backend/tools/apidoc && rg -n 'my/import/matches' docs/dev/api-routes.md` prints the new route lines.
- [ ] T012 Create the chooser page with all open titles, count lines, radio cards, Save button and empty state (`app/frontend/src/lib/historyimport/MatchChooser.svelte`). Verify: `test -f app/frontend/src/lib/historyimport/MatchChooser.svelte && rg -n 'historyimport.match' app/frontend/src/lib/historyimport/MatchChooser.svelte` prints the word key lines.
- [ ] T013 Remove the placeholder screen replaced by `MatchChooser.svelte` (`app/frontend/src/lib/historyimport/MatchPlaceholder.svelte`). Verify: `test ! -e app/frontend/src/lib/historyimport/MatchPlaceholder.svelte && echo removed` prints `removed`.
- [ ] T014 Add match list and resolve API helpers and answer types (`app/frontend/src/lib/historyimport/historyimport.ts`). Verify: `rg -n 'getMatches|chooseMatch' app/frontend/src/lib/historyimport/historyimport.ts` prints both helpers.
- [ ] T015 Export `MatchChooser` and the match helpers from the module entry (`app/frontend/src/lib/historyimport/index.ts`). Verify: `rg -n 'MatchChooser|getMatches|chooseMatch' app/frontend/src/lib/historyimport/index.ts` prints the export lines.
- [ ] T016 Open the matches step from the done view through the phase 006 `DoneUndo.svelte` props `openMatches` and `onchoose`, pass them from `+page.svelte` and hold the `step=matches&run=<id>` URL state (`app/frontend/src/lib/historyimport/DoneUndo.svelte`, `app/frontend/src/routes/settings/import-history/+page.svelte`). Verify: `rg -n 'openMatches|onchoose' app/frontend/src/lib/historyimport/DoneUndo.svelte && rg -n 'MatchChooser|openMatches|matches' app/frontend/src/routes/settings/import-history/+page.svelte` prints the prop and step wiring lines.
- [ ] T017 Add chooser words and errors to the message file (`app/frontend/src/lib/core/i18n/messages/en/historyimport.json`). Verify: `rg -n 'historyimport.match' app/frontend/src/lib/core/i18n/messages/en/historyimport.json` prints the new keys.
- [ ] T018 Add Vitest tests for match list, choose, retry and error mapping (`app/frontend/src/lib/historyimport/historyimport.test.ts`). Verify: `rg -n 'getMatches|chooseMatch' app/frontend/src/lib/historyimport/historyimport.test.ts` prints the test lines.
- [ ] T019 Add Playwright tests for choosing matches and leaving one for later (`app/tests/import-history/import-history.spec.ts`). Verify: `rg -n 'Choose matches|later' app/tests/import-history/import-history.spec.ts` prints the new test lines.
- [ ] T020 Create backend tests for name lookup, list, choose, idempotence, pending rows and refusals (`app/backend/internal/requests/import_matches_test.go`). Verify: `rg -n 'func TestImportMatches' app/backend/internal/requests/import_matches_test.go` prints the test function line.
- [ ] T021 Update the design-system page docs, page list, screenshots and pictures and the general page recipe and references of the code skill for the Choose matches screen (`design-system/pages/pages.json`, `design-system/pages/settings/import-history/README.md`, `design-system/pages/settings/import-history/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T029 Take one lock per run in the choice and Undo handlers, write owner rows before marking a title resolved, look a name up once, and test the failed write, the two parallel choices and the single search (`app/backend/internal/requests/import_matches.go`). Verify: `(go test -race ./app/backend/internal/requests -run 'TestImportMatches|TestImportUndo')` prints `ok`.
- [ ] T030 Rebuild the server lines for the new error answers (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T031 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T033 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/import/matches' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T022 Run the match request tests (`app/backend/internal/requests/import_matches_test.go`). Verify: `go test ./app/backend/internal/requests -run TestImportMatches` exits 0.
- [ ] T023 Run all request tests, plugin-closed check, OpenAPI checks and structure checks (`app/backend`). Verify: `go test ./app/backend/internal/requests/... && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T024 Run frontend check, lint, unit tests and build from a clone path without spaces (`app/frontend`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build` exits 0.
- [ ] T025 Run the import history browser flow and phone audit (`app/tests/import-history/import-history.spec.ts`, `app/tests/whole-app/phone-audit.spec.ts`). Verify: `npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T032 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T026 Re-run the design-system check and code skill citation check after all edits (`design-system`, `fork/sk-code--holyarrs`). Verify: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T035 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[ B ]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `go test ./app/backend/internal/requests -run TestImportMatches` passes and the chooser writes a chosen title once and leaves an unpicked one open.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Run ledger**: See `../004-import-run-ledger/spec.md`
- **Confirmed job**: See `../005-confirmed-import-job/spec.md`
- **Full guided page**: See `../006-full-guided-page/spec.md`
- **Optional download**: See `../010-optional-download/spec.md`
<!-- /ANCHOR:cross-refs -->

---
