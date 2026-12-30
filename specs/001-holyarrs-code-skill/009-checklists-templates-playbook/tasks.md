---
title: "Tasks: Phase 9: checklists-templates-playbook"
description: "Ordered tasks to write six checklists, seven templates and six manual playbook scenarios, link them from the skill docs and verify the phase."
trigger_phrases:
  - "checklists templates playbook tasks"
  - "holyarrs checklists templates playbook tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: checklists-templates-playbook

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Mark | Meaning |
|------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the recipe files from phases 006 to 008 exist (`fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md`). Verify: `test -f fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md && test -f fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && test -f fork/sk-code--holyarrs/recipes/add-strings.md && echo ok` prints `ok`.
- [ ] T002 Confirm the playbook index from phase 002 exists (`fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `test -f fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the backend change checklist with the route, scope, part, table, snapshot and person-delete rules (`fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md`). Verify: `rg -q 'RoutePerms' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && rg -q 'routeOwners' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && rg -q 'store_delete_person' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && rg -q 'ownLimit' fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && echo ok` prints `ok`.
- [ ] T004 Write the frontend change checklist with module, message, token and RTL rules (`fork/sk-code--holyarrs/assets/checklists/frontend-change-checklist.md`). Verify: `rg -q 'messages/en' fork/sk-code--holyarrs/assets/checklists/frontend-change-checklist.md && rg -q 'structure-graph.ts' fork/sk-code--holyarrs/assets/checklists/frontend-change-checklist.md && echo ok` prints `ok`.
- [ ] T005 Write the frontend verify checklist with check, browser, phone, accessibility and layout checks (`fork/sk-code--holyarrs/assets/checklists/frontend-verify-checklist.md`). Verify: `rg -q 'phone-audit.spec.ts' fork/sk-code--holyarrs/assets/checklists/frontend-verify-checklist.md && rg -q 'axe' fork/sk-code--holyarrs/assets/checklists/frontend-verify-checklist.md && echo ok` prints `ok`.
- [ ] T006 Write the build and test checklist with Makefile, structure tag, path-without-spaces and generated-file rules (`fork/sk-code--holyarrs/assets/checklists/build-test-checklist.md`). Verify: `rg -q 'make test' fork/sk-code--holyarrs/assets/checklists/build-test-checklist.md && rg -q 'tags structure' fork/sk-code--holyarrs/assets/checklists/build-test-checklist.md && echo ok` prints `ok`.
- [ ] T007 Write the new feature checklist with shared-decision rules, the design system sync rule and the skill contract check (`fork/sk-code--holyarrs/assets/checklists/new-feature-checklist.md`). Verify: `rg -q 'design-system' fork/sk-code--holyarrs/assets/checklists/new-feature-checklist.md && rg -q 'store_delete_person' fork/sk-code--holyarrs/assets/checklists/new-feature-checklist.md && echo ok` prints `ok`.
- [ ] T008 Write the repin checklist with branch, status, undo, abort, migration collision and generated-file steps (`fork/sk-code--holyarrs/assets/checklists/repin-checklist.md`). Verify: `rg -q 'repin.sh' fork/sk-code--holyarrs/assets/checklists/repin-checklist.md && rg -q 'sofa-time' fork/sk-code--holyarrs/assets/checklists/repin-checklist.md && echo ok` prints `ok`.
- [ ] T009 Write the route handler template with pattern, route tables, part owner and openapi commands (`fork/sk-code--holyarrs/assets/templates/route-handler.md`). Verify: `rg -q 'RoutePerms' fork/sk-code--holyarrs/assets/templates/route-handler.md && rg -q 'routeOwners' fork/sk-code--holyarrs/assets/templates/route-handler.md && rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/assets/templates/route-handler.md && echo ok` prints `ok`.
- [ ] T010 Write the store function template with query interfaces, insert call, write transaction and table owner (`fork/sk-code--holyarrs/assets/templates/store-function.md`). Verify: `rg -q 'database.Querier' fork/sk-code--holyarrs/assets/templates/store-function.md && rg -q 'Store.Write' fork/sk-code--holyarrs/assets/templates/store-function.md && echo ok` prints `ok`.
- [ ] T011 Write the migration template for the fork series owned by feature 1 (`fork/sk-code--holyarrs/assets/templates/migration.sql`). Verify: `rg -q 'migrations/fork' fork/sk-code--holyarrs/assets/templates/migration.sql && rg -q '006-f01-watched-history' fork/sk-code--holyarrs/assets/templates/migration.sql && echo ok` prints `ok`.
- [ ] T012 Write the module test template with opened database, seeded write and optional scope gate (`fork/sk-code--holyarrs/assets/templates/module-test.md`). Verify: `rg -q 'database.Open' fork/sk-code--holyarrs/assets/templates/module-test.md && rg -q 'Store.Write' fork/sk-code--holyarrs/assets/templates/module-test.md && echo ok` prints `ok`.
- [ ] T013 Write the frontend route page template with page file, module import, message keys, permission check and design system sync (`fork/sk-code--holyarrs/assets/templates/frontend-route-page.md`). Verify: `rg -q 'session.can' fork/sk-code--holyarrs/assets/templates/frontend-route-page.md && rg -q '#lib/' fork/sk-code--holyarrs/assets/templates/frontend-route-page.md && echo ok` prints `ok`.
- [ ] T014 Write the frontend test plan template with unit, browser, phone, accessibility and RTL checks (`fork/sk-code--holyarrs/assets/templates/frontend-test-plan.md`). Verify: `rg -q 'phone-audit' fork/sk-code--holyarrs/assets/templates/frontend-test-plan.md && rg -q 'axe' fork/sk-code--holyarrs/assets/templates/frontend-test-plan.md && echo ok` prints `ok`.
- [ ] T015 Write the Playwright project snippet with an explicit test match and setup dependency (`fork/sk-code--holyarrs/assets/templates/playwright-project-snippet.ts`). Verify: `rg -q 'testMatch' fork/sk-code--holyarrs/assets/templates/playwright-project-snippet.ts && rg -q "dependencies: \\['setup'\\]" fork/sk-code--holyarrs/assets/templates/playwright-project-snippet.ts && echo ok` prints `ok`.
- [ ] T016 Update the playbook index with categories, six scenario rows and version `1.1.0.0` (`fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `rg -q 'routing-and-recipes.md' fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && rg -q '^version: 1.1.0.0$' fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && echo ok` prints `ok`.
- [ ] T017 Write the frontend routing and recipes scenario (`fork/sk-code--holyarrs/manual-testing-playbook/frontend/routing-and-recipes.md`). Verify: `rg -q '^expected_surface: HOLYARRS$' fork/sk-code--holyarrs/manual-testing-playbook/frontend/routing-and-recipes.md && rg -q '^id: HR-001$' fork/sk-code--holyarrs/manual-testing-playbook/frontend/routing-and-recipes.md && echo ok` prints `ok`.
- [ ] T018 Write the frontend verification and phone scenario with the design system sync rule (`fork/sk-code--holyarrs/manual-testing-playbook/frontend/verification-and-phone.md`). Verify: `rg -q 'phone-audit' fork/sk-code--holyarrs/manual-testing-playbook/frontend/verification-and-phone.md && rg -q 'design-system' fork/sk-code--holyarrs/manual-testing-playbook/frontend/verification-and-phone.md && echo ok` prints `ok`.
- [ ] T019 Write the backend change recipes scenario with all six backend recipe checks (`fork/sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md`). Verify: `rg -q 'migration' fork/sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md && rg -q 'Kid' fork/sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md && rg -q 'outbound' fork/sk-code--holyarrs/manual-testing-playbook/backend/backend-change-recipes.md && echo ok` prints `ok`.
- [ ] T020 Write the build and repin routing scenario (`fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/routing.md`). Verify: `rg -q '^expected_surface: HOLYARRS$' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/routing.md && rg -q 'repin' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/routing.md && echo ok` prints `ok`.
- [ ] T021 Write the build and test scenario with the banned-word negative check (`fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md`). Verify: `rg -q 'check-words.mjs' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md && rg -q 'server-words' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/build-and-test.md && echo ok` prints `ok`.
- [ ] T022 Write the repin conflict and abort scenario for a disposable clone (`fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md`). Verify: `rg -q 'remote add upstream' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -q 'HOLYARRS_FORK' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -q 'rebase --abort' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -q 'migration' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && echo ok` prints `ok`.
- [ ] T023 Add the checklist, template and playbook intents to the router and set version `1.0.7.0` (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'backend-change-checklist.md' fork/sk-code--holyarrs/ROUTER.md && rg -q 'manual-testing-playbook' fork/sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.7.0$' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T024 Name the checklists, templates and playbook in the skill contract and set version `0.1.7.0` (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q 'checklists' fork/sk-code--holyarrs/SKILL.md && rg -q 'manual-testing-playbook' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T025 Write the changelog entry for version `0.1.7.0` (`fork/sk-code--holyarrs/changelog/v0.1.7.0.md`). Verify: `rg -q '0.1.7.0' fork/sk-code--holyarrs/changelog/v0.1.7.0.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T026 Check the skill contract frontmatter name, version and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.7.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T027 Run the private surface probes after the checklists, templates and scenarios are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T028 Run the checklist term search from the phase tests (`fork/sk-code--holyarrs/assets/checklists/*.md`). Verify: `rg -n "RoutePerms|RouteScopes|ReadRoutes|routeOwners|routePackages|tableOwner|store_delete_person|openapi.json|baseline-migrations" .skilled/skills/local-sk-code--holyarrs/assets/checklists/*.md` exits 0 and its matches include all nine names.
- [ ] T029 Run the scenario surface search (`fork/sk-code--holyarrs/manual-testing-playbook/`). Verify: `rg -l '^expected_surface: HOLYARRS$' fork/sk-code--holyarrs/manual-testing-playbook/frontend/*.md fork/sk-code--holyarrs/manual-testing-playbook/backend/*.md fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/*.md | wc -l` prints `6`.
- [ ] T030 Check that the new skill docs have no em dash (`fork/sk-code--holyarrs/assets/`, `fork/sk-code--holyarrs/manual-testing-playbook/`). Verify: `! rg -q '\x{2014}' fork/sk-code--holyarrs/assets fork/sk-code--holyarrs/manual-testing-playbook && echo clean` prints `clean`.
- [ ] T033 Check the citations use the source tag form (`fork/sk-code--holyarrs/assets/checklists`). Verify: `rg -q -e '\[SOURCE: app/' -e '\[SOURCE: docs/' fork/sk-code--holyarrs/assets/checklists/*.md && echo ok` prints `ok`.
- [ ] T031 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
- [ ] T032 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Skill contract check, private surface probes, checklist search and scenario search pass with all files present
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Previous phase**: See `../008-build-test-repin-recipes/spec.md`
- **Next phase**: See `../010-citation-checker-and-final-pass/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
- **Fork migration series owner**: See `../../006-f01-watched-history/spec.md`
<!-- /ANCHOR:cross-refs -->

---
