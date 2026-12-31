---
title: "Intent routing and resource selection"
description: "ROUTER.md maps each request intent to the skill-local files it loads, scores the intent keywords, and answers UNKNOWN_FALLBACK with a checklist when no intent matches."
trigger_phrases:
  - "Intent routing and resource selection"
  - "holyarrs skill intent routing"
  - "ROUTER.md resource map"
version: 1.0.0.0
---

# Intent routing and resource selection (ROUTER.md)

## 1. OVERVIEW

ROUTER.md maps each request intent to the skill-local files it loads, scores the intent keywords, and answers UNKNOWN_FALLBACK with a checklist when no intent matches.

The router is the only routing map of this skill. SKILL.md keeps the short routing prose and points here, and every path in the map stays inside the skill folder.

---

## 2. HOW IT WORKS

### Core Behavior

ROUTER.md holds the intent model in prose and one machine-readable projection under the MACHINE ROUTER heading. INTENT_SIGNALS gives every intent a weight and its keywords. Recipe intents weigh 3 and reference intents weigh 1, so a request that names one job selects the recipe. INTENT_ORDER breaks ties, with the specific intents first. RESOURCE_MAP lists the files each intent loads, and no resource loads before an intent selects it. The general intents load the contract through ROOT_RESOURCES, which names SKILL.md.

### Quality Gates

The pseudocode guards every load. The guard resolves each path inside the skill root and refuses anything that is not markdown, so the SQL and TypeScript templates are not routable and the checklist that uses them names them. A request that fires no intent returns UNKNOWN_FALLBACK with its three-point checklist, never a silent default and never an empty result. The inventory comes from the markdown files under the skill root.

Try it: [MU-001](../../manual-testing-playbook/surface/routing-map.md) proves the routing map and its guarded pseudocode exist. [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md), [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) and [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) try the intent rows for frontend, backend, build and repin requests.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`ROUTER.md`](../../ROUTER.md) | Shared | Intent model, INTENT_SIGNALS, RESOURCE_MAP, INTENT_ORDER and the guarded machine router |
| [`SKILL.md`](../../SKILL.md) | Shared | Contract that every general intent loads through ROOT_RESOURCES |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | Advisor identity, surface markers and intent signals |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/surface/routing-map.md`](../../manual-testing-playbook/surface/routing-map.md) | Manual playbook | Scenario MU-001 proves the routing map and its guarded pseudocode exist |
| [`../../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 tries the FRONTEND and FRONTEND_RECIPE intent rows |
| [`../../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 tries the BACKEND and BACKEND_RECIPE intent rows |
| [`../../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 tries the BUILD_TEST and REPIN intent rows |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

---

## 4. SOURCE METADATA

- Group: Routing
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `routing/intent-routing.md`

Related references:
- [surface-detection.md](surface-detection.md) - The probe that decides whether the HOLYARRS surface matches at all
- [file-label-probe.md](file-label-probe.md) - The probe that guards the labels of named files
