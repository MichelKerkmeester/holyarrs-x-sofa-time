---
title: "Implementation Plan: Phase 14: follow-details"
description: "Extend the feed and title people reads, add public list and popular list reads, and build the cards, chips, title rows and Popular tab of the pictures. No table, migration or outbound call."
trigger_phrases:
  - "follow details plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 14: follow-details

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go in `app/backend/internal/profiles`, TypeScript and Svelte 5 in `app/frontend` |
| **Framework** | HolyArrs modules, `webserver` router, SvelteKit and `lib/ui` |
| **Storage** | None new. Reads the tables of earlier phases through their owners |
| **Testing** | Go tests, structure check, Vitest, Playwright `profiles`, phone audit, design system check |

### Overview
Add card kinds and facts to the feed and title people reads in a new file `feed_events.go`, and two read routes for public lists. Build the cards, chips, title rows and the Popular tab. Prove it with Go tests for each privacy rule and browser cases named after the pictures.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases 008, 009 and 011, and the local list reads of phase 010, are complete
- [ ] `(go test ./app/backend/internal/profiles)` prints `ok` before the first change

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` prints `ok` for every package
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module reads

### Key Components
- **`profiles/feed_events.go`**: builds cards from the plays of `mediaservers.ProfilePlays`, the lists of `requests.ListsOfPerson`, the scores of `requests.RatingsForProfile` and the episode reader and reach helper of phase 008. It holds no SQL over another owner's table. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- **`profiles/routes_follow.go`**: the filter query on the feed and the two new handlers.
- **`lib/profiles/FeedCard.svelte`**: props `{ card: FeedCard }`, one layout per `type`. The button for a title that is not on the server is `ListDownload.one(item)` from `#lib/requests/index.ts`, as on the profile: "Download" or "Request" by the viewer's rights, none without rights. The card builds the `DownloadTitle` of `009/watchlist-ui-and-download` for it: `{kind, tmdb_id, ref, title_id, name, watched: false, server_state: 'not_on_server'}`, only when `on_server` is false. A movie of a `movies` card has kind `movie`. It opens a dialog and starts nothing by itself.
- **`lib/profiles/FeedFilters.svelte`**: props `{ value: 'all'|'shows'|'movies'|'lists', onpick }`, four `Chip` controls.
- **`lib/profiles/PeopleOnTitle.svelte`**: keeps its phase 008 props and draws `position`, `score` and `average`.
- **`lib/profiles/TitlePublicLists.svelte`**: props `{ kind: string, tmdbId: string }`. First three rows, "View all ({n})" opens a `Sheet`. Nothing when empty.
- **`lib/profiles/PopularLists.svelte`**: no props. Cards like the followed lists cards.

### Data Flow
The browser calls a read route. The handler checks the owner switch and Kid, loads the people the viewer may see, checks blocks and audiences per part and list, drops hidden titles, builds the answer and writes it. Nothing leaves the server.

### Routes

| Method and path | Request | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/profiles/following` (changed) | adds `filter` = `all` (default), `shows`, `movies`, `lists`, else 400 `bad_filter`; keeps `limit`, `cursor`, `tz` | `NeedSignedIn` | read | `Core` | 404 |
| `GET /api/v1/title-people/{kind}/{tmdb_id}` (changed) | unchanged, keeps `tz` from phase 008 | `NeedSignedIn` | read | `Core` | 404 |
| `GET /api/v1/title-lists/{kind}/{tmdb_id}` | `limit` 1 to 100, default 50 | `NeedSignedIn` | read | `Core` | 404 |
| `GET /api/v1/popular-lists` | `limit` 1 to 100, default 30, `cursor` | `NeedSignedIn` | read | `Core` | 404 |

The two new paths stand outside `/api/v1/profiles/` so no `{handle}` pattern can collide with them.

### Answer Fields

Feed `items[]` keeps the phase 008 fields and adds:

| Field | Type | Rule |
|---|---|---|
| `type` | string | `watched`, `movies`, `ahead` or `list` |
| `on_server`, `title_id` | bool, int or null | For the viewer |
| `score` | int or null | Only with the `ratings` part open |
| `finished_season` | int or null | The line holds the last aired episode and every aired episode of that season has a play |
| `viewer_at` | `{season, episode}` or null | Only for `ahead`; null when the viewer has not started |
| `movies` | array of `{tmdb_id, ref, name, poster_path, on_server, title_id}` | Only for `movies`: two or more movies of one person on one day |
| `list` | `{list_id, kind, name, posters}` or null | Only for `list`; at most four posters |

- An `ahead` card stands for one person, show and day whose plays all lie past the viewer's reach. It has empty `episodes`, no `episode_count`, no `score` and no `finished_season`.
- A `list` card is made for a list that is not the watchlist, was made in the window, is not imported (`Imported` false) and is open to the viewer. Its day comes from `CreatedAt` in the viewer's time zone.
- The window is the last 30 days of the viewer's time zone. Plays with `Imported` true make no card.

`title-people` adds `average` (number with one decimal or null) and per person `position` (`finished_all`, `ahead`, `behind`, `same`, `watched`, `watchlist`) with `season` and `seasons` (int). `same` shows "Watching, in season {s}". `watchlist` needs the person's watchlist to be open to the viewer and no play of the title.

`title-lists`: `{"lists":[{"handle","list_id","kind","name","poster_path","item_count","owner_name"}],"total":12}`. `popular-lists`: `{"lists":[{"handle","list_id","kind","name","posters":[],"owner_name","avatar_url","item_count","on_server_count","saves"}],"next_cursor":""}`, ordered by `saves` descending then `name`. Lists with `saves` 0 are left out. No card carries the stored cover of a list. `poster_path` and `posters` come only from the items the viewer gets, after the hidden titles and the delay of a day (shared decision 99).

Both list reads use the same visibility rule as `GET /api/v1/profiles/{handle}/lists`. Each list row of both carries `kind`. The page names a `watchlist` list with `requests.personalLists.watchlist`, and fills an empty name or poster of a title outside the Library with `resolveListDisplay` from `#lib/requests/index.ts`.

The delay of a day holds for every value about another person (shared decisions section 7.81), through `PublicDay` of phase 006: plays behind a card, `finished_season`, `position` and `season`, scores and the `average` by `updated_at`, a `list` card by `CreatedAt`, and list items and posters by `AddedAt`. Imported plays still count for a position but make no card (section 7.56).

### Words

`profiles.feed.*` (`onServer`, `download`, `finishedSeason`, `ahead`, `hiddenUntil`, `notStarted`, `madeList`, `openList`, `watchedMovies`, `showAll`, `onlyYou`, `importsStayOut`, `emptyFilter`), `profiles.filter.*` (`everything`, `shows`, `movies`, `lists`), `profiles.titlePeople.*` (`average`, `finishedAll`, `aheadOfYou`, `behindYou`, `watching`, `watched`, `onWatchlist`, `inPublicLists`, `viewAll`, `titlesBy`), `profiles.tabs.popular`. Counts use `tn`.

### What Each Press Does

| Control | Behaviour |
|---|---|
| Chip | `Everything`, `Shows`, `Movies`, `Lists` in one `radiogroup`. The choice stands in the address as `?filter=`, so Back keeps it. It reads page one again and keeps the old cards on screen until the answer comes. A late answer of an older chip is dropped |
| Card title or poster | The title page. The person's picture or name opens the profile |
| "Show all" on a movies card | A `Sheet` with every movie of the card, one row each with the same server state and button. The card shows at most four posters |
| "Open list" | `/profiles/{handle}/lists/{list_id}` of `015/public-lists-screen` |
| "View all ({n})" under "In public lists" | A `Sheet` with all rows of the answer. When `total` is over 100 it says "Showing 100 of {total}" |
| Score chip | "{score}/10", read out as "Score {score} out of 10" |

### Screen States

Each new part has loading, empty and error states. The empty Following page reads "Nothing new from the people you follow". An empty filter reads "Nothing of this kind in the last 30 days". Light, dark, desktop, phone and right to left, with logical CSS properties.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/title-lists/{kind}/{tmdb_id}`, `GET /api/v1/popular-lists`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/014`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Following page with state, score, ahead card, list and movie cards, filter chips, notes and empty state.
- Title page "People you follow" and "In public lists": none, some, many. Both title addresses.
- "Popular" tab of the Lists pages: empty, filled.

This phase waits for the online service choice and is not in the rows of `loop.md` yet, so the check above does not look for its mockups. Add the phase to round `feature-10` before it is built, then make and approve them.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Plex - Discover - 04.webp`: state, episode and time on a card.
- `context/inspiration/phone/Fable - Switching to TV shows feed - 02.webp`: a filter menu over the feed.
- `context/inspiration/phone/Fable - Switching to TV shows feed - 03.webp`: a list event card with a reason line.
- `context/inspiration/phone/Goodreads - Profile - 07.webp`: events as short sentences with scores.
- `context/inspiration/phone/YouTube - Subscriptions - 04.webp`: one person picked dims the others.
- `context/inspiration/desktop/Spotify - Notifications - 02.webp`: dated list with filter chips.
- `context/inspiration/desktop/Twitch - Following - 03.webp`: people in a side column with tabs.
- `context/inspiration/phone/Letterboxd - Members - 05.webp`: followed people and their scores on a title.
- `context/inspiration/phone/Goodreads - Book detail - 09.webp`: public lists on the title page.
- `context/inspiration/phone/Letterboxd - Lists - 02.webp`: list rows with posters and maker.
- `context/inspiration/desktop/YouTube - Playlists - 02.webp`: lists as covers with chips.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks the earlier parts. Implementation adds the reads, routes, screens and words. Verification runs the Go, structure, frontend, browser, phone and design checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

`(go test ./app/backend/internal/profiles -run 'TestFollowDetails|TestAheadCard|TestImportsMakeNoCard|TestFinishedUsesAired|TestTitleLists|TestPopularLists')` prints `ok`. The browser spec `follow-details.spec.ts` seeds four followed people in the states of `s-title`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phases 002, 008, 009, 010 (local reads) and 011 of this topic, `006-f01-watched-history/005-synced-join-and-dedupe`, `012-f07-personal-ratings/002-ratings-table-store`, `007-f02-title-page-buttons/002-download-labels-check-releases`. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a card or row shows something a person did not open, or a title page breaks. Run `git revert <commit>` for this phase and regenerate `openapi.json`, `route-table.txt`, `json-keys.txt` and `docs/dev/api-routes.md`. No data changes, so nothing else is undone.
<!-- /ANCHOR:rollback -->

---
