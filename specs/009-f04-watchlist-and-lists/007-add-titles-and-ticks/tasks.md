---
title: "Tasks: Add titles and ticks"
description: "Ordered tasks to add the Add titles page, extend the list client with search, add, aired episode and tick helpers, add the row tick with Undo, extend unit and browser tests, update the list page design system docs and the general recipe, and verify the phase."
trigger_phrases:
  - "add titles and ticks tasks"
  - "list add titles page tasks"
  - "tick list row tasks"
  - "phase 7 watchlist lists tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Add titles and ticks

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

- [ ] T023 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0.
- [ ] T001 Confirm the phase 5 and 6 list files and route pages exist (`app/frontend/src/lib/requests/ListItemsView.svelte`, `ListRow.svelte`, `personal-lists.ts`, `app/frontend/src/routes/lists/[id]/+page.svelte`). Verify: `test -f app/frontend/src/lib/requests/ListItemsView.svelte && test -f app/frontend/src/lib/requests/ListRow.svelte && test -f app/frontend/src/lib/requests/personal-lists.ts && test -f 'app/frontend/src/routes/lists/[id]/+page.svelte' && echo ready` prints `ready`.
- [ ] T002 Confirm feature 1 play routes and marking helpers exist (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n 'POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|GET /api/v1/my/watched/\{kind\}/\{key\}' app/backend/tools/structurecheck/testdata/route-table.txt` prints three lines and `rg -n 'markMovie|markSeason|removeWatched|restoreWatched|removePlay|episodeNumbers|playTarget|isAired|PlayTick' app/frontend/src/lib/mediafiles/index.ts` prints matching lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the add title, search, tick, undo and failure keys to the requests messages (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `rg -c 'requests\.personalLists\.(addTitles|searchLabel|searchPlaceholder|ticked|undo|tickFailed)' app/frontend/src/lib/core/i18n/messages/en/requests.json` prints `6` or more.
- [ ] T004 Extend the personal list client with `titleKey`, `searchTitles`, `mergeSearchResults`, `addBody`, `addListItem`, `airedEpisodesFor`, `groupEpisodesBySeason`, `tickListMessage`, `tickListItem` and `untickListItem` over feature 1's exports (`app/frontend/src/lib/requests/personal-lists.ts`). Verify: `rg -n 'export (async )?function (titleKey|searchTitles|mergeSearchResults|addBody|addListItem|airedEpisodesFor|groupEpisodesBySeason|tickListMessage|tickListItem|untickListItem)' app/frontend/src/lib/requests/personal-lists.ts` prints ten lines.
- [ ] T005 Create the add page and view with breadcrumb, "To {name}", "Done", search, results with "On server", "+ Add" and "Added", and loading, empty and failed states (`app/frontend/src/routes/lists/[id]/add/+page.svelte`, `+page.ts`, `app/frontend/src/lib/requests/AddTitlesView.svelte`). Verify: `rg -n 'searchTitles|addListItem|personalLists\.searchLabel|personalLists\.toList|personalLists\.done' app/frontend/src/lib/requests/AddTitlesView.svelte` prints at least five lines.
- [ ] T006 Mount feature 1's `PlayTick` in the list row with `pressed={item.watched}`, `episodes={[]}`, `pending` and `ontick`, draw the partial ring and the highlight, and hide the tick in the two no-tick cases (`app/frontend/src/lib/requests/ListRow.svelte`). Verify: `rg -n 'PlayTick|pressed=\{|episodes=\{|pending|ontick' app/frontend/src/lib/requests/ListRow.svelte` prints at least five lines and `rg -n 'data-testid="list-tick"|aria-pressed' app/frontend/src/lib/requests/ListRow.svelte` prints no line.
- [ ] T007 Wire the "Add titles" menu entry and empty state button, the tick with Undo, the untick question with its Undo and the failure state in the list body (`app/frontend/src/lib/requests/ListItemsView.svelte`). `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). A list row passes `episodes={[]}`, so the tick reads nothing and asks nothing. Verify: `rg -n 'personalLists\.addTitles|tickListItem|untickListItem|removePlay|restoreWatched|untickQuestion' app/frontend/src/lib/requests/ListItemsView.svelte` prints at least six lines.
- [ ] T008 Pass the reload callback and refresh the list after add, tick and Undo on the list page (`app/frontend/src/routes/lists/[id]/+page.svelte`). Verify: `rg -n 'onchanged|fetchList|resolveListDisplay' 'app/frontend/src/routes/lists/[id]/+page.svelte'` prints at least three lines.
- [ ] T009 Extend the unit tests for the key rule, lookup paths, add body, movie tick, no-tick cases, show aired filtering, remapped numbers, full Undo set, untick episode list, the unchanged value passed to `restoreWatched`, a failure in the second season, a late search answer, the Kid and nothing-aired no-tick cases and toast words (`app/frontend/src/lib/requests/personal-lists.test.ts`). The Undo set keeps each `import_run_id`. Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` prints `Test Files  1 passed` and exits 0.
- [ ] T010 Extend the browser spec for Add titles, tick Arrival through the shared `PlayTick`, Undo, reload, failed tick, second person, desktop and phone, light and dark and RTL (`app/tests/requests/personal-lists.spec.ts`). Verify: `rg -n 'Add titles|Blade Runner|5 of 9 watched|4 of 9 watched|play-tick|Undo' app/tests/requests/personal-lists.spec.ts` prints at least six lines.
- [ ] T011 Add the `/lists/[id]/add` screen owner row and phone audit entry, write its design system page, update the `/lists/[id]` page and add the lesson on the shared tick to the general UI part recipe (`app/backend/internal/core/parts/table_screens.go`, `app/tests/whole-app/phone-audit.spec.ts`, `design-system/pages/pages.json`, `pages/lists/[id]/README.md`, `pages/lists/[id]/add/`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs)` exits 0 and `rg -n 'PlayTick' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints at least one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the Svelte type check (`app/frontend`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T013 Run the frontend lint (`app/frontend`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T014 Run the whole frontend unit suite including the extended personal lists tests (`app/frontend`). Verify: `(npm --prefix app/frontend run test)` exits 0 and prints `personal-lists.test.ts` as passed.
- [ ] T015 Run the frontend build and word check from a path without spaces (`app/frontend`). Verify: `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- [ ] T016 Run the personal lists browser project including Add titles and Tick Arrival (`app/tests/requests/personal-lists.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0.
- [ ] T017 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T018 Check that no visible word sits in a page or component (`app/frontend/scripts/page-words.mjs`). Verify: `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found`.
- [ ] T022 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Run the design system check (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Confirm the only backend edit is the screen owner file and the title page is unchanged (`app/backend`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/backend app/frontend/src/lib/discover/TitlePage.svelte` prints only `app/backend/internal/core/parts/table_screens.go`.
- [ ] T021 Confirm `personal-lists.ts` holds no play client or play route literal (`app/frontend/src/lib/requests/personal-lists.ts`). Verify: `rg -n '/my/plays|/my/unwatched|/titles/.*/watched' app/frontend/src/lib/requests/personal-lists.ts` prints no line and `rg -n 'playTarget|markMovie|markSeason|removeWatched|restoreWatched' app/frontend/src/lib/requests/personal-lists.ts` prints matching lines.
- [ ] T024 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Add titles searches and adds on and off server without a download, Tick Arrival moves the count from 4 to 5 of 9 and the row to Watched, Undo restores both, and the frontend, browser, phone audit and design system checks pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../006-lists-and-list-page/spec.md`
- **Next phase**: See `../008-sharing-order-covers/spec.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
