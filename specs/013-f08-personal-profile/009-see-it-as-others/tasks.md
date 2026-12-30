---
title: "Tasks: Phase 9: see-it-as-others"
description: "Ordered tasks for the other-person profile page."
trigger_phrases:
  - "see it as others tasks"
  - "other person profile tasks"
  - "phase 9 see it as others tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: see-it-as-others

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

- [ ] T012 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the profile route and list page exist (`app/frontend/src/lib/requests/ListHero.svelte`). Verify: `(rg -q 'users/\{id\}/profile' app/backend/internal/mediafiles/routes_profile_view.go && test -f app/frontend/src/lib/requests/ListHero.svelte && echo ready)` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Add the types, filters, banner words and test (`app/frontend/src/lib/profile/profile-other.ts`, `profile-other.test.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-other.test.ts` listed.
- [ ] T003 Add `ProfileOther.svelte`, `ProfileLists.svelte` and the page (`app/frontend/src/routes/profile/[id]/+page.svelte`). Verify: `test -f 'app/frontend/src/routes/profile/[id]/+page.svelte' && echo ok` prints `ok`.
- [ ] T004 Add the preview button, share button, owner link and messages (`app/frontend/src/lib/profile/`, `lib/requests/ListHero.svelte`). Verify: `rg -q '/profile/' app/frontend/src/lib/requests/ListHero.svelte && echo ok` prints `ok`.
- [ ] T010 Add the browser cases for loading, retry, nothing shared, the score cut, the days block and a cancelled share (`app/tests/profile/other.spec.ts`). Verify: `rg -q 'Show all' app/tests/profile/other.spec.ts && echo ok` prints `ok`.
- [ ] T005 Add the screen owner, audit rule and `other.spec.ts` (`app/backend/internal/core/parts/table_screens.go`, `app/tests/`). Verify: `(go test ./app/backend/internal/core/parts/...)` prints `ok`.
- [ ] T011 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T006 Update the design system pages, the general recipe `frontend/add-a-page.md` and the two frontend references, each new rule with a source tag (`design-system/`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the frontend checks and browser project. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile)` exits 0.
- [ ] T008 Run the structure check and phone audit. Verify: `(go test -tags structure ./app/backend/tools/structurecheck && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T009 Run the code skill checks. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The preview and the page show only the opened parts
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Next phase**: See `../010-level-and-badges/spec.md`
<!-- /ANCHOR:cross-refs -->

---
