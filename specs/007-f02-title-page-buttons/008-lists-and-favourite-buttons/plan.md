---
title: "Implementation Plan: Phase 8: lists-and-favourite-buttons"
description: "Add a lists count pill and a favourite heart to TitleHeroActions, backed by the feature 4 list routes and feature 8 favourites store, with nothing deleted when a title is watched."
trigger_phrases:
  - "lists and favourite buttons plan"
  - "title page lists heart implementation"
  - "watched movie off watchlist plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: lists-and-favourite-buttons

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes in the frontend, Go routes read only |
| **Framework** | SvelteKit title page components |
| **Storage** | No new table. Reads feature 4 `user_lists` and `user_list_items` and feature 8 `favourites` through their routes. |
| **Testing** | Vitest unit tests, Playwright project `titlebuttons`, Go structurecheck with `-tags structure`, design system check |

### Overview
Create `TitleListButton.svelte` and `TitleFavouriteButton.svelte` and mount them in `TitleHeroActions.svelte`. Read list membership through feature 4 and favourite state through feature 8 with no new backend route or table. Revert optimistic state on failure. A watched title is hidden by the Watchlist read of feature 4, so the page only adjusts what it shows.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and prints passed tests
- [ ] `node design-system/scripts/check.mjs` exits 0 and the code skill recipe names both new controls
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin components over shared stores

### Key Components
- **`TitleListButton.svelte`**: Pill button with a `bookmark` icon, filled from one list up, reading `Add to list`, `1 list` or `N lists`. It loads `GET /api/v1/my/lists/for-title`, which gives `{list_id, name, kind, present, item_id, owner_id, owner_display_name}` per own and shared list, shows a `Popover` on desktop or a `Sheet` on phone (poster, X, `Done`), ticks each row through `POST /api/v1/my/lists/{id}/items`, removes ticks through `DELETE /api/v1/my/lists/{id}/items/{itemId}` and offers Undo for both. Undo of an untick sends the `position` and `import_run_id` the item had. When the picker opens it reads `for-title` again, then `GET /api/v1/my/lists/{id}` per list, at most 4 at a time, for the size line (`{n} shows` or `{n} titles`). Rows are usable before the sizes arrive, and a size that fails stays blank. It is a self-contained control: its only props are the title key, the title name, the poster and `phone`. `+ New list` sends `POST /api/v1/my/lists` with `{name}`. It accepts `phone` and renders compact icon form inside `TitlePhoneBar` in phase 009. A list shared with the person shows `owner_display_name` (`owner_id` above 0). A tick adds the title there and its toast has no Undo, and a row that is already ticked cannot be unticked, because only the owner removes titles (shared decisions section 7.50).
- **`TitleFavouriteButton.svelte`**: Round 44px button with the icon `heart`. It reads `isFavourite` and calls `toggleFavourite` of the shared favourites store from `#lib/mediafiles/index.ts`, which sends `PUT` or `DELETE /api/v1/my/favourites`. It uses `aria-pressed` and a filled red heart when pressed. Its accessible name stays `discover.titleFavourite.add` `Add to favourites` in both states, because `aria-pressed` carries the state, and the tooltip reads `discover.titleFavourite.remove` `Remove from favourites` when pressed. One press runs at a time (the store refuses a second), and a failure shows `discover.titleFavourite.failed` `Could not change your favourites`. It accepts `phone` for the phase 009 bar.
- **`TitleHeroActions.svelte`**: Receives the title key, `own` state and signed-in state. Mounts Download, Check releases, Trailer, Mark watched, Lists and Favourite in that order. Hides Lists or Favourite when their dependency route answers 404.
- **`TitleDropped.svelte`** (in `lib/discover/`): props `{ kind: 'movie' | 'show', tmdb_id?: string, ref?: string, name: string, watched: boolean, rev: number }`. It renders nothing for a movie. It calls `loadDropped()` of `008/dropped-and-rewatched-shows` (exported from `#lib/mediafiles/index.ts`) and matches its title by `tmdb_id`, else `ref`. There is no read for one title, so the list answer is used. `watched` comes from feature 1's `playsNow`. `rev` changes after each saved or undone play, and the component reads again. Dropped: the line `watch.dropped.on` `Dropped {date}` and `Button` `watch.dropped.back` `Bring back`, which calls `bringBack`. Not dropped and watched: `Button` `watch.drop.action` `Drop show`, which calls `dropTitle`. Toasts use `watch.drop.done`, `watch.drop.failed`, `watch.dropped.backDone`, `watch.dropped.backFailed`, `watch.dropped.undoFailed` and Undo `watch.tick.undo`. One press runs at a time. Phone: the line is full width under the progress panel and the button has a 44px target. Focus stays on the button that replaces the pressed one.
- **`title-marks.svelte.ts`**: A small fork-owned store: `listMembership[titleKey]`, keyed by list id, with `loadMembership(key)` that shares one in-flight read per key. The hero, the phone bar, the facts row and the watched toast read the same object, so a tick updates all of them and two mounted buttons make one read. It clears on sign-out, as feature 1's plays store does. The heart needs no extra state: the favourites store of feature 8 already shares it.
- **Picker words and focus**: keys `discover.titleList.added` `Added to {list}`, `.removed` `Removed from {list}`, `.failed` `Could not save your lists`, `.loadFailed` `Could not load your lists`, `.newName` `List name`, `.justAdded` `{n}, just added`. The desktop popover is a dialog named `Your lists`, focus on the first checkbox, Tab kept inside. The count line is `role="status"`, so a tick is announced.
- **What shaped this**: `t-list-d`, `t-list-p` and `t-board-d`. From inspiration: one sheet with a checkbox per list, a new list action and Done (YouTube, saving a video), and naming a new list without leaving the title (YouTube Music, saving a song to a playlist).
- **Feature 1 plays store (`plays.svelte.ts`)**: Holds the per-title cache and watched state. `TitleListButton.svelte` reads it through `#lib/mediafiles/index.ts`. A watched title drops the Watchlist from the count and row. No list item is added or deleted by a play or its Undo. This phase adds no second state file.
- **`discover/index.ts`**: Exports `TitleListButton` and `TitleFavouriteButton`.
- **Feature 4 and feature 8 code**: Owns all list and favourite storage, routes, permissions, scopes, part owners and Kid checks. This phase imports but does not edit it.

### Tables Read, Not Defined

This phase creates no table and no migration. Feature 4 owns `migrations/fork/<next>_user_lists.sql` and feature 8 owns `migrations/fork/<next>_f08_profile.sql`, with the next free fork number chosen at build time per shared decisions section 6.2. The columns and types read through their routes are:

`user_lists` owned by feature 4:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `name` | TEXT NOT NULL CHECK (length(trim(name)) > 0) |
| `kind` | TEXT NOT NULL CHECK (kind IN ('watchlist','personal')) |
| `shared` | INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0,1)) |
| `cover_kind` | TEXT NOT NULL DEFAULT '' CHECK (cover_kind IN ('','movie','show')) |
| `cover_tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `cover_ref` | TEXT NOT NULL DEFAULT '' |
| `sort` | INTEGER NOT NULL DEFAULT 0 |
| `import_run_id` | INTEGER nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

`user_list_items` owned by feature 4:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `list_id` | INTEGER NOT NULL REFERENCES `user_lists(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `position` | INTEGER NOT NULL |
| `added_at` | TEXT NOT NULL |
| `import_run_id` | INTEGER nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

Key rule: `CHECK (tmdb_id <> '' OR ref <> '')` and `UNIQUE (list_id, kind, tmdb_id, ref)`.

`favourites` owned by feature 8 in `mediafiles`:

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `created_at` | TEXT NOT NULL |

Primary key `(user_id, kind, tmdb_id, ref)` and `CHECK (tmdb_id <> '' OR ref <> '')`.

### Routes Called, Not Defined

No route is added by this phase. The calls belong to feature 4 or feature 8 and already sit in `RoutePerms`, `ReadRoutes` and `routeOwners`.

| Method and path | Owner | Request fields | Answer fields used | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` | Feature 4 `requests/routes_my_lists.go` | Query `kind`, `tmdb_id`, `ref` | Per own and shared list `list_id, name, kind, present, item_id, owner_id, owner_display_name` | `webserver.NeedSignedIn` | read | `Media` | Feature 4 phase 5 rule: a Kid asking for a title outside the limit or with unknown rating gets 404. This phase hides the lists control on that answer. |
| `POST /api/v1/my/lists/{id}/items` | Feature 4 `requests/routes_my_lists.go` | `{kind, tmdb_id, ref}`, plus `position` and `import_run_id` on an Undo | Created or existing item `id, list_id, kind, tmdb_id, ref, title_id, position, added_at, import_run_id` | `webserver.NeedSignedIn` | write | `Media` | Feature 4 phase 5 rule: over-limit or unrated title answers 403 `metadata.AboveLimit`. |
| `GET /api/v1/my/lists/{id}` | Feature 4 `requests/routes_my_lists.go` | none | `list` and per item `id, kind, position, import_run_id` | `webserver.NeedSignedIn` | read | `Media` | Kid filtered by feature 4. |
| `POST /api/v1/my/lists` | Feature 4 `requests/routes_my_lists.go` | `{name}` | The new list `id, name, kind` | `webserver.NeedSignedIn` | write | `Media` | A Kid may create their own list. |
| `DELETE /api/v1/my/lists/{id}/items/{itemId}` | Feature 4 `requests/routes_my_lists.go` | none | 204 without a body. | `webserver.NeedSignedIn` | write | `Media` | Owner only. A Kid may remove their own item. |
| `GET /api/v1/my/favourites` | Feature 8 `mediafiles/routes_favourites.go` | none | `{favourites: [{kind, tmdb_id, ref, title_id?, name?, year?, poster?, on_server, created_at}]}` ordered `created_at DESC` | `webserver.NeedSignedIn` | read | `Media` | List filtered by `KidMax` and hidden parts. Above-limit and unknown-rated favourites are omitted. |
| `PUT /api/v1/my/favourites` | Feature 8 `mediafiles/routes_favourites.go` | `{kind, tmdb_id, ref}` | 200 `{favourite: item}`, read by the shared store. | `webserver.NeedSignedIn` | write | `Media` | Kid rating and hidden part checked. Above-limit title gets 404. |
| `GET /api/v1/my/dropped` | `008/dropped-and-rewatched-shows` | none | `titles[]` with `kind, tmdb_id, ref, dropped_at, import_run_id?` | `webserver.NeedSignedIn` | read | `Media` | Refused titles are left out. |
| `PUT /api/v1/my/dropped/{kind}/{key}` | `008/dropped-and-rewatched-shows` | Optional `dropped_at, import_run_id` on an Undo | `kind, tmdb_id, ref, dropped_at, import_run_id?` | `webserver.NeedSignedIn` | write | `Media` | Refused title answers 404. |
| `DELETE /api/v1/my/dropped/{kind}/{key}` | `008/dropped-and-rewatched-shows` | none | 204 without a body | `webserver.NeedSignedIn` | write | `Media` | Refused title answers 404. |
| `DELETE /api/v1/my/favourites` | Feature 8 `mediafiles/routes_favourites.go` | `{kind, tmdb_id, ref}` | 200 `{favourite: null}`, read by the shared store. | `webserver.NeedSignedIn` | write | `Media` | Own row only. A Kid may remove their own favourite. |

### Component Names and Message Files

- New components: `TitleListButton.svelte` and `TitleFavouriteButton.svelte` under `app/frontend/src/lib/discover/`.
- New state file `title-marks.svelte.ts`. Edited components: `TitleHeroActions.svelte`, `TitlePage.svelte`, `TitleMovieFacts.svelte`, `TitleWatchedButton.svelte`, `TitleWatchedSheet.svelte`, `ui/Icon.svelte` (new `bookmark` path) and `discover/index.ts`. Feature 1's `plays.svelte.ts` is read through `#lib/mediafiles/index.ts` and not edited here.
- Reused UI parts: `ActionButton.svelte`, `Popover.svelte`, `Sheet.svelte`, `Icon.svelte` and the toast store `core/toasts.svelte.ts`.
- Message file: only `app/frontend/src/lib/core/i18n/messages/en/discover.json`. Add keys under `discover.titleList.*` and `discover.titleFavourite.*`. No new `lists.json` exists in 1.4.26 and none is added.

### Upstream Files Edited and Newer Release Moves

Upstream 1.4.26 files edited by this phase:

- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/discover/index.ts`
- `app/frontend/src/lib/ui/Icon.svelte`
- `app/frontend/src/lib/core/i18n/messages/en/discover.json`

`TitleHeroActions.svelte`, the new buttons, the tests, the design system folder and the code skill recipe are fork-owned files. `TitlePage.svelte` is 794 lines in 1.4.26 before phase 002 extracts its hero actions, and must stay under the 800-line cap that `TestFileSizeCap` enforces.

When a newer release runs through `fork/repin.sh`, a conflict on one of the four upstream files stops the move and restores the branch. Open both versions, keep the new components as they are, reapply only the small prop pass and message rows, then run `npm --prefix app/frontend run check`, `lint`, `test`, `build`, the `titlebuttons` e2e project and `node design-system/scripts/check.mjs`. Keep our changes to appended rows and small mounts so the next rebase is short.

### Data Flow
`TitlePage.svelte` loads the title details and passes `kind`, `tmdb`, `ref`, `title_id` and `own` into `TitleHeroActions.svelte`, on both `/title/...` and `/library/{id}`. `TitleListButton` loads membership and writes its shared `listMembership` to `title-marks.svelte.ts`, where the facts card and the watched toast read it. `TitleFavouriteButton` reads and toggles the shared store from feature 8. When a play is saved or undone, feature 1's cache changes and the count, the Watchlist row and the `On your Watchlist` text follow. Nothing is written to a list.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The lists button (none, one, several) and the picker (desktop popover, phone sheet): rows ticked and just added, New list, no lists yet. Phone and desktop.
- The heart off and on, "On your Watchlist", and the messages with Undo. Phone and desktop.
- The "Dropped" line with Bring back and the Drop show button. Kid and hidden controls.

Examples to learn from, in this folder:

- `context/inspiration/phone/Spotify - Adding a song to playlist (song) - 02.webp`: saved lists shown ticked above the others
- `context/inspiration/phone/YouTube - Saving a video (2) - 03.webp`: checkbox rows with New playlist at the top
- `context/inspiration/phone/YouTube Music - Saving a song to a playlist - 04.webp`: making a list in a small form without leaving the title
- `context/inspiration/phone/YouTube Music - Adding a song to a playlist - 02.webp`: the first use state with one button
- `context/inspiration/phone/YouTube - Saving a video - 02.webp`: a message that names the list and offers Change
- `context/inspiration/phone/Letterboxd - Creating a list - 01.webp`: list actions in the title sheet
- `context/inspiration/desktop/YouTube - Saving to a playlist - 02.webp`: a small desktop popover of lists
- `context/inspiration/desktop/YouTube - Creating a new playlist (2) - 03.webp`: the new list form inside the popover
- `context/inspiration/desktop/YouTube - Saving to a playlist - 03.webp`: a desktop message after ticking
- `context/inspiration/phone/IMDb - Movie detail - 03.webp`: a watchlist button above mark as watched
- `context/inspiration/phone/Paramount+ - Movie detail - 02.webp`: a row of square actions under the main button
- `context/inspiration/phone/Plex - Show detail - 04.webp`: one icon row with watchlist, watched and list
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run commands from the root of the repository. The web build and e2e tests must run from a clone path without a space, because `app/frontend/scripts/precompress.mjs` and the server word check read an encoded path there.

- Unit tests: `npm --prefix app/frontend run test -- src/lib/discover/TitleListButton.test.ts` and `npm --prefix app/frontend run test -- src/lib/discover/TitleFavouriteButton.test.ts`. Each prints `Test Files  1 passed` and exits 0.
- Type, lint and unit suite: `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` exit 0.
- Build and word check: `npm --prefix app/frontend run build` exits 0 and runs `check-words.mjs`.
- End to end: `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 with the titles, lists and heart cases passed.
- Structure check: `go test -tags structure ./app/backend/tools/structurecheck` exits 0. No Go file changes in this phase. If a Go file change is later added, also run `go build ./...`, `go vet ./...` and `make test` with its 25 minute limit.
- Design system and citations: `node design-system/scripts/check.mjs` exits 0 from the repository root. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Feature 3 `specs/008-f03-up-next/011-dropped-and-rewatched-shows/` supplies the dropped routes, client and words.
- Feature 4 `specs/009-f04-watchlist-and-lists/003-list-crud-api/` supplies the list detail read, New list and the Watchlist made at first read.
- Feature 4 `specs/009-f04-watchlist-and-lists/004-list-items-api/` supplies the list membership, add and remove routes. `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` supplies the Watchlist read rule that drops watched items.
- Feature 8 `specs/013-f08-personal-profile/` phase `favourites-api-store` supplies the favourites routes and the `favourites.svelte.ts` store exported from `#lib/mediafiles/index.ts`.
- Phase 003 of this topic supplies `TitleMovieFacts.svelte`.
- Phase 002 of this topic supplies `TitleHeroActions.svelte` and the `titlebuttons` Playwright project.
- Phase 006 and phase 007 of this topic supply the movie play save and Undo flow in `TitleWatchedSheet.svelte` and `TitleWatchedButton.svelte`.
- Feature 1 `specs/006-f01-watched-history/` supplies the own plays behind the movie watched state and its shared `plays.ts` and `plays.svelte.ts` store through phases `006-episode-tick` and `008-mark-controls-and-sheets`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the lists pill sends wrong list writes or the heart flips state it cannot save. Revert the single phase commit. This removes the two components, the hero mounts, the icon and the message rows. No table, migration or route was added, so no database rollback is needed. Feature 4 list rows and feature 8 favourite rows stay owned by their features.
<!-- /ANCHOR:rollback -->

---
