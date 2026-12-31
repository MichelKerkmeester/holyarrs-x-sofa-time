---
title: "Page and browser test recipe"
description: "The page and test recipe gives copy-ready steps for a new route page with its browser test: the thin page, the message file, the route map, the screen owner row, the Playwright project, the phone audit, and the accessibility checks."
trigger_phrases:
  - "Page and browser test recipe"
  - "holyarrs page and test recipe"
  - "PAGE_TEST intent resource"
version: 1.0.0.0
---

# Page and browser test recipe (add-a-page-and-test.md)

## 1. OVERVIEW

The page and test recipe gives copy-ready steps for a new route page with its browser test: the thin page, the message file, the route map, the screen owner row, the Playwright project, the phone audit, and the accessibility checks.

The PAGE_TEST intent loads this one recipe when a request names a browser test for a page or a phone audit.

---

## 2. HOW IT WORKS

### Core Behavior

The recipe walks one new page from the thin page file to its browser test. It names the module import, the message file, the route map row, the screen owner row, the Playwright project row, the phone audit coverage and the accessibility checks. A spec without a project entry is not picked up, so the project row is part of the steps and not an extra.

### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. The phone audit coverage test fails until the new page stands in the pages list or in the notAudited map with a reason.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the recipe exists with the PAGE_TEST intent row, and [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md) runs the phone audit and accessibility path it describes.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-page-and-test.md`](../../references/recipes/add-a-page-and-test.md) | Shared | Copy-ready steps for a new page with its browser test |
| [`ROUTER.md`](../../ROUTER.md) | Shared | PAGE_TEST intent row that loads the recipe |
| [`references/browser-tests.md`](../../references/browser-tests.md) | Shared | Browser test rules behind the steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the recipe file and the PAGE_TEST intent row |
| [`../../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 runs the phone audit coverage and the accessibility helpers |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/page-and-test-recipe.md`

Related references:
- [strings-recipe.md](strings-recipe.md) - The recipe for the text a new page shows
- [frontend-recipes.md](frontend-recipes.md) - The page recipe for the page itself
