---
id: HR-003
category: backend
title: "HR-003 -- Backend change recipes"
description: "Proves that the backend change checklist and the six backend recipes cover table and migration, route and permission, job kind, event write, outbound call and Kid check."
expected_surface: HOLYARRS
expected_intent:
  - BACKEND_RECIPE
expected_resources:
  - references/backend-modules-and-borders.md
  - references/backend-store-sql-and-transactions.md
  - references/backend-migrations-and-snapshots.md
  - references/backend-routes-permissions-scopes.md
  - references/backend-jobs-and-events.md
  - references/backend-accounts-and-kids.md
  - references/backend-outbound.md
  - references/backend-tests-and-structure-checks.md
  - references/recipes/add-a-table-and-migration.md
  - references/recipes/add-a-route-and-permission.md
  - references/recipes/add-a-job-kind.md
  - references/recipes/add-an-event.md
  - references/recipes/add-an-outbound-call.md
  - references/recipes/add-a-kid-check.md
  - assets/checklists/backend-change-checklist.md
version: 1.2.0.0
---

# HR-003 -- Backend change recipes

This scenario proves that a backend change prompt routes to the backend references and recipes, and that the recipes and the backend change checklist cover the six backend jobs: table and migration, route and permission, job kind, event write, outbound call and Kid check.

---

## 1. OVERVIEW

The `BACKEND` intent loads the eight backend reference files [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:44]. The `BACKEND_RECIPE` intent loads those eight references with the six backend recipes in `references/recipes/` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:49], so one request gets the rules and the recipe. Each recipe covers one job with copy-ready steps. The backend change checklist collects the rules a builder ticks during a backend change. This scenario proves the routing rows, the recipe files, their key terms and the checklist.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the BACKEND and BACKEND_RECIPE intent rows, the six recipe files with their key terms and the backend change checklist
- Real user request: `Add a route with its permission to the HolyArrs backend.`
- Prompt: `add a route with its permission to the HolyArrs backend`
- Expected execution process: The surface probe reports HOLYARRS. The router selects the BACKEND_RECIPE intent with the keywords this prompt carries, and that intent loads the backend references and the recipes. The BACKEND and BACKEND_RECIPE rows stand in the intent model. Every expected resource exists under `sk-code--holyarrs/`. Each recipe names the key term of its job. The checklist exists and names the route and person removal rules.
- Expected signals: the probe prints `HOLYARRS`. Both intent rows are present. The resource check prints nothing. Every key term search prints at least one row.
- Desired user-visible outcome: a backend request loads the backend rules and the recipes, and the builder can tick the checklist while working.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, the intent rows, every recipe, every key term and the checklist check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing recipe, a missing key term or a missing checklist.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `add a route with its permission to the HolyArrs backend`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'BACKEND' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `BACKEND` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:44] and the `BACKEND_RECIPE` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:49] in the intent model, their signal rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:90] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:95] and their resource map rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:115-124] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:137-152].
3. Run `for f in references/backend-modules-and-borders.md references/backend-store-sql-and-transactions.md references/backend-migrations-and-snapshots.md references/backend-routes-permissions-scopes.md references/backend-jobs-and-events.md references/backend-accounts-and-kids.md references/backend-outbound.md references/backend-tests-and-structure-checks.md references/recipes/add-a-table-and-migration.md references/recipes/add-a-route-and-permission.md references/recipes/add-a-job-kind.md references/recipes/add-an-event.md references/recipes/add-an-outbound-call.md references/recipes/add-a-kid-check.md assets/checklists/backend-change-checklist.md; do test -f "sk-code--holyarrs/$f" || echo "missing: $f"; done` and require no output. All eight backend references stand in the loop [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:115-124].
4. Prove the table and migration recipe: run `rg -n 'tableOwner|migrations/fork' sk-code--holyarrs/sk-code-app/references/recipes/add-a-table-and-migration.md` and require the `tableOwner` row rule [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-table-and-migration.md:121] and the fork migration folder rule [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-table-and-migration.md:68].
5. Prove the route and permission recipe: run `rg -n 'RoutePerms|ReadRoutes' sk-code--holyarrs/sk-code-app/references/recipes/add-a-route-and-permission.md` and require the permission rule [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-route-and-permission.md:78] and the scope rule [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-route-and-permission.md:84].
6. Prove the job kind recipe: run `rg -n 'kind string|pool row' sk-code--holyarrs/sk-code-app/references/recipes/add-a-job-kind.md` and require the kind string step [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-job-kind.md:35-37] and the pool row step [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-job-kind.md:67-69].
7. Prove the event recipe: run `rg -n 'best effort' sk-code--holyarrs/sk-code-app/references/recipes/add-an-event.md` and require the best-effort event write [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-an-event.md:68].
8. Prove the outbound call recipe: run `rg -n 'breaker' sk-code--holyarrs/sk-code-app/references/recipes/add-an-outbound-call.md` and require the breaker rule [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-an-outbound-call.md:49].
9. Prove the Kid check recipe: run `rg -n 'KidMax|KidGate' sk-code--holyarrs/sk-code-app/references/recipes/add-a-kid-check.md` and require the Kid limit helper [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-kid-check.md:39] and the KidGate rules [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-kid-check.md:62] [SOURCE: sk-code--holyarrs/sk-code-app/references/recipes/add-a-kid-check.md:74].
10. Prove the backend change checklist: run `test -f sk-code--holyarrs/sk-code-app/assets/checklists/backend-change-checklist.md` and require the file. Run `rg -n 'RoutePerms|store_delete_person' sk-code--holyarrs/sk-code-app/assets/checklists/backend-change-checklist.md` and require the route permission rule and the person removal rule it must name.
11. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `add a route with its permission to the HolyArrs backend`. Require the answer to open `references/recipes/add-a-route-and-permission.md` and to name the permission table `RoutePerms`, the read list `ReadRoutes` and the part owner rule for the new route. The step fails when the answer names no recipe file or no permission table. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. Both intent rows are present with the prompt keywords. Every expected resource exists. Each recipe names the key term of its job. The checklist exists and names the route permission and person removal rules. The fresh session answer opens the route recipe and names its permission tables. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the resource check output, one key term row per recipe and the checklist rows.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, both intent rows are present, every expected resource exists, every key term search prints a row, the checklist names its rules, and the fresh session answer opens the route recipe and names its permission tables.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a resource is missing, a key term is missing from its recipe, the checklist is missing, or the fresh session answer names no recipe file.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output [SOURCE: sk-code--holyarrs/graph-metadata.json:6-9].
2. For a missing intent row, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing key term, open the recipe and compare its steps with the job the prompt names.
4. For a missing checklist, restore the missing file under `sk-code--holyarrs/sk-code-app/assets/checklists/` from the repository history before rerunning this scenario.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Backend change recipes](../../references/feature-catalog/features--recipes-and-templates.md#backend-change-recipes) | Catalog feature this scenario tries |
| [Backend reference set](../../references/feature-catalog/features--routing-references-and-checks.md#backend-reference-set) | Catalog feature for the reference set this scenario proves |
| [Change checklists](../../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) | Catalog feature for the backend change checklist this scenario ticks |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | Intent model, `INTENT_SIGNALS` and `RESOURCE_MAP` rows for BACKEND and BACKEND_RECIPE |
| `graph-metadata.json` | `surface_detection` markers for the HOLYARRS label |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |
| `references/recipes/add-a-table-and-migration.md` | Expected resource: table and migration recipe |
| `references/recipes/add-a-route-and-permission.md` | Expected resource: route and permission recipe |
| `references/recipes/add-a-job-kind.md` | Expected resource: job kind recipe |
| `references/recipes/add-an-event.md` | Expected resource: event write recipe |
| `references/recipes/add-an-outbound-call.md` | Expected resource: outbound call recipe |
| `references/recipes/add-a-kid-check.md` | Expected resource: Kid check recipe |
| `assets/checklists/backend-change-checklist.md` | Expected resource: the backend change checklist |

---

## 5. SOURCE METADATA

- Group: Backend
- Playbook ID: HR-003
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `backend/backend-change-recipes.md`
