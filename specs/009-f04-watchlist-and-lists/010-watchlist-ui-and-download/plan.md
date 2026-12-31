---
title: "Implementation Plan: Phase 10: Watchlist UI and download"
description: "Add the server state words and Download or Request to list rows, request every missing movie of a list through the source's Request all sheet, and offer Watchlist titles on the add page and on an empty list."
trigger_phrases:
  - "watchlist ui and download plan"
  - "list download and request plan"
  - "empty list suggestions plan"
  - "phase 10 watchlist ui and download plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: watchlist-ui-and-download

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 runes and TypeScript. No backend change. |
| **Framework** | SvelteKit route pages, `lib/requests` module, shared `lib/ui` parts, existing add and ask dialogs. |
| **Storage** | Reads and writes through the list routes. No schema change. |
| **Testing** | Vitest, Svelte check, ESLint, web build, Playwright `personal-lists` project, phone audit and `node design-system/scripts/check.mjs`. |

### Overview
Add `ListDownload.svelte` as the single host of the add, ask and "all" sheets. Show server state words and a Download or Request button on list rows, the menu entry that opens the source's `AskAllSheet` for missing movies, state words in search results, and Watchlist titles on the add page and on an empty list. Prove it with Vitest, the personal lists browser spec, the phone audit and the design system check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 9 fields exist: `(rg -n 'server_state|in_cinemas|missing_count' app/backend/internal/requests)` prints matching lines.
- [ ] Phase 8 menu exists: `(rg -n 'onmissing' app/frontend/src/lib/requests/ListMenu.svelte)` prints matching lines.
- [ ] The one-tap option exists: `(rg -n 'oneTap' app/frontend/src/lib/requests/AddMovieDialog.svelte)` prints matching lines.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin page with module parts and permission-gated dialogs

### Key Components
- **`app/frontend/src/lib/requests/ListDownload.svelte`**: props `onchanged`. It mounts `AddMovieDialog`, `AddShowDialog`, `AskMovieDialog`, `AskShowDialog` and `AskAllSheet`, and exports `one(item)`, `walk(items)` and `all(name, items)`. `one` picks by `actionFor`: a Library title with no file calls `POST /api/v1/titles/{id}/search` with `{"choose":false}`; a movie outside the Library calls `AddMovieDialog.open(movie, { oneTap: true })`; a show opens `AddShowDialog`; a request opens `AskMovieDialog` or `AskShowDialog`. `walk` is for TV shows: it opens the same dialogs without `oneTap`, one at a time, goes on after an add or ask and the `onclose` of that dialog, and stops on a close without one. A Library title in a walk is shown by name with its own confirm before the search call. `all` first looks at `bulkPlan(items, sent).watched`. When it is not empty it opens its own `Sheet` (size `sm`) with three buttons in the order `Cancel`, `Watched ones too`, `Only not watched` (primary). The shared `choose` of `lib/ui/ask.svelte.ts` is not used, because `AskHost.svelte` draws only two buttons and no visible Cancel beside them. Closing the sheet counts as Cancel. `Only not watched` is off and `watchedOnly` shows when `send` has no unwatched movie. After a choice, or at once without watched movies, `all` resolves the names with `resolveListDisplay`, builds one `AskAllCard` per chosen movie of `bulkPlan` and calls `AskAllSheet.open(name, cards, session.can('manage_library'), undefined, { max: 100, note })`. Its `online` callback adds each answered line to the sent set, and `onchanged` runs when the run ends. The host loads `/library-folders`, `/pick-rules`, `/settings/shows` and `/settings/release-gate` only for `manage_library`.
- **`ask-all.ts`** (source file): adds `type AskAllCard = ExploreCard & { notOut?: boolean; search?: boolean }`, the reasons `notOut` and `later`, a third argument `max = Infinity` on `planAskAll`, and the card as a second argument of `AskAllPost`. A `notOut` card is skipped as `notOut`. When adding, a `search` card is `todo` and not "Already in your Library". Lines to send after the first `max` are skipped as `later`. A `search` line that went through reads "Search started".
- **`AskAllSheet.svelte`** (source file): `open` gets an optional fifth argument `{ max?: number; note?: string }`. Above the list it shows the count, the limit line when `left` is below the count, and the note. Its `post` calls `POST /titles/{id}/search` with `{"choose":false}` for a `search` card. When a `search` card is in the run the summary says "Started". Without the new arguments it behaves as before.
- **`DownloadTitle`**: the input of `one`, `walk`, `all` and `actionFor`, exported from `personal-lists.ts` and from `lib/requests/index.ts`: `{ kind: 'movie' | 'show', tmdb_id: string, ref: string, title_id: number | null, name?: string, watched?: boolean, release_date?: string, server_state?: 'on_server' | 'not_on_server' | 'not_out_yet' }`. A `ListItem` fits it as it is. A caller with other rows, such as topic 015, builds it for each title. Without a `name` the host takes it from `resolveListDisplay`. `actionFor` is exported from `lib/requests/index.ts` too.
- **The four dialogs**: each gets an optional `onclose` prop, called when its sheet goes from open to closed. Nothing else changes. The host learns of success from their existing `onadded` and `onasked` props.
- **`ListItemsView.svelte`**: fills the `action` snippet of `ListRow` with the button or the words from `serverWords`. An empty personal list shows "Start with your Watchlist" rows with "+ Add". It passes `onmissing` and `missingMovies={bulkPlan(items, sent).send.length}` to `ListMenu`. `onmissing` calls `all(list name, items)`.
- **`ListMenu.svelte`**: gets the prop `missingMovies: number`. It adds "Download what is missing" when `session.can('manage_library')`, "Request what is missing" when only `session.can('ask')`, each with "Movies: {n}". Nothing when `n` is 0, without both rights, or for a picked viewer.
- **`AddTitlesView.svelte`**: adds the state word to each result line from `searchServerWords` ("On server" when `owned_on` is not empty, "In cinemas" when the cinema date has passed and no digital or disc date has, else "Not on server") and the section "From your Watchlist".
- **`personal-lists.ts`**: adds `actionFor(session, item: DownloadTitle)` (`'download' | 'request' | null`, null when watched or not `not_on_server`), `serverWords(item, t)`, `searchServerWords(result, now, t)`, `bulkPlan(items, sent)` (`send`: movies with a `tmdb_id` that are `not_on_server` and not in `sent`, watched or not; `watched`: the part of `send` with `watched` true; `notOut`: movies that are `not_out_yet` and not watched; `showsLeft`: the number of unwatched `not_on_server` shows), `missingShows(items)` (unwatched `not_on_server` shows, position order), `ownWatchlist(lists)` (`kind === 'watchlist' && owner_id === 0`), `watchlistSuggestions(watchlistItems, listItems, max = 3)` and `rowState(item, sent)` (`'searchStarted'` when the item was sent for download and now has a `title_id`, `'requested'` when it was asked for, else null, so an Undo that removes the title brings the button back) and `lookupForItem(item)`, which calls `GET /titles/lookup?term=tmdb:{tmdb_id}` or `GET /shows/lookup?term=tmdb:{tmdb_id}&source=tmdb`, or uses `ref` for a show without a TMDB id.
- **Messages**: `requests.personalLists.` plus `download`, `request`, `notOnServer`, `notOutYet`, `inCinemas`, `menuDownloadMissing`, `menuRequestMissing`, `missingMovies`, `showsLeftOut`, `fromWatchlist`, `startWithWatchlist`, `lookupFailed`, `downloadName`, `requestName`, `searchStarted`, `requested`, `searchQuestion`, `searchYes`, `searchStop`, `searchStartFailed`, `watchedHidden`, `watchedTitle`, `watchedCount`, `onlyNotWatched`, `watchedToo` and `watchedOnly` (Cancel is the source's `ui.confirm.cancel`), and next to the source's `requests.askAll.` and `requests.addAll.` keys the new ones below. `onServer`, `add` and `added` of `requests.personalLists.` exist since phase 007 and are not added again (shared decisions section 6.28).

| Key | English text |
|---|---|
| `download`, `request` | `Download`, `Request` |
| `downloadName`, `requestName` (spoken button names) | `Download {name}`, `Request {name}` |
| `notOnServer`, `notOutYet`, `inCinemas` | `Not on server`, `Not out yet`, `In cinemas` |
| `menuDownloadMissing`, `menuRequestMissing`, `missingMovies` | `Download what is missing`, `Request what is missing`, `Movies: {n}` |
| `showsLeftOut` | `TV shows left out: {n}. Use the button on each row.` |
| `watchedTitle`, `watchedCount` | `Include watched movies?`, `Movies you watched that are not on the server: {n}` |
| `onlyNotWatched`, `watchedToo`, `watchedOnly` | `Only not watched`, `Watched ones too`, `Every movie you can send now is watched.` |
| `requests.askAll.count`, `requests.addAll.count` | `Movies to request: {n}`, `Movies to download: {n}` |
| `requests.askAll.countLimit` | `Your weekly limit lets you request {left} of these {n} now.` |
| `requests.askAll.notOut`, `requests.askAll.later` | `Not out yet`, `Press again to send this one` |
| `requests.addAll.searching` | `Search started` |
| `requests.addAll.summaryStarted`, `requests.addAll.summaryStartedClean` | `Started: {added}, skipped: {skipped}`, `Started: {added}` |
| `fromWatchlist`, `startWithWatchlist` | `From your Watchlist`, `Start with your Watchlist` |
| `searchStarted`, `requested` | `Search started`, `Requested` |
| `searchQuestion`, `searchYes`, `searchStop` | `Search for {name}?`, `Search`, `Stop` |
| `lookupFailed`, `searchStartFailed` | `Couldn't look up {name}`, `Couldn't start the search` |
| `watchedHidden` | `{name} is on the Watchlist. It stays hidden because you watched it.` |

### Controls and States

- **Row button.** It is busy from the press until the dialog opens or the search answers, so one title never opens two dialogs. A failed lookup toasts `lookupFailed`, a failed search `searchStartFailed`. After success the row shows the `rowState` words in the place of the button.
- **The extra question.** Only when `bulkPlan(items, sent).watched` is not empty. Same words for a manager, an `ask`-only person and a Kid. Its number is the length of that list, so it covers only titles the person's list answer shows, and not the movies already sent in this visit. The 100 cap, the count line and the weekly limit line of the next sheet use the chosen movies. The Watchlist answer leaves watched movies out, so its press never asks.
- **The one press.** Menu, then, after the extra question when it applies, the sheet of the source titled "Request all of {name}" or "Add all of {name}". It shows the source's intro line, the count, the limit line, the note on TV shows and one line per movie. The button is "Request all" or "Add all". It is off when nothing can be sent. A person with `manage_library` picks folder and Pick rules once, as in Add all. A storage group that leaves the folder to the person keeps the sheet open, as in the source.
- **Who gets what.** `ask` only: one ask per movie, with the weekly limit and approval of that person. A Library movie without a file reads "Already in your Library", because HolyArrs takes no ask for it. A movie on a linked server reads "Already on {server}". An open request of the person reads "You already requested it". `manage_library`: each movie is added with no weekly limit and no approval, and a Library movie without a file gets a search. Neither right: no entry. Kid: as an ask-only person, age checked on the server.
- **Shared list.** Only the owner has the entry. Each picked viewer uses the row buttons by their own rights.
- **Weekly limit.** The count line uses `GET /api/v1/asks/limit`. With no ask left nothing is sent, also not a movie that someone else already asked for, because list rows do not know about open asks.
- **Long list.** 100 per press. Answered titles leave the next press during this visit. After a reload, asked movies are counted again and answer "You already requested it", and a manager's added movies without a file get another search.
- **Walk (TV shows only, from the shelf of phase 011).** It takes the missing shows once, at the start. A title whose lookup fails is named in a toast and skipped. For a Library title it asks `searchQuestion` with `searchYes` and `searchStop`, and "Stop" or Escape ends the walk. Leaving the page ends it.
- **Watched title added to the Watchlist.** The add page reloads the list after an add. When the new item is not in the answer and the list is the Watchlist, it toasts `watchedHidden`.
- **Suggestions.** They show names and pictures through `resolveListDisplay` and the state words from `server_state`. A failed read shows no section and no error, because the page works without it.

Phone and desktop use the same `Sheet`. It comes from the bottom on a phone and lines wrap below 520 px, as the source styles it.

Screens that shaped this: Spotify, playlist detail (an empty list offers titles with a plus on each row). Plex, watchlist (watched titles leave it).

### Data Contract

No table is created or changed.

| Method and path | Permission | Scope | Part owner | Request | Answer used |
|---|---|---|---|---|---|
| `GET /api/v1/my/lists` | `NeedSignedIn` | read | `Media` | none | to find the own Watchlist |
| `GET /api/v1/my/lists/{id}` | `NeedSignedIn` | read | `Media` | none | `list.missing_count`, items with `server_state`, `in_cinemas`, `watched`, `title_id` |
| `POST /api/v1/my/lists/{id}/items` | `NeedSignedIn` | write | `Media` | `{"kind":"movie","tmdb_id":"603","ref":""}` | bare `ItemAnswer` |
| `GET /api/v1/titles/lookup?term=tmdb:{tmdb}` | `NeedSignedIn` | read | `movies` | none | `{"movies": [ LookupMovie]}` |
| `GET /api/v1/shows/lookup?term=tmdb:{tmdb}&source=tmdb` | `NeedSignedIn` | read | `shows` | none | `{"shows": [ LookupShow]}` |
| `POST /api/v1/titles` | `manage_library` | write | `movies` | body from `AddMovieDialog` | `{"title":TitleView}` |
| `POST /api/v1/shows` | `manage_library` | write | `shows` | body from `AddShowDialog` | `{"title":TitleView}` |
| `POST /api/v1/titles/{id}/search` | `manage_library` | write | `title` | `{"choose":false}` | search started |
| `POST /api/v1/asks` | `ask` | write | `wishlist` | `{"id":"tmdb:603","follow":true}` or a show body | `{"ask":Ask,"joined":bool,"already":bool}` |
| `GET /api/v1/asks/limit` | `ask` | read | as in HolyArrs | none | `movies`: `limit`, `used`, `left`, `no_limit` |

Kid rule: the list answers are already filtered. `POST` of an item and the add and ask routes apply the Kid limit on the server.

### Data Flow
1. `/lists/[id]` loads the list. Each row shows its state word or button.
2. A row button calls `ListDownload.one(item)`. After success the page reloads the list.
3. The menu entry calls `all`, which asks the extra question when watched movies are missing, then opens the sheet. The button in the sheet sends one movie after the other. The page reloads the list when the run ends.
4. The add page and the empty list load the own Watchlist once and offer what is not on the list.

### Upstream Edits and Release Moves

| Upstream file | Edit | Conflict rule on a move to a newer release |
|---|---|---|
| `AddMovieDialog.svelte`, `AddShowDialog.svelte`, `AskMovieDialog.svelte`, `AskShowDialog.svelte` | Optional `onclose` | Take the new file and add the prop again. |
| `AskAllSheet.svelte`, `ask-all.ts`, `ask-all.test.ts` | Optional cap, note, `notOut` and `search` | Take the new files and add the optional parts again. The series cases must still pass. |
| `messages/en/requests.json` | New `requests.personalLists.*`, `requests.askAll.*` and `requests.addAll.*` keys | Keep the keys in one block and add them again. |

All other edited files are fork files. `AddMovieDialog.svelte` is also edited by phase `007/movie-download-add-sheet`, which this phase follows.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- List rows: Download, Request, On server, Not on server, In cinemas, Not out yet, Search started, Requested.
- List menu with Download or Request what is missing, and the sheet: count, weekly limit line, sending, a result per title, summary, limit reached.
- The extra question before that sheet, phone and desktop: with both choices, with "Only not watched" off, as a manager, an ask-only person and a Kid.
- From your Watchlist on the add page and Start with your Watchlist on an empty list.
- The views of a person with manage rights, a person who may only ask, a picked viewer and a Kid.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Netflix - Downloading a show - 02.webp`: the button turns into the state in place.
- `context/inspiration/phone/Netflix - Downloading a show - 06.webp`: a failed state on the same button.
- `context/inspiration/phone/Google TV - Downloading a movie - 02.webp`: a waiting state with a short toast.
- `context/inspiration/phone/Disney+ - Downloading a series - 02.webp`: a sheet that names how many before the press.
- `context/inspiration/phone/SoundCloud - Downloading a playlist - 02.webp`: a state on every row while a list is worked through.
- `context/inspiration/phone/Plex - Watchlist - 02.webp`: posters to add from an empty place.
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: one next action line per title.
- `context/inspiration/desktop/Apple Music - Playlist detail - 02.webp`: suggestions under the list.
- `context/inspiration/desktop/TIDAL - Creating a playlist - 09.webp`: list actions in the header and suggestions below.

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
| `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` | exits 0 |
| `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` | exits 0 |
| `(npm --prefix app/frontend run test)` | exits 0 |
| `(npm --prefix app/frontend run build)` | exits 0, word check clean |
| `(npm --prefix app/frontend run e2e -- --project=personal-lists)` | exits 0 |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | exits 0 |
| `(node design-system/scripts/check.mjs)` | exits 0 |

Run the web build from a clone path without a space, because `app/frontend/scripts/precompress.mjs` fails on encoded paths.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` for server state, `in_cinemas` and `missing_count`.
- `specs/009-f04-watchlist-and-lists/008-sharing-order-covers/` for `ListMenu`.
- `specs/009-f04-watchlist-and-lists/007-add-titles-and-ticks/` for the add page and `ListRow`.
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the one-tap movie add.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for docs and the general recipe.
- No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a member can Download without `manage_library`, a suggestion starts a download, the menu sends before the press in the sheet, or the Request all of a movie series behaves differently. Revert the phase commit with `git revert <commit>`, then run `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists)`. No data cleanup is needed. Requests and titles already sent stay and are removed on their own pages.
<!-- /ANCHOR:rollback -->

---
