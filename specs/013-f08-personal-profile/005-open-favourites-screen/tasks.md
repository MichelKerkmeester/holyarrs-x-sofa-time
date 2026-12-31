---
title: "Tasks: Phase 5: open-favourites-screen"
description: "Task Format: T### P? Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "open favourites screen tasks"
  - "profile favourites page tasks"
  - "phase 5 open favourites screen tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: open-favourites-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description (file path), then `Verify: <command>` and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T022 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the phase 003 profile page, profile module and message file exist (`app/frontend/src/routes/profile/+page.svelte`, `lib/profile/index.ts`, `lib/core/i18n/messages/en/profile.json`). Verify: `(test -f app/frontend/src/routes/profile/+page.svelte && test -f app/frontend/src/lib/profile/index.ts && test -f app/frontend/src/lib/core/i18n/messages/en/profile.json && echo ready)` prints `ready`.
- [ ] T002 Confirm the phase 004 favourites store and route exist (`app/frontend/src/lib/mediafiles/favourites.svelte.ts`, `app/backend/internal/mediafiles/routes_favourites.go`). Verify: `(test -f app/frontend/src/lib/mediafiles/favourites.svelte.ts && rg -q '/api/v1/my/favourites' app/backend/internal/mediafiles/routes_favourites.go && echo ready)` prints `ready`.
- [ ] T003 Confirm the phase 005 files are absent (`app/frontend/src/routes/profile/favourites`, `app/frontend/src/lib/profile/ProfileFavourites.svelte`). Verify: `(test ! -e app/frontend/src/routes/profile/favourites/+page.svelte && test ! -e app/frontend/src/lib/profile/ProfileFavourites.svelte && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the favourite card model over the list answer, using the type and key of phase 004 (`app/frontend/src/lib/profile/profile-favourites.ts`). Verify: `(rg -q 'export function favouriteCard' app/frontend/src/lib/profile/profile-favourites.ts && ! rg -q '/metadata/' app/frontend/src/lib/profile/profile-favourites.ts && echo ok)` prints `ok`.
- [ ] T005 Add Vitest cases for the card model: Library title, outside title, both fallbacks, ref-only show and removed title (`app/frontend/src/lib/profile/profile-favourites.test.ts`). Verify: `(npm --prefix app/frontend run test -- profile-favourites.test.ts)` exits 0.
- [ ] T006 Add the `ProfileFavourites` component with the chips, `PosterCard` grid, heart buttons with Undo and focus, shelf variant for `/profile`, marks, loading, failed and empty states (`app/frontend/src/lib/profile/ProfileFavourites.svelte`). Verify: `(rg -q 'PosterCard' app/frontend/src/lib/profile/ProfileFavourites.svelte && rg -q 'Shelf' app/frontend/src/lib/profile/ProfileFavourites.svelte && rg -q 'EmptyState' app/frontend/src/lib/profile/ProfileFavourites.svelte && echo ok)` prints `ok`.
- [ ] T007 Add the thin `/profile/favourites` route page with `PageHeader`, back link and `ProfileFavourites` (`app/frontend/src/routes/profile/favourites/+page.svelte`). Verify: `(rg -q 'ProfileFavourites' app/frontend/src/routes/profile/favourites/+page.svelte && echo ok)` prints `ok`.
- [ ] T019 Add `ProfileDownload.svelte` with the add and ask sheets (`app/frontend/src/lib/profile/ProfileDownload.svelte`). Verify: `(rg -q 'AddMovieDialog' app/frontend/src/lib/profile/ProfileDownload.svelte && rg -q 'QuickAsk' app/frontend/src/lib/profile/ProfileDownload.svelte && echo ok)` prints `ok`.
- [ ] T020 Extend the profile browser tests for skeletons, the failed load on the page and on `/profile`, focus after a removal, `Undo`, the failed removal and no metadata request (`app/tests/profile/profile.spec.ts`). Verify: `(rg -q 'Undo' app/tests/profile/profile.spec.ts && echo ok)` prints `ok`.
- [ ] T008 Export the component and helper values from the profile module (`app/frontend/src/lib/profile/index.ts`). Verify: `(rg -q 'ProfileFavourites' app/frontend/src/lib/profile/index.ts && rg -q 'profile-favourites' app/frontend/src/lib/profile/index.ts && echo ok)` prints `ok`.
- [ ] T009 Add the `Favourite TV shows` and `Favourite movies` shelves below the profile summary (`app/frontend/src/routes/profile/+page.svelte`). Verify: `(rg -q 'ProfileFavourites' app/frontend/src/routes/profile/+page.svelte && echo ok)` prints `ok`.
- [ ] T010 Add the `profile.favourites` message keys (`app/frontend/src/lib/core/i18n/messages/en/profile.json`). Verify: `(rg -q '"profile.favourites.title"' app/frontend/src/lib/core/i18n/messages/en/profile.json && rg -q '"profile.favourites.emptyTitle"' app/frontend/src/lib/core/i18n/messages/en/profile.json && rg -q '"profile.favourites.onServer"' app/frontend/src/lib/core/i18n/messages/en/profile.json && rg -q '"profile.favourites.notOnServer"' app/frontend/src/lib/core/i18n/messages/en/profile.json && echo ok)` prints `ok`.
- [ ] T011 Add the `/profile/favourites` screen owner `Core` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(rg -n '"/profile/favourites":\s*Core' app/backend/internal/core/parts/table_screens.go)` prints one line.
- [ ] T012 Add `/profile/favourites` to the phone audit page list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(rg -n "'/profile/favourites'" app/tests/whole-app/phone-audit.spec.ts)` prints one line.
- [ ] T013 Extend the profile browser tests for the two shelves, `View all`, tabs and counts, hearts, Download as owner and member, hidden empty shelf, empty state, deleted title and Kid filter (`app/tests/profile/profile.spec.ts`). Verify: `(rg -q 'favourites' app/tests/profile/profile.spec.ts && echo ok)` prints `ok`.
- [ ] T014 Update the design system profile page folder and recapture its four PNG page pictures for the shelf, update the design system profile/favourites folder, its four PNG page pictures, `pages.json`, `pictures.json` and the general recipe, with a source tag, when the screen lands (`design-system/pages/profile/README.md`, `design-system/pages/profile/screenshots/`, `design-system/pages/profile/favourites/README.md`, `design-system/pages/profile/favourites/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `(rg -q 'profile/favourites' design-system/pages/pages.json && rg -q 'pages/profile/favourites/screenshots/desktop-light.png' design-system/pictures.json && echo ok)` prints `ok` and `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the frontend checks and unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T016 Run the profile browser project and the phone audit after the build (`app/tests/profile/profile.spec.ts`, `app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T021 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Run the Go parts test, the banned-word check, the design system check and the code skill checks (`app/backend/internal/core/parts/table_screens.go`, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `(go test ./app/backend/internal/core/parts/... && go test ./app/backend/cmd/holyarrs -run TestNoBannedWords && node design-system/scripts/check.mjs)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T018 Confirm this phase added no API route or store file (`app/backend/internal/mediafiles/routes_favourites_screen.go`). Verify: `(test ! -e app/backend/internal/mediafiles/routes_favourites_screen.go && test ! -e app/backend/internal/accounts/routes_favourites_screen.go && echo clean)` prints `clean`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/profile/favourites` shows both tabs with hearts and marks or Download, `/profile` shows both shelves with `View all`, the empty state works and all phase checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../004-favourites-api-store/spec.md`
- **Next phase**: See `../006-my-tv-shows/spec.md`
<!-- /ANCHOR:cross-refs -->

---
