---
title: "Implementation Plan: Phase 9: checklists-templates-playbook"
description: "Write six short checklists, seven copy-ready templates and six manual playbook scenarios, link them from the playbook index, router and skill contract, and prove the package with the skill contract check and private surface probes."
trigger_phrases:
  - "checklists templates playbook plan"
  - "holyarrs checklists templates playbook plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: checklists-templates-playbook

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown checklists, templates and playbook scenarios plus one TypeScript snippet |
| **Framework** | Standalone class-S sk-code surface built in phase 002 |
| **Storage** | None. Skill files under `sk-code--holyarrs/` only |
| **Testing** | Skill contract check, private surface probes and `rg` checks on checklist terms and scenario coverage |

### Overview
Write six checklists under `assets/checklists/`, seven templates under `assets/templates/` and six scenarios under `manual-testing-playbook/` in three category folders. Update the playbook index, `ROUTER.md` and `SKILL.md` so a builder can find them, then prove the package with the skill contract check and the private surface probes.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases 006, 007 and 008 recipes and router rows exist
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0
- [ ] `rg -n "RoutePerms|RouteScopes|ReadRoutes|routeOwners|routePackages|tableOwner|store_delete_person|openapi.json|baseline-migrations" .skilled/skills/local-sk-code--holyarrs/assets/checklists/*.md` exits 0 with all nine names
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Checklist, template and scenario assets in a standalone skill

### Key Components
- **Source tags**: Every citation in the checklists, templates and scenarios uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`.
- **`assets/checklists/backend-change-checklist.md`**: Short tick list for a backend change. Covers table ownership in `app/backend/tools/structurecheck/allow.go:76-86`, the store-file SQL rule in `modules_test.go:206-244`, person row clearing in `app/backend/internal/accounts/store_delete_person.go:25-72`, route permissions, scopes and `ReadRoutes` in a new `accounts/scopes_<name>.go` with `init()` (`accounts/scopes.go` is at the 800 line cap), the closed list in `accounts/plugin_scopes.json` with `TestEveryRouteMappedOrClosedForPlugins`, part owners in the one fork parts file `core/parts/table_fork.go` (`table.go` is at the cap) with `cmd/holyarrs/controls_test.go:557-577`, route packages in `cmd/holyarrs/openapi_test.go:18-22`, route literals in `cmd/holyarrs/hiddenroutes_test.go:18-62`, the AI key group in `internal/ai/mcpkeys/groups.go` with `route-groups.txt`, a hand-written `openapi.json` summary, the 25 file cap on `core/parts`, generated `openapi.json` in `openapi_test.go:120-150`, snapshots in `tools/structurecheck/snapshot_test.go:69-105` and `:150-184`, migration loader rules in `core/database/migrate.go:151-183`, job, loop and stage parts in `cmd/holyarrs/parts_test.go:64-81`, a pool for a new job kind, a screen owner row with `go test ./app/backend/internal/core/parts` for a new page, a row in `ownLimit` in `cmd/holyarrs/httpguard.go` for a new upload path, and the banned-word test in `cmd/holyarrs/words_test.go:14-15` and `:126-143`. Ends with the two-tab check, the second person check (no row of another person is read or changed) and the removed person check. Includes the terms `RoutePerms`, `RouteScopes`, `ReadRoutes`, `routeOwners`, `routePackages`, `tableOwner`, `store_delete_person`, `openapi.json` and `baseline-migrations`.
- **`assets/checklists/frontend-change-checklist.md`**: Short tick list for a frontend change. Covers the thin page and module import rule in `docs/dev/architecture.md:31-34` and `lib/core/structure.test.ts:4-20`, module `index.ts` and layer order in `src/structure-graph.ts:9-33`, route mapping in `structure-graph.ts:79-108`, `lib/core` cap and route test folders in `structure.test.ts:4-20` and `:64-93`, shared part rule in `lib/ui/ui-usage.test.ts:4-16`, message files under `messages/en/`, `page-words.mjs:1-50`, `tokens.css`, `app.css:1-12` and logical properties with `--dir`, the design system folder sync rule, a screen owner row for a new page with `go test ./app/backend/internal/core/parts`, and the settings card rule from `AGENTS.md:16`.
- **`assets/checklists/frontend-verify-checklist.md`**: Short tick list for proving a frontend change. Names `npm --prefix app/frontend run check`, `lint`, `test`, `build`, `e2e -- --project=<area>` and `test:e2e:phone-audit` from `app/frontend/package.json:8-16`, the explicit Playwright project rule in `playwright.config.ts:38-42`, the phone audit `pages` and `notAudited` coverage rule in `app/tests/whole-app/phone-audit.spec.ts:14-59` and `:70-81`, `axe` and `noSidewaysScroll` from `tests/helpers/axe.ts:15-31` and `tests/helpers/helpers.ts:334-335`, light and dark, desktop and phone, and right-to-left checks (section 3 of `specs/context/decisions/shared-decisions.md`), keyboard use with a visible focus ring, the loading, empty, error and Kid states, and the path-without-spaces build warning from `specs/context/decisions/review-notes.md:9`.
- **`assets/checklists/build-test-checklist.md`**: Short tick list for build and test. Names `make ui`, `make build`, `make test`, `make vet` and `make e2e` from `Makefile:7-24`, the everyday checks from `AGENTS.md:37-50`, the `structure` tag command `go test -tags structure ./app/backend/tools/structurecheck` from `docs/dev/testing.md:120` and `AGENTS.md:45`, the 25 minute `make test` timeout, the web build before Go checks from `AGENTS.md:37`, the path-without-spaces warning, `node scripts/server-words.mjs --check`, and the generated-file list from `docs/dev/testing.md:108-111` and the structurecheck snapshot tests.
- **`assets/checklists/new-feature-checklist.md`**: Short tick list for a new feature packet. Points to `specs/context/decisions/shared-decisions.md` for the fork migration series owned by feature 1, one owner per table, tracking that never starts a download, `store_delete_person`, one permission, scope, part owner and Kid rule per route, light and dark, desktop and phone, right-to-left, new files over upstream edits and banned-word avoidance. Names the feature folder pattern, the design system sync rule with `design-system/` and `node design-system/scripts/check.mjs`, and the skill contract check.
- **`assets/checklists/repin-checklist.md`**: Short tick list for the owner before and after a release move. Covers `fork/repin.sh:1-50`, branch `sofa-time` at `:10`, clean tree and branch checks at `:15-18`, `status` at `:20-26`, `undo` and its new-commit refusal at `:27-32`, descendant check at `:38`, `--onto` rebase and `rebase --abort` restore at `:41-45`, `refs/repin` at `:47`, the check that our files in `migrations/fork/` cannot collide with upstream numbers, the owner-only git write and no-push rule from `fork/README.md:3` and `repin.sh:7`, generated-file regeneration, and refreshing the skill citations, checker and changelog.
- **`assets/templates/route-handler.md`**: Copy-ready Markdown shape for a Go route. Shows the `METHOD /api/v1/...` string literal pattern required by `cmd/holyarrs/hiddenroutes_test.go:15-60`, the handler registration on `*http.ServeMux`, a `RoutePerms` row and a `RouteScopes` or `ReadRoutes` row in a new `accounts/scopes_<name>.go` with `init()`, a `routeOwners` row in the one fork parts file `core/parts/table_fork.go`, the entry in `accounts/plugin_scopes.json`, the AI key group check in `internal/ai/mcpkeys/groups.go`, a `routePackages` entry for a new package, the `openapi.json` regenerate command from `openapi_test.go:34` and `:120-137`, and the `apidoc` rewrite from `docs/dev/modules.md:71`. It names no app table.
- **`assets/templates/store-function.md`**: Copy-ready Markdown shape for a store function in a `store*.go` file. Shows `database.Querier`, `Lister` and `Execer` from `core/database/rows.go:27-30` and `query.go:9-17`, the local `conn` pattern from `accounts/store.go:5-12`, `database.Insert(tx, "users", u, by)` from `accounts/store_users.go:25-28`, `Select`, `Get`, `Update` and `FormatTime` from `rows.go:44-45` and `:90-115`, the `Store.Write` callback from `core/database/store.go:260-276`, the store-file SQL rule from `modules_test.go:206-244`, and a `tableOwner` row from `allow.go:76-86`.
- **`assets/templates/migration.sql`**: Copy-ready SQL file shape for our fork series. States that our migrations are files named `<next>_<name>.sql`, with the first free number when built, in the fork folder `migrations/fork/` with the bookkeeping table built by feature 1 in `specs/006-f01-watched-history`, never in `migrations/main`, and that the template defines no table of its own. Shows a header comment and one plain SQL statement without `PRAGMA`, `VACUUM`, `COMMIT`, `ROLLBACK`, `END TRANSACTION` or a transaction `BEGIN`, as `core/database/migrate.go:31-33` and `:151-183` require. Says that `baseline-migrations.txt` (`snapshot_test.go:69-105`) covers only `main` and `events`, so a fork file never changes it and is checked with `go test ./app/backend/internal/core/database -run 'TestFork'`.
- **`assets/templates/module-test.md`**: Copy-ready Markdown shape for a Go test beside its module file. Shows `database.Open(t.TempDir(), database.Options{})` and `Store.Write` seeding from `cmd/holyarrs/api_test.go:26-44`, an `httptest.Server` setup from the same helper, and a scope check with `accounts.Gate(mux)` and a crafted `webserver.Caller` from `accounts/scope_test.go:44-70`. States the test placement from `docs/dev/testing.md:88-96` and no real outside service.
- **`assets/templates/frontend-route-page.md`**: Copy-ready Markdown shape for a route page. Shows `+page.svelte` and a redirect or URL-branching `+page.ts` from `app/frontend/src/routes/account/+page.ts:1-8`, module import through `#lib/<module>/index.ts` from `lib/core/structure.test.ts:40-46`, message keys through `t()` or `<Words>` with the English file under `messages/en/`, permission checks with `session.can(...)` from `lib/core/session.svelte.ts:432-438`, a `ROUTES` row in `structure-graph.ts:79-108`, and the design system sync rule.
- **`assets/templates/frontend-test-plan.md`**: Copy-ready Markdown plan with slots for the Vitest test beside the file, the Playwright spec under `app/tests/<module>/`, the explicit `playwright.config.ts` project entry and `testMatch`, the `phone-audit.spec.ts` `pages` or `notAudited` row, `axe` and `noSidewaysScroll`, light and dark, desktop and phone, right-to-left checks, the commands to run, the build-first rule from `playwright.config.ts:7-8`, and the path-without-spaces warning.
- **`assets/templates/playwright-project-snippet.ts`**: Copy-ready TypeScript object for one `projects` row in `app/frontend/playwright.config.ts:38-43`, with `name`, explicit `testMatch`, `use: { ...devices['Desktop Chrome'] }` or `devices['Pixel 7']` as at `:40` and `:47`, and `dependencies: ['setup']` where the test needs the first-run owner. States that a spec without a project entry is not picked up. The `.ts` name follows the approved file list in `../phases.json`.
- **Playbook files**: The index gets three categories, six scenario rows, global preconditions, evidence rules and command notation, following the shape of `reference/transcriber/sk-code--skilled-transcriber/manual-testing-playbook/manual-testing-playbook.md`. The six scenarios use ids HR-001 to HR-006 and four sections each: OVERVIEW, SCENARIO CONTRACT, TEST EXECUTION and SOURCE FILES. Expected intents are router intent names: HR-001 `FRONTEND` and `FRONTEND_RECIPE`, HR-002 `FRONTEND` and `CHECKLIST`, HR-003 `BACKEND` and `BACKEND_RECIPE`, HR-004 `BUILD_TEST` and `REPIN`, HR-005 `BUILD_TEST` and `STRINGS`, HR-006 `REPIN`.
  - **`manual-testing-playbook/frontend/routing-and-recipes.md`** (HR-001): Frontend routing prompt selects the frontend references and page, module, message, state and test recipes. Expected resources include `references/frontend/architecture-and-modules.md`, `references/frontend/i18n-and-messages.md`, `references/recipes/frontend/add-a-page.md`, `references/recipes/frontend/add-messages.md` and `references/recipes/add-a-page-and-test.md`.
  - **`manual-testing-playbook/frontend/verification-and-phone.md`** (HR-002): Proves the phone audit coverage lists, `axe`, `noSidewaysScroll`, light and dark, desktop and phone, right-to-left checks and the design system sync rule with `node design-system/scripts/check.mjs`. Expected resources include `references/frontend/testing-and-checks.md`, `references/frontend/ui-tokens-rtl-a11y.md`, `references/recipes/add-a-page-and-test.md` and `assets/checklists/frontend-verify-checklist.md`.
  - **`manual-testing-playbook/backend/backend-change-recipes.md`** (HR-003): Proves the backend change checklist and recipes cover table and migration, route and permission, job kind, event write, outbound call and Kid check. Expected resources include `references/recipes/add-a-table-and-migration.md`, `references/recipes/add-a-route-and-permission.md`, `references/recipes/add-a-job-kind.md`, `references/recipes/add-an-event.md`, `references/recipes/add-an-outbound-call.md`, `references/recipes/add-a-kid-check.md` and `assets/checklists/backend-change-checklist.md`.
  - **`manual-testing-playbook/build-test-repin/routing.md`** (HR-004): Proves build, test and release-move prompts route to HOLYARRS and the build, test and repin resources. Expected resources include `references/build-and-run.md`, `references/testing.md`, `references/repin-and-release-moves.md` and `references/recipes/move-to-a-newer-release.md`.
  - **`manual-testing-playbook/build-test-repin/build-and-test.md`** (HR-005): Proves the build commands, `-tags structure`, `make test`, path-without-spaces warning, `server-words`, `page-words` and generated-file refresh. Adds the banned-word negative check on a scratch copy: type a listed word from `check-words.mjs` into a page or server line and prove that `node scripts/check-words.mjs`, run from `app/frontend` of the copy, fails, then discard the scratch copy. The scenario never writes the word itself, because the checker of phase 010 would fail on it. Expected resources include `assets/checklists/build-test-checklist.md`, `references/generated-files.md` and `references/recipes/add-strings.md`.
  - **`manual-testing-playbook/build-test-repin/repin-conflict-abort.md`** (HR-006): Proves `fork/repin.sh` aborts on a conflict, restores the old state and prints the conflicted files, and that the builder checks after a move that no migration collision is possible, because our files stand in `migrations/fork/`, and that the fork series still runs. Runs only on a disposable clone, never on the live fork, and records SKIP when no scratch clone exists. Steps: `git clone . <tmp>`, then in the clone `git remote add upstream <path of the repository>` because the script fetches `upstream` first, commit a change to `VERSION` on `sofa-time`, commit another change to `VERSION` on a branch from tag `1.4.26`, tag it `9.9.9`, switch back to `sofa-time` and run `HOLYARRS_FORK=<tmp> ./fork/repin.sh 9.9.9`. Pass: a non-zero exit, `VERSION` in the list of changed files, a line starting `STOP: nothing moved, still on 1.4.26`, the same `HEAD` as before and a clean tree. Then delete the clone. Expected resources include `references/repin-and-release-moves.md`, `references/recipes/move-to-a-newer-release.md` and `assets/checklists/repin-checklist.md`.
- **`manual-testing-playbook/manual-testing-playbook.md`**: Keeps its existing frontmatter and run rules while adding the Frontend, Backend and Build test and repin categories with scenario rows HR-001 to HR-006. Bumps the version to `1.1.0.0`.
- **`ROUTER.md`**: Adds intents for change checklists, templates, the manual playbook and the design system sync rule, with resources pointing to the new files. The intents are `CHECKLIST`, `TEMPLATE` and `PLAYBOOK`. Bumps the router version to `1.0.7.0` and keeps the guarded functions and the `MACHINE ROUTER` section last.
- **`SKILL.md`**: Names the checklists, templates and manual playbook in HOW IT WORKS and REFERENCES, keeps the required sections and SMART ROUTING limits, and bumps the skill version to `0.1.7.0`.
- **`changelog/v0.1.7.0.md`**: Records the six checklists, seven templates, six scenarios, the index update and the sync rule.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. Component names: none. Message files: none. This phase defines no app table and no table given to another feature by `specs/context/decisions/shared-decisions.md`. The checklists and templates name existing app tables, routes, permissions, message files and components only as read-only facts with citations. The migration template names the fork series owner in `specs/006-f01-watched-history` and defines no table.

**Upstream files edited**: none. Every created or edited file lives under `sk-code--holyarrs/`, outside the folders of HolyArrs. A move to a newer release with `fork/repin.sh` therefore never conflicts on these files. If an upstream file named by a checklist or template changes or conflicts during a move, stop the move, put the fork back as `fork/repin.sh:41-45` says, and resolve it by hand on a scratch clone or let the owner resolve it. Then reopen the named upstream files, refresh the checklist, template and scenario lines, bump the skill changelog and rerun the skill contract check and citation checker. Never hand-merge generated files or edit a released upstream migration.

### Data Flow
A builder opens a change checklist and copies the matching template. Each checklist points to the reference and recipe files and to the commands that prove the change. An operator runs one playbook scenario from the index, records the evidence and compares the result with the pass and fail rules. The scenario then points at the same checks the checklist names.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the recipes, playbook index and playbook parent shape from earlier phases. Implementation writes the six checklists, seven templates, six scenarios, the index update, the router and skill updates and the changelog entry. Verification runs the skill contract check, the private surface probes, the checklist search and the phrasing checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg -q -e '\[SOURCE: app/' -e '\[SOURCE: docs/' sk-code--holyarrs/assets/checklists/*.md`. It exits 0.

Run these commands from the root of the repository. All must pass.

```bash
rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
rg -n "RoutePerms|RouteScopes|ReadRoutes|routeOwners|routePackages|tableOwner|store_delete_person|openapi.json|baseline-migrations" .skilled/skills/local-sk-code--holyarrs/assets/checklists/*.md
rg -n "expected_surface: HOLYARRS" .skilled/skills/local-sk-code--holyarrs/manual-testing-playbook/frontend/*.md .skilled/skills/local-sk-code--holyarrs/manual-testing-playbook/backend/*.md .skilled/skills/local-sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md
```

Expected results: the skill contract check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list. The checklist search exits 0 and its matches include all nine required names. The scenario search prints one matching line for each of the six scenario files. Also check for no em dash with `rg -n '\x{2014}' sk-code--holyarrs/assets sk-code--holyarrs/manual-testing-playbook` and expect no lines. Reopen each cited upstream file before claiming line ranges are current.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phases 006, 007 and 008 in `specs/001-holyarrs-code-skill`, the phase 005 references and the phase 002 scaffold and playbook index. The design system folder and check command from `specs/002-holyarrs-design-system`. The fork migration series owner from `specs/006-f01-watched-history`. The read-only HolyArrs source at release 1.4.26, Node.js, Python 3, bash and `rg`. No new package is installed. No dependency on another feature topic is added. The joint feature tables from `specs/context/decisions/shared-decisions.md` stay outside this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the skill contract check fails, a private surface probe fails, a checklist or scenario links to a missing file, or a template names a command or rule that does not match the cited upstream file.

Revert the phase commit with `git revert <commit>`. That deletes the six checklists, seven templates, six scenarios and `changelog/v0.1.7.0.md`, and restores `manual-testing-playbook/manual-testing-playbook.md`, `ROUTER.md` and `SKILL.md` to the versions from earlier phases. No database, table, route, screen or upstream file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---
