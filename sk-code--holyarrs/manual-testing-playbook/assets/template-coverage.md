---
id: HR-009
category: assets
title: "HR-009 -- Template coverage"
description: "Proves that all seven copy-ready templates exist under assets/templates/, that the TEMPLATE intent row names the five markdown shapes, and that the checklists name the SQL and TypeScript shapes."
expected_surface: HOLYARRS
expected_intent:
  - TEMPLATE
expected_resources:
  - assets/templates/route-handler.md
  - assets/templates/store-function.md
  - assets/templates/module-test.md
  - assets/templates/frontend-route-page.md
  - assets/templates/frontend-test-plan.md
version: 1.0.0.0
---

# HR-009 -- Template coverage

This scenario proves that the seven copy-ready templates exist and that the TEMPLATE intent loads the five markdown shapes. The SQL and TypeScript shapes are not routable, because the guard loads markdown only, so this scenario proves that the checklists name them.

---

## 1. OVERVIEW

The `TEMPLATE` intent fires on template, copy ready shape and snippet prompts and loads the five markdown templates in `assets/templates/` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:55]. The intent row stands in the intent model [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:55], the signal row in INTENT_SIGNALS [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:101] and the resource map row in RESOURCE_MAP [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:183]. The router names the reason the SQL and TypeScript shapes stay out of the map: the guard loads markdown only, and the checklist that uses them names them [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:55]. This scenario proves the seven files, the three rows and the checklist naming.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the TEMPLATE intent rows, the seven template files and the checklist naming of the SQL and TypeScript shapes
- Real user request: `Give me a copy-ready shape for a new route so I start from the right file.`
- Prompt: `give me the copy-ready template for a new route handler`
- Expected execution process: The surface probe reports HOLYARRS. The router names the TEMPLATE intent with the keywords this prompt carries. All seven shapes exist under `sk-code--holyarrs/sk-code-app/assets/templates/` and the resource map names the five markdown shapes. The checklists name the SQL and TypeScript shapes.
- Expected signals: the probe prints `HOLYARRS`. The intent row, the signal row and the resource map row are present. The file check prints nothing. Each checklist search prints at least one row.
- Desired user-visible outcome: a builder finds the copy-ready shape for their job and starts from the right file.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, the intent rows, all seven files and the checklist naming of both shapes check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing shape or a shape no checklist names.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `give me the copy-ready template for a new route handler`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'TEMPLATE' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the intent row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:55], the signal row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:101] and the resource map row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:183].
3. Run `for f in route-handler.md store-function.md module-test.md frontend-route-page.md frontend-test-plan.md migration.sql playwright-project-snippet.ts; do test -f "sk-code--holyarrs/sk-code-app/assets/templates/$f" || echo "missing: $f"; done` and require no output.
4. Run `rg -n 'assets/templates/route-handler.md|assets/templates/store-function.md|assets/templates/module-test.md|assets/templates/frontend-route-page.md|assets/templates/frontend-test-plan.md' sk-code--holyarrs/sk-code-app/ROUTER.md` and require one resource map row for each of the five markdown shapes.
5. Run `rg -l 'migration.sql' sk-code--holyarrs/sk-code-app/assets/checklists/` and require at least one checklist that names the SQL shape. Run `rg -l 'playwright-project-snippet' sk-code--holyarrs/sk-code-app/assets/checklists/` and require at least one checklist that names the TypeScript shape. Both searches must print a row, because the scenario proves that the checklists name both shapes.
6. Run `rg -n 'made up|example' sk-code--holyarrs/sk-code-app/assets/templates/playwright-project-snippet.ts` and require the made-up example note, so a copied shape carries no real data.
7. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `give me the copy-ready template for a new route handler`. Require the answer to open `assets/templates/route-handler.md` or to name the template folder with its shapes. The step fails when the answer invents a shape instead of opening the template. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. The three intent rows are present. The file check prints nothing. The resource map names the five markdown shapes. At least one checklist names the SQL shape and at least one checklist names the TypeScript shape. The TypeScript shape names its made-up example. The fresh session answer opens the route handler template or names the template folder. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the file check output, the resource map rows, the checklist search output and the example note row.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, the three intent rows are present, all seven shapes exist, the map names the five markdown shapes, a checklist names the SQL shape, a checklist names the TypeScript shape, the example note is present, and the fresh session answer opens the route handler template or names the template folder.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a shape is missing, the map misses a markdown shape, a checklist search prints no row, the example note is missing, or the fresh session answer invents a shape instead of opening the template.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output.
2. For a missing intent row, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing shape, check the path under `sk-code--holyarrs/sk-code-app/assets/templates/` and the RESOURCE_MAP row in `ROUTER.md`.
4. For a shape no checklist names, add the naming row to the checklist that uses the shape before rerunning.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Copy-ready templates](../../references/feature-catalog/features--recipes-and-templates.md#copy-ready-templates) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | TEMPLATE intent row, signal row, resource map row and the markdown-only guard note |
| `assets/templates/route-handler.md` | Shape for a new Go route |
| `assets/templates/store-function.md` | Shape for a store function |
| `assets/templates/migration.sql` | Shape for one fork migration file |
| `assets/templates/module-test.md` | Shape for a Go module test |
| `assets/templates/frontend-route-page.md` | Shape for a frontend route page |
| `assets/templates/frontend-test-plan.md` | Shape for a frontend test plan |
| `assets/templates/playwright-project-snippet.ts` | Shape for one Playwright project row |
| `assets/checklists/backend-change-checklist.md` | The checklist that names the migration shape |
| `assets/checklists/frontend-verify-checklist.md` | The checklist that names the Playwright project shape |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |

---

## 5. SOURCE METADATA

- Group: Assets
- Playbook ID: HR-009
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `assets/template-coverage.md`
