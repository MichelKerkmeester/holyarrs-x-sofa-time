---
title: "Implementation Plan: Add titles and ticks"
description: "Add the Add titles search page, extend the personal list client for title keys, search, item add and aired episode collection, add a tick with Undo to list rows through feature 1's play routes and shared marking store, extend unit and browser tests, and update the list page docs, screenshots and the general UI part recipe."
trigger_phrases:
  - "add titles and ticks plan"
  - "list add titles page plan"
  - "tick list row plan"
  - "phase 7 watchlist lists plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Add titles and ticks

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, SvelteKit 3 and Vite 8 |
| **Framework** | HolyArrs frontend modules `lib/requests`, `lib/mediafiles`, `lib/ui` and `lib/core` |
| **Storage** | None added. Reads and writes list items through phases 3 to 5 routes and plays through feature 1's `user_plays` and `user_unwatched` routes |
| **Testing** | Vitest 5, Playwright 1.64 with the `personal-lists` and phone audit projects, Svelte check, ESLint and the design system check |

### Overview
Extend `personal-lists.ts` with the title search, key rule, item add, aired episode list and tick helpers. Add the `/lists/[id]/add` page with `AddTitlesView.svelte` for search and add on and off the server. Mount feature 1's shared `PlayTick` in `ListRow.svelte` with `pressed`, `pending` and `ontick`, wire tick and untick in `ListItemsView.svelte`, and refresh the list from `/lists/[id]/+page.svelte`. Add messages and tests, one screen owner row, then the design system pages and the general UI part recipe. Prove it with the frontend checks, browser tests, the parts test and the design system check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/frontend/src/lib/requests/ListItemsView.svelte && test -f app/frontend/src/lib/requests/ListRow.svelte && test -f app/frontend/src/lib/requests/personal-lists.ts && echo ready` prints `ready`
- [ ] `rg -n 'POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|PUT /api/v1/my/unwatched|GET /api/v1/my/watched/\{kind\}/\{key\}' app/backend/tools/structurecheck/testdata/route-table.txt` prints four lines

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module client helpers plus an add page and row parts over feature 1 play routes

### Key Components
- **`app/frontend/src/lib/requests/AddTitlesView.svelte`** and **`routes/lists/[id]/add/+page.svelte`, `+page.ts`**: The page reads the list with `fetchList(id)` and mounts the view with `list` and `existingKeys`. The view draws the breadcrumb (back button on phone), "Add titles", "To {name}" (the name from `listName`), "Done" (a link back to `/lists/<id>`, top right on desktop, full width at the bottom on phone) and a search field labelled `requests.personalLists.searchLabel`. It debounces input by 250 ms and calls `searchTitles(term)`. Each result row shows poster, name, "{Movie or TV show}, {year}", " On server" when `owned_on` is not empty, and "+ Add" or "Added". It never calls an add or search-for-download route. `+page.ts` uses `listIdFromUrl` like the list page.
- **`app/frontend/src/lib/requests/personal-lists.ts`**: Adds `TitleKey` `{ kind: 'movie' | 'show', tmdb_id: string, ref: string }`, `ListSearchResult` `{ key, kind, name, year?, poster?, title_id?, owned_on?, tmdb_id, ref }` and `PlayEpisode` from feature 1. Pure helpers `titleKey(kind, ids)` (calls `playTarget`), `searchTitles(term, get = api.get, signal?)` (builds both addresses with the `lookupPath` export of `lib/mediafiles`, and does not use `lookupMatches`, which drops the ids that `titleKey` needs), `mergeSearchResults(movies, shows)`, `addBody(key)`, `airedEpisodesFor(item, get = api.get, now = new Date())` (uses `isAired`), `groupEpisodesBySeason(episodes)` and `tickListMessage(name, done, total, phone, t)`. API function `addListItem(listId, key, post = api.post)` sends `POST /api/v1/my/lists/{id}/items` and treats 200 and 201 as success. `tickListItem(item, target, played, actions)` calls `markMovie` or `markSeason` and returns all ids. `untickListItem(item, target, played, actions)` calls `removeWatched` and returns what it removed. This file builds no own play client or play request body.
- **`ListRow.svelte`**: Fills the `tick` snippet of phase 006 with feature 1's `PlayTick`, passing `kind`, its target, `episodes={[]}` (no earlier episode exists for a whole title, shared decisions section 7.79), `season={0}`, `episode={0}`, name, `pressed={item.watched}`, `pending={busy}` and `ontick`. It draws a partly filled green ring around the tick when `seen_episodes` is above 0 and below `aired_episodes`, and highlights the row just ticked. It adds no second button, `aria-pressed` or tick icon. A show with no `tmdb_id` and no `title_id`, or a movie with no `tmdb_id`, renders no tick. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). A list row passes `episodes={[]}`, so the tick reads nothing and asks nothing.
- **`ListItemsView.svelte`**: Adds "Add titles" as the first entry of the "..." menu for the owner, shows that menu with only this entry to a picked viewer, and puts "+ Add titles" in the empty state; all three link to `/lists/<id>/add`. Its `ontick` handler answers `true` after a save (shared decision 124), so that the score question comes. For an unticked item it calls `tickListItem`, reloads and pushes one toast with Undo that calls `removePlay(id)` for every id and reloads. For a ticked item it first calls `ask()` ("Unmark {name}?", "Its watched marks are removed. Undo brings them back with their dates.", "Unmark"), then `untickListItem`, reloads and pushes a toast with Undo that calls `restoreWatched(removed)` and reloads. Failure ends the busy state and shows `tickFailed`.
- **`app/frontend/src/routes/lists/[id]/+page.svelte`**: Holds `load()` as the refresh function that calls `fetchList(id)` and `resolveListDisplay`. Passes `onchanged={() => void reload()}` to `ListItemsView`. Keeps the last good answer on a refresh error and shows a short inline `LoadError` with retry.
- **`lib/mediafiles/index.ts`**: Feature 1 exports `PlayTick`, `playTarget`, `episodeNumbers`, `isAired`, `loadPlays`, `episodeStateOf`, `markMovie`, `markSeason`, `removeWatched`, `restoreWatched` and `removePlay` there. This phase only imports them.
- **`messages/en/requests.json`**: Appends the new keys in the table below.

### Data Flow
The "..." menu or the empty state opens `/lists/<id>/add`. Typing calls `searchTitles(term)`, which asks both lookup routes together, maps each result with `titleKey` and merges them by kind and key. "+ Add" calls `addListItem(listId, key)` with `{ kind, tmdb_id, ref }`, no position and no date, and marks the row "Added". "Done" goes back to the list, which loads again.

Pressing an unticked row tick: `PlayTick` hands `ontick` the one entry season 0, episode 0, which the list ignores in favour of the item. A movie calls `markMovie(target)`. A show builds its aired unwatched episodes with `airedEpisodesFor` (Library: `GET /api/v1/titles/{id}/episodes`; outside: the metadata season routes), sends their TMDB or source numbers through `episodeNumbers` and calls `markSeason` once per season; `markSeason` itself splits at 200. All ids go to one Undo. Pressing a ticked tick asks first, then `removeWatched(target, episodes)` deletes every own play from `episodes[].plays` and hides synced ones, and `restoreWatched` on Undo adds the plays again with their dates and their `import_run_id` (shared decisions section 7.77) and writes the old `hidden_before` or `1970-01-01T00:00:00Z`.

### Routes, Permissions and Fields

This phase adds no backend route, permission, scope, part owner row or table. It calls the list routes of phases 3 to 5, existing lookup and metadata read routes, and feature 1's play routes.

| Method and path | Request fields sent | Answer fields read | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `POST /api/v1/my/lists/{id}/items` | Path `id`, `{ "kind": string, "tmdb_id": string, "ref": string }` | Bare `ItemAnswer` with phase 004 fields `id`, `list_id`, `kind`, `tmdb_id`, `ref`, `title_id`, `position`, `added_at` and `import_run_id` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Server refuses above-limit or unrated title with 403 `metadata.AboveLimit`. Client shows `addFailed`. |
| `GET /api/v1/titles/lookup?term=` | Query `term` | `movies[]` with `ids`, `name`, `year`, `poster`, `title_id` | `webserver.NeedSignedIn` | `read` | `movies` | Existing route drops titles above a Kid limit. |
| `GET /api/v1/shows/lookup?term=` | Query `term` | `shows[]` with `source`, `ids`, `name`, `year`, `poster`, `title_id` | `webserver.NeedSignedIn` | `read` | `shows` | Existing route drops shows above a Kid limit. |
| `GET /api/v1/my/watched/{kind}/{key}` | Path `kind` and `key` as TMDB id or `ref` | `in_library`, `title_id`, `episodes[]` with `season`, `episode`, `tmdb_season`, `tmdb_episode`, `watched`, `play_id`, `plays[]` with each `import_run_id`, `hidden_before`, `synced`, as `006/005-synced-join-and-dedupe` defines them | `webserver.NeedSignedIn` | `read` | `parts.Media` | Feature 1 hides a Library title outside the Kid view and non-Library keys from a Kid. No tick on 404. |
| `POST /api/v1/my/plays` | `{ "kind": "movie" or "show", "tmdb_id": string, "ref": string, "episodes": [{ "season": int, "episode": int }] }` and no `watched_at`. Only `restoreWatched` of feature 1 sends `watched_at` and `import_run_id` (shared decisions section 7.77). A movie requires `tmdb_id` and empty `ref`. A show needs one of `tmdb_id` or `ref`. | 201 `{ "ids": [int64], "title_id": int64 or null, "watched_at": string }` per shared decisions section 6.6 | `webserver.NeedSignedIn` | `write` | `parts.Media` | Feature 1 refuses a Kid non-Library mark or over-limit Library title. Client shows `tickFailed`. |
| `DELETE /api/v1/my/plays/{id}` | Path `id` | 204 with no body | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own row only. Undo uses the created ids. |
| `PUT /api/v1/my/unwatched` | `{ "kind", "tmdb_id", "ref", "season", "episode", "hidden_before" }` | `{ "saved": true }` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Sent by feature 1's `removeWatched` and `restoreWatched`. Own hidden row only. |
| `GET /api/v1/titles/{id}/episodes` | Path `id` of a Library show | `episodes[]` with `season`, `episode`, `tmdb_season`, `tmdb_episode`, `outside_order`, `air_date` | `webserver.NeedSignedIn` | `read` | `shows` | Existing Kid gate answers 404 above the limit. Client shows no tick. |
| `GET /api/v1/metadata/{kind}/{tmdb_id}` | Path `kind` `show`, path `tmdb_id` of an off-server show | `seasons[]` with `number`, `episode_count` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Existing route answers 403 `metadata.AboveLimit` above the limit. |
| `GET /api/v1/metadata/show/{tmdb_id}/seasons/{number}` | Path `tmdb_id`, path `number` | `episodes[]` with `number`, `air_day` | `webserver.NeedSignedIn` | `read` | `shows` | Existing route answers 403 `metadata.AboveLimit` above the limit. |

No request body carries `user_id`. The viewer always comes from the session.

Request and answer fields for new helpers:

| Helper | Input | Output |
|---|---|---|
| `titleKey(kind, ids)` | `kind` `movie` or `show`, `ids: Record<string,string>` | `{ kind, tmdb_id, ref }`. Calls feature 1's exported `playTarget(kind, ids)` from `lib/mediafiles/index.ts` and writes no key rule of its own. Uses a valid numeric `tmdb_id` that does not equal the `tvdb` or `tvmaze` id. Otherwise `tmdb_id` is empty and `ref` is `<source>:<id>` from the first non-empty id in `tvmaze`, `tvdb`, `imdb` order |
| `searchTitles(term, get, signal?)` | Trimmed words, up to 300 characters | `{ results: ListSearchResult[], failed: boolean }`. Empty words return no result |
| `addListItem(listId, key, post)` | Positive list id and `TitleKey` | `ListItem`. 200 and 201 return bare ItemAnswer fields for the new or existing item |
| `airedEpisodesFor(item, get, now)` | A list item | `{ episodes: PlayEpisode[], complete: boolean }`. `complete` is false when a metadata call failed or the show has no `tmdb_id` |
| `groupEpisodesBySeason(episodes)` | `PlayEpisode[]` | `Map<number, PlayEpisode[]>` sorted by season and episode without duplicates |
| `tickListMessage(name, done, total, phone, t)` | Name, counts and width | The toast words of the pictures |
| `tickListItem(item, target, played, actions)` | Item, `PlayTarget`, played state, feature 1 actions | `{ ids: number[] }` collected from `Promise<number[]>` results, or an error |

### Components and Message Files

Components in `app/frontend/src/lib/requests`:

| Component | Use |
|---|---|
| `AddTitlesView.svelte` and route `/lists/[id]/add` | New search and add page |
| `ListRow.svelte` | Modified row mounting shared `PlayTick` with `pending` and `ontick` |
| `ListItemsView.svelte` | Modified list body with Add titles and tick wiring |
| Route page `/lists/[id]` | Modified refresh callback |

Reused parts and helpers: `ask`, `Button.svelte`, `Icon.svelte`, `Badge.svelte`, `PosterCard.svelte`, `ProgressBar.svelte`, `EmptyState.svelte`, `toasts` from `lib/core/toasts.svelte.ts`, `api` and `message` from `lib/core/api.ts`, `t` from `lib/core/i18n/i18n.svelte.ts`, and feature 1's `PlayTick`, `playTarget`, `episodeNumbers`, `loadPlays`, `episodeStateOf`, `markMovie`, `markSeason`, `removeWatched`, `restoreWatched`, `removePlay` from `lib/mediafiles/index.ts`.

Message file `app/frontend/src/lib/core/i18n/messages/en/requests.json`, appended keys:

| Key | English text |
|---|---|
| `requests.personalLists.addTitles` | `Add titles` |
| `requests.personalLists.addTitlesTitle` | `Add titles` |
| `requests.personalLists.searchLabel` | `Search titles` |
| `requests.personalLists.searchPlaceholder` | `Search movies and TV shows` |
| `requests.personalLists.toList` | `To {name}` |
| `requests.personalLists.done` | `Done` |
| `requests.personalLists.resultLine` | `{kind}, {year}.` |
| `requests.personalLists.tickedCount` | `{name} marked watched. {done} of {total} done.` |
| `requests.personalLists.tickedShort` | `{name} watched` |
| `requests.personalLists.untickQuestion` | `Unmark {name}?` |
| `requests.personalLists.untickBody` | `Its watched marks are removed. Undo brings them back with their dates.` |
| `requests.personalLists.untick` | `Unmark` |
| `requests.personalLists.unticked` | `{name} unmarked` |
| `requests.personalLists.onServer` | `On server` |
| `requests.personalLists.movie` | `Movie` |
| `requests.personalLists.show` | `TV show` |
| `requests.personalLists.add` | `Add` |
| `requests.personalLists.added` | `Added` |
| `requests.personalLists.searchNoResults` | `No titles found` |
| `requests.personalLists.searchFailed` | `Couldn't search titles` |
| `requests.personalLists.addFailed` | `Couldn't add the title` |
| `requests.personalLists.addTitlesButton` | `+ Add titles` |
| `requests.personalLists.addName` | `Add {name}` |
| `requests.personalLists.addedName` | `Added {name}` |
| `requests.personalLists.resultCount.one` | `1 result` |
| `requests.personalLists.resultCount.other` | `{n} results` |
| `requests.personalLists.tickFailed` | `Couldn't save your mark` |
| `requests.personalLists.undo` | `Undo` |

### Tick Rules

- Own play and hidden rules stay in feature 1. This phase calls only feature 1's routes through feature 1's exported plays store actions and helpers from `lib/mediafiles/index.ts`, and uses feature 1's `PlayTick` as the only tick control. `personal-lists.ts` holds no play client or play route literal.
- One episode goes in `season` and `episode`. This phase uses the `episodes` list from `006/dates-and-month-api` for show batches, per shared decisions section 6.6.
- A movie tick requires `tmdb_id`. A show tick sends aired episodes only: season above 0, a known air day not after today (shared decisions section 7.44), and not already watched in the merged state.
- Episode numbers go through feature 1's `episodeNumbers`: `tmdb_season ?? season` and `tmdb_episode ?? episode`. An `outside_order` episode keeps its numbers.
- Show batches are grouped by season. `markSeason` sends at most 200 episodes per request. All returned ids go to one Undo.
- An untick with plays always asks first, and one Undo brings back every play with its date (shared decisions section 7.42).
- A show with no `tmdb_id` that is not in the Library has no tick, and so has a movie with no `tmdb_id`.
- A failed write returns the tick to its old state and shows `tickFailed`. A failed search shows `searchFailed` on the add page and keeps the typed words.
- The list refreshes from `GET /api/v1/my/lists/{id}` after add, tick and Undo. The page never reorders rows locally beyond what the server answer says.

### Controls and States

Add page:
- The search field has focus on open. Under an empty field there is nothing. While a search runs the placeholder rows show.
- An answer is used only when its words still stand in the field, so a slow early search never replaces a later one.
- When one of the two lookups fails, the results of the other show, with "Couldn't search titles" and a retry. Offline gives the same words.
- "Added" means the list holds the same `kind` and `tmdb_id` or `ref`, or the same `title_id`. While an add is sent the button is disabled. A failure brings back "+ Add" with "Couldn't add the title". A 404 says "That list is not there" and goes to `/lists`.
- Each button is named "Add {name}" or "Added {name}" for a screen reader and keeps focus after the press (`aria-disabled`, not `disabled`), so the next Tab goes to the next result. The result count is announced politely.

Ticks:
- Only the pressed row is busy. Other rows stay usable.
- `session.kid` and no `title_id`: no tick, because feature 1 refuses a Kid's mark outside the Library. A show with `aired_episodes` 0: no tick, because there is nothing to mark.
- `airedEpisodesFor` reads at most 4 seasons at a time. With `complete: false` nothing is written and `tickFailed` shows.
- When a later season fails to save, `tickListItem` removes the ids already made with `removePlay`, then reports the failure. The list reloads either way.
- Undo tries every id even when one fails, reloads, and shows `tickFailed` if any failed.
- The toast takes `{done}` and `{total}` from the reloaded list. It goes through `toasts.push` with `action: { label: undo, run }`.
- A ticked row moves to "Watched ({n})". Focus goes to the tick of the next row that is not watched, so a keyboard user can go on. The highlight stays until the next tick or until the page is left.

Screens that shaped this: Deezer, adding songs to a playlist (the plus turns into a tick in place and the search stays). Netflix, removing a title from my list (one toast with Undo).

### Upstream Files Edited and Release-Move Conflicts

Upstream HolyArrs 1.4.26 files edited by this phase: `table_screens.go` (one row), `phone-audit.spec.ts` (one entry) and:
- `app/frontend/src/lib/core/i18n/messages/en/requests.json`: append the `requests.personalLists.*` keys at the end.

Fork files created in phase 6 that this phase edits:
- `app/frontend/src/lib/requests/AddTitlesView.svelte` is new.
- `app/frontend/src/lib/requests/ListItemsView.svelte`, `ListRow.svelte`, `personal-lists.ts`, `personal-lists.test.ts`, `routes/lists/[id]/+page.svelte` and `app/tests/requests/personal-lists.spec.ts` are fork files from phase 6, so upstream does not carry them.
- `design-system/pages/lists/[id]/README.md` and its screenshots are fork files. The general UI part recipe stands in `fork/sk-code--holyarrs/` (shared decision 139).

On a move to a newer release, `fork/repin.sh` replays our commits and stops with the shared-file list when HolyArrs changed the same lines (`fork/repin.sh:42-46`). Append the message keys and add the screen owner row and phone audit entry again. If upstream changes a feature 1 play helper, adapt only the call in `personal-lists.ts`. Then run the frontend check, lint, unit tests, build, the `personal-lists` browser project, the phone audit, the parts test and `node design-system/scripts/check.mjs`.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Add titles page: empty field, searching, results with On server, Add and Added, no results, search error, Kid results.
- Row tick: not watched, watched, the row that moved to the Watched group, highlighted.
- Toast with Undo, the untick question, the failed tick, the list that is gone.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Hypelist - Checking out list - 01.webp`: a tick box on every row.
- `context/inspiration/phone/Hypelist - Marking all as done - 02.webp`: how ticked rows read at a glance.
- `context/inspiration/phone/Deezer - Adding songs to a playlist - 06.webp`: search with one add control per row that shows added.
- `context/inspiration/phone/Spotify - Playlist detail - 02.webp`: an empty list with one add button.
- `context/inspiration/phone/IMDb - Marking a movie as watched - 02.webp`: a short toast with one action after a tick.
- `context/inspiration/phone/Apple Podcasts - Marking all episodes as played - 02.webp`: a question that says what the tick changes.
- `context/inspiration/desktop/Spotify - Adding track to playlist - 03.webp`: search under the list, one Add button per result, a toast.
- `context/inspiration/desktop/YouTube - Adding videos to watch later - 06.webp`: a search panel over the list on desktop.
- `context/inspiration/desktop/Netflix - Removing an item from my list - 03.webp`: a toast with Undo at the bottom.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 5 and 6 list files, the feature 1 play routes and the marking helpers exist. Implementation adds messages, extends `personal-lists.ts` and its tests, creates the add page and `AddTitlesView.svelte`, mounts `PlayTick` in `ListRow.svelte`, wires tick, untick and Undo, adds the screen owner row, extends the browser spec and updates the design system pages and the general UI part recipe. Verification runs check, lint, test, build, the browser project, the phone audit, page words, the parts test and the design system check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository on a clone path without spaces for the web build, as review note 001 requires.

| Command | Expected output |
|---|---|
| `(npm --prefix app/frontend run check)` | No svelte-check error and exit 0 |
| `(npm --prefix app/frontend run lint)` | No ESLint error and exit 0 |
| `(npm --prefix app/frontend run test)` | Vitest summary with all files passed and exit 0, including `personal-lists.test.ts` |
| `(npm --prefix app/frontend run build)` | Finished build, `word check: clean` and exit 0 |
| `(npm --prefix app/frontend run e2e -- --project=personal-lists)` | Every test in `app/tests/requests/personal-lists.spec.ts` passed and exit 0 |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Phone audit passed and exit 0 |
| `(node app/frontend/scripts/page-words.mjs)` | `page words: 0 found` |
| `(node design-system/scripts/check.mjs)` | Design check success line and exit 0 |

`personal-lists.test.ts` covers `titleKey` with a valid TMDB id, the copied-id guard and the `tvmaze`, `tvdb`, `imdb` fallback, the two lookup paths and merged results, the exact add body, movie tick, the no-tick cases, Library show aired episodes with specials, upcoming and remapped numbers, off-server season routes, partly seen skip, one Undo set from all ids, the untick episode list and the failure state. The browser spec seeds 9 titles with 4 watched, adds an off-server movie through the page and checks no add or search-for-download route fires, ticks Arrival, checks the toast, Undo, reload, unticks a finished show with a rewatch and restores it, checks one failed tick, a picked viewer adding a title and seeing their own count, desktop and phone, light and dark, and `dir="rtl"` with no sideways scroll.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/006-lists-and-list-page/` for the list pages, client, components, design system page docs and browser project.
- `specs/009-f04-watchlist-and-lists/004-list-items-api/` and `005-list-progress-and-kid/` for add and item progress fields.
- `specs/006-f01-watched-history/004-personal-plays-api/`, `006-episode-tick/`, `007-dates-and-month-api/`, `008-mark-controls-and-sheets/` and `010-marks-outside-library/` for the play routes, plays store, Undo toast, shared marking helpers and movie TMDB id rule.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for merged title state.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for page docs, screenshots, check script and the general recipe.
- Existing frontend dependencies in `app/frontend/package.json` and Node.js. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: Add titles starts a download, a tick writes a wrong episode or duplicate play, an Undo loses a play or a date, the count does not update, or the checks fail. Revert the phase commit or commits with `git revert <commit>`.

The new add route and `AddTitlesView.svelte` are deleted. The other edits, the screen owner row and the design system pages revert with the commit. No table, route or stored row belongs to this phase.
<!-- /ANCHOR:rollback -->

---
