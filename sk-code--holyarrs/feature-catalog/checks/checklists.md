---
title: "Change checklists"
description: "Six short tick lists cover a backend change, a frontend change, frontend verify, build and test, a new feature, and a repin."
trigger_phrases:
  - "Change checklists"
  - "holyarrs change checklists"
  - "CHECKLIST intent resources"
version: 1.0.0.0
---

# Change checklists (CHECKLIST intent)

## 1. OVERVIEW

Six short tick lists cover a backend change, a frontend change, frontend verify, build and test, a new feature, and a repin.

The CHECKLIST intent loads all six when a request names a checklist, a tick list or a change check, and each list names the rules a builder ticks while working.

---

## 2. HOW IT WORKS

### Core Behavior

Each list is a short tick list for one kind of work. The backend change list covers the table and store, the route and permission, the part owner, the generated files, the words and the people checks. The frontend change list covers the thin page, the module import, the route map, the message files, the tokens, the logical properties and the design system sync rule. The frontend verify list covers the web checks, the explicit browser project, the phone audit, the accessibility helpers, the themes, the directions and the build path. The build and test list covers the make targets, the everyday checks, the structure tag, the word checks, the generated files and the build path. The new feature list covers the shared decisions, the fork migration series, the table owners, the route and screen rules and the skill contract check. The repin list covers the status, the clean tree, the conflict abort, the undo, the migration numbers, the generated files and the citation refresh.

### Quality Gates

Every list carries source tags, and the citation checker fails when a tag names a missing file or a line beyond the end. The lists name the SQL and TypeScript templates that the router cannot load, because the guard loads markdown only.

Try it: [HR-008](../../manual-testing-playbook/assets/checklist-coverage.md) proves all six lists exist and that the CHECKLIST intent row names them. [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md), [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md), [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) each tick one list inside its own flow.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`assets/checklists/backend-change-checklist.md`](../../assets/checklists/backend-change-checklist.md) | Shared | Tick list for a backend change |
| [`assets/checklists/frontend-change-checklist.md`](../../assets/checklists/frontend-change-checklist.md) | Shared | Tick list for a frontend change |
| [`assets/checklists/frontend-verify-checklist.md`](../../assets/checklists/frontend-verify-checklist.md) | Shared | Tick list for proving a frontend change |
| [`assets/checklists/build-test-checklist.md`](../../assets/checklists/build-test-checklist.md) | Shared | Tick list for build and test |
| [`assets/checklists/new-feature-checklist.md`](../../assets/checklists/new-feature-checklist.md) | Shared | Tick list for a new feature packet |
| [`assets/checklists/repin-checklist.md`](../../assets/checklists/repin-checklist.md) | Shared | Tick list for a release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | CHECKLIST intent row that loads the six lists |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/assets/checklist-coverage.md`](../../manual-testing-playbook/assets/checklist-coverage.md) | Manual playbook | Scenario HR-008 proves the six lists and the CHECKLIST intent row |
| [`../../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 ticks the frontend verify list |
| [`../../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 ticks the backend change list |
| [`../../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 ticks the build and test list |
| [`../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 ticks the repin list |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Fails on banned words and em dashes in the asset docs and on broken source tags |

---

## 4. SOURCE METADATA

- Group: Checks
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `checks/checklists.md`

Related references:
- [citation-checks.md](citation-checks.md) - The checker that guards the wording of the lists
- [../templates/copy-ready-templates.md](../templates/copy-ready-templates.md) - The copy-ready shapes the lists name
