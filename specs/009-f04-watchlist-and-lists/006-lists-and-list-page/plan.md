---
title: "Implementation Plan: Lists page and list view"
description: "Build the Lists page and list page in the requests module with a typed list client, list rows, a list header, a list view with Not watched first, a name sheet for New list and Rename list, a Delete list question, route and menu wiring, messages, browser tests, design system page docs and the code skill recipe."
trigger_phrases:
  - "lists and list page plan"
  - "personal lists page plan"
  - "list page watched count plan"
  - "phase 6 watchlist lists plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Lists page and list view

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, SvelteKit 3 and Vite 8 |
| **Framework** | HolyArrs frontend modules `lib/requests`, `lib/ui`, `lib/mediafiles` and `lib/core` |
| **Storage** | None added. Reads and writes the list routes of phases 3 to 5 in SQLite through HTTP |
| **Testing** | Vitest 5, Playwright 1.64 with the `personal-lists` and phone audit projects, Svelte check, ESLint and the design system check |

### Overview
Add `personal-lists.ts` with the list types, HTTP calls, display name and poster resolution and pure helpers. Build `ListRow.svelte`, `ListHero.svelte`, `ListItemsView.svelte`, `NewListSheet.svelte` and `DeleteListSheet.svelte` in `lib/requests` and mount them on new `/lists` and `/lists/[id]` routes. Add the menu row, route map, screen owner rows, English words, phone audit entries, Playwright project, browser spec, design system page docs and screenshots and the lesson in the general page recipe. Prove it with the frontend checks, browser tests, backend parts test and design system check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/frontend/src/lib/core/i18n/messages/en/requests.json && test -f app/backend/internal/core/parts/table_screens.go && echo ok` prints `ok`
- [ ] `rg -n 'GET /api/v1/my/lists|POST /api/v1/my/lists|DELETE /api/v1/my/lists/\{id\}' app/backend/tools/structurecheck/testdata/route-table.txt` prints three lines

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(go test ./app/backend/internal/core/parts/...)` prints `ok` and exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
SvelteKit route pages with a module client and presentational parts

### Key Components
- **`app/frontend/src/lib/requests/personal-lists.ts`**: New module file. Exports types `PersonalList`, `ListItem`, `ListDetail`, `ListDisplayItem`, `TitleKey`, `ListSearchResult`, `ListAnswer` and API functions `fetchLists`, `fetchList`, `createList`, `renameList`, `deleteList`, `resolveListDisplay`. Pure helpers: `trimListName(name)` returns the trimmed string and a boolean valid flag for non-empty, `listCountText(list, t)` returns `{watched} of {total} watched` for personal lists and an item count for Watchlist, `listName(list, t)` returns the Watchlist message key for every list of kind `watchlist`, own or shared, and the stored name otherwise, `splitListItems(items)` returns `{notWatched, watched}` keeping position order and putting `watched: false` items first, `sortListItems(items, mode)` keeps that split for `notWatched` (watched newest `last_watched_at` first) or returns `position` order for `list`, `deleteListText(list, t)` returns the title and the body with the names from `shared_with_names`, `listIdFromUrl(url)` returns a positive integer or `0`, `rowHref(item)` returns the title address of a row or nothing, and `listFromQuery(url)` returns a positive `?list=` id or `0`. `resolveListDisplay(items, get = api.get, onresolved?)` returns `Map<number, ListDisplayItem>` with `name`, `year`, `poster`, `backdrop` and `inLibrary`.
- **`ListRow.svelte`**: New part for one title row inside a list. Props `item: ListDisplayItem`, `source: ListItem`, `onopen?: () => void`, `busy?: boolean` and `ontick?: () => void | Promise<void>`. Shows poster art, name, one line ("{seen} of {aired} watched" for a show, "Movie · {year}" for a movie, "Watched {date}" from `last_watched_at` in the viewer's time zone when watched) and `ProgressBar` for a partly seen show. It has an `action` snippet and a `tick` snippet, empty here, that phases 010 and 007 fill. It uses logical properties and `--tap` targets. Phase 7 adds the tick control to this component and passes `busy` to `PlayTick`'s `pending` and `ontick` to `PlayTick`'s `ontick`.
- **`ListItemsView.svelte`**: New part for the list page body. Props `list: PersonalList`, `items: ListItem[]`, `onchanged?: () => void`, `ondeleted?: () => void`. It renders `ListHero`, the `history_off` note when true, a `LoadError` or empty state, the unwatched rows and the "Watched (n)" section with `ListRow` rows. The owner menu (Rename, Delete list) shows when `list.owner_id === 0` and the list is not the Watchlist. Delete opens `DeleteListSheet`.
- **`ListHero.svelte`**: Props `list`, `backdrop?`, `sort` bound, `menu?` snippet. Draws the backdrop, the breadcrumb "Lists > {name}" (a round back button on phone), name, the badge "Shared" or "Private", "{n} titles", "By {by_name}" when `shared`, "{watched} of {total} watched" with `ProgressBar`, the sort control and the "..." button.
- **`DeleteListSheet.svelte`**: `Sheet` with title "Delete {name}?", a close button, the body from `deleteListText`, "Keep list" and the danger button "Delete list".
- **`NewListSheet.svelte`**: New sheet in `lib/requests` with props `open` bound, `mode` `'new' | 'rename'`, `list?`, `oncreated`, `onrenamed` and `onclose`. It wraps `Sheet.svelte` in `sm` size and one `Field` style input with label `requests.personalLists.nameLabel`. The button says "Create list" for a new list and "Save" for a rename. Empty trimmed input shows `nameRequired`. Save calls `createList` or `renameList` and shows `createFailed` or `renameFailed` on error.
- **`app/frontend/src/routes/lists/+page.ts`**: Route guard. If `?list=` holds a positive integer it redirects with status 307 to `/lists/<id>` using `to` from `lib/core/paths`. Otherwise returns no data.
- **`app/frontend/src/routes/lists/+page.svelte`**: Loads `fetchLists()` with `api` and `onMount`, renders `PageHeader` with `requests.personalLists.title`, a primary `New list` button, `LoadError` with retry, rows, and `EmptyState` with the New list action below them when there is no personal and no shared list. A row links to `/lists/<id>`, shows the list name, count text, owner note for lists of others and a dots `Menu` for owner rows (`owner_id === 0`, not the Watchlist) with Rename and Delete list. New list opens `NewListSheet`, on create navigates to `/lists/<id>`. Rename updates the row in place. Delete opens `DeleteListSheet` and removes the row on success with a toast.
- **`app/frontend/src/routes/lists/[id]/+page.ts`**: Route guard. Reads the id with `listIdFromUrl`, redirects to `/lists` with status 307 when it is `0`, returns `{ id }`.
- **`app/frontend/src/routes/lists/[id]/+page.svelte`**: Loads `fetchList(id)` and resolves displays with `resolveListDisplay`. Renders `ListItemsView`, whose hero holds the name and the way back to `/lists`. A 404 shows `EmptyState` with the not found words and a Lists link. Other errors show `LoadError` with retry.
- **`lib/requests/index.ts`**: Exports `ListRow`, `ListItemsView`, `NewListSheet` and the types and helpers from `personal-lists.ts` so feature 2 can reuse the client later.
- **`nav.ts`**: Adds `{ href: '/lists', label: t('frame.nav.lists'), icon: 'list', need: null }` under `id: 'yours'` after Watch and before Calendar. This keeps the shared decisions section 6.27 order Watch, Lists, Calendar, Profile. Requests stays where HolyArrs has it.
- **Phone**: `routes/+layout.svelte` is not edited. Its menu sheet draws every section of `nav.ts` (line 691), so Lists shows there. The bar changes once, in `013/manage-into-profile` (shared decisions section 7.68).
- **`structure-graph.ts`**: Adds `lists` to the requests route regex at line 91: `reports|requests|lists|wishlist`.
- **`table_screens.go`**: Adds `"/lists": Media` and `"/lists/[id]": Media` beside Calendar and Requests at lines 51 to 52.
- **`phone-audit.spec.ts`**: Adds `'/lists'` to `pages` at line 14 and `'/lists/[id]': 'needs a list'` to `notAudited` at line 31.
- **`playwright.config.ts`**: Adds `{ name: 'personal-lists', testMatch: '**/requests/personal-lists.spec.ts', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] }` beside the `lists` project at line 62. The existing `lists` project stays for Outside lists.

### Data Flow
The `/lists` page calls `fetchLists()`, which runs `GET /api/v1/my/lists` and returns `{ lists: PersonalList[] }`. Each row links to `/lists/<id>`. The list page calls `fetchList(id)`, which runs `GET /api/v1/my/lists/{id}` and returns `{ list, items }`, then `resolveListDisplay(items)` fills missing names and posters. Library items batch into `GET /api/v1/titles?brief=1&ids=...` with up to 500 ids per request. Off-server movies and shows with a TMDB id use `GET /api/v1/metadata/{kind}/{tmdb_id}`. A show keyed only by `ref` uses `GET /api/v1/shows/lookup?term=<ref>&source=<source>`. Results are cached in a map for the page load. A new list sends `POST /api/v1/my/lists` with `{ name, kind: 'personal' }` and navigates to the returned list id. Rename sends `PUT /api/v1/my/lists/{id}` with `{ name }`. Delete sends `DELETE /api/v1/my/lists/{id}`. The view splits items into Not watched first and Watched groups without mutating the source array. No call starts a download.

### Routes, Permissions and Fields

This phase adds no backend route, permission, scope, part owner row or table. It calls routes owned by phases 3 to 5 and existing read routes.

| Method and path | Request fields sent | Answer fields read | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `GET /api/v1/my/lists` | None | `lists[]` with base list fields, `watched`, `total`, `items_count`, `history_off`, `owner_id`, `owner_display_name` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Server hides above-limit items and counts only visible items. Shared lists count the viewer's own plays. |
| `POST /api/v1/my/lists` | `{ "name": string, "kind": "personal" }` | List object with `id`, `name`, `kind` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Creates the caller's own list. A second Watchlist request returns the existing Watchlist with status 200 as phase 003 defines, and is not offered in this phase. |
| `GET /api/v1/my/lists/{id}` | Path `id` | `list` fields plus `items[]` with `id`, `kind`, `tmdb_id`, `ref`, `title_id`, `position`, `seen_episodes`, `aired_episodes`, `watched`, `last_watched_at` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Hidden items are absent. A Kid sees only titles within the limit and totals match visible rows. |
| `PUT /api/v1/my/lists/{id}` | Path `id`, `{ "name": string }` | List object with new `name` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Owner only. A picked viewer gets 403 and an unshared person 404. |
| `DELETE /api/v1/my/lists/{id}` | Path `id` | No body, status 204 | `webserver.NeedSignedIn` | `write` | `parts.Media` | Owner only. A picked viewer gets 403. Keeps plays and files. |
| `GET /api/v1/titles?brief=1&ids=<ids>` | Query `brief=1`, `ids` comma list up to 500 | `titles[]` with `id`, `kind`, `name`, `artwork[]` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Existing route drops titles above the viewer's limit. |
| `GET /api/v1/metadata/{kind}/{tmdb_id}` | Path `kind` `movie` or `show`, path `tmdb_id` | `name`, `year`, `poster`, `seasons` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Existing route answers 403 `metadata.AboveLimit` above the limit and the page falls back to the item key. |
| `GET /api/v1/shows/lookup?term=<ref>&source=<source>` | Query `term` as `<source>:<id>`, query `source` | `shows[]` with `ids`, `name`, `year`, `poster`, `title_id` | `webserver.NeedSignedIn` | `read` | `shows` | Existing route filters shows above the limit. |

`GET /api/v1/my/lists` answer fields read by this phase (also `by_name`, `shared_with_names` and `updated_at` from phase 003):

| Field | Type | Rule |
|---|---|---|
| `id` | int64 | List id used in the link |
| `name` | string | List name |
| `kind` | string | `watchlist` or `personal` |
| `shared` | bool | True when shared with picked people |
| `owner_id` | int64 | `0` for own lists, set for shared lists |
| `owner_display_name` | string | Filled for shared lists |
| `owner_avatar_url` | string | Filled for shared lists |
| `watched` | int64, omitted on Watchlist | Watched visible titles |
| `total` | int64, omitted on Watchlist | Visible titles |
| `items_count` | int64 | Visible items |
| `history_off` | bool | Synced history is off |

`GET /api/v1/my/lists/{id}` item fields read by this phase:

| Field | Type | Rule |
|---|---|---|
| `id` | int64 | Item id |
| `kind` | string | `movie` or `show` |
| `tmdb_id` | string | TMDB id or empty |
| `ref` | string | Source ref or empty |
| `title_id` | int64 nullable | Library title id, `0` or null when off-server or removed |
| `position` | int64 | List order |
| `seen_episodes` | int64 | Watched aired episodes outside specials, or movie mark |
| `aired_episodes` | int64 | Aired episodes outside specials, or `1` for a movie |
| `watched` | bool | Counts in list `watched` when true |
| `last_watched_at` | string, optional | Newest watched date |

### Components and Message Files

Components in `app/frontend/src/lib/requests`:

| Component | Use |
|---|---|
| `ListRow.svelte` | One title row on a list page |
| `ListHero.svelte` | Header of the list page |
| `DeleteListSheet.svelte` | Delete list question |
| `ListItemsView.svelte` | List page body, count line, owner menu and Not watched first groups |
| `NewListSheet.svelte` | New list and Rename list name sheet |
| Route pages | `routes/lists/+page.svelte` and `routes/lists/[id]/+page.svelte` |

Reused parts: `PageHeader`, `Button`, `IconButton`, `Icon`, `Menu`, `Sheet`, `Field` style input, `EmptyState`, `LoadError`, `PosterCard`, `ProgressBar`, `ask` from `lib/ui/ask.svelte.ts`, `toasts`, `api`, `message` and `to`.

Message files:

| File | Keys added |
|---|---|
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | `frame.nav.lists` = `Lists` |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | `requests.personalLists.title` = `Lists`, `newList` = `New list`, `newListTitle` = `New list`, `renameTitle` = `Rename list`, `nameLabel` = `Name`, `save` = `Save`, `cancel` = `Cancel`, `nameRequired` = `Give the list a name`, `createFailed` = `Couldn't make the list`, `renameFailed` = `Couldn't rename the list`, `loadFailed` = `Couldn't load your lists`, `listNotFound` = `That list is not there`, `deleteList` = `Delete list`, `deleteQuestion` = `Delete {name}?`, `deleteBody` = `The list goes away for {names}. Your watched marks stay, and nothing is removed from the server.`, `you` = `you`, `keepList` = `Keep list`, `createList` = `Create list`, `watchlist` = `Watchlist`, `shared` = `Shared`, `private` = `Private`, `byName` = `By {name}`, `sortNotWatched` = `Not watched first`, `sortListOrder` = `List order`, `watchedHeading` = `Watched ({n})`, `watchedOn` = `Watched {date}`, `movieLine` = `Movie · {year}`, `deleteFailed` = `Couldn't delete the list`, `deleted` = `{name} deleted`, `emptyTitle` = `No lists yet`, `emptyText` = `Make a list for the titles you want to watch next.`, `openList` = `Open {name}`, `listActions` = `Actions for {name}`, `watchedCount` = `{watched} of {total} watched`, `itemCount.one` = `1 title`, `itemCount.other` = `{n} titles`, `watched` = `Watched`, `notWatched` = `Not watched`, `episodesProgress` = `{seen} of {aired} watched`, `historyOff` = `Synced watch history is off. Your own ticks still count.`, `sharedBy` = `Shared by {name}`, `emptyListTitle` = `Nothing on this list yet`, `emptyListText` = `Search for a title, or press the lists button on any show or movie.`, `watchlistItemCount` = `{n} titles on the Watchlist` |

### Display Resolution and Sorting Rules

- Library items with `title_id > 0` batch into one `GET /api/v1/titles?brief=1&ids=` request per 500 ids and return name and poster by title id.
- Off-server movies and shows with a `tmdb_id` use `GET /api/v1/metadata/{kind}/{tmdb_id}` for name, year and poster. A show with only `ref` uses `GET /api/v1/shows/lookup?term=<ref>&source=<source>`.
- When a lookup fails, the row uses the kind word and the `tmdb_id` or `ref` as title and a placeholder picture. One failed lookup does not fail the list page.
- `splitListItems` returns not watched items in `position` then `id` order and watched items with the newest `last_watched_at` first. A partly seen show has `watched: false` so it stays in Not watched and shows its progress bar.
- A list of another person has no dots menu. An own list keeps it, shared or not. The delete body names "you" and then the `shared_with_names`, joined with `Intl.ListFormat`, and Delete is a danger action.

### Controls and States

- **Row press.** `rowHref(item)` in `personal-lists.ts` gives `/library/{title_id}` when `title_id` is above 0, else `/title/{kind}/{tmdb_id}` when `tmdb_id` is set, else nothing (the title page is addressed by TMDB id only). The art and name are one link with `to()`. The `tick` and `action` snippets stand outside it, so their press never opens the title. A row without a link shows no hover state.
- **Large lists.** `ListRow` renders from the item alone at once: kind word and key, placeholder picture. `resolveListDisplay(items, get, onresolved)` calls `onresolved` with each batch, so names appear as they arrive. Off-server lookups run at most 6 at a time and stop when the person leaves the page. Pictures load lazily.
- **Loading and failure.** `/lists` and the list page show the placeholders the neighbouring pages use while loading, never a flash of the empty state. A failed read, also offline, shows `LoadError` with retry.
- **Watchlist list page.** The hero shows the message name, the badge and "{n} titles". It has no watched count, no bar and, in this phase, no "..." button. Until phase 009 the server also sends watched titles, and they group like any list.
- **Picked viewer.** Same page, with "By {name}", without the "..." button.
- **Sort control.** A `Button` that opens a `Menu` with two checked items, "Not watched first" and "List order". The pick holds for this page visit and is not saved.
- **Name sheet.** The field has focus when the sheet opens, has `maxlength="80"` and Enter saves. The save button is disabled while sending. Escape and close discard. A rename that answers 404 closes the sheet, says "That list is not there" and goes to `/lists`.
- **Delete.** Both buttons are disabled while sending. Success closes the sheet, shows the toast "{name} deleted" and, from the list page, goes to `/lists`. A 404 counts as success, because the list was already deleted elsewhere. There is no Undo, which is why the question comes first.
- **Keyboard and screen reader.** Rows are list items of a `ul`. "Watched ({n})" is an `h2`. Each dots button is named "Actions for {name}". After a row is deleted on `/lists`, focus moves to the next row's link, else to "New list".

Screens that shaped this: Apple Books, removing a collection (the question names it and says the content stays). Spotify, playlist detail (one row, one press to the title).

### Upstream Files Edited and Release-Move Conflicts

Upstream HolyArrs 1.4.26 files edited by this phase:
- `app/frontend/src/structure-graph.ts`: add `lists` to the requests route regex at line 91.
- `app/frontend/src/routes/(frame)/nav.ts`: add one nav row under `yours` after Watch and before Calendar.
- `app/frontend/src/routes/(frame)/nav.test.ts`: add `Lists` to the three expected Your stuff arrays after `Watch`, which `008/watch-page-list-view` adds. The owner array is `['Watch', 'Lists', 'Calendar', 'Requests']` and the two member arrays are `['Downloads', 'Watch', 'Lists', 'Calendar', 'Requests']`.
- `app/frontend/src/lib/core/i18n/messages/en/frame.json`: append `frame.nav.lists`.
- `app/frontend/src/lib/core/i18n/messages/en/requests.json`: append the `requests.personalLists.*` keys.
- `app/backend/internal/core/parts/table_screens.go`: add two screen owner rows in the same commit as the page files.
- `app/tests/whole-app/phone-audit.spec.ts`: add `/lists` to `pages` and `/lists/[id]` to `notAudited`.
- `app/frontend/playwright.config.ts`: add the `personal-lists` project beside the existing `lists` project.

New route pages, components, tests and design system page docs are new or fork files. The general page recipe stands in `fork/sk-code--holyarrs/` (shared decision 139). Fork file `lib/requests/index.ts` is edited to export the new parts.

On a move to a newer release, `fork/repin.sh` replays our commits and stops with the shared-file list when HolyArrs changed the same lines (`fork/repin.sh:42-46`). Solve each conflict by reopening the new upstream file and adding only our small row or appended keys: one word in the route regex, one nav row, the nav test arrays, one project entry, two screen owner rows, the phone audit entries and appended message keys. Keep `personal-lists.ts` and the new components as fork files. If upstream changes a page or nav test, keep upstream expectations and add Lists in the same order. Then run `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` and the parts test. Build and run browser tests from a clone on a path without spaces per review note 001.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Lists page with rows: filled, empty (only the Watchlist row), loading, load error, watch history off.
- List page: header with cover, badge, counts and bar, Not watched first, the Watched group, a partly seen show, empty list, history off.
- New list and Rename sheet: empty name, filled name, failed save.
- Dots menu and the Delete list question with its words about what stays.
- Kid view, when it differs. Menu with the Lists entry.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/IMDb - Lists - 02.webp`: create row, a count per list, a lock on private ones.
- `context/inspiration/phone/Apple Books - Collections - 02.webp`: plain rows with a count and one New row at the end.
- `context/inspiration/phone/IMDb - Deleting a list - 02.webp`: a delete question that names the list.
- `context/inspiration/phone/Apple Books - Removing a collection - 04.webp`: the line that says the content stays.
- `context/inspiration/phone/Fable - View list - 02.webp`: header with count and badge above the rows.
- `context/inspiration/phone/Apple Books - Collection detail - 04.webp`: one sentence for an empty list.
- `context/inspiration/desktop/YouTube - Playlists - 02.webp`: covers with privacy and date on desktop.
- `context/inspiration/desktop/YouTube - Playlist detail - 02.webp`: cover panel with facts beside the rows.
- `context/inspiration/desktop/Spotify - Deleting a playlist - 02.webp`: the small delete dialog on desktop.
- `context/inspiration/desktop/Spotify - Your Library - 02.webp`: the empty page with one button.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the resulting routes of phases 3 to 5, the design system and skill folders from topics 001 and 002, and that `/lists` does not exist yet. Implementation adds the list client and tests, the three components, the two route pages and guards, the exports, messages, nav and nav test, route map, screen owner rows, phone audit entries, Playwright project and browser spec, then updates the design system folder and the general page recipe in one task. Verification runs check, lint, test, build, the `personal-lists` browser project, the phone audit, the Go parts test and the design system check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository on a clone path without spaces for the web build, as review note 001 requires.

| Command | Expected output |
|---|---|
| `(npm --prefix app/frontend run check)` | No svelte-check error and exit 0 |
| `(npm --prefix app/frontend run lint)` | No ESLint error and exit 0 |
| `(npm --prefix app/frontend run test)` | Vitest summary with all files passed and exit 0, including `personal-lists.test.ts` and `nav.test.ts` |
| `(npm --prefix app/frontend run build)` | Finished build, `word check: clean` and exit 0 |
| `(npm --prefix app/frontend run e2e -- --project=personal-lists)` | Every test in `app/tests/requests/personal-lists.spec.ts` passed and exit 0 |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Phone audit passed and exit 0 |
| `(go test ./app/backend/internal/core/parts/...)` | `ok` for `parts` and exit 0 |
| `(node design-system/scripts/check.mjs)` | Design check success line and exit 0 |

Vitest covers the three `rowHref` cases, the limit of 6 lookups, API paths and methods, name trim, count words, Not watched first and list order, delete question words with and without viewers, the Watchlist name rule for own and shared, route guard helpers and display resolution batching. The Playwright spec seeds lists and items through the API as the owner, opens the list from `/lists`, checks the count line and grouped rows, creates and renames a list, keeps and deletes with Delete list, checks the question names the other viewer, watched marks and the server, checks the menu on an own shared list, opens Lists from the phone menu sheet, and checks desktop and phone width, light and dark, and `dir="rtl"` with no sideways scroll. The backend parts test runs because two screen owner rows are added.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` and `004-list-items-api/` for the list routes and answer fields.
- `specs/009-f04-watchlist-and-lists/005-list-progress-and-kid/` for progress fields and `history_off`.
- `specs/008-f03-up-next/003-watch-page-list-view/` for the `Watch` menu entry.
- `specs/007-f02-title-page-buttons/` only as a later consumer of `lib/requests/index.ts`. This phase does not edit any title page file.
- `specs/002-holyarrs-design-system/` for page entries, page README shape, screenshot pipeline and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for the general page recipe and frontend rules.
- Existing frontend dependencies in `app/frontend/package.json`, Go 1.27.5 for the parts test and Node.js. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the Lists page or list page breaks, New list or Rename saves a wrong name, Delete removes more than the list, a shared list shows owner controls, the phone audit or browser tests fail, or the design system check fails. Revert the phase commit or commits with `git revert <commit>`.

The new route folders, components and client file are deleted. The upstream edits to `nav.ts`, `structure-graph.ts`, `table_screens.go`, `phone-audit.spec.ts`, `playwright.config.ts` and the message files revert in the same commit. Design system page entries, READMEs and screenshots revert with it. The recipe lines revert with the same commit. No table, route or stored row belongs to this phase. Lists created during manual testing can be deleted through `DELETE /api/v1/my/lists/{id}`, and their watched marks stay.
<!-- /ANCHOR:rollback -->

---
