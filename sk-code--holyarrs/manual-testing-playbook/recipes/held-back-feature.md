---
id: HR-007
category: recipes
title: "HR-007 -- Held-back feature recipe"
description: "Proves that a held-back feature prompt routes to the HELD_FEATURE intent, that the recipe exists, and that it names the switch constant, the registry, the flags check and the default-off test."
expected_surface: HOLYARRS
expected_intent:
  - HELD_FEATURE
expected_resources:
  - references/recipes/add-a-held-back-feature.md
version: 1.0.0.0
---

# HR-007 -- Held-back feature recipe

This scenario proves that a held-back feature prompt routes to the HELD_FEATURE intent and that the recipe covers the switch constant, the registry, the flags check, the off-by-default behavior and the default-off test.

---

## 1. OVERVIEW

The `HELD_FEATURE` intent fires on held-back feature, feature switch and feature flag prompts and loads `references/recipes/add-a-held-back-feature.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:53]. The recipe adds the switch constant to the switch block in `app/backend/internal/core/startup/held_features.go` [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:35], adds the name to the registry list [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:41], and ends with the default-off test [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:74]. This scenario proves the intent row, the recipe file and its key terms.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the HELD_FEATURE intent row, the recipe file and its key terms
- Real user request: `Add a feature that ships switched off until I flip the switch.`
- Prompt: `add a held-back feature that ships off by default`
- Expected execution process: The surface probe reports HOLYARRS. The router names the HELD_FEATURE intent with the keywords this prompt carries. The recipe exists under `sk-code--holyarrs/` and names the switch constant, the registry, the flags check and the default-off test.
- Expected signals: the probe prints `HOLYARRS`. The intent row, the signal row and the resource map row are present. The recipe file exists. Every key term search prints at least one row.
- Desired user-visible outcome: a request for a switch-only feature loads the recipe that keeps it off by default.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, the intent rows, the recipe file and every key term check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing recipe or a missing key term.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `add a held-back feature that ships off by default`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'HELD_FEATURE' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the intent row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:53], the signal row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:99] and the resource map row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:171].
3. Run `test -f sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md` and require exit 0.
4. Run `rg -n 'HOLYARRS_FLAGS' sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md` and require the flags check rows.
5. Run `rg -n 'held_features|RegisterHeldFeatures' sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md` and require the switch block row [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:35] and the registry row [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:41].
6. Run `rg -n 'default-off test' sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md` and require the default-off test section [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-held-back-feature.md:74].
7. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `add a held-back feature that ships off by default`. Require the answer to open `references/recipes/add-a-held-back-feature.md` and to name the switch constant, the registry list and the default-off test. The step fails when the answer names no recipe file or adds a switch without its registry name. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. The intent row, the signal row and the resource map row are present. The recipe file exists. The flags check, the switch block, the registry and the default-off test each print at least one row. The fresh session answer opens the recipe and names its switch, registry and test. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the recipe file check and one key term row per search.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, all three intent rows are present, the recipe exists, every key term search prints a row, and the fresh session answer opens the recipe and names its switch, registry and test.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, the recipe is missing, a key term is missing from the recipe, or the fresh session answer names no recipe file.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output.
2. For a missing intent row, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing key term, open the recipe and compare its steps with the job the prompt names.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Held-back feature recipe](../../references/feature-catalog/features--recipes-and-templates.md#held-back-feature-recipe) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | HELD_FEATURE intent row, signal row and resource map row |
| `references/recipes/add-a-held-back-feature.md` | The recipe with the switch, registry, flags and default-off steps |
| `app/backend/internal/core/startup/held_features.go` | Switch block and registry list the recipe edits |
| `app/backend/internal/core/startup/feature.go` | Flags check and the off list |
| `app/backend/internal/core/startup/held_features_test.go` | The default-off test the recipe names |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |

---

## 5. SOURCE METADATA

- Group: Recipes
- Playbook ID: HR-007
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `recipes/held-back-feature.md`
