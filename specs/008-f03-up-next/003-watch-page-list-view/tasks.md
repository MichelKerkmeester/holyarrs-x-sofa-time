---
title: "Tasks: Watch page list view"
description: "Ordered tasks to add the /watch list page, helper and row, Your stuff entry, messages, view names, screen part row, browser tests, phone audit coverage, design system docs and code skill pointers."
trigger_phrases:
  - "watch page list view tasks"
  - "phase 3 watch page list view checklist"
  - "watch route list tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: watch-page-list-view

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every Verify command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T025 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the Up next route stands from phase 2 (`app/backend/internal/mediaservers/routes.go`). Verify: `rg -n 'GET /api/v1/my/up-next' app/backend/internal/mediaservers/routes.go` prints one line.
- [ ] T002 Confirm the Calendar screen part row and the Your stuff nav rows stand (`app/backend/internal/core/parts/table_screens.go`, `app/frontend/src/routes/(frame)/nav.ts`). Verify: `rg -n '"/calendar":|/calendar.*frame.nav.calendar' app/backend/internal/core/parts/table_screens.go app/frontend/src/routes/'(frame)'/nav.ts` prints two lines.
- [ ] T003 Confirm the design system page scripts and code skill recipe files exist (`design-system`, `sk-code--holyarrs`). Verify: `ls design-system/pages/pages.json design-system/scripts/check.mjs sk-code--holyarrs/references/recipes/frontend/add-a-page.md sk-code--holyarrs/references/recipes/frontend/add-messages.md sk-code--holyarrs/references/frontend/testing-and-checks.md` prints five paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the Watch helper with API types, sort helpers, `nextKind`, `stateKey`, `watchCode` and the other display rules (`app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `rg -n 'export type UpNextAnswer|export function sortShows|export function isMissingNext' app/frontend/src/lib/mediafiles/watch-view.ts` prints three lines.
- [ ] T005 Add Vitest tests for sort order, account pick, `nextKind` and `stateKey` over every Slot state and the empty string, and `watchCode` beside the helper (`app/frontend/src/lib/mediafiles/watch-view.test.ts`). Verify: `(cd app/frontend && npx vitest run src/lib/mediafiles/watch-view.test.ts)` exits 0.
- [ ] T006 Create the list row part with next episode code, episodes left, aired episode counts, progress bar, server state and Download button (`app/frontend/src/lib/mediafiles/UpNextRow.svelte`). Verify: `ls app/frontend/src/lib/mediafiles/UpNextRow.svelte` prints the path.
- [ ] T007 Create the Watch list page with loading, empty, error, sort, live refresh and Download handling (the three answers in the plan), render the list whenever `shows` is not empty also when `enabled` is false, and show the watch-history-off note above non-empty rows (`app/frontend/src/routes/watch/+page.svelte`). Verify: `rg -n 'my/up-next|UpNextRow|searchBody|watchHistoryOff' app/frontend/src/routes/watch/+page.svelte` prints at least four lines.
- [ ] T008 Export the helper functions and `UpNextRow` from the mediafiles module (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n 'UpNextRow' app/frontend/src/lib/mediafiles/index.ts` prints one line.
- [ ] T009 Add `frame.nav.watch` with the word `Watch` (`app/frontend/src/lib/core/i18n/messages/en/frame.json`). Verify: `rg -n 'frame.nav.watch' app/frontend/src/lib/core/i18n/messages/en/frame.json` prints one line.
- [ ] T010 Create the Watch page message file with every key and text in the plan's English texts table (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `rg -n 'watch.title|watch.watchHistoryOffTitle|watch.notLinkedTitle|watch.emptyTitle|watch.download' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints five lines.
- [ ] T011 Add the `watch` icon and the Watch row first under Your stuff in the nav builder (`app/frontend/src/lib/ui/Icon.svelte`, `app/frontend/src/routes/(frame)/nav.ts`). Verify: `rg -n "href: '/watch'.*icon: 'watch'" app/frontend/src/routes/'(frame)'/nav.ts` prints one line and `rg -n '^\s+watch:' app/frontend/src/lib/ui/Icon.svelte` prints one line. Also add `watch` inside the index markers of `design-system/assets/icons.md`, then `(node design-system/scripts/check-icons.mjs)` exits 0.
- [ ] T012 Update the three Your stuff expected arrays in the nav tests (`app/frontend/src/routes/(frame)/nav.test.ts`). Verify: `rg -n "'Watch'" app/frontend/src/routes/'(frame)'/nav.test.ts | wc -l` prints `3`.
- [ ] T013 Add `watch.view` and `watch.sort` to the view name union, add `watch.sort` to `viewNames` and its test (`app/frontend/src/lib/core/views.svelte.ts`, `app/backend/internal/accounts/saved_views.go`, `app/backend/internal/accounts/saved_views_test.go`). Verify: `rg -n "'watch.view'.*'watch.sort'" app/frontend/src/lib/core/views.svelte.ts` prints one line and `(go test ./app/backend/internal/accounts -run TestMyViews)` exits 0.
- [ ] T014 Add `"/watch": Media` to the screen part table beside Calendar (`app/backend/internal/core/parts/table_screens.go`). Verify: `rg -n '"/watch":' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] T015 Add the `watch` project for `**/upnext/watch-*.spec.ts` to the Playwright projects (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'watch'" app/frontend/playwright.config.ts` prints one line.
- [ ] T016 Create the Watch list browser spec for desktop, phone, the heading, the sort pill, aired count text, rows with `enabled:false`, empty states, retry, Download visibility (none while the episode is downloading), a Download press that queues nothing, one that succeeds, one that fails with 409, and refresh (`app/tests/upnext/watch-list.spec.ts`). Verify: `ls app/tests/upnext/watch-list.spec.ts` prints the path.
- [ ] T017 Add `'/watch'` to the phone audit page list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "'/watch'" app/tests/whole-app/phone-audit.spec.ts` prints one line.
- [ ] T018 Update the design system Watch page folder and the code skill in the same commit (`design-system/pages/pages.json`, `design-system/pages/README.md`, `design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `design-system/pages/watch/code/`, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`, `sk-code--holyarrs/references/recipes/frontend/add-messages.md`, `sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -n '/watch' design-system/pages/pages.json` prints one line, `find design-system/pages/watch/screenshots -type f | wc -l` prints `4`, and `rg -l 'watch' sk-code--holyarrs/references/recipes/frontend/add-a-page.md sk-code--holyarrs/references/recipes/frontend/add-messages.md sk-code--holyarrs/references/frontend/testing-and-checks.md | wc -l` prints `3`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run the frontend checks, lint, unit tests and build (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- [ ] T020 Run the parts Go test, the saved views test and the structure check (`app/backend`). Verify: `(go test ./app/backend/internal/core/parts/... && go test ./app/backend/internal/accounts -run TestMyViews && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T021 Run the Watch browser project (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] T022 Run the phone audit for `/watch` (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T024 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 Run the design system check and the code skill checks (`design-system/scripts/check.mjs`, `sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs)` exits 0, `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md` exits 0, and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T026 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/watch` opens from Your stuff at desktop and phone width, `watch-list.spec.ts` passes, and the design system driver exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../002-up-next-backend/spec.md`
- **Successor phase**: See `../004-poster-grid-view/spec.md`
- **Later groups phase**: See `../006-watch-page-groups/spec.md`
- **Later tick phase**: See `../009-tick-moves-row/spec.md`
- **Code skill topic**: See `../../001-holyarrs-code-skill/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---
