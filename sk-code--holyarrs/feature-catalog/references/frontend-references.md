---
title: "Frontend reference set"
description: "Seven reference files under references/frontend/ hold the frontend rules for architecture and modules, state and runes, routes and guards, messages, tokens with right-to-left and accessibility, testing, and traps after a release move."
trigger_phrases:
  - "Frontend reference set"
  - "holyarrs frontend references"
  - "FRONTEND intent resources"
version: 1.0.0.0
---

# Frontend reference set (FRONTEND intent)

## 1. OVERVIEW

Seven reference files under references/frontend/ hold the frontend rules for architecture and modules, state and runes, routes and guards, messages, tokens with right-to-left and accessibility, testing, and traps after a release move.

The FRONTEND intent loads all seven when a request names Svelte or frontend work, and the frontend recipes link back to them for the rules behind their steps.

---

## 2. HOW IT WORKS

### Core Behavior

The seven files split the frontend rules by topic. Architecture and modules holds the module folders and their borders. State and runes holds the exported state records and the runes rules. Routes and guards holds the route pages, the route map and the permission guards. Messages holds the English message files and the translation helpers. Tokens, right-to-left and accessibility holds the design tokens, the logical properties and the accessibility helpers. Testing and checks holds the web checks and the browser test rules. Traps and release moves holds the traps that appear after a move to a newer release.

### Quality Gates

Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end. The router loads these files for the FRONTEND intent and the FRONTEND_RECIPE intent.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the seven files exist and that the FRONTEND intent row names them, and [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md) runs the verification path they describe.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/frontend/architecture-and-modules.md`](../../references/frontend/architecture-and-modules.md) | Shared | Module folders and borders |
| [`references/frontend/state-and-runes.md`](../../references/frontend/state-and-runes.md) | Shared | State records and runes rules |
| [`references/frontend/routes-and-guards.md`](../../references/frontend/routes-and-guards.md) | Shared | Route pages, route map and guards |
| [`references/frontend/i18n-and-messages.md`](../../references/frontend/i18n-and-messages.md) | Shared | Message files and translation helpers |
| [`references/frontend/ui-tokens-rtl-a11y.md`](../../references/frontend/ui-tokens-rtl-a11y.md) | Shared | Tokens, right-to-left and accessibility |
| [`references/frontend/testing-and-checks.md`](../../references/frontend/testing-and-checks.md) | Shared | Web checks and browser test rules |
| [`references/frontend/traps-and-release-moves.md`](../../references/frontend/traps-and-release-moves.md) | Shared | Traps after a release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FRONTEND intent row that loads the seven files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the seven files exist and the FRONTEND intent row names them |
| [`../../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 runs the verification path the testing reference describes |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Reference Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `references/frontend-references.md`

Related references:
- [backend-references.md](backend-references.md) - The backend half of the reference library
- [build-test-references.md](build-test-references.md) - The build and test rules every change runs
