---
title: "Implementation Plan: Phase 10: watch-tab-and-movies"
description: "Add the Movies to watch panel from the Watchlist and the header buttons, reusing the parts of features 2, 4 and 8."
trigger_phrases:
  - "watch tab and movies plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: watch-tab-and-movies

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes, SvelteKit web app |
| **Framework** | HolyArrs `lib/requests`, `lib/discover`, `lib/mediafiles`, `lib/ui` |
| **Storage** | No new storage. Reads the list, download and title routes |
| **Testing** | Vitest, Playwright `watch` project, phone audit, design system check, code skill checks |

### Overview
Add one part in `lib/requests` for the movies and one in `lib/discover` for the header buttons, and let the two Watch routes compose them. Prove it with Vitest, browser tests and the phone audit. The phone tab bar is not touched (shared decision 68).
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `rg -n "export .*TitleListButton|export .*TitleFavouriteButton|missingSeasonLabel" app/frontend/src/lib/discover/index.ts` prints three lines.
- [ ] `rg -n "resolveListDisplay|actionFor|lookupForItem" app/frontend/src/lib/requests/index.ts app/frontend/src/lib/requests/personal-lists.ts` prints lines for all three names.
- [ ] `test -f app/frontend/src/routes/watch/up-next/+page.svelte` exits 0.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run test)` and `run check`, `run lint`, `run build` exit 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=watch)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin routes composing module parts

### Key Components
- **`lib/requests/watch-movies.ts`**: pure helpers. `watchMovies(items, dropped)` keeps items with `kind == 'movie'` that are not `watched` and not among the dropped titles (`loadDropped` of `011`, matched by `tmdb_id`, else `ref`), in `position` order. A failed read of the drops hides nothing. `releaseWords(item)` returns `'in_cinemas'` when `item.in_cinemas`, else `'not_out'`, plus `bySelf: item.title_id != null`. `listNamesByTitle(lists, itemsByList)` returns a map from `show:{tmdb_id}` (or `show:{ref}`) to list names, the keys `filterShows` reads.
- **`lib/requests/MoviesToWatch.svelte`**: props `{ layout: 'panel' | 'row', oncount?: (n: number) => void }`. It calls `fetchLists()`, picks `ownWatchlist(lists)`, calls `fetchList(id)` and resolves names and posters with `resolveListDisplay` for the first six movies only. "{n}" counts every movie of `watchMovies`. The list item already carries `server_state` and `in_cinemas` (feature 4 phase 009), so no metadata read runs per movie. The button follows `actionFor(session, item)` and the press calls `one(item)` on a mounted `ListDownload`, which holds the one tap add, the search for a Library title and the ask dialog (feature 4 phase 010). With no action the row shows the `serverWords` state. Its `onchanged` reads the list again. It also reads again on live `slot`, `import` and `resync`, and on `download` only when a download's state changes, as in phase 007. It draws nothing until the first read is done, and a failed first read hides it and keeps the page. A later failed read keeps what is shown.
- **`lib/discover/UpNextHeroActions.svelte`**: props `{ show: UpNextShow, part: 'actions' | 'more', downloadingSeasons: number[] }`. `actions` reads `GET /api/v1/titles/{title_id}`, computes `missingSeasons(title.show)` without `downloadingSeasons`, and shows the button with `missingSeasonLabel`. The button is busy while it runs. A failed step stops the run, toasts `watch.hero.searchFailed` with the server's message and reads the title again, so the label names what is left. A failed title read shows neither button. A press runs, per season in ascending order, `PUT /api/v1/titles/{id}/seasons/{n}` with `{"keep_up_to_date": true}` and then `POST /api/v1/titles/{id}/search` with `{"season": n}`. "Check releases" goes to `/library/{title_id}?tab=library`. Both need `session.can('manage_library') && !session.kid`. `more` renders `TitleListButton` (in their compact phone form) and `TitleFavouriteButton` with the props their phase defines, built from `kind: 'show'`, `tmdb_id`, `ref` and `title_id`.
- **`routes/watch/+page.svelte`**: passes `actions` and `more` snippets to `UpNextHero`. When the season button shows, the hero's single episode Download of phase 007 is not passed. `downloadingSeasons` comes from the page download rows of the hero title. It renders `MoviesToWatch layout="panel"` under the Downloading panel from 1024 px up. Below 768 px it renders the two section headings with fold buttons (`aria-expanded`) and `MoviesToWatch layout="row"` in the second. Between those widths the panel sits under the list. The Up next states stay inside the "TV shows" block, so the movies part draws also when no show is up next. The "Movies" heading draws only when `MoviesToWatch` reports a movie through `oncount`. Folds are not saved.
- **`routes/watch/up-next/+page.svelte`**: reads the lists and their items once, on the first focus of the search field or the first opening of the filter, so the page load does not wait for them. It passes `listNamesByTitle` to `filterShows`. `UpNextFilter` gains optional `lists` and `list` props with an "Any list" first choice, and `filterShows` gains an optional `list` name. A failed list read leaves the list choice out and search matches the rest.
- **`messages/en/watch.json`**: `watch.section.shows` "TV shows", `watch.section.movies` "Movies", `watch.section.fold` "Show or hide {name}", `watch.movies.title` "Movies to watch", `watch.movies.count` "Watchlist, {n}", `watch.movies.seeAll` "See all {n}", `watch.movies.request` "Request", `watch.movies.inCinemas` "In cinemas.", `watch.movies.notOut` "Not out yet.", `watch.movies.bySelf` "Downloads by itself when out.", `watch.hero.checkReleases` "Check releases", `watch.hero.searchFailed` "Could not search", `watch.filter.list` "List", `watch.filter.anyList` "Any list". "On server", "Download" and "Searching" are the phase 3 keys.

### Data Flow
The Watch page reads Up next and downloads as before. The movies part reads the lists routes on its own. The header part reads one title. Every write goes through a route that features 2 and 4 already use. The Kid rule is the server's: the list read is filtered and the add routes check the limit again. Kids lack `manage_library`.

### Data and API Contract

| Item | Exact value |
|------|-------------|
| Tables | None new, none changed |
| Routes used | `GET /api/v1/my/lists`, `GET /api/v1/my/lists/{id}`, `GET /api/v1/titles/{id}`, `POST /api/v1/titles/{id}/search`, `PUT /api/v1/titles/{id}/seasons/{n}`, plus the routes inside `ListDownload`, `TitleListButton` and `TitleFavouriteButton` |
| New routes, permissions, scopes, part owners | None |

### Upstream Files Edited and Release-Move Conflicts
Upstream files: `lib/requests/index.ts` and `lib/discover/index.ts`. On a newer release, take the upstream file and put back the export.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The phone Watch page with the folding TV shows and Movies sections, open and closed.
- Movies to watch: the desktop panel and the phone poster row, with On server, Download and Request, and empty.
- The header buttons Download season, Check releases, lists and heart, and the search that matches list names. Phone and desktop.

Examples to learn from, in this folder:

- `context/inspiration/phone/Plex - Watchlist - 02.webp`: an empty watchlist that explains itself and offers posters
- `context/inspiration/phone/Plex - Watchlist - 03.webp`: a small grid with chips for kind and sort
- `context/inspiration/phone/Prime Video - Watchlist and purchases - 02.webp`: a watchlist as rows with a menu per title
- `context/inspiration/phone/Tubi - My stuff (2) - 02.webp`: one personal page that stacks sections
- `context/inspiration/desktop/Prime Video - My stuff - 03.webp`: a desktop watchlist with filter chips
- `context/inspiration/desktop/HBO Max - My Stuff (2) - 04.webp`: a tab of saved titles with sort and edit
- `context/inspiration/desktop/TIDAL - My Collection - 02.webp`: an empty saved tab with one button
- `context/inspiration/phone/HBO Max - Movie detail (2) - 02.webp`: a main button with small labelled actions below
- `context/inspiration/desktop/HBO Max - Movie detail - 02.webp`: a desktop header with title, facts and actions
- `context/inspiration/phone/YouTube - Saving a video (2) - 03.webp`: a checkbox list of lists in a sheet
- `context/inspiration/desktop/YouTube - Saving to a playlist - 02.webp`: a small desktop list picker
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

`watch-movies.test.ts` covers the Watchlist choice, movie order, the four release word cases and list names per title. `watch-tab-movies.spec.ts` mocks the routes with `page.route` and holds the tests "menu sheet", "movies panel", "header buttons", "phone sections" and "list search". The `watch` project of phase 003 matches `**/upnext/watch-*.spec.ts`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

The phases named in `spec.md` under Phase Context. No new npm package.
- Phase `../011-dropped-and-rewatched-shows/` is built before this one (`007/lists-and-favourite-buttons` waits for it). Its header menu stays beside the `more` buttons and its Dropped link under the TV shows block.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a movie is added twice, a header button starts a wrong search, or a browser project fails. Revert the commits of this phase with `git revert <commit>`. No data or schema changes. A movie added or a season kept up to date before the rollback stays and is changed on its title page.
<!-- /ANCHOR:rollback -->

---
