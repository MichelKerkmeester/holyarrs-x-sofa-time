---
title: "Strings recipe"
description: "The strings recipe gives copy-ready steps for a new visible string: the English message file, the helpers, the word checks, the server lines, and the language packs."
trigger_phrases:
  - "Strings recipe"
  - "holyarrs add strings recipe"
  - "STRINGS intent resource"
version: 1.0.0.0
---

# Strings recipe (add-strings.md)

## 1. OVERVIEW

The strings recipe gives copy-ready steps for a new visible string: the English message file, the helpers, the word checks, the server lines, and the language packs.

The STRINGS intent loads this one recipe when a request names strings, translation, a language pack or a server line.

---

## 2. HOW IT WORKS

### Core Behavior

The recipe puts new app text in the English message files and not in the page itself. It names the helpers a page uses to read its text, the word checks that guard the visible words, the server lines file that a new server line joins, and the language packs that carry the other languages. The steps run from the root of the repository and name the commands that prove the change.

### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. The word checks it names fail on a listed word, so a new string is proved before it ships.

Try it: [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) routes its second prompt to the STRINGS intent and proves the recipe exists with the intent row that names it.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-strings.md`](../../references/recipes/add-strings.md) | Shared | Copy-ready steps for a new visible string |
| [`ROUTER.md`](../../ROUTER.md) | Shared | STRINGS intent row that loads the recipe |
| [`references/frontend/i18n-and-messages.md`](../../references/frontend/i18n-and-messages.md) | Shared | Message file and helper rules behind the steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 proves the STRINGS intent row and the recipe file |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/strings-recipe.md`

Related references:
- [page-and-test-recipe.md](page-and-test-recipe.md) - The recipe that adds a page and its test
- [frontend-recipes.md](frontend-recipes.md) - The messages recipe for frontend text
