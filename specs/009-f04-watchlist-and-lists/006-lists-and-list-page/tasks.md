---
title: "Tasks: Lists page and list view"
description: "Ordered tasks to create the list client and tests, build the list components and routes, wire menu, route map, screen owners, messages and browser tests, update the design system and recipe, and verify the phase."
trigger_phrases:
  - "lists and list page tasks"
  - "personal lists page tasks"
  - "list page watched count tasks"
  - "phase 6 watchlist lists tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Lists page and list view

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.

Shell variables: `R` is `.`, the root of the repository. `S` is `sk-code--holyarrs`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T033 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the list routes and screen owner file exist from phases 3 to 5 (`app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/core/parts/table_screens.go`). Verify: `test -f app/backend/internal/requests/routes_my_lists.go && test -f app/backend/internal/core/parts/table_screens.go && rg -q 'GET /api/v1/my/lists' app/backend/tools/structurecheck/testdata/route-table.txt && echo ready` prints `ready`.
- [ ] T002 Confirm the design system, skill recipe pack and route folders exist and `/lists` does not (`design-system/pages/pages.json`, `sk-code--holyarrs/references/recipes/frontend`, `app/frontend/src/routes/lists`). Verify: `test -f design-system/pages/pages.json && test -d sk-code--holyarrs/references/recipes/frontend && test ! -e app/frontend/src/routes/lists && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the personal list types, API client, count text, split, sort, list name (the message key for every `watchlist` list), delete words, `rowHref`, route guards and display resolver with at most 6 lookups at a time (`app/frontend/src/lib/requests/personal-lists.ts`). Verify: `rg -n 'export (async )?function (fetchLists|fetchList|createList|renameList|deleteList|resolveListDisplay|trimListName|listCountText|splitListItems|sortListItems|deleteListText)' app/frontend/src/lib/requests/personal-lists.ts` prints eleven lines.
- [ ] T004 Create the Vitest file for the API paths and pure helpers (`app/frontend/src/lib/requests/personal-lists.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` prints `Test Files  1 passed` and exits 0.
- [ ] T005 Create the New list and Rename list name sheet (`app/frontend/src/lib/requests/NewListSheet.svelte`). Verify: `rg -n 'trimListName|createList|renameList|requests\.personalLists\.name' app/frontend/src/lib/requests/NewListSheet.svelte` prints at least four lines.
- [ ] T006 Create the list title row with art, name, "{seen} of {aired} watched" or "Movie · {year}", "Watched {date}" and partly seen show progress bar (`app/frontend/src/lib/requests/ListRow.svelte`). Verify: `rg -n 'ProgressBar|seen_episodes|aired_episodes|ListDisplayItem' app/frontend/src/lib/requests/ListRow.svelte` prints at least four lines.
- [ ] T007 Create the list body with the hero, history off note, Not watched first rows, the "Watched (n)" group, owner menu and empty state (`app/frontend/src/lib/requests/ListItemsView.svelte`). Verify: `rg -n 'sortListItems|watchedHeading|historyOff|DeleteListSheet|ListHero|ListRow' app/frontend/src/lib/requests/ListItemsView.svelte` prints at least five lines.
- [ ] T008 Create the `/lists` route guard (`app/frontend/src/routes/lists/+page.ts`). Verify: `rg -n 'redirect|listFromQuery|/lists/' app/frontend/src/routes/lists/+page.ts` prints at least two lines.
- [ ] T009 Create the `/lists` page with list rows, New list button, Rename, Delete and the empty state below the Watchlist row (`app/frontend/src/routes/lists/+page.svelte`). Verify: `rg -n 'fetchLists|NewListSheet|personalLists\.newList|DeleteListSheet' app/frontend/src/routes/lists/+page.svelte` prints at least four lines.
- [ ] T010 Create the `/lists/[id]` route guard (`app/frontend/src/routes/lists/[id]/+page.ts`). Verify: `rg -n 'listIdFromUrl|redirect|/lists' 'app/frontend/src/routes/lists/[id]/+page.ts'` prints at least two lines.
- [ ] T011 Create the `/lists/[id]` page that loads one list and mounts `ListItemsView` (`app/frontend/src/routes/lists/[id]/+page.svelte`). Verify: `rg -n 'fetchList|resolveListDisplay|ListItemsView' 'app/frontend/src/routes/lists/[id]/+page.svelte'` prints at least three lines.
- [ ] T012 Export the new components and personal list helpers from the requests module border (`app/frontend/src/lib/requests/index.ts`). Verify: `rg -n 'ListRow|ListHero|ListItemsView|NewListSheet|DeleteListSheet|personal-lists\.ts' app/frontend/src/lib/requests/index.ts` prints at least four lines.
- [ ] T013 Add `frame.nav.lists` and the `requests.personalLists.*` keys (`app/frontend/src/lib/core/i18n/messages/en/frame.json`, `requests.json`). Verify: `rg -n 'frame\.nav\.lists' app/frontend/src/lib/core/i18n/messages/en/frame.json` prints one line and `rg -c 'requests\.personalLists\.' app/frontend/src/lib/core/i18n/messages/en/requests.json` prints at least 25.
- [ ] T014 Add the Lists row under Your stuff after Watch and before Calendar and add `Lists` to the nav test arrays. The phone tab bar and `appframe.spec.ts` are not changed (`app/frontend/src/routes/(frame)/nav.ts`, `nav.test.ts`). Verify: `rg -n "href: '/lists'" 'app/frontend/src/routes/(frame)/nav.ts'` prints one line, `git diff --name-only -- app/frontend/src/routes/+layout.svelte` prints nothing, and `(npm --prefix app/frontend run test -- 'src/routes/(frame)/nav.test.ts')` prints `Test Files  1 passed` and exits 0.
- [ ] T015 Map `lists` to the requests module (`app/frontend/src/structure-graph.ts`). Verify: `rg -n 'reports\|requests\|lists\|wishlist' app/frontend/src/structure-graph.ts` prints one line.
- [ ] T016 Add `/lists` and `/lists/[id]` as `Media` screen owners in the same commit as the page files (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts/...)` prints `ok` and exits 0.
- [ ] T017 Add `/lists` to phone audit pages and `/lists/[id]` to `notAudited` (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "'/lists'|'/lists/\[id\]'" app/tests/whole-app/phone-audit.spec.ts` prints two lines.
- [ ] T018 Add the `personal-lists` Playwright project matching the new spec (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'personal-lists'.*personal-lists\.spec\.ts" app/frontend/playwright.config.ts` prints one line.
- [ ] T019 Create the browser spec for list rows, list view, New list, Rename, Delete confirm, desktop and phone, light and dark and RTL, plus a row press, a double press on "Create list" and a failed delete (`app/tests/requests/personal-lists.spec.ts`). Verify: `rg -n '4 of 9 watched|Delete list|nothing is removed from the server|personal-lists' app/tests/requests/personal-lists.spec.ts` prints at least four lines.
- [ ] T032 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Update the design system page entries, page READMEs and screenshots for `/lists` and `/lists/[id]`, and add the lesson on a route guard that checks an id to the general page recipe in the same task (`design-system/pages/pages.json`, `pages/lists/README.md`, `pages/lists/[id]/README.md`, both `screenshots/` folders, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `test -f design-system/pages/lists/README.md && test -f 'design-system/pages/lists/[id]/README.md' && ls design-system/pages/lists/screenshots/*.png >/dev/null && ls 'design-system/pages/lists/[id]'/screenshots/*.png >/dev/null && rg -q 'route guard' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && echo ok` prints `ok` and `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T030 Create the list header with backdrop, breadcrumb, badge, title count, "By {name}", watched count with bar, sort control and "..." button (`app/frontend/src/lib/requests/ListHero.svelte`). Verify: `rg -n 'by_name|sortNotWatched|sortListOrder|ProgressBar' app/frontend/src/lib/requests/ListHero.svelte` prints at least four lines.
- [ ] T031 Create the delete question sheet with "Keep list" and "Delete list" (`app/frontend/src/lib/requests/DeleteListSheet.svelte`). Verify: `rg -n 'deleteListText|keepList|deleteList' app/frontend/src/lib/requests/DeleteListSheet.svelte` prints at least three lines.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T021 Run the Svelte type check (`app/frontend`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T022 Run the frontend lint (`app/frontend`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T023 Run the whole frontend unit suite including the new personal lists test and nav test (`app/frontend`). Verify: `(npm --prefix app/frontend run test)` exits 0 and prints `personal-lists.test.ts` as passed.
- [ ] T024 Run the frontend build and word check from a path without spaces (`app/frontend`). Verify: `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- [ ] T025 Run the personal lists browser project (`app/tests/requests/personal-lists.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0.
- [ ] T026 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T027 Run the backend screen owner tests (`app/backend/internal/core/parts`). Verify: `(go test ./app/backend/internal/core/parts/...)` prints `ok` and exits 0.
- [ ] T028 Check that no visible word sits in a page or component (`app/frontend/scripts/page-words.mjs`). Verify: `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found`.
- [ ] T029 Confirm no backend list route, request file or title page changed in this phase (`app/backend/internal/requests`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/backend/internal/requests app/frontend/src/lib/discover/TitlePage.svelte` prints nothing.
- [ ] T034 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/lists` lists personal lists as rows, a list opens with Not watched first and its count, New list and Rename work, Delete asks first with the copy that watched marks stay and nothing is removed from the server, and the frontend, browser, phone audit, Go parts and design system checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../005-list-progress-and-kid/spec.md`
- **Next phase**: See `../007-add-titles-and-ticks/spec.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
