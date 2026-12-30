---
title: "Tasks: Phase 3: backend-references"
description: "Ordered tasks to write the eight cited backend reference files, update the skill router and verify the phase."
trigger_phrases:
  - "backend references tasks"
  - "holyarrs backend references tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: backend-references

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

- [ ] T001 Confirm the phase 002 scaffold and router exist (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `test -f fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T002 Count the backend modules before writing facts (`app/backend/internal`). Verify: `find app/backend/internal -mindepth 1 -maxdepth 1 -type d ! -name core | wc -l` prints `25`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the module and border reference (`fork/sk-code--holyarrs/references/backend-modules-and-borders.md`). Verify: `rg -q 'allow.go' fork/sk-code--holyarrs/references/backend-modules-and-borders.md && echo ok` prints `ok`.
- [ ] T004 Write the store and transaction reference (`fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md`). Verify: `rg -q 'tableOwner' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md && echo ok` prints `ok`.
- [ ] T005 Write the migration and snapshot reference (`fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md`). Verify: `rg -q '0338' fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md && echo ok` prints `ok`.
- [ ] T006 Write the route, permission and scope reference (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`). Verify: `rg -q 'RoutePerms' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && echo ok` prints `ok`.
- [ ] T020 Add the new route files and the plugin list to the route reference (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`). Verify: `rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -q 'scopes_themes.go' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && echo ok` prints `ok`.
- [ ] T021 Add the AI key groups and the hand-written `openapi.json` entry to the route reference, the kept `users` row to the accounts reference and the `core/parts` file cap to the structure reference (`fork/sk-code--holyarrs/references/`). Verify: `rg -q 'route-groups.txt' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -q 'ON DELETE CASCADE' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && echo ok` prints `ok`.
- [ ] T007 Write the jobs and events reference (`fork/sk-code--holyarrs/references/backend-jobs-and-events.md`). Verify: `rg -q 'ForgetMatchTx' fork/sk-code--holyarrs/references/backend-jobs-and-events.md && echo ok` prints `ok`.
- [ ] T008 Write the accounts and Kid reference (`fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`). Verify: `rg -q 'KidMax' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && echo ok` prints `ok`.
- [ ] T009 Write the outbound reference (`fork/sk-code--holyarrs/references/backend-outbound.md`). Verify: `rg -q 'ErrSuppressed' fork/sk-code--holyarrs/references/backend-outbound.md && echo ok` prints `ok`.
- [ ] T010 Write the tests and structure-check reference (`fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md`). Verify: `rg -q 'tags structure' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && echo ok` prints `ok`.
- [ ] T011 Add the backend intent and its eight resources to the router (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'backend-store-sql-and-transactions.md' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T012 Write the backend references changelog entry (`fork/sk-code--holyarrs/changelog/v0.1.1.0.md`). Verify: `rg -q '0.1.1.0' fork/sk-code--holyarrs/changelog/v0.1.1.0.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Check the skill contract frontmatter name and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T014 Run the private surface probes after the references are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T015 Run the backend citation search (`fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md`). Verify: `rg -q "app/backend/internal|tools/structurecheck|0338" .skilled/skills/local-sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md && echo ok` prints `ok`.
- [ ] T016 Check that the new reference docs have no em dash (`fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md`). Verify: `! rg -q '\x{2014}' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md && rg -q 'words_test.go' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && echo clean` prints `clean`.
- [ ] T017 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
- [ ] T018 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` prints no lines.
- [ ] T019 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Skill contract check and private surface probes pass with all eight references present
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Previous phase**: See `../002-scaffold-surface-detection/spec.md`
<!-- /ANCHOR:cross-refs -->

---
