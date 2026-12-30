---
title: "Tasks: Phase 8: edit-profile-screen"
description: "Ordered tasks for the Edit profile page."
trigger_phrases:
  - "edit profile screen tasks"
  - "profile edit form tasks"
  - "phase 8 edit profile screen tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: edit-profile-screen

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

- [ ] T014 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the settings routes and the profile page exist (`app/backend/internal/mediafiles/routes_profile_view.go`). Verify: `(rg -q 'profile-settings' app/backend/internal/mediafiles/routes_profile_view.go && test -f app/frontend/src/routes/profile/+page.svelte && echo ready)` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Add the types, read, save and unit test (`app/frontend/src/lib/profile/profile-settings.ts`, `profile-settings.test.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-settings.test.ts` listed.
- [ ] T003 Export the four account parts and add `ProfileCover.svelte` and `ProfileEdit.svelte` (`app/frontend/src/lib/accounts/index.ts`, `lib/profile/`). Verify: `rg -q 'AvatarCrop' app/frontend/src/lib/accounts/index.ts && echo ok` prints `ok`.
- [ ] T004 Add the page, the messages, the button, cover and phone gear (`app/frontend/src/routes/profile/edit/+page.svelte`, `lib/profile/ProfileView.svelte`, `messages/en/profile.json`). Verify: `test -f app/frontend/src/routes/profile/edit/+page.svelte && echo ok` prints `ok`.
- [ ] T010 Add the `variant` prop to `SaveBar` and hide the tab bar on `/profile/edit` (`app/frontend/src/lib/ui/SaveBar.svelte`, `routes/+layout.svelte`). Verify: `rg -q 'variant' app/frontend/src/lib/ui/SaveBar.svelte && rg -q '/profile/edit' app/frontend/src/routes/+layout.svelte && echo ok` prints `ok`.
- [ ] T011 Add the browser cases for the states, the guard, the failed saves, the Kid and the keyboard (`app/tests/profile/edit.spec.ts`). Verify: `rg -q 'Kid|kid' app/tests/profile/edit.spec.ts && echo ok` prints `ok`.
- [ ] T005 Add the screen owner, the phone audit entry and `edit.spec.ts` (`app/backend/internal/core/parts/table_screens.go`, `app/tests/`). Verify: `rg -n '"/profile/edit"' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] T012 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T006 Update the design system pages, pictures and the general recipe, with a source tag (`design-system/`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Change the toast after a saved score when others can see scores, with its message key and a test (`app/frontend/src/lib/requests/RatingSheet.svelte`, `ratings.test.ts`). Verify: `(cd app/frontend && npx vitest run ratings)` passes.
- [ ] T015 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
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
- [ ] `/profile/edit` saves and `/profile` shows the cover
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Next phase**: See `../009-see-it-as-others/spec.md`
<!-- /ANCHOR:cross-refs -->

---
