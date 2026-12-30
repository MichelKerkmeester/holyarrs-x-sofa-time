---
title: "Tasks: Phase 12: my-tv-shows-page"
description: "Ordered tasks for the My TV shows page."
trigger_phrases:
  - "my tv shows page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 12: my-tv-shows-page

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

- [ ] T013 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the read and the parts exist (`app/frontend/src/lib/profile/`). Verify: `(test -f app/frontend/src/lib/profile/profile-shows.ts && test -f app/frontend/src/lib/profile/ProfileShowCard.svelte && test -f app/frontend/src/lib/profile/ProfileDownload.svelte && echo ready)` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Add the helpers and tests (`app/frontend/src/lib/profile/profile-shows-view.ts`, `profile-shows-view.test.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-shows-view.test.ts` listed.
- [ ] T010 Add the browser cases for loading, the chip with no show, the wrong address fields and the shared row (`app/tests/profile/shows.spec.ts`). Verify: `rg -q 'group=' app/tests/profile/shows.spec.ts && echo ok` prints `ok`.
- [ ] T012 Add the Dropped chip and section and their unit and browser cases (`app/frontend/src/lib/profile/profile-shows-view.ts`, `profile-shows-view.test.ts`, `ProfileShowsPage.svelte`, `app/tests/profile/shows.spec.ts`). Rollback: revert the commit. Verify: `rg -q 'dropped' app/frontend/src/lib/profile/profile-shows-view.test.ts && echo ok` prints `ok`.
- [ ] T003 Add the tile layout, the page part and the route (`app/frontend/src/lib/profile/ProfileShowCard.svelte`, `ProfileShowsPage.svelte`, `routes/profile/shows/+page.svelte`). Verify: `test -f app/frontend/src/routes/profile/shows/+page.svelte && echo ok` prints `ok`.
- [ ] T004 Add `View all`, the export and the messages (`app/frontend/src/lib/profile/ProfileShows.svelte`, `index.ts`, `messages/en/profile.json`). Verify: `rg -q '/profile/shows' app/frontend/src/lib/profile/ProfileShows.svelte && echo ok` prints `ok`.
- [ ] T005 Add the screen owner, audit entry and `shows.spec.ts` (`app/backend/internal/core/parts/table_screens.go`, `app/tests/`). Verify: `rg -n '"/profile/shows"' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] T011 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T006 Update the design system pages and the general recipe, with a source tag (`design-system/`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T014 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the frontend checks. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T008 Run the browser project, phone audit and parts test. Verify: `(npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit && go test ./app/backend/internal/core/parts/...)` exits 0.
- [ ] T009 Run the code skill checks. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/profile/shows` shows every show in its group with filter, sort and Download
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../011-manage-into-profile/spec.md`
<!-- /ANCHOR:cross-refs -->

---
