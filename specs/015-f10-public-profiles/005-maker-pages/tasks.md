---
title: "Tasks: Maker pages"
description: "Ordered build tasks for the maker route, maker page, links, tests, design-system page and code skill update."
trigger_phrases:
  - "maker pages tasks"
  - "phase 5 maker pages tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Maker pages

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Paths are from the root of the repository, and every command runs there.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T028 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the maker route is absent today (`app`). Verify: `(rg -n "GET /api/v1/makers" app || echo "no maker route")` prints `no maker route`.
- [ ] T002 Confirm the plugin and theme list source files and creator fields exist (`app/backend/internal/plugins/manifest.go`, `app/backend/internal/accounts/theme_file.go`). Verify: `rg -l 'loginRe|Developers|GitHub' app/backend/internal/plugins/manifest.go app/backend/internal/accounts/theme_file.go | wc -l | tr -d ' '` prints `2`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the maker route permission, read scope and plugin closed entry (`app/backend/internal/accounts/scope_makers.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -q 'GET /api/v1/makers/\{login\}' app/backend/internal/accounts/scope_makers.go && rg -q 'GET /api/v1/makers/\{login\}' app/backend/internal/accounts/plugin_scopes.json && echo present` prints `present`.
- [ ] T004 Add the Core part owner for the maker route (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -q 'GET /api/v1/makers/\{login\}' app/backend/internal/core/parts/table_fork.go && echo present` prints `present`.
- [ ] T005 Create the read-only maker catalog builder with login validation, public types and cached-list matching (`app/backend/internal/plugins/makers.go`). Verify: `(go build ./app/backend/internal/plugins)` exits 0.
- [ ] T006 Create the `GET /api/v1/makers/{login}` handler with the `FeatureOn` owner switch gate and register it with the engine, theme packs and `profiles.OwnerSwitchOn` callback (`app/backend/internal/plugins/routes_makers.go`, `app/backend/cmd/holyarrs/router.go`). Verify: `(go build ./app/backend/cmd/holyarrs)` exits 0.
- [ ] T007 Add maker route tests for fields, not-found, Kid access, feature switch off, no private fields and no social fields (`app/backend/internal/plugins/makers_test.go`). Verify: `(go test ./app/backend/internal/plugins -run TestMaker)` prints `ok`.
- [ ] T008 Refresh route table, JSON key snapshot, OpenAPI file and API route doc (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- [ ] T009 Create the maker page component with plugin rows, theme rows, loading, empty and not-found states (`app/frontend/src/lib/plugins/MakerPage.svelte`). Verify: `test -f app/frontend/src/lib/plugins/MakerPage.svelte && echo present` prints `present`.
- [ ] T010 Create the maker route page and export the component and types (`app/frontend/src/routes/add-ons/makers/[login]/+page.svelte`, `app/frontend/src/lib/plugins/index.ts`). Verify: `rg -q 'MakerPage' app/frontend/src/lib/plugins/index.ts && echo present` prints `present`.
- [ ] T011 Link maker names on plugin and theme views to the maker page when a GitHub login exists (`app/frontend/src/lib/plugins/PluginInfo.svelte`, `app/frontend/src/lib/plugins/ThemeHub.svelte`). Verify: `rg -l '/add-ons/makers/' app/frontend/src/lib/plugins/PluginInfo.svelte app/frontend/src/lib/plugins/ThemeHub.svelte | wc -l` prints `2`.
- [ ] T012 Add English maker page strings under `plugins.maker.*` (`app/frontend/src/lib/core/i18n/messages/en/plugins.json`). Verify: `rg -q '"plugins\.maker' app/frontend/src/lib/core/i18n/messages/en/plugins.json && echo present` prints `present`.
- [ ] T013 Add the maker route to the phone-audit route list or the not-audited map with a reason (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -q '/add-ons/makers/\[login\]' app/tests/whole-app/phone-audit.spec.ts && echo present` prints `present`.
- [ ] T014 Extend the plugins Playwright project to run the maker spec (`app/tests/setups/plugins.config.ts`). Verify: `rg -q 'makers.spec.ts' app/tests/setups/plugins.config.ts && echo present` prints `present`.
- [ ] T015 Add the maker page browser test at desktop and phone width (`app/tests/plugins/makers.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:plugins)` exits 0.
- [ ] T016 Update the design-system maker page doc, pictures and manifests and update the code skill page recipe, route reference and router (`design-system/pages/add-ons/makers/[login]/README.md`, `design-system/pages/add-ons/makers/[login]/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/ROUTER.md`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T022 Add the screen owner row for `/add-ons/makers/[login]` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T023 Add the "Made by" card to the plugin page (`app/frontend/src/lib/plugins/MadeByCard.svelte`, `app/frontend/src/lib/plugins/PluginInfo.svelte`). Verify: `(rg -c 'MadeByCard' app/frontend/src/lib/plugins/PluginInfo.svelte)` prints a number of 1 or more.
- [ ] T024 Add `TestMakerMatch` and the states, links and owner-only rule of `plan.md` with the browser case `member sees no add-on links` (`app/backend/internal/plugins/makers_test.go`, `app/frontend/src/lib/plugins/MakerPage.svelte`, `app/tests/plugins/makers.spec.ts`). Verify: `(go test ./app/backend/internal/plugins -run TestMakerMatch)` prints `ok`.
- [ ] T025 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T027 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'api/v1/makers' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T017 Verify the maker route and public answer fields (`app/backend/internal/plugins/makers_test.go`). Verify: `(go test ./app/backend/internal/plugins -run TestMaker)` prints `ok`.
- [ ] T018 Verify route permission, scope, part owner, plugin closed entry and OpenAPI (`app/backend/internal/accounts/scope_makers.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` exits 0.
- [ ] T019 Verify the frontend checks, unit tests, build and plugin browser test (`app/frontend/package.json`, `app/tests/plugins/makers.spec.ts`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T020 Verify the route snapshots and structure rules (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T026 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Verify the design-system page and citations (`design-system`, `fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T029 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The maker route, page, snapshots, design-system page and code skill recipe are complete and every Verify line passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Context decisions**: See `../../context/decisions/shared-decisions.md` and `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
