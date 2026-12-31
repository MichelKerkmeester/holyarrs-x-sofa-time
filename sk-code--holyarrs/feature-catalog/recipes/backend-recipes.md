---
title: "Backend change recipes"
description: "Six copy-ready recipes cover one backend job each: a table with its migration, a route with its permission, a job kind, an event, an outbound call, and a Kid check."
trigger_phrases:
  - "Backend change recipes"
  - "holyarrs backend recipes"
  - "BACKEND_RECIPE intent resources"
version: 1.0.0.0
---

# Backend change recipes (BACKEND_RECIPE intent)

## 1. OVERVIEW

Six copy-ready recipes cover one backend job each: a table with its migration, a route with its permission, a job kind, an event, an outbound call, and a Kid check.

The BACKEND_RECIPE intent loads the eight backend references with all six recipes when a request names one of these jobs, and each recipe links to the backend references for the rules behind its steps.

---

## 2. HOW IT WORKS

### Core Behavior

Each recipe assembles copy-ready steps and code for one job, with a worked example that uses made-up names. The table and migration recipe covers the fork migration file, the table owner row, the store file, the person cleanup and the snapshot checks. The route and permission recipe covers registration, the permission and scope rows in a new scopes file, the part owner, the plugin list, the AI key group, the Kid rule and the generated files. The job kind recipe covers the kind string, the handler, the pool row, the part owner and the optional schedule. The event recipe covers the kind string, the event fields, the best-effort write, the hooks and the visible summary words. The outbound call recipe covers the target, the breaker, the attempt context, the outcome and the dial policy. The Kid check recipe covers the Kid limit helper, the view helpers and how a route filters its own rows.

### Quality Gates

Every recipe carries source tags that name the repository file and the lines each step comes from, and the citation checker fails when a recipe file holds no tag or a tag names a missing file. A recipe intent weighs more than a reference intent, so a request that names the job selects the recipe intent, which loads the references with the recipes.

Try it: [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) proves the six recipes exist, that the BACKEND_RECIPE intent row names them, and that each recipe names the key term of its job.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/add-a-table-and-migration.md`](../../references/recipes/add-a-table-and-migration.md) | Shared | Steps for a new fork table and its migration |
| [`references/recipes/add-a-route-and-permission.md`](../../references/recipes/add-a-route-and-permission.md) | Shared | Steps for a new route with its permission and scope rows |
| [`references/recipes/add-a-job-kind.md`](../../references/recipes/add-a-job-kind.md) | Shared | Steps for a new job kind with its pool row |
| [`references/recipes/add-an-event.md`](../../references/recipes/add-an-event.md) | Shared | Steps for a new history event with its best-effort write |
| [`references/recipes/add-an-outbound-call.md`](../../references/recipes/add-an-outbound-call.md) | Shared | Steps for a call to an outside service with its breaker |
| [`references/recipes/add-a-kid-check.md`](../../references/recipes/add-a-kid-check.md) | Shared | Steps for a Kid age-rating check |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BACKEND_RECIPE intent row that loads the backend references with the six recipes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 proves the six recipes, the intent row and the key term of each job |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every recipe file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/backend-recipes.md`

Related references:
- [frontend-recipes.md](frontend-recipes.md) - The frontend half of the recipe set
- [../references/backend-references.md](../references/backend-references.md) - The rules behind the recipe steps
