---
title: "Frontend change recipes"
description: "Seven copy-ready recipes under references/recipes/frontend/ cover a page, a module, messages, state, a test, a shared UI part, and a token or right-to-left change."
trigger_phrases:
  - "Frontend change recipes"
  - "holyarrs frontend recipes"
  - "FRONTEND_RECIPE intent resources"
version: 1.0.0.0
---

# Frontend change recipes (FRONTEND_RECIPE intent)

## 1. OVERVIEW

Seven copy-ready recipes under references/recipes/frontend/ cover a page, a module, messages, state, a test, a shared UI part, and a token or right-to-left change.

The FRONTEND_RECIPE intent loads the seven frontend references with all seven recipes when a request names one of these jobs, and each recipe links to the frontend references for the rules behind its steps.

---

## 2. HOW IT WORKS

### Core Behavior

Each recipe assembles copy-ready steps for one job. The page recipe names the thin page file, the route map row, the screen owner, the phone audit row, the message file and the four states every page owes its user. The module recipe names the module folder, the index border, the layer row, the route mapping, the message file and the test folder. The messages recipe names the English message file, the dotted key shape, the translation helpers, the server lines and the word and pack checks. The state recipe names the exported state record, the factory, the cleanup on sign-out, the session permission check and the test pattern with fakes. The test recipe covers Vitest and Playwright tests with projects, fakes, helpers and the phone audit. The UI part recipe covers a shared Svelte part with the two-module rule and typed props. The token and right-to-left recipe covers a design token or a right-to-left style change with the checks that prove it.

### Quality Gates

Every recipe carries source tags, and the citation checker fails when a recipe file holds no tag or a tag names a missing file. A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the seven recipes exist and that the FRONTEND_RECIPE intent row names them.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/frontend/add-a-page.md`](../../references/recipes/frontend/add-a-page.md) | Shared | Steps for a new page with its route map and screen owner rows |
| [`references/recipes/frontend/add-a-module.md`](../../references/recipes/frontend/add-a-module.md) | Shared | Steps for a new frontend module and its border |
| [`references/recipes/frontend/add-messages.md`](../../references/recipes/frontend/add-messages.md) | Shared | Steps for new frontend text and its message keys |
| [`references/recipes/frontend/add-state.md`](../../references/recipes/frontend/add-state.md) | Shared | Steps for new frontend state with its factory and cleanup |
| [`references/recipes/frontend/add-test.md`](../../references/recipes/frontend/add-test.md) | Test | Steps for a Vitest or Playwright test with its project |
| [`references/recipes/frontend/add-ui-part.md`](../../references/recipes/frontend/add-ui-part.md) | Shared | Steps for a shared UI part with typed props |
| [`references/recipes/frontend/change-token-or-rtl.md`](../../references/recipes/frontend/change-token-or-rtl.md) | Shared | Steps for a token or right-to-left style change |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FRONTEND_RECIPE intent row that loads the frontend references with the seven recipes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the seven recipes and the FRONTEND_RECIPE intent row |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/frontend-recipes.md`

Related references:
- [backend-recipes.md](backend-recipes.md) - The backend half of the recipe set
- [../references/frontend-references.md](../references/frontend-references.md) - The rules behind the recipe steps
