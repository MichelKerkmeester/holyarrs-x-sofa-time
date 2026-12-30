---
title: "Tasks: Phase 6: backend-and-shared-recipes"
description: "Write six copy-ready backend recipes for tables, routes, job kinds, events, outbound calls and Kid checks, then route and validate them."
trigger_phrases:
  - "holyarrs backend recipes tasks"
  - "holyarrs add a table route migration tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: backend-and-shared-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker, written before the task id when a task can run beside others |
| `B` | Blocked marker, written before the task id when a task waits on another |

**Variables**: `S` is `fork/sk-code--holyarrs`. `V` is the command `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md`.

**Task Format**: T### description of one task with its file path, then a Verify line with a command and its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 002 scaffold exists (`fork/sk-code--holyarrs/ROUTER.md`, `.skilled/skills/local-sk-code--holyarrs`). Verify: `test -f fork/sk-code--holyarrs/ROUTER.md && test -L .skilled/skills/local-sk-code--holyarrs && echo ok` prints `ok`.
- [ ] T002 Read the central table rows and confirm their lines (`app/backend/tools/structurecheck/allow.go`, `app/backend/internal/accounts/scopes.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/tools/structurecheck/snapshot_test.go`). Verify: `rg -n 'var tableOwner|var RoutePerms|func removePersonRow|baseline-migrations' app/backend/tools/structurecheck/allow.go app/backend/internal/accounts/scopes.go app/backend/internal/accounts/store_delete_person.go app/backend/tools/structurecheck/snapshot_test.go | wc -l` prints `4`.
- [ ] T003 Confirm the shared table rules (`specs/context/decisions/shared-decisions.md`). Verify: `rg -n 'migrations/fork|One feature defines each table' specs/context/decisions/shared-decisions.md` prints lines for both terms.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the table and migration recipe (`fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md`). Verify: `rg -q 'tableOwner' fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md && rg -q 'store_delete_person' fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md && rg -q 'baseline-migrations' fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md && echo ok` prints `ok`.
- [ ] T005 Write the route and permission recipe (`fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `rg -q 'RoutePerms' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && rg -q 'ReadRoutes' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && rg -q 'routeOwners' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && rg -q 'ownLimit' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && echo ok` prints `ok`.
- [ ] T006 Write the job kind recipe (`fork/sk-code--holyarrs/recipes/add-a-job-kind.md`). Verify: `rg -q 'kindPools' fork/sk-code--holyarrs/recipes/add-a-job-kind.md && rg -q 'jobOwners' fork/sk-code--holyarrs/recipes/add-a-job-kind.md && echo ok` prints `ok`.
- [ ] T007 Write the event recipe (`fork/sk-code--holyarrs/recipes/add-an-event.md`). Verify: `rg -q 'AddEvent' fork/sk-code--holyarrs/recipes/add-an-event.md && rg -q 'OnEvent' fork/sk-code--holyarrs/recipes/add-an-event.md && echo ok` prints `ok`.
- [ ] T008 Write the outbound call recipe (`fork/sk-code--holyarrs/recipes/add-an-outbound-call.md`). Verify: `rg -q 'outbound.Begin' fork/sk-code--holyarrs/recipes/add-an-outbound-call.md && rg -q 'AttemptContext' fork/sk-code--holyarrs/recipes/add-an-outbound-call.md && echo ok` prints `ok`.
- [ ] T009 Write the Kid check recipe (`fork/sk-code--holyarrs/recipes/add-a-kid-check.md`). Verify: `rg -q 'KidMax' fork/sk-code--holyarrs/recipes/add-a-kid-check.md && rg -q 'KidGate' fork/sk-code--holyarrs/recipes/add-a-kid-check.md && echo ok` prints `ok`.
- [ ] T010 Route the new prompts in the skill router (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-a-table-and-migration' fork/sk-code--holyarrs/ROUTER.md && rg -q 'add-a-kid-check' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T011 Write the phase changelog (`fork/sk-code--holyarrs/changelog/v0.1.4.0.md`). Verify: `test -f fork/sk-code--holyarrs/changelog/v0.1.4.0.md && echo present` prints `present`.
- [ ] T019 Check the worked table shape and the AI key group step (`fork/sk-code--holyarrs/recipes/`). Verify: `rg -q 'ON DELETE SET NULL' fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md && rg -q 'route-groups.txt' fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Check the skill contract frontmatter name and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T013 Run the private surface probes after the recipes are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T014 Check the required recipe terms (`fork/sk-code--holyarrs/recipes`). Verify: `rg -n 'tableOwner|RoutePerms|store_delete_person|baseline-migrations' .skilled/skills/local-sk-code--holyarrs/recipes/*.md` finds all four terms.
- [ ] T015 Check the recipes do not claim another feature's table (`fork/sk-code--holyarrs/recipes`). Verify: `rg -n 'user_plays|user_lists|user_list_items|user_ratings|favourites' fork/sk-code--holyarrs/recipes/*.md` prints no lines.
- [ ] T016 Check no temporary filler remains in the phase files (`specs/001-holyarrs-code-skill/006-backend-and-shared-recipes`). Verify: `rg -n 'TBD|TODO' specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/spec.md specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/plan.md specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/tasks.md` prints no lines.
- [ ] T017 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`fork/sk-code--holyarrs/recipes/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/recipes/*.md` prints no lines.
- [ ] T018 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The skill contract check passes and the private surface probes detect `HOLYARRS`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
