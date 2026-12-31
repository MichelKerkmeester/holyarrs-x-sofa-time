---
title: "Feature Specification: Add titles and ticks"
description: "A personal list opens with rows and a watched count but has no way to search for a title and add it or to tick a row as watched. This phase adds an Add titles page that searches on and off the server without downloading, a tick on each list row that saves the person's play through feature 1's routes with Undo, and refresh of the count and Not watched first order."
trigger_phrases:
  - "add titles and ticks"
  - "list add titles page"
  - "tick list row"
  - "phase 7 watchlist lists"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Add titles and ticks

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
| **Phase** | 7 of 11 |
| **Predecessor** | 006-lists-and-list-page |
| **Successor** | 008-sharing-order-covers |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0, the `personal-lists` browser project and phone audit pass, and `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Watchlist and personal lists specification.

**Scope Boundary**: Add the Add titles page, the list row tick with Undo and the list refresh after both. Use feature 1's plays routes and shared marking helpers. Ship the smallest useful version: a person can make a personal list, add titles on or off the server, tick a row watched and take the mark back. Do not add Download or Request on rows, Watchlist details, suggestions, sharing, reorder drag, covers or the Covers view.

**Dependencies**:
- `../006-lists-and-list-page/` for the list pages, `ListRow`, `ListItemsView`, `personal-lists.ts` and the `personal-lists` browser project.
- `../004-list-items-api/` for `POST /api/v1/my/lists/{id}/items` and `DELETE /api/v1/my/lists/{id}/items/{itemId}`.
- `../005-list-progress-and-kid/` for list item progress fields and Kid filtering.
- `specs/006-f01-watched-history/004-personal-plays-api/` and `006-episode-tick/` and `007-dates-and-month-api/` and `008-mark-controls-and-sheets/` and `010-marks-outside-library/` for the play routes, plays store, marking parts and movie TMDB id rule.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for merged per-viewer title state.
- `specs/001-holyarrs-code-skill/` and `specs/002-holyarrs-design-system/` for the general recipe and page docs.

**Deliverables**:
- New route `lists/[id]/add` with `+page.svelte` and `+page.ts`, new `AddTitlesView.svelte` and edits to `ListRow.svelte`, `ListItemsView.svelte`, `personal-lists.ts`, `personal-lists.test.ts` and `routes/lists/[id]/+page.svelte`.
- New English keys in `messages/en/requests.json`.
- Extended browser spec `app/tests/requests/personal-lists.spec.ts`.
- Design system page docs and screenshots for `/lists/[id]/add` and updated ones for `/lists/[id]`, one screen owner row, and one lesson in the general UI part recipe of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The list page from phase 6 shows existing item rows but has no Add titles control and `ListRow.svelte` has no tick. The list route can store items through `POST /api/v1/my/lists/{id}/items` and feature 1 can save plays through `POST /api/v1/my/plays`, but nothing on the page calls them. A person cannot put a title on a list by search, cannot tick a row watched, and gets no Undo, so the smallest useful version of personal lists is not shipped.

### Purpose
Let a person search and add a title on or off the server without a download, tick a row to save a play with Undo, untick it after a question with one Undo, and see the watched count and Not watched first order update.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/requests/AddTitlesView.svelte app/frontend/src/lib/requests/ListItemsView.svelte app/frontend/src/lib/requests/ListRow.svelte app/tests/requests/personal-lists.spec.ts 2>&1
ls: app/frontend/src/lib/requests/AddTitlesView.svelte: No such file or directory
ls: app/frontend/src/lib/requests/ListItemsView.svelte: No such file or directory
ls: app/frontend/src/lib/requests/ListRow.svelte: No such file or directory
ls: app/tests/requests/personal-lists.spec.ts: No such file or directory
rg -n "my/lists|my/plays" app/frontend/src app/backend/internal/requests || echo "no my/lists or my/plays calls"
no my/lists or my/plays calls
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create the page `/lists/[id]/add` with `AddTitlesView.svelte`, as the picture shows it: breadcrumb "Lists > {name} > Add titles" (back button on phone), title "Add titles", "To {name}", "Done" (top right on desktop, full width at the bottom on phone), one search field, debounced search on movies and shows through the existing `/titles/lookup` and `/shows/lookup` routes, each result with "{Movie or TV show}, {year}. On server" and "+ Add" or "Added", and states for loading, empty, error and failed.
- Extend `personal-lists.ts` with `titleKey`, `searchTitles`, `addListItem`, `airedEpisodesFor`, `tickListItem`, `untickListItem` and `groupEpisodesBySeason`. `titleKey` uses feature 1's `playTarget(kind, ids)` rule from `lib/mediafiles/index.ts`: a valid numeric TMDB id that does not equal the TVDB or TVMaze id, otherwise a `ref` from the first present id in `tvmaze`, `tvdb`, `imdb` order as `<source>:<id>`.
- Open the page from "Add titles" in the list's "..." menu and from the "+ Add titles" button of an empty list. The owner and picked viewers have both (shared decisions section 7.50); a picked viewer's "..." menu holds only this entry. Adding posts one title to `POST /api/v1/my/lists/{id}/items` with `{kind, tmdb_id, ref}`, stores no position, starts no download and calls no add or search-for-download route.
- Mount feature 1's shared `PlayTick.svelte` on each `ListRow.svelte` row through `lib/mediafiles/index.ts`, with `pressed={item.watched}`, `pending` and `ontick` (shared decisions sections 6.25 and 7.48). A show row passes season 0 and episode 0. The list draws the partly filled ring around the tick of a partly seen show. An unticked movie saves one play with `markMovie`. An unticked show saves its aired non-special episodes with `markSeason`, one call per season, skipping episodes already watched. No `watched_at` is sent. The list shows the message and the Undo itself.
- A tick pushes one toast, "{name} marked watched. {done} of {total} done." on desktop and "{name} watched" on phone, with Undo. Undo removes every created play id with `removePlay` and reloads the list. The ticked row moves to "Watched (n)" and is highlighted green with "Watched {date}".
- A pressed tick asks first (shared decisions section 7.42), then calls feature 1's `removeWatched(target, episodes)`, which deletes the own plays and hides synced ones. One toast offers Undo, which calls `restoreWatched(removed)` and so brings back every play with its date. No second play or hidden rule is built.
- A show with no TMDB id that is not in the Library has no tick, because 1.4.26 has no season list route for it. A movie with no `tmdb_id` has no tick, because feature 1 requires a TMDB id for a movie.
- Add the screen owner row for `/lists/[id]/add` in `table_screens.go`, add it to `notAudited` in the phone audit, and write its design system page (shared decisions section 7.63).
- Extend `personal-lists.test.ts` and `personal-lists.spec.ts`, add English keys under `requests.personalLists.*`, update the list page README and screenshots for `/lists/[id]`, and add to the general UI part recipe `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` in one task.

### Out of Scope
- Download or Request on a row, Watchlist next episode and server count, Download what is missing, and suggestions from the Watchlist on an empty list - owned by `../010-watchlist-ui-and-download/` and `../009-watchlist-read-and-state/`.
- Remove item, Edit order drag, Sharing sheet, cover choice, full list menu and the Covers view - owned by `../008-sharing-order-covers/`.
- Date choice, rewatch and the Mark watched sheet on the title page - owned by `specs/006-f01-watched-history/008-mark-controls-and-sheets/` and `specs/007-f02-title-page-buttons/`.
- The section "From your Watchlist" on the add page and the state words "Not on server" and "In cinemas", all on the picture - they need the Watchlist and server state answers, so `../010-watchlist-ui-and-download/` adds them.
- New backend routes, tables, permissions, list progress logic or play logic - owned by topics `002` to `005` and `specs/006-f01-watched-history/`.
- Changes to `TitlePage.svelte` or any title page component.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/AddTitlesView.svelte` | Create | Search and add view for movies and shows on and off the server |
| `app/frontend/src/routes/lists/[id]/add/+page.svelte` | Create | Add titles page |
| `app/frontend/src/routes/lists/[id]/add/+page.ts` | Create | Route guard for the list id |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row `/lists/[id]/add` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add the page to `notAudited` |
| `design-system/pages/pages.json` | Modify | Add the `/lists/[id]/add` page |
| `design-system/pages/lists/[id]/add/` | Create | README and screenshots |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Modify | Add titles menu entry and empty state button, tick and untick handlers, Undo and reload |
| `app/frontend/src/lib/requests/ListRow.svelte` | Modify | Mount shared `PlayTick` with `pending` and `ontick`, with no second tick control |
| `app/frontend/src/lib/requests/personal-lists.ts` | Modify | Search, title key, add item, aired episode list and tick helpers |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Modify | Tests for search merge, key rule, add body, aired episodes and tick chunks |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Modify | Pass reload callback and refresh list after add, tick and Undo |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Add the add title, tick, undo and failure keys |
| `app/tests/requests/personal-lists.spec.ts` | Modify | Browser cases for Add titles, tick Arrival, Undo, reload and layout |
| `design-system/pages/lists/[id]/README.md` | Modify | Record Add titles, tick and Undo states and rules |
| `design-system/pages/lists/[id]/screenshots/` | Modify | Refreshed screenshots with Add titles and tick |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the general lesson on using the shared tick and no second play client |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | "Add titles" opens `/lists/[id]/add`, from the "..." menu and from the empty list. The page has the breadcrumb, "To {name}", "Done", one search field that waits briefly after typing, searches movies through `GET /api/v1/titles/lookup?term=` and shows through `GET /api/v1/shows/lookup?term=`, and shows each result with name, year, poster, kind, "On server" when `owned_on` is not empty, and "+ Add" or "Added". Loading, no results, failed search and failed add states use the new message keys. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 and covers the two lookup paths and merged results. The browser spec opens the page from the menu, searches `Blade Runner`, sees a movie result and a show result and returns with Done. |
| REQ-002 | Add sends one `POST /api/v1/my/lists/{id}/items` with `{"kind":"movie" or "show","tmdb_id":string,"ref":string}`. `titleKey(kind, ids)` calls feature 1's exported `playTarget(kind, ids)` rule from `lib/mediafiles/index.ts` and adds no second key rule: it uses a valid numeric `tmdb_id` only when it does not equal the `tvdb` or `tvmaze` id, otherwise it leaves `tmdb_id` empty and sets `ref` to `<source>:<id>` from the first non-empty id in `tvmaze`, `tvdb`, `imdb` order. No `position` is sent, no title add, request or Search-for-download route is called, and a search or add never starts a download. A duplicate key returns the existing item with status 200, treated as already on the list after a refresh. | `personal-lists.test.ts` exits 0 and checks both key shapes, the copied-id guard, the `tvmaze`, `tvdb`, `imdb` fallback order and the exact add body. The browser spec intercepts routes and sees only the list item call on add, then sees the added title on the list without a reload. |
| REQ-003 | The row tick is feature 1's shared `PlayTick` with `pressed={item.watched}` and `episodes={[]}`, not a second tick control. A whole title has no earlier episode, so the tick asks no question about earlier episodes and reads no episode list itself (shared decisions section 7.79). Ticking an unticked movie requires its `tmdb_id` and calls `markMovie` with no date. A movie item with no `tmdb_id` has no tick. Ticking an unticked show builds its aired episodes outside specials (`isAired`: known air day not after today) from `GET /api/v1/titles/{id}/episodes` for a Library show, or from `GET /api/v1/metadata/show/{tmdb_id}` and its season routes for an off-server show, and calls `markSeason` once per season. Upcoming episodes, episodes with no air day, season 0 specials and already watched episodes are skipped. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). A list row passes `episodes={[]}`, so the tick reads nothing and asks nothing. | `personal-lists.test.ts` exits 0 and covers a movie, a movie with no `tmdb_id` showing no tick, a Library show with a special, an upcoming episode and a remapped `tmdb_season` and `tmdb_episode`, an off-server show season route and a partly seen show. |
| REQ-004 | A tick pushes one toast with Undo for all ids that `markMovie` and `markSeason` returned. Undo calls `removePlay(id)` for each. After the tick the list reloads so the count goes from `4 of 9 watched` to `5 of 9 watched` and Arrival moves to the top of "Watched (5)", highlighted. Undo brings back `4 of 9 watched`. Reload keeps the new state. | The browser spec seeds a list with 9 titles and 4 watched, ticks Arrival, sees `5 of 9 watched`, the toast words and Arrival under Watched, presses Undo, sees `4 of 9 watched`, then ticks again and reloads to see the state kept. |
| REQ-005 | A shared viewer ticking a row writes their own plays and sees their own count. With watch history off, own plays still show as watched after reload. A failed play write leaves the tick unchanged and shows the failure words. | `personal-lists.test.ts` exits 0 for the failure state. The browser spec routes one failed play write and checks the tick returns to unpressed and the failure toast appears. A second signed-in person sees their own count after their tick. |
| REQ-006 | A pressed tick asks first. On yes it calls `removeWatched` with the movie (season 0, episode 0) or every watched episode of the show, reloads, and offers one Undo that calls `restoreWatched`, so every play returns with its date and its `import_run_id` (shared decisions sections 7.74 and 7.77) and a hidden time returns as it was. On no nothing changes. The same holds for a show that is fully watched. | `personal-lists.test.ts` exits 0 and checks the episode list for a movie and a show. The browser spec unticks a finished show with two plays on one episode, sees the question, confirms, presses Undo and sees both plays with their dates again. |
| REQ-007 | Added off-server titles show their search result name and poster until reload, and after reload `resolveListDisplay` fills them from the metadata route or show lookup route. A show lookup or metadata failure keeps the fallback title from phase 6. | The browser spec adds an off-server movie, sees its name and poster, reloads and still sees its name. |
| REQ-008 | Every new visible word and aria label comes from `requests.personalLists.*` keys in `messages/en/requests.json`. No banned word, em dash or semicolon is added. | `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found` and `(npm --prefix app/frontend run build)` exits 0 with `word check: clean`. |
| REQ-009 | The browser spec covers desktop and phone, light and dark, and right to left with no sideways scroll for both Add titles and Tick Arrival. The phone audit still passes. | `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0 and `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-010 | The design system pages for `/lists/[id]` and `/lists/[id]/add` record Add titles, tick, untick question, Undo and the pressed state, the screen owner row exists, and the general UI part recipe gains the lesson on the shared tick in the same task. | `(node design-system/scripts/check.mjs && go test ./app/backend/internal/core/parts/...)` exits 0, `rg -n 'Add titles|tick' 'design-system/pages/lists/[id]/README.md'` prints at least two lines and `rg -n 'PlayTick' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints at least one line. |
| REQ-014 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The only backend edit is the screen owner row. No table or route is added and `TitlePage.svelte` is not edited. Play writes go only through feature 1's exports, and `personal-lists.ts` holds no play client or play route literal of its own. | `git diff --name-only -- app/backend app/frontend/src/lib/discover/TitlePage.svelte` prints only `app/backend/internal/core/parts/table_screens.go`, `rg -n '/my/plays|/my/unwatched|/titles/.*/watched' app/frontend/src/lib/requests/personal-lists.ts` prints no line, and `rg -n 'playTarget|markMovie|markSeason|removeWatched|restoreWatched' app/frontend/src/lib/requests/personal-lists.ts` prints matching lines. |
| REQ-012 | Search, add, tick and untick refresh only the open list view and call `onchanged` once per completed action. No full page reload occurs. | The browser spec sees the count and row group change without `page.reload()` until its explicit reload check. |
| REQ-013 | Half done and stale work never lies. A show tick that fails after some seasons were saved removes those saved plays. Only the answer for the words now in the field is shown. An add to a list that is gone says "That list is not there" and goes to `/lists`. A Kid sees no tick on an item without `title_id`, and a show with no aired episode has no tick. | `personal-lists.test.ts` covers a failure in the second season, a late search answer and both no-tick cases. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: Add titles finds a movie or show on and off the server, adds the chosen one to the list in one request and starts no download.
- **SC-002**: Ticking Arrival changes the list from `4 of 9 watched` to `5 of 9 watched` and moves the row under Watched, and Undo restores the count and row.
- **SC-003**: A show tick sends aired episodes outside specials season by season, skips upcoming episodes, specials and watched ones, Undo deletes every created id, and an untick asks first and its Undo brings back every play with its date.
- **SC-004**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- **SC-005**: `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../006-lists-and-list-page/` components, routes, client and browser spec | High | Build on the exported names from phase 6. Keep changes in the existing files and do not create a second list client or browser spec. |
| Dependency | `specs/006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/` own the tick and the store | High | Quote their exports: `PlayTick` (`pending`, `ontick(episodes)`, `pressed`), `markMovie` and `markSeason` returning `Promise<number[]>` with no toast, `removeWatched`, `restoreWatched`, `removePlay`, `loadPlays`, `isAired`. If a signature differs, adapt only the call. Add no second play client, play state or tick control. |
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` answer fields `episodes[].plays` and `hidden_before` | Medium | `removeWatched` and `restoreWatched` read them. Without them the dates cannot come back, so this phase waits for that phase. |
| Risk | Ticking a show persists plays for specials, upcoming episodes or episodes already seen | High | Filter season greater than 0, air date or air day on or before today, and unseen merged episodes before sending. Test each case in `personal-lists.test.ts`. |
| Risk | Undo leaves part of a multi-season show tick behind | High | Collect every id from all season calls and give the one Undo the full list. |
| Risk | A show outside the Library with no TMDB id has no episode list route in 1.4.26, and a movie needs a TMDB id | Medium | Hide the tick for those two cases only. |
| Risk | Add titles search calls too often or exposes an add download | Medium | Debounce the search, use read lookup routes only, call no add or search-for-download route, and verify with an intercepted route list in the browser spec. |
| Risk | A newer HolyArrs release edits `messages/en/requests.json` | Low | Append the new `requests.personalLists.*` keys at the end and reapply after `fork/repin.sh`. Other files are fork files from phase 6 or new files. Run the frontend checks and the design system check after a move. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How much does a show tick cover? Decision is every aired non-special episode not yet watched in the merged state. A partly seen show therefore completes without new rewatch rows.
- Search source: decision is existing `GET /api/v1/titles/lookup?term=` and `GET /api/v1/shows/lookup?term=` read routes. If feature 1's ref answer adds another lookup for shows without a TMDB id, extend only `searchTitles`.
- Duplicate add: decision is to accept 200 or 201 as added. A duplicate returns the existing item with 200, so the list refreshes and treats the row as added with no error toast.
- A show with only `ref` outside the Library: decision is no tick. A movie with no `tmdb_id`: decision is no tick. The row still shows counts from phase 5 when available.
- On-screen add position: decision is the server appends the item at the end of the list. This phase sends no `position`.
- Toast text: decision is the picture's words, "{name} marked watched. {done} of {total} done." on desktop and "{name} watched" on phone. A Watchlist has no total, so it uses the short form.
- Why does the list push its own toast and not `undoCreated`? Decision: the list must reload after Undo and `undoCreated` takes no callback. Shared decisions section 7.48 gives the caller the message and the Undo.
- Add titles as page or sheet: decision is a page, because the picture has a breadcrumb and no sheet.
- After an add or tick: decision is one `GET /api/v1/my/lists/{id}` refresh rather than folding the response into local order by hand.
<!-- /ANCHOR:questions -->

---
