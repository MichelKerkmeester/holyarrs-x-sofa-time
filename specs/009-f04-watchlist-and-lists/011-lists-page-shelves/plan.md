---
title: "Implementation Plan: Phase 11: lists-page-shelves"
description: "Build the Lists page from the list answers: Watchlist shelves and tiles, a featured personal list, side cards and a kind filter on the list page. Frontend only."
trigger_phrases:
  - "lists page shelves plan"
  - "watchlist shelves plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: lists-page-shelves

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 runes and TypeScript. No backend change. |
| **Framework** | SvelteKit route pages, `lib/requests`, `lib/ui` parts `Shelf`, `PosterCard`, `ProgressBar`, `Badge`, `SegmentedControl`, `Menu`. |
| **Storage** | None. Reads the list routes. |
| **Testing** | Vitest, Svelte check, ESLint, web build, Playwright `personal-lists`, phone audit, design system check. |

### Overview
Add the shelf, caption, sort and featured rules as pure helpers in `personal-lists.ts`. Add `WatchlistShelves.svelte` and `FeaturedList.svelte`, give `ListCard` a side variant, and rebuild the body of `/lists` from them. Add the kind filter to the list page and prove it with unit and browser tests.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(ls app/frontend/src/lib/requests/ListDownload.svelte app/frontend/src/lib/requests/ListSection.svelte app/frontend/src/lib/requests/ListCard.svelte)` prints three paths.
- [ ] `(rg -n 'runtime_minutes|in_cinemas|aired_seasons' app/backend/internal/requests)` prints matching lines.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Page with pure helpers

### Key Components
- **`lib/requests/personal-lists.ts`**: adds `shelfItems(items, kind, sort)` (`'watched' | 'release' | 'list' | 'name'`; `watched` puts the newest `last_watched_at` first, then never watched in list order; `release` puts the newest `release_date` first, unknown last), `shelfCounts(items, kind)` (`{ total, onServer, notOut, missing, inCinemas }`), `showCaption(item, phone, t)`, `movieCaption(item, t)` `featuredList(lists)` (newest `updated_at` of `kind === 'personal'`, the lowest id on a tie because an import writes many lists at once, or `null`) and `sideCards(lists, featured)` (the other personal lists, then every `watchlist` list with `owner_id` above 0).
- **`lib/requests/WatchlistShelves.svelte`**: props `list`, `items`, `displays`, `view: 'rows' | 'covers'`, `ondownload(kind, items)`. The page calls `walk(missingShows(items))` for shows and `all(name, movies)` for movies. Rows view: inside `ListSection` "Watchlist", one `Shelf` per kind with `title`, `tools` (sort control, counts, button), `onseeall` with "View all ({n})", and `PosterCard` with `progress` and the caption as sub line. Covers view: two wide tiles with the backdrop of the first item in shelf order, "{n} titles" and the second line.
- **`lib/requests/FeaturedList.svelte`**: props `list`, `items`, `displays`, `ondownload(item)`. Name, badge, count and bar, sort control, a row of posters with check badge or progress bar, caption and the button or state word from `actionFor` and `serverWords`.
- **`lib/requests/ListCard.svelte`**: adds `variant: 'side'`: square cover from `ListCover`, name, "{watched} of {total} watched", bar, lock and "Private" or "Shared". For a shared Watchlist it shows the Watchlist message key, "Shared by {name}", "{n} titles" and no bar.
- **`routes/lists/+page.svelte`**: keeps the title, the Rows and Covers control and "+ New list" (on phone a view button and "+"). Reads `fetchLists()`, then `fetchList(watchlistId)` and `fetchList(featuredId)`, resolves displays once, mounts `ListDownload` and reloads after an action. Rows: `WatchlistShelves`, then `ListSection` "Personal lists" with `FeaturedList` and the cards of `sideCards`, side by side on wide screens and stacked on phone. Covers: tiles of `WatchlistShelves`, then the tiles of phase 008, shared Watchlists last.
- **`routes/lists/[id]/+page.ts`** and **`+page.svelte`**: read `?kind=movie|show`, pass it to `ListItemsView`, which filters rows. The header counts stay those of the whole list. A chip above the rows says "TV shows" or "Movies" with a cross named "Show everything" (`kindClear`), which removes `?kind=`. With no row of that kind the page says "Nothing of this kind on the list" (`kindEmpty`). Edit order and Add titles always work on the whole list.
- **Messages** (`requests.personalLists.`): `shelfShows` "TV shows", `shelfMovies` "Movies", `sortLastWatched` "Last watched", `sortReleaseDate` "Release date", `sortName` "Name", `onServerCount` "{n} on server", `notOutCount` "{n} not out yet", `downloadCount` "Download {n}", `requestCount` "Request {n}", `viewAll` "View all ({n})", `nextLeft` "{code} +{n} left", `nextLeftShort` "{code} +{n}", `notStarted` "{code} Not started", `runtimeHm` "{h} h {m} min", `runtimeH` "{h} h", `ofSeen` "{seen} of {aired}", `tileNext` "Next: {name} {code}", `tileCinemas` "{n} in cinemas now", `watchlistEmpty` "Nothing on your Watchlist yet", `kindClear` "Show everything", `kindEmpty` "Nothing of this kind on the list". The keys `watchlist`, `sharedBy`, `notWatched`, `itemCount`, `listCount`, `sortNotWatched` and `sortListOrder` exist from earlier phases.

### Controls and States

- **Reads.** The cards and tiles draw from `GET /api/v1/my/lists` at once. The Watchlist read and the featured read run together, each with its own placeholders and its own `LoadError` with retry, so one failure never empties the page.
- **Long lists.** A shelf and the featured card take the first 20 titles of the chosen sort, and only those go to `resolveListDisplay`. Counts, "View all ({n})" and the download buttons use every item. The featured card adds "View all ({n})" when there are more than 20. Sorting by name needs every name, so choosing "Name" resolves the rest of that kind first.
- **Press.** A poster opens its title through `rowHref` of phase 006. The name of the featured card opens the list. The button under a poster stands outside the link and shows the `rowState` words of phase 010 after a send.
- **Featured list without titles.** It shows "Nothing on this list yet" and "+ Add titles".
- **Folding and sort.** Both sections start open. Folding and sort hold while the page is open. A heading is a button with `aria-expanded`.

Screens that shaped this: YouTube Music, filtering a library (the active filter is a chip with a clear cross). Netflix, my list (a long shelf leads to the full grid).

### Data Contract

| Method and path | Permission | Scope | Part owner | Used |
|---|---|---|---|---|
| `GET /api/v1/my/lists` | `NeedSignedIn` | read | `Media` | list cards, `updated_at`, the two ids |
| `GET /api/v1/my/lists/{id}` | `NeedSignedIn` | read | `Media` | items with `server_state`, `in_cinemas`, `runtime_minutes`, `release_date`, `next_episode`, `aired_seasons`, `seen_episodes`, `aired_episodes`, `watched`, `last_watched_at` |

No route, table or permission changes. The Kid filter is applied by the server.

### Data Flow
1. The page reads the lists, picks the own Watchlist and the featured list, and reads both.
2. The helpers turn items into shelves, captions and counts.
3. A download button calls `ListDownload`, and the page reads again after it.

### Upstream Edits and Release Moves
`messages/en/requests.json` is the only upstream file edited. Add the keys again on a new release. All other files are fork files.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Lists page, Rows view: TV shows and Movies shelves with their buttons, one kind empty, empty Watchlist, loading per part, retry per part.
- Featured personal list card and side cards.
- Covers view with the two Watchlist tiles and a shared Watchlist tile.
- Folded sections on phone, watch history off, Kid view.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Tubi - My Stuff - 05.webp`: shelves with a header that opens the full list.
- `context/inspiration/phone/Netflix - My Netflix - 06.webp`: stacked shelves with progress on the posters.
- `context/inspiration/phone/Netflix - My Netflix - 02.webp`: empty blocks that each say how to fill them.
- `context/inspiration/phone/Letterboxd - Lists - 05.webp`: one own list with its posters, count and lock.
- `context/inspiration/phone/Spotify - Switching to grid view - 02.webp`: the same lists as tiles.
- `context/inspiration/phone/Fable - Library - 03.webp`: a poster collage and a count per list.
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: captions that say what comes next.
- `context/inspiration/desktop/HBO Max - My Stuff (2) - 04.webp`: a sort control above the posters.
- `context/inspiration/desktop/Spotify - Your Library - 03.webp`: one wide card above smaller ones.
- `context/inspiration/desktop/YouTube - Channel playlists - 03.webp`: cover tiles with a count on the picture.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run each command from the root of the repository.

| Command | Expected |
|---|---|
| `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` | exits 0 with the shelf, caption and featured cases |
| `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build)` | exits 0 |
| `(npm --prefix app/frontend run e2e -- --project=personal-lists)` | exits 0 |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | exits 0 |
| `(node design-system/scripts/check.mjs)` | exits 0 |
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phases 006, 008, 009 and 010 of this topic.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for docs and the general recipe.
- No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `/lists` fails to load, a count is wrong or a button adds without a dialog. Revert the phase commit with `git revert <commit>`, then run `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists)`. The page returns to the rows of phase 008. No data changes.
<!-- /ANCHOR:rollback -->

---
