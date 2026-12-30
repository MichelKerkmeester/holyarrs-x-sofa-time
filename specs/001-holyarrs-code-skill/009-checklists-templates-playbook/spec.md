---
title: "Feature Specification: Phase 9: checklists-templates-playbook"
description: "Add six short checklists, seven small templates, six manual playbook scenarios and their index updates so a builder can follow and verify HolyArrs changes."
trigger_phrases:
  - "checklists templates playbook"
  - "phase 9 checklists templates playbook"
  - "holyarrs change checklist"
  - "holyarrs manual testing playbook"
  - "holyarrs change templates"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: checklists-templates-playbook

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 9 of 10 |
| **Predecessor** | 008-build-test-repin-recipes |
| **Successor** | 010-citation-checker-and-final-pass |
| **Handoff Criteria** | All six checklists, seven templates and six playbook scenarios exist, the playbook index links them, `ROUTER.md` and `SKILL.md` name them, the skill contract keeps its single-hyphen name, and the private surface probes still detect HOLYARRS. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Write the checklists and templates under `fork/sk-code--holyarrs/assets/`, write the manual playbook scenarios under `fork/sk-code--holyarrs/manual-testing-playbook/`, update its index, `ROUTER.md`, `SKILL.md` and add `changelog/v0.1.7.0.md`. No app code, table, route, test or upstream file changes.

**Dependencies**:
- `specs/001-holyarrs-code-skill/006-backend-and-shared-recipes`, `specs/001-holyarrs-code-skill/007-frontend-recipes` and `specs/001-holyarrs-code-skill/008-build-test-repin-recipes` for the recipes and `ROUTER.md` rows that the checklists and scenarios point to.
- `specs/001-holyarrs-code-skill/005-build-test-repin-references` and `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the cited rules, the playbook index and the skill scaffold.
- `specs/002-holyarrs-design-system` for the design system folder `design-system/` and its `node design-system/scripts/check.mjs` check named by the sync rule.
- `specs/006-f01-watched-history` for the fork migration series that owns `migrations/fork/` and the bookkeeping table. The migration template points to that feature and defines no table of its own.
- Read-only HolyArrs source at release 1.4.26.
- The private skill probes.

**Deliverables**:
- Six checklists under `assets/checklists/`.
- Seven templates under `assets/templates/`.
- Six playbook scenarios in `manual-testing-playbook/frontend/`, `manual-testing-playbook/backend/` and `manual-testing-playbook/build-test-repin/`.
- Updated `manual-testing-playbook/manual-testing-playbook.md`, `ROUTER.md`, `SKILL.md` and `changelog/v0.1.7.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The references and recipes give detailed rules but a builder has no short checklist to tick during a change, no tiny template to copy and no manual playbook to prove the skill and the fork checks by hand. Backend, frontend and build changes can therefore skip a required owner, permission, message or snapshot step.

### Purpose
Give a builder six short checklists, seven copy-ready templates and six manual playbook scenarios so changes and manual checks follow one repeatable path.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/sk-code--holyarrs/assets/checklists 2>&1
ls: fork/sk-code--holyarrs/assets/checklists: No such file or directory
ls fork/sk-code--holyarrs/manual-testing-playbook 2>&1
ls: fork/sk-code--holyarrs/manual-testing-playbook: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write six checklists under `assets/checklists/`: backend change, frontend change, frontend verify, build and test, new feature and repin.
- Write seven templates under `assets/templates/`: `route-handler.md`, `store-function.md`, `migration.sql`, `module-test.md`, `frontend-route-page.md`, `frontend-test-plan.md` and `playwright-project-snippet.ts`.
- Write six playbook scenarios with the HOLYARRS surface, expected intent and expected resources, and update the playbook index with their category rows and run rules.
- Add the sync rule to the new feature checklist and the frontend verification scenario: when a screen or rule changes, update `design-system/` and this code skill in the same piece of work and run `node design-system/scripts/check.mjs` from the repository root.
- Update `ROUTER.md` and `SKILL.md` with the checklist, template and playbook pointers, and add `changelog/v0.1.7.0.md`.

### Out of Scope
- Any edit to a file of HolyArrs - the source stays read-only at release 1.4.26 and the templates only show shapes.
- New reference or recipe rules - phases 003 to 008 own those files and this phase links to them.
- The citation checker and the final guard pass - phase 010 owns them.
- The fork migration series table - feature 1 owns it in `specs/006-f01-watched-history`. No table from `specs/context/decisions/shared-decisions.md` is defined here.
- Tables, routes, permissions, scopes, parts, screens and message files - this phase adds no app behavior.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md` | Create | Short checklist for a backend change |
| `fork/sk-code--holyarrs/assets/checklists/frontend-change-checklist.md` | Create | Short checklist for a frontend change |
| `fork/sk-code--holyarrs/assets/checklists/frontend-verify-checklist.md` | Create | Short checklist for frontend checks and phone checks |
| `fork/sk-code--holyarrs/assets/checklists/build-test-checklist.md` | Create | Short checklist for build and test commands |
| `fork/sk-code--holyarrs/assets/checklists/new-feature-checklist.md` | Create | Short checklist for a new feature packet |
| `fork/sk-code--holyarrs/assets/checklists/repin-checklist.md` | Create | Short checklist for a release move |
| `fork/sk-code--holyarrs/assets/templates/route-handler.md` | Create | Route handler and route table template |
| `fork/sk-code--holyarrs/assets/templates/store-function.md` | Create | Store function and transaction template |
| `fork/sk-code--holyarrs/assets/templates/migration.sql` | Create | Migration file shape for the fork series |
| `fork/sk-code--holyarrs/assets/templates/module-test.md` | Create | Go module test template |
| `fork/sk-code--holyarrs/assets/templates/frontend-route-page.md` | Create | Thin page and module import template |
| `fork/sk-code--holyarrs/assets/templates/frontend-test-plan.md` | Create | Frontend test plan template |
| `fork/sk-code--holyarrs/assets/templates/playwright-project-snippet.ts` | Create | Playwright project entry snippet |
| `fork/sk-code--holyarrs/manual-testing-playbook/frontend/routing-and-recipes.md` | Create | Scenario for frontend routing and recipes |
| `fork/sk-code--holyarrs/manual-testing-playbook/frontend/verification-and-phone.md` | Create | Scenario for frontend checks and phone layout |
| `fork/sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md` | Create | Scenario for backend change recipes |
| `fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/routing.md` | Create | Scenario for build and repin routing |
| `fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md` | Create | Scenario for build, test and word checks |
| `fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md` | Create | Scenario for a release move conflict and abort |
| `fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Modify | Add scenario rows, categories and run rules |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Add checker, template and playbook intents |
| `fork/sk-code--holyarrs/SKILL.md` | Modify | Name the checklists, templates and playbook |
| `fork/sk-code--holyarrs/changelog/v0.1.7.0.md` | Create | Release notes for the checklists, templates and playbook |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | All six checklist files exist with the five resource frontmatter fields and version `1.0.0.0`. | `ls fork/sk-code--holyarrs/assets/checklists/*.md` lists six files and `rg -l '^version: 1.0.0.0$' fork/sk-code--holyarrs/assets/checklists/*.md` lists six files. |
| REQ-002 | The checklists cover the route, scope, part, table, person-delete, snapshot and key terms named by the phase tests. | `rg -n "RoutePerms|RouteScopes|ReadRoutes|routeOwners|routePackages|tableOwner|store_delete_person|openapi.json|baseline-migrations" .skilled/skills/local-sk-code--holyarrs/assets/checklists/*.md` exits 0 and its matches include all nine names. |
| REQ-003 | All seven template files exist and each carries its required shape: route and permission, store and write call, fork migration series, module test, page and module import, test plan, and Playwright project entry. | `test -f fork/sk-code--holyarrs/assets/templates/route-handler.md && test -f fork/sk-code--holyarrs/assets/templates/store-function.md && test -f fork/sk-code--holyarrs/assets/templates/migration.sql && test -f fork/sk-code--holyarrs/assets/templates/module-test.md && test -f fork/sk-code--holyarrs/assets/templates/frontend-route-page.md && test -f fork/sk-code--holyarrs/assets/templates/frontend-test-plan.md && test -f fork/sk-code--holyarrs/assets/templates/playwright-project-snippet.ts && echo ok` prints `ok`. |
| REQ-004 | The migration template points to the fork series owned by feature 1 and never tells a builder to put our files in `migrations/main`. The template names no fork table of its own. | `rg -q 'migrations/fork' fork/sk-code--holyarrs/assets/templates/migration.sql && rg -q '006-f01-watched-history' fork/sk-code--holyarrs/assets/templates/migration.sql && echo ok` prints `ok`. |
| REQ-005 | Six playbook scenario files exist with frontmatter id, category, title, description, expected surface `HOLYARRS`, expected intent, expected resources and version `1.1.0.0`, and each has the four playbook sections. | `ls fork/sk-code--holyarrs/manual-testing-playbook/frontend/*.md fork/sk-code--holyarrs/manual-testing-playbook/backend/*.md fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md` lists six files, `rg -l '^expected_surface: HOLYARRS$' fork/sk-code--holyarrs/manual-testing-playbook/frontend/*.md fork/sk-code--holyarrs/manual-testing-playbook/backend/*.md fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md` lists six files and `rg -l '^version: 1.1.0.0$' fork/sk-code--holyarrs/manual-testing-playbook/frontend/*.md fork/sk-code--holyarrs/manual-testing-playbook/backend/*.md fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md` lists six files. |
| REQ-006 | The playbook scenarios cover table and migration, route and permission, job kind, Kid check, outbound call, event write, repin conflict with a migration collision, banned-word negative check, frontend routing, phone checks and build commands. | `rg -n "migration|RoutePerms|job kind|Kid|outbound|event|migration collision|banned|phone-audit|make test" fork/sk-code--holyarrs/manual-testing-playbook/frontend/*.md fork/sk-code--holyarrs/manual-testing-playbook/backend/*.md fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md` exits 0 and includes each topic. |
| REQ-007 | The playbook index links all six scenarios, adds their categories and bumps its version to `1.1.0.0`. | `rg -q '^version: 1.1.0.0$' fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && rg -q 'routing-and-recipes.md' fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && rg -q 'repin-conflict-abort.md' fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && echo ok` prints `ok`. |
| REQ-008 | `ROUTER.md` maps checklist, template and playbook prompts to the new files and sets version `1.0.7.0`. `SKILL.md` names them and sets version `0.1.7.0`. | `rg -q 'backend-change-checklist.md' fork/sk-code--holyarrs/ROUTER.md && rg -q 'manual-testing-playbook' fork/sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.7.0$' fork/sk-code--holyarrs/ROUTER.md && rg -q 'checklists' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-009 | The skill contract keeps its single-hyphen name, version `0.1.7.0` and ROUTER link after all files are added. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The new checklists, templates and scenarios carry the design system sync rule for a screen or rule change. | `rg -q 'design-system' fork/sk-code--holyarrs/assets/checklists/new-feature-checklist.md && rg -q 'design-system' fork/sk-code--holyarrs/manual-testing-playbook/frontend/verification-and-phone.md && echo ok` prints `ok`. |
| REQ-011 | The repin scenario runs only on a disposable clone that has its own `upstream` remote and test tag, and it says the owner does the real git write. | `rg -q 'remote add upstream' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -q 'HOLYARRS_FORK' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -q 'owner' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && echo ok` prints `ok`. |
| REQ-012 | The new docs use plain wording, have no em dash and point to the word checks without copying the banned list. | `! rg -q '\x{2014}' fork/sk-code--holyarrs/assets fork/sk-code--holyarrs/manual-testing-playbook && echo clean` prints `clean`. |
| REQ-013 | The changelog entry records the checklists, templates and playbook. | `rg -q '0.1.7.0' fork/sk-code--holyarrs/changelog/v0.1.7.0.md && echo ok` prints `ok`. |
| REQ-014 | No file of HolyArrs changes during this phase. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`. |
| REQ-015 | Every source citation in the checklists, templates and scenarios uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`. | `rg -q -e '\[SOURCE: app/' -e '\[SOURCE: docs/' fork/sk-code--holyarrs/assets/checklists/*.md` exits 0. |
| REQ-016 | The backend checklist and the route template say that new routes go in new `scopes_<name>.go` files and the one fork parts file `table_fork.go`, each with `init()`, and into `plugin_scopes.json`. The checklists also name the screen owner test, the job pool and `ownLimit`. | `rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/assets/templates/route-handler.md && rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && rg -q 'ownLimit' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens, version `0.1.7.0` and the `./ROUTER.md` link.
- **SC-002**: The private surface and file-label probes still detect HOLYARRS.
- **SC-003**: Six checklists and seven templates exist with their required terms and shapes.
- **SC-004**: Six playbook scenarios exist and the playbook index links them.
- **SC-005**: `ROUTER.md` and `SKILL.md` name the checklists, templates and playbook.
- **SC-006**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/006-backend-and-shared-recipes`, `specs/001-holyarrs-code-skill/007-frontend-recipes` and `specs/001-holyarrs-code-skill/008-build-test-repin-recipes` | The checklists and scenarios would link to missing recipe files | Finish phases 006 to 008 first and verify each linked recipe path exists. |
| Dependency | `specs/002-holyarrs-design-system` for `design-system/` and `node design-system/scripts/check.mjs` | The sync rule names a folder and command that are not built yet | Use the folder and command fixed by the design system spec and check them once topic 002 builds the folder. |
| Dependency | `specs/006-f01-watched-history` for the fork migration series | A template could invent a table or tell a builder to write in `migrations/main` | The migration template only shows the file shape and states that the fork series and its table are owned by feature 1 in `specs/006-f01-watched-history`. |
| Risk | A playbook scenario runs `fork/repin.sh` on the live fork and changes git state | Work or history could be lost | The repin scenario requires a disposable clone with `HOLYARRS_FORK` set and says the owner runs a real move. Record SKIP when no scratch clone is available. |
| Risk | A checklist or scenario copies the app banned-word list and trips the phase 010 checker | The citation checker fails the package | Point to `app/backend/cmd/holyarrs/words_test.go` and `app/frontend/scripts/check-words.mjs` and never copy the listed words. |
| Risk | A release move changes upstream paths named in a template or checklist | The guidance goes stale | No upstream file is edited. After each move reopen the named files, refresh the checklist, template and scenario citations, and rerun the skill contract check and checker. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the new feature checklist repeat the shared decisions table? Decision: no. It names the rules and points to `specs/context/decisions/shared-decisions.md` and the owning feature folders, and defines no table.
- What version should the playbook index and new scenarios carry? Decision: `1.1.0.0`, with the index updated in this phase and scenario rows kept in the index order.
- Should the repin scenario require network access? Decision: no. It runs on a disposable clone whose `upstream` remote is the local fork, with a test tag made in the clone, and records SKIP with the reason when no clone can be made.
<!-- /ANCHOR:questions -->

---
