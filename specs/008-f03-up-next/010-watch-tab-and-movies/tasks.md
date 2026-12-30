---
title: "Tasks: Phase 10: watch-tab-and-movies"
description: "Ordered tasks for the Movies to watch panel, the header buttons and list names in the Up next search."
trigger_phrases:
  - "watch tab and movies tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: watch-tab-and-movies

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0.
- [ ] T001 Confirm the parts of features 2 and 4 exist (`app/frontend/src/lib/discover/index.ts`, `lib/requests/personal-lists.ts`). Verify: `rg -c "TitleListButton|TitleFavouriteButton|missingSeasonLabel" app/frontend/src/lib/discover/index.ts` prints at least `3` and `rg -c "resolveListDisplay|actionFor|lookupForItem" app/frontend/src/lib/requests/personal-lists.ts` prints at least `3`.
- [ ] T002 Confirm Watch has its menu row from phase 003, which the phone sheet shows (`app/frontend/src/routes/(frame)/nav.ts`). Verify: `rg -n "href: '/watch'" app/frontend/src/routes/'(frame)'/nav.ts` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Leave the phone tab bar and the sheet as they are (`app/frontend/src/routes/+layout.svelte`). Verify: `git diff --name-only -- app/frontend/src/routes/+layout.svelte` prints nothing.
- [ ] T004 [P] Create the movie helpers and their tests (`app/frontend/src/lib/requests/watch-movies.ts`, `watch-movies.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0.
- [ ] T005 Create `MoviesToWatch` with panel and row layout, one tap Download and Request (`app/frontend/src/lib/requests/MoviesToWatch.svelte`, `lib/requests/index.ts`). Verify: `rg -n "resolveListDisplay|ListDownload|in_cinemas|actionFor" app/frontend/src/lib/requests/MoviesToWatch.svelte` prints at least three lines.
- [ ] T006 Confirm feature 2 added the `bookmark` icon that its lists button draws (`app/frontend/src/lib/ui/Icon.svelte`). Verify: `rg -c "bookmark" app/frontend/src/lib/ui/Icon.svelte` prints at least `1`.
- [ ] T007 Create the header buttons part (`app/frontend/src/lib/discover/UpNextHeroActions.svelte`, `lib/discover/index.ts`). Verify: `rg -n "missingSeasonLabel|TitleListButton|TitleFavouriteButton|tab=library" app/frontend/src/lib/discover/UpNextHeroActions.svelte` prints at least four lines.
- [ ] T008 Add the phone sections, the panel, the poster row and the header snippets to the Watch page (`app/frontend/src/routes/watch/+page.svelte`). Verify: `rg -n "MoviesToWatch|UpNextHeroActions|watch.section" app/frontend/src/routes/watch/+page.svelte` prints at least four lines.
- [ ] T009 Pass list names to the search and filter of the Up next page and add the list choice (`app/frontend/src/routes/watch/up-next/+page.svelte`, `lib/mediafiles/UpNextFilter.svelte`, `lib/mediafiles/watch-view.ts`, `watch-view.test.ts`). Verify: `rg -n "listNamesByTitle" app/frontend/src/routes/watch/up-next/+page.svelte` prints at least one line.
- [ ] T010 Add the section, movies, header and filter keys (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `rg -c '"watch\.(section|movies)\.' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints `10`.
- [ ] T011 Write the browser tests (`app/tests/upnext/watch-tab-movies.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch --grep "menu sheet|movies panel|header buttons|phone sections|list search")` exits 0.
- [ ] T012 Update the design system page, its pictures and the two skill files, in the same commit (`design-system/pages/watch/`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`, `references/frontend/routes-and-guards.md`). Verify: `(node design-system/scripts/check.mjs)` prints `design check: ok`, and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exit 0.
- [ ] T020 Leave dropped movies out of Movies to watch, read with `loadDropped` of `011-dropped-and-rewatched-shows`, with its test (`app/frontend/src/lib/requests/watch-movies.ts`, `app/frontend/src/lib/requests/MoviesToWatch.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Verify REQ-001 and REQ-002 (`watch-tab-movies.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch --grep "menu sheet")` exits 0.
- [ ] T014 Verify REQ-003 to REQ-005. Verify: `(npm --prefix app/frontend run e2e -- --project=watch --grep "movies panel")` exits 0 and `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0.
- [ ] T015 Verify REQ-006 and REQ-007. Verify: `(npm --prefix app/frontend run e2e -- --project=watch --grep "header buttons")` exits 0.
- [ ] T016 Verify REQ-008 and REQ-009. Verify: `(npm --prefix app/frontend run e2e -- --project=watch --grep "phone sections|list search")` exits 0.
- [ ] T017 Run check, lint, unit tests and build. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T019 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T018 Verify REQ-010 and REQ-011. Verify: `(npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The Watch page matches `shots/watch-d.jpg` and `shots/watch-p1.jpg`, apart from the tab bar that `013/manage-into-profile` changes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
