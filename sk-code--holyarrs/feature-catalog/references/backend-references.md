---
title: "Backend reference set"
description: "Eight reference files hold the backend rules for modules and borders, store and SQL, migrations and snapshots, routes and scopes, jobs and events, accounts and Kids, outbound calls, and tests with structure checks."
trigger_phrases:
  - "Backend reference set"
  - "holyarrs backend references"
  - "BACKEND intent resources"
version: 1.0.0.0
---

# Backend reference set (BACKEND intent)

## 1. OVERVIEW

Eight reference files hold the backend rules for modules and borders, store and SQL, migrations and snapshots, routes and scopes, jobs and events, accounts and Kids, outbound calls, and tests with structure checks.

The BACKEND intent loads all eight when a request names backend work, and the backend recipes link back to them for the rules behind their steps.

---

## 2. HOW IT WORKS

### Core Behavior

The eight files split the backend rules by topic. Modules and borders says where a change belongs and how a module talks across its border. Store, SQL and transactions holds the data rules. Migrations and snapshots holds the numbered migration files and the snapshot checks. Routes, permissions and scopes holds the route registration, the permission rows and the scope files. Jobs and events holds the job kinds, the pools and the history events. Accounts and Kids holds the account rules and the Kid age-rating checks. Outbound holds the calls to outside services. Tests and structure checks holds the backend test rules and the structure check commands.

### Quality Gates

Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end. The router loads these files for the BACKEND intent and the BACKEND_RECIPE intent, so a frontend request never pulls backend rules.

Try it: [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) proves the eight files exist and that the BACKEND intent row names them.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/backend-modules-and-borders.md`](../../references/backend-modules-and-borders.md) | Shared | Module borders and where a change belongs |
| [`references/backend-store-sql-and-transactions.md`](../../references/backend-store-sql-and-transactions.md) | Shared | Store, SQL and transaction rules |
| [`references/backend-migrations-and-snapshots.md`](../../references/backend-migrations-and-snapshots.md) | Shared | Numbered migrations and snapshot checks |
| [`references/backend-routes-permissions-scopes.md`](../../references/backend-routes-permissions-scopes.md) | Shared | Routes, permissions and scope files |
| [`references/backend-jobs-and-events.md`](../../references/backend-jobs-and-events.md) | Shared | Job kinds, pools and history events |
| [`references/backend-accounts-and-kids.md`](../../references/backend-accounts-and-kids.md) | Shared | Account rules and Kid checks |
| [`references/backend-outbound.md`](../../references/backend-outbound.md) | Shared | Calls to outside services |
| [`references/backend-tests-and-structure-checks.md`](../../references/backend-tests-and-structure-checks.md) | Shared | Backend tests and structure checks |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BACKEND intent row that loads the eight files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 proves the eight files exist and the BACKEND intent row names them |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Reference Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `references/backend-references.md`

Related references:
- [frontend-references.md](frontend-references.md) - The frontend half of the reference library
- [build-test-references.md](build-test-references.md) - The build and test rules every change runs
