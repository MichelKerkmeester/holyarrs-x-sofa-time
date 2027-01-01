---
title: "Feature Specification: Phase 7: frontend-recipes"
description: "Give the fork copy-ready frontend recipes for pages, modules, messages, state, tokens and right-to-left rules, shared parts and tests, with exact files, components and checks."
trigger_phrases:
  - "holyarrs frontend recipes"
  - "holyarrs add a page module messages"
  - "holyarrs svelte state and ui part recipe"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: frontend-recipes

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 7 of 10 |
| **Predecessor** | 006-backend-and-shared-recipes |
| **Successor** | 008-build-test-repin-recipes |
| **Handoff Criteria** | Every Verify line in tasks.md passes and each recipe names the module, `index.ts`, message file, shared part and test command it needs |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: This phase writes seven core frontend recipes under `sk-code--holyarrs/references/recipes/frontend` and edits the existing `sk-code--holyarrs/ROUTER.md`. It changes no file of HolyArrs and defines no table, route or screen.

**Dependencies**:
- `specs/001-holyarrs-code-skill/004-frontend-references` supplies the cited frontend rules the recipes link to.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` supplies the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/002-holyarrs-design-system` owns the design system folder at `design-system/` and its check command `node design-system/scripts/check.mjs`.
- `specs/context/decisions/review-notes.md` decides that the design system folder is inside the fork and that one screen or rule change updates both the design system folder and this skill.

**Deliverables**:
- 7 core frontend recipes under `sk-code--holyarrs/references/recipes/frontend`.
- Updated `sk-code--holyarrs/ROUTER.md` entries for the frontend recipes.
- `sk-code--holyarrs/changelog/v0.1.5.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The frontend references explain the layering, i18n, test and style rules but a builder still works out every new page, module, message file, state store, shared part and test by hand. A missed `index.ts` export, `structure-graph.ts` row, message key, phone audit entry or Playwright `testMatch` fails checks late.

### Purpose
Give a builder copy-ready frontend recipes with exact module folders, `index.ts` exports, message files, shared parts, state patterns, component names and test commands.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ test -d sk-code--holyarrs/references/recipes/frontend && echo present || echo missing
missing
$ find app/frontend/src/lib -maxdepth 2 -name index.ts | wc -l
22
$ ls app/frontend/src/lib/core/i18n/messages/en/*.json | wc -l
62
$ rg -l 'MAX_CORE_FILES' app/frontend/src/lib/core/structure.test.ts
app/frontend/src/lib/core/structure.test.ts
$ rg -l 'testMatch' app/tests/setups/phone-audit.config.ts
app/tests/setups/phone-audit.config.ts
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write recipes for adding a page, a module, messages, state, a token or right-to-left change, a shared UI part and a test.
- Name in the recipes the joint rule that a screen or shared rule change updates both `design-system/` and the code skill.
- Route the recipes from `ROUTER.md` and record them in `changelog/v0.1.5.0.md`.

### Out of Scope
- A recipe for a single planned feature - the feature specs hold that, and a copy would go out of date.
- Any edit to a file of HolyArrs - this phase writes skill docs only.
- Build, test and repin recipes - phase 008 owns them.
- Checklists, templates and the manual testing playbook - phase 009 owns them.
- The citation checker - phase 010 owns it.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Create | Thin page, route map, screen owner, phone audit and message recipe |
| `sk-code--holyarrs/references/recipes/frontend/add-a-module.md` | Create | Module folder, `index.ts`, `LAYER`, route map and message recipe |
| `sk-code--holyarrs/references/recipes/frontend/add-messages.md` | Create | English message key, `t`, `Words`, plurals, server lines and pack checks |
| `sk-code--holyarrs/references/recipes/frontend/add-state.md` | Create | Runes state record or factory, sign-out cleanup and Vitest recipe |
| `sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md` | Create | Token, logical property, `--dir`, RTL test and design system update recipe |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Create | Shared UI part, two-module rule, props, snippets and design system update recipe |
| `sk-code--holyarrs/references/recipes/frontend/add-test.md` | Create | Vitest, Playwright project, fakes, axe and phone audit recipe |
| `sk-code--holyarrs/ROUTER.md` | Modify | Add routes for the frontend recipes |
| `sk-code--holyarrs/changelog/v0.1.5.0.md` | Create | Changelog entry for this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `add-a-page.md` names `routes/<page>/+page.svelte`, `structure-graph.ts` `ROUTES`, `screenOwners` with `go test ./app/backend/internal/core/parts`, `phone-audit.spec.ts` pages or `notAudited`, the module `index.ts` and the module message file. | `rg -n 'index.ts|messages/en|playwright|structure-graph|phone-audit|core/parts' sk-code--holyarrs/references/recipes/frontend/add-a-page.md` prints matching lines |
| REQ-002 | `add-a-module.md` names `lib/<module>/index.ts`, a `LAYER` row, `routeModule` mapping, `messages/en/<module>.json` and `app/tests/<module>/`. | `rg -n 'index.ts|LAYER|routeModule|messages/en|app/tests' sk-code--holyarrs/references/recipes/frontend/add-a-module.md` prints matching lines |
| REQ-003 | `add-messages.md` names `messages/en/<module>.json`, `t`, `Words`, `tn`, `ltr`, `page-words.mjs`, `pack-lang.mjs`, `check-lang.mjs` and `server-words.mjs`. | `rg -n 'messages/en|Words|page-words.mjs|pack-lang.mjs|check-lang.mjs|server-words.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md` prints matching lines |
| REQ-004 | `add-state.md` names `$state`, a factory pattern, `onSignedOut`, `SvelteSet`, `session.can` and a Vitest node test with `vi.fn()`. | `rg -n '\$state|onSignedOut|SvelteSet|session.can|vi.fn' sk-code--holyarrs/references/recipes/frontend/add-state.md` prints matching lines |
| REQ-005 | `change-token-or-rtl.md` names `tokens.css`, `app.css`, logical properties, `--dir`, `:global([dir='rtl'])`, `noSidewaysScroll` and `node design-system/scripts/check.mjs`. | `rg -n 'tokens.css|logical|--dir|rtl|noSidewaysScroll|design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md` prints matching lines |
| REQ-006 | `add-ui-part.md` names `lib/ui` with the two-module rule, `ui-usage.test.ts`, `Button`, `Sheet`, typed props, `$props()`, snippets and `node design-system/scripts/check.mjs`. | `rg -n 'ui-usage|Button|Sheet|\$props|design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints matching lines |
| REQ-007 | `add-test.md` names `name.test.ts`, `app/tests/<module>/`, `testMatch`, `axe`, `noSidewaysScroll`, `phone-audit.spec.ts`, fakes and `test:e2e:phone-audit`. | `rg -n 'testMatch|axe|noSidewaysScroll|phone-audit|test:e2e:phone-audit' sk-code--holyarrs/references/recipes/frontend/add-test.md` prints matching lines |
| REQ-008 | The skill has no recipe for a single planned feature. This holds for this phase and for every later phase of every topic. A feature adds what it teaches to the general recipes and references, and no file is named `feature-NN`. | `test -z "$(find sk-code--holyarrs -name 'feature-*')" && echo ok` prints `ok` |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | The recipes tell a builder to update `design-system/` and the code skill together when a screen or shared rule changes. | `rg -n 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/*.md` prints matching lines in at least three recipes |
| REQ-010 | `ROUTER.md` maps page, module, message, state, token, UI part and test prompts to the recipes. | `rg -n 'add-a-page|add-a-module|add-messages|add-state|change-token-or-rtl|add-ui-part|add-test' sk-code--holyarrs/ROUTER.md` prints a line for each file |
| REQ-011 | The phase changelog records the frontend recipes. | `test -f sk-code--holyarrs/changelog/v0.1.5.0.md && echo present` prints `present` |
| REQ-012 | The private skill contract keeps its single-hyphen name and ROUTER link. | `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok` |
| REQ-013 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/frontend/*.md` prints no lines. |
| REQ-014 | The page recipe names what every new page owes its user: loading, empty and error states, a way to try again, and focus that returns after a sheet closes. | `rg -q 'loading' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -q 'focus' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: All 7 recipe files exist and each names the module, message file, shared part and test command it needs.
- **SC-003**: `rg -n 'index.ts|messages/en|playwright|structure-graph' .skilled/skills/local-sk-code--holyarrs/references/recipes/frontend/*.md` finds all four terms.
- **SC-004**: The private surface and file-label probes still detect HOLYARRS.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/004-frontend-references` | Recipes link to the cited frontend rules | Wait until phase 004 passes its tasks, then link to its files |
| Dependency | `specs/002-holyarrs-design-system` | The design system folder and check command come from topic 002 | Name `design-system/` and `node design-system/scripts/check.mjs` and do not create that folder here |
| Risk | A recipe copies a whole planned feature | Copies go stale as feature specs change | Keep to recurring tasks. Each feature phase adds what it teaches to the general recipes and references, never to a file of its own. |
| Risk | A recipe ignores the 41 code file cap in `lib/core` and the two-module rule for `lib/ui` | Structure tests fail | State both rules in the module and UI part recipes and include their check commands |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a new page need an entry in `notAudited` or in the phone audit `pages` list? The recipe tells the builder to pick one with a reason.
<!-- /ANCHOR:questions -->

---
