---
title: "Implementation Plan: Phase 8: Following feed, title people and followed lists"
description: "Add three read routes in profiles for the same-server following feed, title people and followed lists, filter by audiences, blocks, hidden titles and imported rows, and add the feed, lists and title people screens."
trigger_phrases:
  - "following feed plan"
  - "title people implementation"
  - "followed lists plan"
  - "phase 8 following feed plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: Following feed, title people and followed lists

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.x backend in `app/backend/internal/profiles`, SvelteKit 3 and Svelte 5 TypeScript frontend in `app/frontend`. |
| **Framework** | HolyArrs module layers, `webserver` router, `core/parts` route owner, Svelte runes and `lib/ui` parts. |
| **Storage** | No new table. Reads feature 10 tables, feature 1 plays, feature 4 lists through `requests.ListsOfPerson` added by phase 002, and feature 7 ratings through exported readers. |
| **Testing** | Go tests in `app/backend/internal/profiles`, structure check, Vitest, Playwright `profiles` project and phone audit. |

### Overview
Add three read handlers to `profiles` for the feed, followed lists and title people. The store calls the audience helper from `002-visibility-settings-api`, block checks from `007-follow-requests-and-privacy`, the exported play reader from feature 1, the `requests.ListsOfPerson` reader from `002-visibility-settings-api` in the `requests` package that owns lists, and `RatingsForProfile` from feature 7. The frontend adds two profile pages, a title page row and two tab rows, then proves the result with backend tests, browser tests, the phone audit and the design system check.
<!-- /ANCHOR:summary -->

### Screen Owners

Add `/profiles/following` and `/profiles/following/lists` as `Core` to the screen owner table `app/backend/internal/core/parts/table_screens.go`, because `TestEveryScreenHasAPart` walks every page.

### Both Title Addresses

`routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` draw the same `TitlePage`. Both pass the `titleActions` and `titleExtras` snippets of this phase. The browser test opens a Library title at each address.

### Tabs Instead Of Menu Entries

`ProfileTabs.svelte` takes `current: 'you' | 'following' | 'find'` and `showFind: boolean`. It links `/profile`, `/profiles/following` and `/profiles/find`, and is left out for a Kid or when `showPeople()` is false. `ListsTabs.svelte` takes `current: 'mine' | 'followed'` and links `/lists` and `/profiles/following/lists`. Keys: `profiles.tabs.you`, `profiles.tabs.following`, `profiles.tabs.find`, `profiles.tabs.mine`, `profiles.tabs.followed`. `nav.ts`, `nav.test.ts`, `frame.json` and `appframe.spec.ts` stay as they are. The number in `appframe.spec.ts` counts waiting requests and does not change.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/backend/internal/profiles/routes_follow.go && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/accounts/scopes_profiles.go && test -f app/backend/internal/core/parts/table_fork.go && echo ok` prints `ok`.
- [ ] `test -f app/frontend/src/lib/profiles/api.ts && test -f app/frontend/src/lib/core/i18n/messages/en/profiles.json && echo ok` prints `ok`.
- [ ] `test -f fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestTitlePeopleRowHonoursSharedFields|TestKidViewerIsRefused'` exits 0.
- [ ] `go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope` and `go test -tags structure ./app/backend/tools/structurecheck` exit 0.
- [ ] `npm --prefix app/frontend run check && npm --prefix app/frontend run build` exit 0.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module store with audience filter

### Key Components
- **`profiles/routes_follow.go`**: Adds the three GET handlers on the existing profiles handler. Each handler requires `NeedSignedIn` through `accounts/scopes_profiles.go`, rejects a Kid viewer with 404, rejects the feature off with 404 code `feature_off`, parses `limit` and `cursor`, calls the store and writes JSON.
- **`profiles/store_follows.go`**: Adds `FollowingFeed`, `TitlePeople` and `FollowedLists` on the existing profiles store. It reads feature 10 tables with SQL and calls exported readers for feature 1, 4 and 7 data. It never names a table owned by another feature.
- **`profiles/service.go` and `profiles/routes_public.go`**: Add shared audience, block, hidden-title and episode reach helpers plus response types. Every one of the three reads uses the same audience helper.
- **`Profiles API client`**: `api.ts`, `types.ts` and `index.ts` in `app/frontend/src/lib/profiles` expose the three reads and their row types.
- **`FollowingFeed.svelte` and `PeopleOnTitle.svelte`**: `FollowingFeed` renders day sections, person rows and one show line of up to ten episodes. `PeopleOnTitle` renders a compact row of followed people on a title page.
- **Two profile pages and one title row**: `routes/profiles/following/+page.svelte`, `routes/profiles/following/lists/+page.svelte`, and the named `titleExtras` place in `TitlePage.svelte` filled from `routes/title/[kind]/[tmdb]/+page.svelte`. `TitlePage.svelte` is owned by feature 2 and is not edited here.
- **Message files**: `app/frontend/src/lib/core/i18n/messages/en/profiles.json` for all `profiles.*` keys. No user-facing text goes in a Svelte file.

### Data Contract

Tables defined: none. This phase reads these tables and defines no column or foreign key in them. `profiles` owns only the feature 10 tables created by earlier phases.

| Table | Owner | Columns read | Rule |
|-------|-------|--------------|------|
| `public_profiles` | `profiles` | `user_id`, `handle`, `enabled` | Only active, enabled people appear. Removed or disabled users never appear. |
| `public_profile_parts` | `profiles` | `user_id`, `part`, `audience` | Missing row means `only_me`. Used for `profile`, `watched`, `ratings`, `lists` and `title_follows`. |
| `public_profile_hidden_titles` | `profiles` | `user_id`, `kind`, `tmdb_id`, `ref` | A hidden title drops that person from title people and from feed lines for that key. |
| `public_list_audiences` | `profiles` | `user_id`, `list_id`, `audience` | Missing row means `only_me`. Used per list. |
| `profile_follows` | `profiles` | `follower_user_id`, `followed_user_id`, `state` | Only `approved` follows enter the feed and followed lists. |
| `profile_blocks` | `profiles` | `blocker_user_id`, `blocked_user_id` | Any block in either direction hides the person. |
| `user_plays` | `mediaservers` (feature 1) | Read only through feature 1 export | Export request below. Imported plays are skipped. |
| `user_lists`, `user_list_items` | `requests` (feature 4) | Read only through `requests.ListsOfPerson` added by `002-visibility-settings-api` | No SQL in `profiles`. Lists never include item import ids. |
| `user_ratings` | `requests` (feature 7) | Read only through `requests.RatingsForProfile` | Fields `kind`, `tmdb_id`, `season`, `score`, `imported`, `updated_at` only. Never `note`. |

Readers from other topics, named by folder:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` exports `mediaservers.ProfilePlays`, called with the time zone and bounds the caller gives (shared decisions section 7.69), returning rows `Kind string`, `TMDBID string`, `Ref string`, `TitleID int64`, `Season int`, `Episode int`, `WatchedAt time.Time`, `Imported bool`, `Hidden bool`. The read works when watch history is off. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`. `title` is nil, except that title people passes the key of its title.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` adds `requests.ListsOfPerson(ctx context.Context, q database.Lister, userID int64) ([]requests.PersonList, error)` in a new file in the `requests` package. `PersonList` holds `ID int64`, `Kind string`, `CreatedAt time.Time`, `Imported bool`, `Name string`, `CoverKind string`, `CoverTMDBID string`, `CoverRef string` and `Items []ListKey`. `ListKey` holds `Kind string`, `TMDBID string`, `Ref string`, `Name string`, `PosterPath string`, `Position int`, `AddedAt time.Time`, `TitleID int64` and `OnServer bool`. Lists never include item import ids in the answer. All phases of topic 015 use this reader.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` owns `requests.RatingsForProfile(ctx, q, userID)` returning `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` with no `note`.

### Routes

All three routes are registered in `profiles/routes_follow.go` through the existing profiles route registration hook from `002-visibility-settings-api`. Permission is written in `accounts/scopes_profiles.go`, part owner in `core/parts/table_fork.go`, and every GET is listed in `ReadRoutes`.

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/profiles/following` | `webserver.NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Kid viewer returns 404. Feature off returns 404 `feature_off`. |
| `GET /api/v1/profiles/following/lists` | `webserver.NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Kid viewer returns 404. Feature off returns 404 `feature_off`. |
| `GET /api/v1/title-people/{kind}/{tmdb_id}` | `webserver.NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Kid viewer returns 404. Feature off returns 404 `feature_off`. |

### Request and Answer Fields

Common query fields:

| Field | Type | Rule |
|-------|------|------|
| `limit` | integer query | 1 to 100, default 30. Outside the range returns 400 `bad_limit`. |
| `cursor` | string query | Opaque base64url keyset cursor from the previous answer. Invalid value returns 400 `bad_cursor`. |

`GET /api/v1/profiles/following` answer:

```json
{
  "items": [
    {
      "id": "12:show:1399:1:1",
      "person": {"handle": "quiet-otter", "display_name": "", "avatar_url": ""},
      "kind": "show",
      "tmdb_id": "1399",
      "ref": "",
      "name": "A show name",
      "poster_path": "/poster.jpg",
      "watched_day": "2026-12-27",
      "episodes": [{"season": 1, "episode": 1}, {"season": 1, "episode": 2}],
      "episode_count": 2
    }
  ],
  "next_cursor": ""
}
```

Feed fields and rules:
- `id` is stable for the row: `<person_user_id>:<kind>:<tmdb_id or ref>:<season>:<episode>`, with movie season and episode as 0.
- `person.handle` is the made-up handle. `display_name` and `avatar_url` are empty unless the person's `profile` part audience allows the viewer.
- `kind` is `movie` or `show`. `tmdb_id` is empty for a `ref` key. `ref` is empty for a TMDB key.
- `name` and `poster_path` are public metadata fields only. No email, sign-in name, server address, library state, download state or request field exists in the row.
- `watched_day` is `YYYY-MM-DD` in the viewer's time zone, sent as the query field `tz` (IANA name, default UTC, 400 `bad_tz`), and the play is at least 24 hours old. The exact time is never returned.
- `episodes` holds up to ten episodes of one show on one day for one person, sorted by season and episode. `episode_count` is the full count for that line. For a movie the array is empty and `episode_count` is 0.
- `next_cursor` is empty on the last page.
- The store groups by the viewer's day (shared decisions section 7.46), person and title. It computes the viewer's furthest reached episode in the chosen order from the viewer's own plays through `ProfilePlays`. It hides every episode after that point. With no viewer plays all episodes stay hidden. It skips `Season == 0` specials from reach and keeps specials on their own numbers. It hides `OutsideOrder` episodes. A hidden title for that person and key hides the line.

`GET /api/v1/profiles/following/lists` answer:

```json
{
  "lists": [
    {
      "person": {"handle": "quiet-otter", "display_name": "", "avatar_url": ""},
      "list_id": 12,
      "kind": "personal",
      "name": "Best of the year",
      "cover_kind": "movie",
      "cover_tmdb_id": "603",
      "cover_ref": "",
      "item_count": 24,
      "sample_items": [{"kind": "movie", "tmdb_id": "603", "ref": "", "name": "A film", "poster_path": "/poster.jpg"}],
      "on_server_count": 5
    }
  ],
  "next_cursor": ""
}
```

- `cover_kind`, `cover_tmdb_id` and `cover_ref` are empty strings unless the cover key is one of the items the viewer gets, after the hidden titles and the delay of a day (shared decision 99). `ListCover` then takes the first of those items. `TestFollowedListsCoverOnlyFromVisibleItems` covers a hidden cover title and one added today.
- `sample_items` holds at most the first four items.
- `kind` is `watchlist` or `personal`. The screen names a `watchlist` list with `requests.personalLists.watchlist`, never with the stored name.
- An item outside the Library comes with an empty `name` and `poster_path`. The screen fills them with `resolveListDisplay` of `009/lists-and-list-page`, imported from `#lib/requests/index.ts`.
- Items count and show only a day after they were added (`AddedAt`, section 7.81).
- `on_server_count` is the number of items that are visible to the viewer and on the server, as `013/favourites-api-store` says it: the Library title has a present file in its main Version. The card shows "{n} of {m} on your server". It is computed here and never sent to the maker.
- A list appears only when the owner is an approved followed person, not blocked, not removed, the viewer is not a Kid, the owner's `lists` part audience allows the viewer and that list's `public_list_audiences` audience allows the viewer.

`GET /api/v1/title-people/{kind}/{tmdb_id}` answer:

```json
{
  "people": [
    {
      "handle": "quiet-otter",
      "display_name": "",
      "avatar_url": "",
      "watched": true,
      "finished": true,
      "ahead": false,
      "score": 8,
      "season_scores": [{"season": 0, "score": 8}],
      "watched_day": "2026-12-27"
    }
  ]
}
```

- Only approved followed people appear. A person whose `watched` part is not open to the viewer is omitted.
- `display_name` and `avatar_url` are empty unless the `profile` part is open. The screen then shows the handle, never a sign-in name.
- The request takes `tz` (IANA name, default UTC, 400 `bad_tz`), and `watched_day` is the day in that zone.
- The delay of a day (sections 7.81 and 7.56): `watched`, `finished`, `ahead` and `watched_day` use only plays at least 24 hours old, through `PublicDay` of phase 006. `watched_day` also leaves imported plays out, through `FilterNewActivity`. `finished` and `ahead` count imported plays. A score shows only when its `updated_at` is at least 24 hours old.
- `finished` means a movie play exists or every aired episode of the show has a play by that person, where aired means the air day is known and not after today (section 7.44). `ahead` means the person's furthest reached episode is past the viewer's. No episode numbers appear in this row.
- `score` and `season_scores` appear only when the `ratings` part is open to the viewer. Imported ratings stay out. `note` is never selected. A person who hid this title is omitted.

### Order, Paging and Cost

- Rows come newest day first. Within a day they are ordered by the person's handle, then `kind` and title key. They are never ordered by play time, and the cursor holds only the day, the handle and the title key. A cursor is only encoded, not secret, so a time in it would break "never the time". `TestFeedCursorHoldsNoTime` decodes one and proves it.
- `ProfilePlays` is called once per request for the viewer and once for each followed person whose `watched` part is open, never once per row. Lists and scores are read the same way. Title people calls it only for people the page can show, and passes the title key as `title`, for the person and for the viewer, so that only that title is read (shared decision 88).

### Page States and Words

| State | What shows |
|---|---|
| Loading | Skeleton cards. The tabs are already there |
| Nobody followed | `EmptyState` "You don't follow anyone yet" / "Follow people on this server to see what they watch." |
| Nothing to show | `EmptyState` "Nothing new from the people you follow" |
| Load error or no connection | `LoadError` with Try again. A failed "Load more" keeps the rows and shows the compact form (`hasData`) |
| People switched off (`showPeople()` false) or Kid | `EmptyState` "You have switched off other people", or the not found page |

As in Letterboxd (activity), a view with nothing in it says so in words and is never a blank page.

Day headings are "Yesterday", then the weekday for the last six days, then the date, from the viewer's language. "Today" cannot occur. A movie row reads "{name} watched", one episode "{name} watched S2 E3", more "{name} watched {n} episodes". The poster and title open the title page, the person opens their profile. "Load more" is a button under the last row, shown while `next_cursor` is set. After it, focus moves to the first new row. A phone puts the rows in one column with the poster at the start.

`PeopleOnTitle` draws nothing while it loads, on error and when the list is empty, so the title page never shows an empty box or an error for it. Each row links to the profile.

### Components and Messages

| Component | Location | Uses | Message keys |
|---|---|---|---|
| `FollowingFeed.svelte` | `lib/profiles` | `PageHeader`, `EmptyState`, `PosterCard`, `Avatar`, `Badge`, `Button` | `profiles.following.*` |
| `PeopleOnTitle.svelte` | `lib/profiles` | `Avatar`, `Chip`, `Button` | `profiles.titlePeople.*` |
| `/profiles/following` page | `routes/profiles/following/+page.svelte` | `FollowingFeed`, `lib/profiles/index.ts` | none direct |
| `/profiles/following/lists` page | `routes/profiles/following/lists/+page.svelte` | `FollowingFeed` list mode or a local list card block in `FollowingFeed.svelte` | `profiles.followedLists.*` |
| Title page place | `routes/title/[kind]/[tmdb]/+page.svelte` into `TitlePage.svelte` `titleExtras` | `PeopleOnTitle` snippet | none direct |

Screens must work in light and dark, desktop and phone, and right to left. Use existing tokens in `src/lib/core/tokens.css` and no new token names. All text uses `t()` and the English message files. New type names and message keys avoid the banned words in `app/backend/cmd/holyarrs/words_test.go`.

### Upstream Files and Release Conflict

Upstream files edited: `app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/routes/lists/+page.svelte`, `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/tests/whole-app/phone-audit.spec.ts`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`. Files from earlier fork phases are also edited: `profiles/routes_follow.go`, `profiles/store_follows.go`, `profiles/routes_public.go`, `profiles/service.go`, `profiles/public_test.go`, `accounts/scopes_profiles.go`, `accounts/plugin_scopes.json`, `core/parts/table_fork.go`, frontend profiles files and messages.

Conflict rule on a move to a newer release: `fork/repin.sh` uses `git rebase --onto`, aborts and names both-side files, and never pushes. Resolve each both-side file by keeping upstream lines and re-appending this phase's small additions: the two tab rows, one `titleExtras` use in the title route page, two phone audit paths, appended route entries in `scopes_profiles.go`, `plugin_scopes.json` and `table_fork.go`. Never hand-merge `openapi.json`, `route-table.txt`, `json-keys.txt` or `docs/dev/api-routes.md`. Regenerate them with the commands below. Do not edit `TitlePage.svelte`. Rerun the full test list after each repin.

### Data Flow
The browser calls a read route with the signed-in session. The handler checks Kid and feature switch, parses limit and cursor, then the store loads approved follows and blocks for the viewer. It loads opened profiles and part audiences, checks them per followed person, reads plays or lists or ratings through the owning feature's exported reader, filters hidden titles, imported rows and blocks, groups the feed, computes reach and on-server counts locally, and writes JSON. No outbound call occurs.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/profiles/following`, `GET /api/v1/profiles/following/lists`, `GET /api/v1/title-people/{kind}/{tmdb_id}`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/008`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Following page. States: loading, error, nobody followed, no news, filled, episodes hidden.
- People on a title, on both title addresses.
- Followed lists page.
- The tabs on the profile and Lists pages. Kid: none of this.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Letterboxd - Activity - 02.webp`: feed lines with posters.
- `context/inspiration/phone/Plex - Discover - 04.webp`: card says who watched which episode.
- `context/inspiration/phone/Letterboxd - Activity - 04.webp`: empty feed with one heading and a sentence.
- `context/inspiration/phone/Fable - Switching to TV shows feed - 03.webp`: a list update as one card with posters.
- `context/inspiration/phone/YouTube - Subscriptions - 03.webp`: followed people as a filter strip.
- `context/inspiration/phone/Letterboxd - Member activity - 02.webp`: short and large entries mixed.
- `context/inspiration/desktop/YouTube - Subscriptions (2) - 02.webp`: grouped under Today and Yesterday.
- `context/inspiration/desktop/SoundCloud - Feed - 02.webp`: newest first desktop feed.
- `context/inspiration/desktop/Twitch - Following (2) - 02.webp`: nothing new, with suggestions.
- `context/inspiration/phone/Letterboxd - Members - 05.webp`: a title page shows which followed people watched it.
- `context/inspiration/phone/Goodreads - Book detail - 09.webp`: public lists that include the title.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the profiles module, route hooks, messages and skill folders from earlier phases. Implementation writes the three backend reads, their permissions, part owners, tests and regenerated snapshots, then the frontend client, components, pages, nav item, title page seam, browser tests and design system docs. Verification runs the Go privacy tests, the structure check, the frontend checks and browser tests, the phone audit and the design system check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestTitlePeopleRowHonoursSharedFields|TestKidViewerIsRefused'` | Exits 0. |
| `go test ./app/backend/internal/profiles -run 'TestFollowingFeedExcludesImportedPlays|TestFollowingFeedDayOnlyAndDelayed|TestFollowingFeedUsesSharedFieldsOnly|TestFollowingFeedOnlyUsesApprovedFollowers|TestFollowedListsUsesOpenedAudiences|TestFollowedListsCountsOnServer'` | Exits 0. |
| `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` | Exits 0. |
| `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` | Exits 0. |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exits 0. |
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run test` | Exits 0. |
| `npm --prefix app/frontend run build` | Exits 0. |
| `npm --prefix app/frontend run e2e -- --project=profiles` | Exits 0. |
| `npm --prefix app/frontend run test:e2e:phone-audit` | Exits 0. |
| `node design-system/scripts/check.mjs` | Exits 0. |
| `cd ../.. && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

After route changes regenerate snapshots with `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`. Read the diff before committing it. The full `make test` run is not required for this phase but the profiles, accounts and cmd packages must pass.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go toolchain from `go.mod`. No new Go module.
- Node.js 24 and npm packages already in `app/frontend/package.json`. No new package.
- Earlier fork phases: `specs/015-f10-public-profiles/002-visibility-settings-api/`, `003-visibility-settings-screen/`, `004-same-server-profiles/` and `007-follow-requests-and-privacy/`.
- Other topic phases: `specs/006-f01-watched-history/005-synced-join-and-dedupe/`, `specs/012-f07-personal-ratings/002-ratings-table-store/` and `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the named `titleExtras` place.
- `specs/009-f04-watchlist-and-lists/011-lists-page-shelves/` for the rebuilt Lists page that gets `ListsTabs`.
- Design system tooling from `specs/002-holyarrs-design-system/` and the code skill from `specs/001-holyarrs-code-skill/`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a privacy test fails, a private part or blocked person appears in the feed, the title people row shows an unreached episode or a score without an open `ratings` part, or the structure check fails after edits. Revert the single phase commit with `git revert <commit>`. This removes the three routes and their permissions and part rows, reverts the frontend pages, nav item, title page snippet and message keys, removes the new page docs and restores the generated OpenAPI, route table, JSON key snapshot and route docs from the previous commit. No table or stored row changes, so no database restore is needed. The design system pictures and pages manifest return to the previous phase state.
<!-- /ANCHOR:rollback -->

---
