---
title: "Feature Specification: Phase 10: watch-tab-and-movies"
description: "The concept page shows a Movies to watch panel from the Watchlist and a header with download, check releases, lists and favourite buttons. No earlier phase builds them. This phase adds them. The phone tab bar changes later, in 013/manage-into-profile."
trigger_phrases:
  - "watch tab and movies"
  - "phase 10 watch tab and movies"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: watch-tab-and-movies

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 10 of 11 |
| **Predecessor** | 009-tick-moves-row |
| **Successor** | 011-dropped-and-rewatched-shows |
| **Handoff Criteria** | The Movies to watch panel and section, and the header buttons pass their tests, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Up next specification.

**Scope Boundary**: Frontend only. Add the phone section headings "TV shows" and "Movies", add the Movies to watch panel and phone poster row, add the header buttons beside the tick, and let the Up next page search and filter by list name. No backend route, table, migration or permission changes. The phone tab bar stays as it is: the pictures show Explore, Watch, Lists, Calendar and Profile, and `013/manage-into-profile` builds that bar in one step (shared decision 68). Until then Watch and Lists stand in the menu sheet.

**Dependencies**:
- `../006-watch-page-groups/` for `UpNextHero` with its `actions` and `more` snippets, the Up next page, `filterShows` and `UpNextFilter`.
- `../007-download-ask-and-panel/` for the Downloading panel and the page download rows, and `../003-watch-page-list-view/` for `nextKind`.
- `../009-tick-moves-row/` for the tick in the header.
- `../../007-f02-title-page-buttons/002-download-labels-check-releases/` for `missingSeasons` and `missingSeasonLabel` from `lib/discover/index.ts`.
- `../../007-f02-title-page-buttons/003-movie-download-add-sheet/` for the one tap movie add in `AddMovieDialog` (shared decision 30).
- `../../007-f02-title-page-buttons/008-lists-and-favourite-buttons/` for `TitleListButton` and `TitleFavouriteButton`.
- `../../009-f04-watchlist-and-lists/006-lists-and-list-page/` for `/lists`, `fetchLists`, `fetchList` and `resolveListDisplay`.
- `../../009-f04-watchlist-and-lists/009-watchlist-read-and-state/` for `server_state`, `in_cinemas` and `watched` on list items.
- `../../009-f04-watchlist-and-lists/010-watchlist-ui-and-download/` for `ListDownload`, `actionFor`, `serverWords` and `ownWatchlist`.
- `../../009-f04-watchlist-and-lists/010-watchlist-ui-and-download/` for `actionFor` and `lookupForItem`.

**Deliverables**:
- `MoviesToWatch.svelte` in `lib/requests` with a desktop panel and a phone poster row.
- `UpNextHeroActions.svelte` in `lib/discover` with season Download, Check releases, lists and favourite buttons.
- List names in the Up next search and filter.
- Tests, design system pages and two code skill files.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phases 002 to 009 the Watch page shows no movie from the Watchlist, and its header cannot download the missing seasons, check releases, or set lists and favourite. The pictures `shots/watch-d.jpg`, `shots/watch-p1.jpg` and `shots/watch-p2.jpg` show all of these.

### Purpose
Make the Watch page match the concept pictures.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "DownloadingPanel|MoviesToWatch|href: '/watch'" app/frontend/src || echo "no matches"
no matches
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Put the phone Watch page into two sections that fold, "TV shows" (the Up next block) and "Movies".
- Add "Movies to watch": on desktop a panel under Downloading with the heading, "Watchlist, {n}", the first six movies and "See all {n}". Each row has poster, name, year or release words, and "On server" or a Download button. On phone a row of posters with a Download button under each missing one.
- Download a movie with one tap, as shared decision 30 says. People without `manage_library` who may ask see Request.
- Add the header buttons: "Download season {n}" or "Download seasons {from} to {to}", "Check releases", the lists button and the heart, around the tick of phase 009.
- Let the search field and the filter of the Up next page match list names.

### Out of Scope
- Backend work. Every route used here exists or is built by features 2, 4 and 8.
- Any change to the phone tab bar, the Manage or More sheet, or `routes/+layout.svelte`. Phase `../../013-f08-personal-profile/011-manage-into-profile/` makes the whole bar change (shared decisions 31 and 68).
- `/profile`. Phase `../../013-f08-personal-profile/003-own-profile-first-cut/` adds it.
- The tick itself and its Undo. Phase `009-tick-moves-row` owns them.
- A second list or favourite client. The buttons of feature 2 are used as they are.
- A second add or ask flow for movies. `ListDownload` and the helpers of feature 4 are used as they are.
- The drop itself and `loadDropped`. Phase `011-dropped-and-rewatched-shows` owns them and is built first.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Phone sections, movies panel and row, header buttons |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Modify | Read list names and pass them to `filterShows` |
| `app/frontend/src/lib/requests/MoviesToWatch.svelte` | Create | Panel and phone poster row |
| `app/frontend/src/lib/requests/watch-movies.ts` | Create | Pure helpers: movie rows, release words, list names per title |
| `app/frontend/src/lib/requests/watch-movies.test.ts` | Create | Vitest for the helpers |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export the part and helpers |
| `app/frontend/src/lib/mediafiles/UpNextFilter.svelte` | Modify | Optional list choice |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | `filterShows` takes an optional list |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Test the list filter |
| `app/frontend/src/lib/discover/UpNextHeroActions.svelte` | Create | Season Download, Check releases, lists and heart |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `UpNextHeroActions` |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | Section, movies and header words |
| `app/tests/upnext/watch-tab-movies.spec.ts` | Create | Browser tests |
| `design-system/pages/watch/README.md` | Modify | Panel, sections, header buttons |
| `design-system/pages/watch/screenshots/` | Modify | Four fresh pictures |
| `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md` | Modify | A part composed from several modules |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | The guard of the header buttons |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | This phase does not change the phone tab bar. On a phone, Watch is reached from the menu sheet through its row from phase 003. | `git diff --name-only -- app/frontend/src/routes/+layout.svelte` prints nothing, and `(npm --prefix app/frontend run e2e -- --project=watch --grep "menu sheet")` exits 0. |
| REQ-002 | The new list and movie links stay inside the pages that exist. The menu sheet still reaches Watch and Lists for an owner and a member. | The "menu sheet" test opens the sheet as both and reaches `/watch` and `/lists`. |
| REQ-003 | The Movies to watch panel shows the movies of the person's Watchlist in list order, the first six, with "Watchlist, {n}" and "See all {n}" linking to `/lists/{id}`. It is hidden when the Watchlist has no movie. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "movies panel")` exits 0 with seven movies and with none. |
| REQ-004 | A movie with `server_state` `on_server` shows "On server". A `not_on_server` movie shows Download to people with `manage_library` and Request to people who may only ask. A Download adds at once and then opens the sheet with quality, Start looking and Undo. A movie already in the Library without a file starts a search. | The "movies panel" test checks the one tap add, the search call for a Library title and the Request dialog for a member. |
| REQ-005 | A `not_out_yet` movie shows "In cinemas." when its list item has `in_cinemas`, else "Not out yet.", followed by "Downloads by itself when out." when it has a `title_id`. It shows no Download. | `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0 with the four cases. |
| REQ-006 | The header shows "Download seasons" for the seasons with aired episodes not in the Library and not downloading now, only to people with `manage_library`. A press keeps each season up to date and starts its search. "Check releases" opens `/library/{title_id}?tab=library`. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "header buttons")` exits 0 and checks the label, the calls and that a member sees neither button. |
| REQ-007 | The header shows the lists button and the heart of feature 2 after the tick. | The "header buttons" test finds both and presses them. |
| REQ-013 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-03 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | On phones the Watch page has the headings "TV shows" and "Movies", each with a fold control that hides its block. The "Movies" heading is left out when the Watchlist has no movie. Movies show also when no show is up next. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "phone sections")` exits 0. |
| REQ-009 | The Up next search and filter match list names. | The "list search" test types a list name and sees only the shows on that list. |
| REQ-010 | The screens work in light and dark, right to left, and at 360 px without sideways scroll. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-011 | Design system pages and the two skill files change together in one commit. | `(node design-system/scripts/check.mjs)` prints `design check: ok`, and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exit 0. |
| REQ-012 | A movie the person dropped is not in Movies to watch, on desktop or phone, and is not counted in "Watchlist, {n}". It stays on the list (shared decision 127). | `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0 with a dropped movie. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=watch)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 2, 4 and 8 parts named in Phase Context | The panel or the buttons cannot be built | `depends_on` in the phase list names them. Build after them. |
| Risk | Until `013/manage-into-profile` runs, the phone pages differ from the pictures in the tab bar | Watch is two taps away on a phone | The menu sheet holds it. The design system page says the bar changes later. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Who changes the phone tab bar? Decision: `013/manage-into-profile`, once and for all new pages. The tabs are Home, Watch, Lists, Calendar and Profile, and that phase waits for nothing more (shared decision 102).
- Which movies does the panel show? Decision: the Watchlist only, in its order. Watched movies are already hidden by the read.
<!-- /ANCHOR:questions -->

---
