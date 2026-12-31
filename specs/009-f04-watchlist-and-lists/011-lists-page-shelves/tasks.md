---
title: "Tasks: Phase 11: lists-page-shelves"
description: "Ordered tasks to build the Watchlist shelves and tiles, the featured list, the side cards and the kind filter, and to verify the Lists page."
trigger_phrases:
  - "lists page shelves tasks"
  - "watchlist shelves tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: lists-page-shelves

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Every command runs from the root of the repository. This phase declares no Watch Set.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T017 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-04` exits 0.
- [ ] T001 Confirm the parts of phases 008 and 010 exist (`app/frontend/src/lib/requests`). Verify: `(ls app/frontend/src/lib/requests/ListDownload.svelte app/frontend/src/lib/requests/ListSection.svelte app/frontend/src/lib/requests/ListCard.svelte)` prints three paths.
- [ ] T002 Confirm the item fields of phase 009 exist (`app/backend/internal/requests`). Verify: `(rg -n 'runtime_minutes|in_cinemas|aired_seasons' app/backend/internal/requests)` prints matching lines.
- [ ] T003 [P] Confirm the unit tests pass before the change (`app/frontend`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add `shelfItems`, `shelfCounts`, `showCaption`, `movieCaption`, `featuredList` and `sideCards` (with a shared Watchlist), and the cap of 20, with tests (`app/frontend/src/lib/requests/personal-lists.ts`, `personal-lists.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0.
- [ ] T005 Add the new message keys (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -n '"requests\.personalLists\.(shelfShows|viewAll|tileCinemas)"' app/frontend/src/lib/core/i18n/messages/en/requests.json)` prints three lines.
- [ ] T006 Create the Watchlist shelves and tiles (`app/frontend/src/lib/requests/WatchlistShelves.svelte`). Verify: `(rg -n 'Shelf|shelfCounts|showCaption|movieCaption|tileNext' app/frontend/src/lib/requests/WatchlistShelves.svelte)` prints at least five lines.
- [ ] T007 Create the featured list (`app/frontend/src/lib/requests/FeaturedList.svelte`). Verify: `(rg -n 'actionFor|serverWords|ProgressBar|sortNotWatched' app/frontend/src/lib/requests/FeaturedList.svelte)` prints at least four lines.
- [ ] T008 Add the side card variant, also for a shared Watchlist, and export the two parts (`app/frontend/src/lib/requests/ListCard.svelte`, `index.ts`). Verify: `(rg -n "side|WatchlistShelves|FeaturedList" app/frontend/src/lib/requests/ListCard.svelte app/frontend/src/lib/requests/index.ts)` prints matching lines.
- [ ] T009 Rebuild the body of `/lists` with the two detail reads, both views, the phone header and `ListDownload` (`app/frontend/src/routes/lists/+page.svelte`). Verify: `(rg -n 'WatchlistShelves|FeaturedList|featuredList|ListDownload' app/frontend/src/routes/lists/+page.svelte)` prints at least four lines.
- [ ] T010 Add the kind filter to the list page (`app/frontend/src/routes/lists/[id]/+page.ts`, `+page.svelte`, `app/frontend/src/lib/requests/ListItemsView.svelte`). Verify: `(rg -n 'kind' 'app/frontend/src/routes/lists/[id]/+page.ts')` prints matching lines.
- [ ] T011 Add browser cases for shelves, captions, View all, the TV shows walk, the Movies one press, the featured card, a long shelf, a failed detail read, the filter chip, a shared Watchlist card and tile, the tiles and the folding sections (`app/tests/requests/personal-lists.spec.ts`). Verify: `(rg -n 'View all|Personal lists|in cinemas now' app/tests/requests/personal-lists.spec.ts)` prints at least three lines.
- [ ] T016 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T012 Update the `/lists` design system page and screenshots, and add the lesson on public props to the general UI part recipe (`design-system/pages/lists/README.md`, `screenshots/`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'public props' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md)` prints a matching line and exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run check, lint, unit tests and build (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T014 Run the browser project and the phone audit (`app/tests`). Verify: `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T015 Confirm no backend file changed (`app/backend`). Verify: `git diff --name-only -- app/backend` prints nothing.
- [ ] T018 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/lists` matches `lists-d`, `lists-p1`, `lists-cov-d` and `lists-p2`, and all checks pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../010-watchlist-ui-and-download/spec.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
<!-- /ANCHOR:cross-refs -->

---
