---
title: "Copy-ready templates"
description: "Seven copy-ready shapes cover a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan, and a Playwright project row."
trigger_phrases:
  - "Copy-ready templates"
  - "holyarrs copy-ready templates"
  - "TEMPLATE intent resources"
version: 1.0.0.0
---

# Copy-ready templates (TEMPLATE intent)

## 1. OVERVIEW

Seven copy-ready shapes cover a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan, and a Playwright project row.

The TEMPLATE intent loads the five markdown shapes when a request names a template, a copy-ready shape or a snippet. The SQL and TypeScript shapes are not routable, because the guard loads markdown only, and the checklists that use them name them.

---

## 2. HOW IT WORKS

### Core Behavior

Each shape is a file a builder copies and fills. The route handler shape covers string literal registration, the permission and scope rows in a new scopes file, the fork part owner, the plugin list, the AI key group and the generated files. The store function shape covers the connection pattern, the querier, the select, get, insert and update calls, the write transaction and the table owner row. The migration shape covers one fork migration file with its number rule and never stands in the upstream folders. The module test shape covers a Go test beside its module file with a temp database, seeding, a test server and an optional scope gate. The frontend route page shape covers the thin page, the redirecting load, the module import, the message keys, the permission check, the route row and the screen owner. The frontend test plan shape covers the unit test, the browser spec, the explicit project, the phone audit row, the accessibility helpers, the themes, the directions and the commands. The Playwright project shape covers one project row for the main config, with the build that runs first.

### Quality Gates

The example names in the shapes are made up, so a copied shape never carries real data into the repository. The citation checker fails on banned words and em dashes in the markdown shapes and on broken source tags.

Try it: [HR-009](../../manual-testing-playbook/assets/template-coverage.md) proves all seven shapes exist, that the TEMPLATE intent row names the five markdown ones, and that the checklists name the SQL and TypeScript shapes.

---

## 3. SOURCE FILES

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
| [`../../manual-testing-playbook/assets/template-coverage.md`](../../manual-testing-playbook/assets/template-coverage.md) | Manual playbook | Scenario HR-009 proves the seven shapes and the TEMPLATE intent row |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Fails on banned words and em dashes in the asset docs and on broken source tags |

---

## 4. SOURCE METADATA

- Group: Templates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `templates/copy-ready-templates.md`

Related references:
- [../checks/checklists.md](../checks/checklists.md) - The tick lists that name the SQL and TypeScript shapes
- [../recipes/backend-recipes.md](../recipes/backend-recipes.md) - The recipes that fill the backend shapes
