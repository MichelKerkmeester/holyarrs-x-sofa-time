---
title: "sk-code-holyarrs: RECIPES AND TEMPLATES"
description: "Feature catalog for RECIPES and TEMPLATES."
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

# sk-code-holyarrs: RECIPES AND TEMPLATES

## Backend change recipes

**Backend change recipes (BACKEND_RECIPE intent)**

Six copy-ready recipes cover one backend job each: a table with its migration, a route with its permission, a job kind, an event, an outbound call, and a Kid check.

The BACKEND_RECIPE intent loads the eight backend references with all six recipes when a request names one of these jobs, and each recipe links to the backend references for the rules behind its steps.

### How It Works

#### Core Behavior

Each recipe assembles copy-ready steps and code for one job, with a worked example that uses made-up names. The table and migration recipe covers the fork migration file, the table owner row, the store file, the person cleanup and the snapshot checks. The route and permission recipe covers registration, the permission and scope rows in a new scopes file, the part owner, the plugin list, the AI key group, the Kid rule and the generated files. The job kind recipe covers the kind string, the handler, the pool row, the part owner and the optional schedule. The event recipe covers the kind string, the event fields, the best-effort write, the hooks and the visible summary words. The outbound call recipe covers the target, the breaker, the attempt context, the outcome and the dial policy. The Kid check recipe covers the Kid limit helper, the view helpers and how a route filters its own rows.

#### Quality Gates

Every recipe carries source tags that name the repository file and the lines each step comes from, and the citation checker fails when a recipe file holds no tag or a tag names a missing file. A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

Try it: [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) proves the six recipes exist, that the BACKEND_RECIPE intent row names them, and that each recipe names the key term of its job.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-table-and-migration.md`](../recipes/add-a-table-and-migration.md) | Shared | Steps for a new fork table and its migration |
| [`references/recipes/add-a-route-and-permission.md`](../recipes/add-a-route-and-permission.md) | Shared | Steps for a new route with its permission and scope rows |
| [`references/recipes/add-a-job-kind.md`](../recipes/add-a-job-kind.md) | Shared | Steps for a new job kind with its pool row |
| [`references/recipes/add-an-event.md`](../recipes/add-an-event.md) | Shared | Steps for a new history event with its best-effort write |
| [`references/recipes/add-an-outbound-call.md`](../recipes/add-an-outbound-call.md) | Shared | Steps for a call to an outside service with its breaker |
| [`references/recipes/add-a-kid-check.md`](../recipes/add-a-kid-check.md) | Shared | Steps for a Kid age-rating check |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BACKEND_RECIPE intent row that loads the backend references with the six recipes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 proves the six recipes, the intent row and the key term of each job |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

### Related

- [Frontend change recipes](#frontend-change-recipes) - The frontend half of the recipe set
- [Backend reference set](features--routing-references-and-checks.md#backend-reference-set) - The rules behind the recipe steps

## Frontend change recipes

**Frontend change recipes (FRONTEND_RECIPE intent)**

Seven copy-ready recipes under references/recipes/frontend/ cover a page, a module, messages, state, a test, a shared UI part, and a token or right-to-left change.

The FRONTEND_RECIPE intent loads the seven frontend references with all seven recipes when a request names one of these jobs, and each recipe links to the frontend references for the rules behind its steps.

### How It Works

#### Core Behavior

Each recipe assembles copy-ready steps for one job. The page recipe names the thin page file, the route map row, the screen owner, the phone audit row, the message file and the four states every page owes its user. The module recipe names the module folder, the index border, the layer row, the route mapping, the message file and the test folder. The messages recipe names the English message file, the dotted key shape, the translation helpers, the server lines and the word and pack checks. The state recipe names the exported state record, the factory, the cleanup on sign-out, the session permission check and the test pattern with fakes. The test recipe covers Vitest and Playwright tests with projects, fakes, helpers and the phone audit. The UI part recipe covers a shared Svelte part with the two-module rule and typed props. The token and right-to-left recipe covers a design token or a right-to-left style change with the checks that prove it.

#### Quality Gates

Every recipe carries source tags, and the citation checker fails when a recipe file holds no tag or a tag names a missing file. A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the seven recipes exist and that the FRONTEND_RECIPE intent row names them.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/frontend/add-a-page.md`](../recipes/frontend/add-a-page.md) | Shared | Steps for a new page with its route map and screen owner rows |
| [`references/recipes/frontend/add-a-module.md`](../recipes/frontend/add-a-module.md) | Shared | Steps for a new frontend module and its border |
| [`references/recipes/frontend/add-messages.md`](../recipes/frontend/add-messages.md) | Shared | Steps for new frontend text and its message keys |
| [`references/recipes/frontend/add-state.md`](../recipes/frontend/add-state.md) | Shared | Steps for new frontend state with its factory and cleanup |
| [`references/recipes/frontend/add-test.md`](../recipes/frontend/add-test.md) | Test | Steps for a Vitest or Playwright test with its project |
| [`references/recipes/frontend/add-ui-part.md`](../recipes/frontend/add-ui-part.md) | Shared | Steps for a shared UI part with typed props |
| [`references/recipes/frontend/change-token-or-rtl.md`](../recipes/frontend/change-token-or-rtl.md) | Shared | Steps for a token or right-to-left style change |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FRONTEND_RECIPE intent row that loads the frontend references with the seven recipes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the seven recipes and the FRONTEND_RECIPE intent row |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

### Related

- [Backend change recipes](#backend-change-recipes) - The backend half of the recipe set
- [Frontend reference set](features--routing-references-and-checks.md#frontend-reference-set) - The rules behind the recipe steps

## Strings recipe

**Strings recipe (add-strings.md)**

The strings recipe gives copy-ready steps for a new visible string: the English message file, the helpers, the word checks, the server lines, and the language packs.

The STRINGS intent loads this one recipe when a request names strings, translation, a language pack or a server line.

### How It Works

#### Core Behavior

The recipe puts new app text in the English message files and not in the page itself. It names the helpers a page uses to read its text, the word checks that guard the visible words, the server lines file that a new server line joins, and the language packs that carry the other languages. The steps run from the root of the repository and name the commands that prove the change.

#### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. The word checks it names fail on a listed word, so a new string is proved before it ships.

Try it: [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) routes its second prompt to the STRINGS intent and proves the recipe exists with the intent row that names it.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-strings.md`](../recipes/add-strings.md) | Shared | Copy-ready steps for a new visible string |
| [`ROUTER.md`](../../ROUTER.md) | Shared | STRINGS intent row that loads the recipe |
| [`references/frontend/i18n-and-messages.md`](../frontend/i18n-and-messages.md) | Shared | Message file and helper rules behind the steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 proves the STRINGS intent row and the recipe file |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Page and browser test recipe](#page-and-browser-test-recipe) - The recipe that adds a page and its test
- [Frontend change recipes](#frontend-change-recipes) - The messages recipe for frontend text

## Page and browser test recipe

**Page and browser test recipe (add-a-page-and-test.md)**

The page and test recipe gives copy-ready steps for a new route page with its browser test: the thin page, the message file, the route map, the screen owner row, the Playwright project, the phone audit, and the accessibility checks.

The PAGE_TEST intent loads this one recipe when a request names a browser test for a page or a phone audit.

### How It Works

#### Core Behavior

The recipe walks one new page from the thin page file to its browser test. It names the module import, the message file, the route map row, the screen owner row, the Playwright project row, the phone audit coverage and the accessibility checks. A spec without a project entry is not picked up, so the project row is part of the steps and not an extra.

#### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. The phone audit coverage test fails until the new page stands in the pages list or in the notAudited map with a reason.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the recipe exists with the PAGE_TEST intent row, and [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md) runs the phone audit and accessibility path it describes.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-page-and-test.md`](../recipes/add-a-page-and-test.md) | Shared | Copy-ready steps for a new page with its browser test |
| [`ROUTER.md`](../../ROUTER.md) | Shared | PAGE_TEST intent row that loads the recipe |
| [`references/browser-tests.md`](../browser-tests.md) | Shared | Browser test rules behind the steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the recipe file and the PAGE_TEST intent row |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 runs the phone audit coverage and the accessibility helpers |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Strings recipe](#strings-recipe) - The recipe for the text a new page shows
- [Frontend change recipes](#frontend-change-recipes) - The page recipe for the page itself

## Held-back feature recipe

**Held-back feature recipe (add-a-held-back-feature.md)**

The held-back feature recipe gives copy-ready steps for a feature that ships switched off: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default behavior, and the default-off test.

The held-back feature recipe gives copy-ready steps for a feature that ships switched off: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default behavior, and the default-off test.

The HELD_FEATURE intent loads this one recipe when a request names a held-back feature, a feature switch or a feature flag.

### How It Works

#### Core Behavior

A held-back feature is off by default, on the server and in the web app. The recipe adds the switch constant to the switch block, adds the name to the registry list so the web app is told the feature is off, and shows how the flags environment variable lists the features that are on. It then covers the off-by-default route and page behavior and ends with the default-off test that proves the feature stays off until the switch names it.

#### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. A new switch needs both its constant and its name in the registry list, because without the name the web app is never told that the feature is off.

Try it: [HR-007](../../manual-testing-playbook/recipes/held-back-feature.md) proves the recipe exists, that the HELD_FEATURE intent row names it, and that it names the switch constant, the flags check and the default-off test.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-held-back-feature.md`](../recipes/add-a-held-back-feature.md) | Shared | Copy-ready steps for a feature that ships switched off |
| [`ROUTER.md`](../../ROUTER.md) | Shared | HELD_FEATURE intent row that loads the recipe |
| `app/backend/internal/core/startup/held_features.go` | Handler | Switch block and registry list the recipe edits |
| `app/backend/internal/core/startup/feature.go` | Handler | Flags check and the off list the recipe describes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/recipes/held-back-feature.md`](../../manual-testing-playbook/recipes/held-back-feature.md) | Manual playbook | Scenario HR-007 proves the recipe, the intent row and its key terms |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Release move recipe](#release-move-recipe) - The other single-job recipe at the top level
- [Backend reference set](features--routing-references-and-checks.md#backend-reference-set) - The backend rules behind the switch steps

## Release move recipe

**Release move recipe (move-to-a-newer-release.md)**

The release move recipe gives the owner copy-ready steps to move the fork to a newer release with fork/repin.sh: the upstream remote, status and undo, the abort on conflict, the migration number check, and the generated-file refresh.

The REPIN intent loads this recipe with the two release move references when a request names a repin, a release move or an undo.

### How It Works

#### Core Behavior

The recipe walks one move from status to finish. It commits the work first, because the script refuses to move with uncommitted work. It runs the status command that prints the current base, the fork commits and the newest release. It moves with the script and a tag, or with the script alone for the newest release. On a conflict the script puts everything back and prints the hand rebase command, and undo works only before new commits exist. After the move it runs the tool rules writer and the checks, and it refreshes every generated file the move touched with its own command.

#### Quality Gates

A real move is a git write that the owner runs on the real fork, on the fork branch. An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made. Nothing is ever pushed, and the migration number check proves no fork file stands in the upstream migration folders.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the recipe exists with the REPIN intent row, and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) proves the conflict abort and the migration check on a disposable clone.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/move-to-a-newer-release.md`](../recipes/move-to-a-newer-release.md) | Shared | Copy-ready steps for the owner's release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | REPIN intent row that loads the recipe with the references |
| [`references/repin-and-release-moves.md`](../repin-and-release-moves.md) | Shared | Script rules behind the steps |
| `fork/repin.sh` | Script | The release move script the recipe drives |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the recipe file and the REPIN intent row |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 proves the conflict abort, the restored state and the migration check |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

### Related

- [Held-back feature recipe](#held-back-feature-recipe) - The other single-job recipe at the top level
- [Repin and setup reference set](features--routing-references-and-checks.md#repin-and-setup-reference-set) - The references the REPIN intent loads beside this recipe

## Copy-ready templates

**Copy-ready templates (TEMPLATE intent)**

Seven copy-ready shapes cover a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan, and a Playwright project row.

The TEMPLATE intent loads the five markdown shapes when a request names a template, a copy-ready shape or a snippet. The SQL and TypeScript shapes are not routable, because the guard loads markdown only, and the checklists that use them name them.

### How It Works

#### Core Behavior

Each shape is a file a builder copies and fills. The route handler shape covers string literal registration, the permission and scope rows in a new scopes file, the fork part owner, the plugin list, the AI key group and the generated files. The store function shape covers the connection pattern, the querier, the select, get, insert and update calls, the write transaction and the table owner row. The migration shape covers one fork migration file with its number rule and never stands in the upstream folders. The module test shape covers a Go test beside its module file with a temp database, seeding, a test server and an optional scope gate. The frontend route page shape covers the thin page, the redirecting load, the module import, the message keys, the permission check, the route row and the screen owner. The frontend test plan shape covers the unit test, the browser spec, the explicit project, the phone audit row, the accessibility helpers, the themes, the directions and the commands. The Playwright project shape covers one project row for the main config, with the build that runs first.

#### Quality Gates

The example names in the shapes are made up, so a copied shape never carries real data into the repository. The citation checker fails on banned words and em dashes in the markdown shapes and on broken source tags.

Try it: [HR-009](../../manual-testing-playbook/assets/template-coverage.md) proves all seven shapes exist, that the TEMPLATE intent row names the five markdown ones, and that the checklists name the SQL and TypeScript shapes.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`assets/templates/route-handler.md`](../../assets/templates/route-handler.md) | Shared | Shape for a new Go route with its permission rows |
| [`assets/templates/store-function.md`](../../assets/templates/store-function.md) | Shared | Shape for a store function with its transaction |
| [`assets/templates/migration.sql`](../../assets/templates/migration.sql) | Shared | Shape for one fork migration file |
| [`assets/templates/module-test.md`](../../assets/templates/module-test.md) | Test | Shape for a Go test beside its module file |
| [`assets/templates/frontend-route-page.md`](../../assets/templates/frontend-route-page.md) | Shared | Shape for a frontend route page |
| [`assets/templates/frontend-test-plan.md`](../../assets/templates/frontend-test-plan.md) | Test | Shape for a frontend test plan |
| [`assets/templates/playwright-project-snippet.ts`](../../assets/templates/playwright-project-snippet.ts) | Test | Shape for one Playwright project row |
| [`ROUTER.md`](../../ROUTER.md) | Shared | TEMPLATE intent row that loads the five markdown shapes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/assets/template-coverage.md`](../../manual-testing-playbook/assets/template-coverage.md) | Manual playbook | Scenario HR-009 proves the seven shapes and the TEMPLATE intent row |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Fails on banned words and em dashes in the asset docs and on broken source tags |

### Related

- [Change checklists](features--routing-references-and-checks.md#change-checklists) - The tick lists that name the SQL and TypeScript shapes
- [Backend change recipes](#backend-change-recipes) - The recipes that fill the backend shapes
