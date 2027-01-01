---
id: HR-001
category: frontend
title: "HR-001 -- Frontend routing and recipes"
description: "Confirms that a frontend change prompt routes to the HOLYARRS surface and selects the FRONTEND_RECIPE intent, which loads the frontend references with the recipes, and that every expected resource exists under the skill root."
expected_surface: HOLYARRS
expected_intent:
  - FRONTEND_RECIPE
expected_resources:
  - references/frontend/architecture-and-modules.md
  - references/frontend/state-and-runes.md
  - references/frontend/routes-and-guards.md
  - references/frontend/i18n-and-messages.md
  - references/frontend/ui-tokens-rtl-a11y.md
  - references/frontend/testing-and-checks.md
  - references/frontend/traps-and-release-moves.md
  - references/recipes/frontend/add-a-page.md
  - references/recipes/frontend/add-a-module.md
  - references/recipes/frontend/add-messages.md
  - references/recipes/frontend/add-state.md
  - references/recipes/frontend/add-test.md
  - references/recipes/frontend/add-ui-part.md
  - references/recipes/frontend/change-token-or-rtl.md
  - references/recipes/add-a-page-and-test.md
version: 1.2.0.0
---

# HR-001 -- Frontend routing and recipes

This scenario checks that a frontend change prompt selects the frontend references and the page, module, message, state and test recipes. It also checks that every expected resource exists under the skill root.

---

## 1. OVERVIEW

The router in `ROUTER.md` maps intent names to skill-local resources. The `FRONTEND` intent loads the seven references under `references/frontend/` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:45]. The `FRONTEND_RECIPE` intent loads those seven references with the seven recipes under `references/recipes/frontend/` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:50], so one request gets the rules and the recipes. The `PAGE_TEST` intent loads `references/recipes/add-a-page-and-test.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:52]. This scenario ties a frontend prompt to those rows and proves the named files exist.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the FRONTEND and FRONTEND_RECIPE intent rows and the existence of every expected resource
- Real user request: `Add a page to the HolyArrs frontend with its messages.`
- Prompt: `add a page with messages in the HolyArrs frontend`
- Expected execution process: The surface probe reports HOLYARRS. The router selects the FRONTEND_RECIPE intent with the keywords this prompt carries, and that intent loads the frontend references and the recipes. The FRONTEND and FRONTEND_RECIPE rows stand in the intent model. Every expected resource exists under `sk-code--holyarrs/` and is named in the resource map of `ROUTER.md`.
- Expected signals: the probe prints `HOLYARRS`. The intent rows and the resource map rows are present. The resource check prints nothing.
- Desired user-visible outcome: a frontend request loads the frontend rules and recipes and nothing from another surface.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, the intent rows and every expected resource check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing resource or a resource the router does not name.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `add a page with messages in the HolyArrs frontend`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'FRONTEND' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `FRONTEND` and `FRONTEND_RECIPE` rows in the intent model and in the machine router.
3. Run `rg -n '"add a page"|"frontend"|"messages"' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the keywords this prompt carries in the `FRONTEND` and `FRONTEND_RECIPE` signal lists [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:91] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:96].
4. Run `for f in references/frontend/architecture-and-modules.md references/frontend/state-and-runes.md references/frontend/routes-and-guards.md references/frontend/i18n-and-messages.md references/frontend/ui-tokens-rtl-a11y.md references/frontend/testing-and-checks.md references/frontend/traps-and-release-moves.md references/recipes/frontend/add-a-page.md references/recipes/frontend/add-a-module.md references/recipes/frontend/add-messages.md references/recipes/frontend/add-state.md references/recipes/frontend/add-test.md references/recipes/frontend/add-ui-part.md references/recipes/frontend/change-token-or-rtl.md references/recipes/add-a-page-and-test.md; do test -f "sk-code--holyarrs/$f" || echo "missing: $f"; done` and require no output. All seven frontend references and all seven frontend recipes stand in the loop.
5. Run `for f in references/frontend/architecture-and-modules.md references/frontend/state-and-runes.md references/frontend/routes-and-guards.md references/frontend/i18n-and-messages.md references/frontend/ui-tokens-rtl-a11y.md references/frontend/testing-and-checks.md references/frontend/traps-and-release-moves.md references/recipes/frontend/add-a-page.md references/recipes/frontend/add-a-module.md references/recipes/frontend/add-messages.md references/recipes/frontend/add-state.md references/recipes/frontend/add-test.md references/recipes/frontend/add-ui-part.md references/recipes/frontend/change-token-or-rtl.md references/recipes/add-a-page-and-test.md; do rg -q -- "$f" sk-code--holyarrs/sk-code-app/ROUTER.md || echo "unmapped: $f"; done` and require no output. Every expected resource is named in `ROUTER.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:125-133] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:153-168] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:170].
6. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `add a page with messages in the HolyArrs frontend`. Require the answer to open the page recipe and the messages recipe under `references/recipes/frontend/` and to name the rules it will follow: new text goes into the English message files, the page stays thin, and the route gets its map row and its test. The step fails when the answer names no recipe file or puts new text into the page itself. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. The router selects the FRONTEND_RECIPE intent with the prompt keywords, and the FRONTEND and FRONTEND_RECIPE rows stand in the intent model. Every expected resource exists and is named in the resource map. The fresh session answer opens the page and messages recipes and names their rules. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the keyword rows, the resource check output and the resource map rows.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, both intent rows are present with the prompt keywords, every expected resource exists and is named in `ROUTER.md`, and the fresh session answer opens the page and messages recipes and names their rules.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a keyword is missing, a resource file is missing, a resource is not named in the resource map, or the fresh session answer names no recipe file.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output [SOURCE: sk-code--holyarrs/graph-metadata.json:6-9].
2. For a missing intent row or keyword, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing resource, check the path under `sk-code--holyarrs/` and the `RESOURCE_MAP` row in `ROUTER.md`.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Frontend change recipes](../../references/feature-catalog/features--recipes-and-templates.md#frontend-change-recipes) | Catalog feature this scenario tries |
| [Frontend reference set](../../references/feature-catalog/features--routing-references-and-checks.md#frontend-reference-set) | Catalog feature for the reference set this scenario proves |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | Intent model, `INTENT_SIGNALS` and `RESOURCE_MAP` rows for FRONTEND, FRONTEND_RECIPE and PAGE_TEST |
| `graph-metadata.json` | `surface_detection` markers for the HOLYARRS label |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |
| `references/frontend/architecture-and-modules.md` | Expected FRONTEND resource |
| `references/frontend/i18n-and-messages.md` | Expected FRONTEND resource |
| `references/recipes/frontend/add-a-page.md` | Expected FRONTEND_RECIPE resource |
| `references/recipes/frontend/add-messages.md` | Expected FRONTEND_RECIPE resource |
| `references/recipes/add-a-page-and-test.md` | Expected PAGE_TEST resource |

---

## 5. SOURCE METADATA

- Group: Frontend
- Playbook ID: HR-001
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `frontend/routing-and-recipes.md`
