---
title: "sk-code-holyarrs: Recipes and templates"
description: "Feature catalog for recipes and templates."
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "Backend change recipes"
  - "holyarrs backend recipes"
  - "BACKEND_RECIPE intent resources"
  - "Frontend change recipes"
  - "holyarrs frontend recipes"
  - "FRONTEND_RECIPE intent resources"
  - "Strings recipe"
  - "holyarrs add strings recipe"
  - "STRINGS intent resource"
  - "Page and browser test recipe"
  - "holyarrs page and test recipe"
  - "PAGE_TEST intent resource"
  - "Held-back feature recipe"
  - "holyarrs held back feature recipe"
  - "HELD_FEATURE intent resource"
  - "Release move recipe"
  - "holyarrs release move recipe"
  - "move-to-a-newer-release.md"
  - "Copy-ready templates"
  - "holyarrs copy-ready templates"
  - "TEMPLATE intent resources"
---

# sk-code-holyarrs: Recipes and templates

[All features](feature-catalog.md) · [Backend change recipes](#backend-change-recipes) · [Frontend change recipes](#frontend-change-recipes) · [Strings recipe](#strings-recipe) · [Page and browser test recipe](#page-and-browser-test-recipe) · [Held-back feature recipe](#held-back-feature-recipe) · [Release move recipe](#release-move-recipe) · [Copy-ready templates](#copy-ready-templates)

---

## Backend change recipes

Use these when you add one backend job, such as a table, a route or an event. Each recipe assembles copy-ready steps and code with a worked example that uses made-up names.

### How it works

- Six copy-ready recipes cover one backend job each: a table with its migration, a route with its permission, a job kind, an event, an outbound call and a Kid check.
- The BACKEND_RECIPE intent loads the eight backend references with all six recipes when a request names one of these jobs.
- Each recipe links to the backend references for the rules behind its steps.
- A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

#### The six recipes

- The table and migration recipe covers the fork migration file, the table owner row, the store file, the person cleanup and the snapshot checks.
- The route and permission recipe covers registration, the permission and scope rows in a new scopes file, the part owner, the plugin list, the AI key group, the Kid rule and the generated files.
- The job kind recipe covers the kind string, the handler, the pool row, the part owner and the optional schedule.
- The event recipe covers the kind string, the event fields, the best-effort write, the hooks and the visible summary words.
- The outbound call recipe covers the target, the breaker, the attempt context, the outcome and the dial policy.
- The Kid check recipe covers the Kid limit helper, the view helpers and how a route filters its own rows.

### Limits

- Every recipe carries source tags that name the repository file and the lines each step comes from.
- The citation checker fails when a recipe file holds no tag or a tag names a missing file.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/add-a-table-and-migration.md`](../../sk-code-app/references/recipes/add-a-table-and-migration.md) | Document | Steps for a new fork table and its migration |
| [`references/recipes/add-a-route-and-permission.md`](../../sk-code-app/references/recipes/add-a-route-and-permission.md) | Document | Steps for a new route with its permission and scope rows |
| [`references/recipes/add-a-job-kind.md`](../../sk-code-app/references/recipes/add-a-job-kind.md) | Document | Steps for a new job kind with its pool row |
| [`references/recipes/add-an-event.md`](../../sk-code-app/references/recipes/add-an-event.md) | Document | Steps for a new history event with its best-effort write |
| [`references/recipes/add-an-outbound-call.md`](../../sk-code-app/references/recipes/add-an-outbound-call.md) | Document | Steps for a call to an outside service with its breaker |
| [`references/recipes/add-a-kid-check.md`](../../sk-code-app/references/recipes/add-a-kid-check.md) | Document | Steps for a Kid age-rating check |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | BACKEND_RECIPE intent row that loads the backend references with the six recipes |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Playbook | Scenario HR-003 proves the six recipes exist, the BACKEND_RECIPE intent row names them and each recipe names the key term of its job |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

### Related

- [Frontend change recipes](#frontend-change-recipes) - The frontend half of the recipe set
- [Backend reference set](features--routing-references-and-checks.md#backend-reference-set) - The rules behind the recipe steps

---

## Frontend change recipes

Use these when you add one frontend job, such as a page, a module or new messages. Each recipe assembles copy-ready steps for one job.

### How it works

- Seven copy-ready recipes under references/recipes/frontend/ cover a page, a module, messages, state, a test, a shared UI part and a token or right-to-left change.
- The FRONTEND_RECIPE intent loads the seven frontend references with all seven recipes when a request names one of these jobs.
- Each recipe links to the frontend references for the rules behind its steps.
- A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

#### The seven recipes

- The page recipe names the thin page file, the route map row, the screen owner, the phone audit row, the message file and the four states every page owes its user.
- The module recipe names the module folder, the index border, the layer row, the route mapping, the message file and the test folder.
- The messages recipe names the English message file, the dotted key shape, the translation helpers, the server lines and the word and pack checks.
- The state recipe names the exported state record, the factory, the cleanup on sign-out, the session permission check and the test pattern with fakes.
- The test recipe covers Vitest and Playwright tests with projects, fakes, helpers and the phone audit.
- The UI part recipe covers a shared Svelte part with the two-module rule and typed props.
- The token and right-to-left recipe covers a design token or a right-to-left style change with the checks that prove it.

### Limits

- Every recipe carries source tags, and the citation checker fails when a recipe file holds no tag or a tag names a missing file.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/frontend/add-a-page.md`](../../sk-code-app/references/recipes/frontend/add-a-page.md) | Document | Steps for a new page with its route map and screen owner rows |
| [`references/recipes/frontend/add-a-module.md`](../../sk-code-app/references/recipes/frontend/add-a-module.md) | Document | Steps for a new frontend module and its border |
| [`references/recipes/frontend/add-messages.md`](../../sk-code-app/references/recipes/frontend/add-messages.md) | Document | Steps for new frontend text and its message keys |
| [`references/recipes/frontend/add-state.md`](../../sk-code-app/references/recipes/frontend/add-state.md) | Document | Steps for new frontend state with its factory and cleanup |
| [`references/recipes/frontend/add-test.md`](../../sk-code-app/references/recipes/frontend/add-test.md) | Document | Steps for a Vitest or Playwright test with its project |
| [`references/recipes/frontend/add-ui-part.md`](../../sk-code-app/references/recipes/frontend/add-ui-part.md) | Document | Steps for a shared UI part with typed props |
| [`references/recipes/frontend/change-token-or-rtl.md`](../../sk-code-app/references/recipes/frontend/change-token-or-rtl.md) | Document | Steps for a token or right-to-left style change |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | FRONTEND_RECIPE intent row that loads the frontend references with the seven recipes |
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Playbook | Scenario HR-001 proves the seven recipes exist and the FRONTEND_RECIPE intent row names them |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

### Related

- [Backend change recipes](#backend-change-recipes) - The backend half of the recipe set
- [Frontend reference set](features--routing-references-and-checks.md#frontend-reference-set) - The rules behind the recipe steps

---

## Strings recipe

Use this when a page or the server needs a new line of text. The recipe gives copy-ready steps that walk one new string from the message file to the language packs.

### How it works

- The STRINGS intent loads this one recipe when a request names strings, translation, a language pack or a server line.
- The recipe puts new app text in the English message files and not in the page itself.
- It names the helpers a page uses to read its text.
- It names the word checks that guard the visible words.
- It names the server lines file that a new server line joins.
- It names the language packs that carry the other languages.
- The steps run from the root of the repository and name the commands that prove the change.

### Limits

- The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file.
- The word checks it names fail on a listed word, so a new string is proved before it ships.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/add-strings.md`](../../sk-code-app/references/recipes/add-strings.md) | Document | Copy-ready steps for a new visible string |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | STRINGS intent row that loads the recipe |
| [`references/frontend/i18n-and-messages.md`](../../sk-code-app/references/frontend/i18n-and-messages.md) | Document | Message file and helper rules behind the steps |
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Playbook | Scenario HR-005 routes its second prompt to the STRINGS intent and proves the recipe exists with the intent row that names it |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Page and browser test recipe](#page-and-browser-test-recipe) - The recipe that adds a page and its test
- [Frontend change recipes](#frontend-change-recipes) - The messages recipe for frontend text

---

## Page and browser test recipe

Use this when you add a route page and the browser test that guards it. The recipe walks one new page from the thin page file to its browser test.

### How it works

- The PAGE_TEST intent loads this one recipe when a request names a browser test for a page or a phone audit.
- The recipe names the module import, the message file, the route map row, the screen owner row, the Playwright project row, the phone audit coverage and the accessibility checks.
- A spec without a project entry is not picked up, so the project row is part of the steps and not an extra.

### Limits

- The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file.
- The phone audit coverage test fails until the new page stands in the pages list or in the notAudited map with a reason.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/add-a-page-and-test.md`](../../sk-code-app/references/recipes/add-a-page-and-test.md) | Document | Copy-ready steps for a new page with its browser test |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | PAGE_TEST intent row that loads the recipe |
| [`references/browser-tests.md`](../../sk-code-app/references/browser-tests.md) | Document | Browser test rules behind the steps |
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Playbook | Scenario HR-001 proves the recipe exists with the PAGE_TEST intent row |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Playbook | Scenario HR-002 runs the phone audit coverage and the accessibility helpers the recipe describes |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Strings recipe](#strings-recipe) - The recipe for the text a new page shows
- [Frontend change recipes](#frontend-change-recipes) - The page recipe for the page itself

---

## Held-back feature recipe

Use this when a feature must ship switched off until someone flips its switch. A held-back feature is off by default, on the server and in the web app.

### How it works

- The HELD_FEATURE intent loads this one recipe when a request names a held-back feature, a feature switch or a feature flag.
- The recipe adds the switch constant to the switch block.
- It adds the name to the registry list, so the web app is told the feature is off.
- It shows how the HOLYARRS_FLAGS environment variable lists the features that are on.
- It covers the off-by-default route and page behavior.
- It ends with the default-off test that proves the feature stays off until the switch names it.

### Limits

- The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file.
- A new switch needs both its constant and its name in the registry list, because without the name the web app is never told that the feature is off.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/add-a-held-back-feature.md`](../../sk-code-app/references/recipes/add-a-held-back-feature.md) | Document | Copy-ready steps for a feature that ships switched off |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | HELD_FEATURE intent row that loads the recipe |
| `app/backend/internal/core/startup/held_features.go` | Code | Switch block and registry list the recipe edits |
| `app/backend/internal/core/startup/feature.go` | Code | Flags check and the off list the recipe describes |
| [`../manual-testing-playbook/recipes/held-back-feature.md`](../../manual-testing-playbook/recipes/held-back-feature.md) | Playbook | Scenario HR-007 proves the recipe exists, the HELD_FEATURE intent row names it and it names the switch constant, the flags check and the default-off test |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Release move recipe](#release-move-recipe) - The other single-job recipe at the top level
- [Backend reference set](features--routing-references-and-checks.md#backend-reference-set) - The backend rules behind the switch steps

---

## Release move recipe

Use this when the owner moves the fork to a newer release with fork/repin.sh. The recipe walks one move from the status command to the finish.

### How it works

- The REPIN intent loads this recipe with the two release move references when a request names a repin, a release move or an undo.
- The recipe covers the upstream remote, status and undo, the abort on conflict, the migration number check and the generated-file refresh.

#### The move steps

1. Commit the work first, because the script refuses to move with uncommitted work.
2. Run the status command, which prints the current base, the fork commits and the newest release.
3. Move with the script and a tag, or with the script alone for the newest release.
4. On a conflict the script puts everything back and prints the hand rebase command.
5. Undo works only before new commits exist.
6. After the move, run the tool rules writer and the checks.
7. Refresh every generated file the move touched with its own command.

### Limits

- A real move is a git write that the owner runs on the real fork, on the fork branch.
- An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made.
- Nothing is ever pushed, and the migration number check proves no fork file stands in the upstream migration folders.

### Source

| File | Type | Role |
|---|---|---|
| [`references/recipes/move-to-a-newer-release.md`](../../sk-code-app/references/recipes/move-to-a-newer-release.md) | Document | Copy-ready steps for the owner's release move |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | REPIN intent row that loads the recipe with the references |
| [`references/repin-and-release-moves.md`](../../sk-code-app/references/repin-and-release-moves.md) | Document | Script rules behind the steps |
| `fork/repin.sh` | Code | The release move script the recipe drives |
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Playbook | Scenario HR-004 proves the recipe exists with the REPIN intent row |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Playbook | Scenario HR-006 proves the conflict abort, the restored state and the migration check on a disposable clone |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Held-back feature recipe](#held-back-feature-recipe) - The other single-job recipe at the top level
- [Repin and setup reference set](features--routing-references-and-checks.md#repin-and-setup-reference-set) - The references the REPIN intent loads beside this recipe

---

## Copy-ready templates

Use these when you need a starting shape for a file. Each shape is a file a builder copies and fills.

### How it works

- Seven copy-ready shapes cover a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan and a Playwright project row.
- The TEMPLATE intent loads the five markdown shapes when a request names a template, a copy-ready shape or a snippet.
- The SQL and TypeScript shapes are not routable, because the guard loads markdown only, and the checklists that use them name them.

#### The seven shapes

- The route handler shape covers string literal registration, the permission and scope rows in a new scopes file, the fork part owner, the plugin list, the AI key group and the generated files.
- The store function shape covers the connection pattern, the querier, the select, get, insert and update calls, the write transaction and the table owner row.
- The migration shape covers one fork migration file with its number rule and never stands in the upstream folders.
- The module test shape covers a Go test beside its module file with a temp database, seeding, a test server and an optional scope gate.
- The frontend route page shape covers the thin page, the redirecting load, the module import, the message keys, the permission check, the route row and the screen owner.
- The frontend test plan shape covers the unit test, the browser spec, the explicit project, the phone audit row, the accessibility helpers, the themes, the directions and the commands.
- The Playwright project shape covers one project row for the main config, with the build that runs first.

### Limits

- The example names in the shapes are made up, so a copied shape never carries real data into the repository.
- The citation checker fails on banned words and em dashes in the markdown shapes and on broken source tags.

### Source

| File | Type | Role |
|---|---|---|
| [`assets/templates/route-handler.md`](../../sk-code-app/assets/templates/route-handler.md) | Document | Shape for a new Go route with its permission rows |
| [`assets/templates/store-function.md`](../../sk-code-app/assets/templates/store-function.md) | Document | Shape for a store function with its transaction |
| [`assets/templates/migration.sql`](../../sk-code-app/assets/templates/migration.sql) | Code | Shape for one fork migration file |
| [`assets/templates/module-test.md`](../../sk-code-app/assets/templates/module-test.md) | Document | Shape for a Go test beside its module file |
| [`assets/templates/frontend-route-page.md`](../../sk-code-app/assets/templates/frontend-route-page.md) | Document | Shape for a frontend route page |
| [`assets/templates/frontend-test-plan.md`](../../sk-code-app/assets/templates/frontend-test-plan.md) | Document | Shape for a frontend test plan |
| [`assets/templates/playwright-project-snippet.ts`](../../sk-code-app/assets/templates/playwright-project-snippet.ts) | Code | Shape for one Playwright project row |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | TEMPLATE intent row that loads the five markdown shapes |
| [`../manual-testing-playbook/assets/template-coverage.md`](../../manual-testing-playbook/assets/template-coverage.md) | Playbook | Scenario HR-009 proves all seven shapes exist, the TEMPLATE intent row names the five markdown ones and the checklists name the SQL and TypeScript shapes |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Fails on banned words and em dashes in the asset docs and on broken source tags |

### Related

- [Change checklists](features--routing-references-and-checks.md#change-checklists) - The tick lists that name the SQL and TypeScript shapes
- [Backend change recipes](#backend-change-recipes) - The recipes that fill the backend shapes
