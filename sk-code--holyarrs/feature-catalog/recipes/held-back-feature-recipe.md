---
title: "Held-back feature recipe"
description: "The held-back feature recipe gives copy-ready steps for a feature that ships switched off: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default behavior, and the default-off test."
trigger_phrases:
  - "Held-back feature recipe"
  - "holyarrs held back feature recipe"
  - "HELD_FEATURE intent resource"
version: 1.0.0.0
---

# Held-back feature recipe (add-a-held-back-feature.md)

## 1. OVERVIEW

The held-back feature recipe gives copy-ready steps for a feature that ships switched off: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default behavior, and the default-off test.

The HELD_FEATURE intent loads this one recipe when a request names a held-back feature, a feature switch or a feature flag.

---

## 2. HOW IT WORKS

### Core Behavior

A held-back feature is off by default, on the server and in the web app. The recipe adds the switch constant to the switch block, adds the name to the registry list so the web app is told the feature is off, and shows how the flags environment variable lists the features that are on. It then covers the off-by-default route and page behavior and ends with the default-off test that proves the feature stays off until the switch names it.

### Quality Gates

The recipe carries source tags, and the citation checker fails when the file holds no tag or a tag names a missing file. A new switch needs both its constant and its name in the registry list, because without the name the web app is never told that the feature is off.

Try it: [HR-007](../../manual-testing-playbook/recipes/held-back-feature.md) proves the recipe exists, that the HELD_FEATURE intent row names it, and that it names the switch constant, the flags check and the default-off test.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-held-back-feature.md`](../../references/recipes/add-a-held-back-feature.md) | Shared | Copy-ready steps for a feature that ships switched off |
| [`ROUTER.md`](../../ROUTER.md) | Shared | HELD_FEATURE intent row that loads the recipe |
| `app/backend/internal/core/startup/held_features.go` | Handler | Switch block and registry list the recipe edits |
| `app/backend/internal/core/startup/feature.go` | Handler | Flags check and the off list the recipe describes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/recipes/held-back-feature.md`](../../manual-testing-playbook/recipes/held-back-feature.md) | Manual playbook | Scenario HR-007 proves the recipe, the intent row and its key terms |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/held-back-feature-recipe.md`

Related references:
- [release-move-recipe.md](release-move-recipe.md) - The other single-job recipe at the top level
- [../references/backend-references.md](../references/backend-references.md) - The backend rules behind the switch steps
