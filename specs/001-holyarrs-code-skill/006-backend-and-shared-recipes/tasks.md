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

**Variables**: `S` is `sk-code--holyarrs`. `V` is the command `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md`.

**Task Format**: T### description of one task with its file path, then a Verify line with a command and its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the phase 002 scaffold exists (`sk-code--holyarrs/ROUTER.md`, `.skilled/skills/local-sk-code--holyarrs`). Verify: `test -f sk-code--holyarrs/ROUTER.md && test -L .skilled/skills/local-sk-code--holyarrs && echo ok` prints `ok`.
- [x] T002 Read the central table rows and confirm their lines (`app/backend/tools/structurecheck/allow.go`, `app/backend/internal/accounts/scopes.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/tools/structurecheck/snapshot_test.go`). Verify: `rg -n 'var tableOwner|var RoutePerms|func removePersonRow|baseline-migrations' app/backend/tools/structurecheck/allow.go app/backend/internal/accounts/scopes.go app/backend/internal/accounts/store_delete_person.go app/backend/tools/structurecheck/snapshot_test.go | wc -l` prints `4`.
- [x] T003 Confirm the shared table rules (`specs/context/decisions/shared-decisions.md`). Verify: `rg -n 'migrations/fork|One feature defines each table' specs/context/decisions/shared-decisions.md` prints lines for both terms.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the table and migration recipe (`sk-code--holyarrs/references/recipes/add-a-table-and-migration.md`). Verify: `rg -q 'tableOwner' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -q 'store_delete_person' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -q 'baseline-migrations' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && echo ok` prints `ok`.
- [ ] T005 Write the route and permission recipe (`sk-code--holyarrs/references/recipes/add-a-route-and-permission.md`). Verify: `rg -q 'RoutePerms' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'ReadRoutes' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'routeOwners' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'plugin_scopes.json' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'ownLimit' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && echo ok` prints `ok`.
- [x] T006 Write the job kind recipe (`sk-code--holyarrs/references/recipes/add-a-job-kind.md`). Verify: `rg -q 'kindPools' sk-code--holyarrs/references/recipes/add-a-job-kind.md && rg -q 'jobOwners' sk-code--holyarrs/references/recipes/add-a-job-kind.md && echo ok` prints `ok`.
- [x] T007 Write the event recipe (`sk-code--holyarrs/references/recipes/add-an-event.md`). Verify: `rg -q 'AddEvent' sk-code--holyarrs/references/recipes/add-an-event.md && rg -q 'OnEvent' sk-code--holyarrs/references/recipes/add-an-event.md && echo ok` prints `ok`.
- [x] T008 Write the outbound call recipe (`sk-code--holyarrs/references/recipes/add-an-outbound-call.md`). Verify: `rg -q 'outbound.Begin' sk-code--holyarrs/references/recipes/add-an-outbound-call.md && rg -q 'AttemptContext' sk-code--holyarrs/references/recipes/add-an-outbound-call.md && echo ok` prints `ok`.
- [x] T009 Write the Kid check recipe (`sk-code--holyarrs/references/recipes/add-a-kid-check.md`). Verify: `rg -q 'KidMax' sk-code--holyarrs/references/recipes/add-a-kid-check.md && rg -q 'KidGate' sk-code--holyarrs/references/recipes/add-a-kid-check.md && echo ok` prints `ok`.
- [x] T010 Route the new prompts in the skill router (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-a-table-and-migration' sk-code--holyarrs/ROUTER.md && rg -q 'add-a-kid-check' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [x] T011 Write the phase changelog (`sk-code--holyarrs/changelog/v0.1.4.0.md`). Verify: `test -f sk-code--holyarrs/changelog/v0.1.4.0.md && echo present` prints `present`.
- [ ] T019 Check the worked table shape and the AI key group step (`sk-code--holyarrs/references/recipes/`). Verify: `rg -q 'ON DELETE SET NULL' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -q 'route-groups.txt' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T012 Check the skill contract frontmatter name and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T013 Run the private surface probes after the recipes are added (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T014 Check the required recipe terms (`sk-code--holyarrs/references/recipes`). Verify: `rg -n 'tableOwner|RoutePerms|store_delete_person|baseline-migrations' .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` finds all four terms.
- [x] T015 Check the recipes do not claim another feature's table (`sk-code--holyarrs/references/recipes`). Verify: `rg -n 'user_plays|user_lists|user_list_items|user_ratings|favourites' sk-code--holyarrs/references/recipes/*.md` prints no lines.
- [ ] T016 Check no temporary filler remains in the phase files (`specs/001-holyarrs-code-skill/006-backend-and-shared-recipes`). Verify: `rg -n 'TBD|TODO' specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/spec.md specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/plan.md specs/001-holyarrs-code-skill/006-backend-and-shared-recipes/tasks.md` prints no lines.
- [x] T017 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`sk-code--holyarrs/references/recipes/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md` prints no lines.
- [x] T018 Commit the change and push nothing (`sk-code--holyarrs/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:evidence -->
## Evidence From This Copy

This phase is shared by two workers, each in an own copy. This copy holds the four recipes of one worker: `add-a-job-kind.md`, `add-an-event.md`, `add-an-outbound-call.md` and `add-a-kid-check.md`. It also holds the `ROUTER.md` rows for all six recipes and the changelog. The other worker owns `add-a-table-and-migration.md` and `add-a-route-and-permission.md`. Those two files do not exist in this copy, so the checks that name them stay red here. They are T004, T005, T014, T019 and the first three completion criteria of `goal.md`.

Verified in this copy, all from the repository root:

- T001, T002, T003, T006, T007, T008, T009, T010, T011, T012, T013, T015, T017 pass. Their Verify commands were run and printed the expected output.
- Every `[SOURCE: <path>:<line>]` tag in the four recipes was checked by hand against the cited line, and by script for file existence and line count. All tags resolve.
- Completion criteria 4, 5, 6 and 7 of `goal.md` exit 0 in this copy.
- Completion criteria 1, 2 and 3 of `goal.md` exit non-zero in this copy only because the other worker's two recipe files are absent.
- T016 cannot pass as written. Its Verify command searches `tasks.md` for the two filler markers, and the T016 task line itself contains both markers inside its own Verify command text. `spec.md` and `plan.md` are clean. The task line needs a reworded Verify command in a spec amendment.
- The Go test and build commands inside the recipes were not executed in this copy. They are instructions for the builder who applies a recipe.
<!-- /ANCHOR:evidence -->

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
