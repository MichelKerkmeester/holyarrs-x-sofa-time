---
title: "Tasks: Phase 10: level-and-badges"
description: "Ordered tasks for the level card and the badges page."
trigger_phrases:
  - "level and badges tasks"
  - "profile level rules tasks"
  - "phase 10 level and badges tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: level-and-badges

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T015 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the readers and the profile exist (`app/backend/internal/mediaservers/routes_profile_totals.go`, `plays_merge.go`). Verify: `(rg -q 'func ProfilePlays' app/backend/internal/mediaservers/plays_merge.go && rg -q 'TotalsOf' app/backend/internal/mediaservers/routes_profile_totals.go && rg -q 'func RatingsForProfile' app/backend/internal/requests && echo ready)` prints `ready`. Rollback: none, read only.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

Rollback for each task: revert its commit. No data changes.

- [ ] T002 Add the thresholds, names, 60 badges and their tests (`app/backend/internal/mediaservers/level_rules.go`, `level_rules_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestLevelFor|TestBadgeTable')` prints `ok`.
- [ ] T011 Move the per play filter into `keptPlays`, add the counts and the score and list times (`mediaservers/routes_profile_totals.go`, `level_counts.go`, `requests/level_extras.go` under `app/backend/internal/`). Verify: `(go test ./app/backend/internal/mediaservers ./app/backend/internal/requests)` prints `ok`.
- [ ] T012 Add the route, its permission, part, plugin and key group rows, the wiring and the route files (`mediaservers/routes_level.go`, `routes_level_test.go`, `routes.go`, `accounts/scopes_level.go`, `core/parts/table_fork.go`, `cmd/holyarrs/routes.go`, `openapi.json`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestLevelKid|TestLevelPartial' && go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/ai/mcpkeys ./app/backend/internal/core/parts && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for each.
- [ ] T013 Add `level` to the profile of another person with `TestProfileViewLevel` (`app/backend/internal/mediafiles/routes_profile_view.go`). Verify: `(go test ./app/backend/internal/mediafiles -run TestProfileViewLevel)` prints `ok`.
- [ ] T003 Add the types, the card, the badges view and the page (`app/frontend/src/lib/profile/profile-level.ts`, `ProfileLevelCard.svelte`, `ProfileBadges.svelte`, `routes/profile/badges/+page.svelte`). Verify: `test -f app/frontend/src/routes/profile/badges/+page.svelte && echo ok` prints `ok`.
- [ ] T004 Put the card in the view, the level line in the other view and add the messages (`ProfileView.svelte`, `ProfileOther.svelte`, `index.ts`, `messages/en/profile.json`). Verify: `rg -q 'ProfileLevelCard' app/frontend/src/lib/profile/ProfileView.svelte && echo ok` prints `ok`.
- [ ] T009 Add the loading, failed, empty and partial states, the order and their tests (`ProfileBadges.svelte`, `profile-level.test.ts`, `app/tests/profile/profile.spec.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-level.test.ts` listed.
- [ ] T005 Add the screen owner, audit entry and browser cases (`app/backend/internal/core/parts/table_screens.go`, `app/tests/`). Verify: `rg -n '"/profile/badges"' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] T010 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T006 Update the design system pages and the general recipe, with a source tag (`design-system/`, `fork/sk-code--holyarrs/recipes/frontend/add-a-module.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T014 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/level' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T016 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the frontend checks, browser project and phone audit. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T008 Run the parts test and the code skill checks. Verify: `(go test ./app/backend/internal/core/parts/...)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The card and the badges page show level, sign, percent, count, the near badges and Earned
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Next phase**: See `../011-manage-into-profile/spec.md`
<!-- /ANCHOR:cross-refs -->

---
