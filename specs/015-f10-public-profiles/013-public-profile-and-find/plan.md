---
title: "Implementation Plan: Phase 13: public-profile-and-find"
description: "Extend the profile read and add Find people on the home server, with outbound read messages to a stand-in hosted service and local overlap labels computed from public data and local history. The phase is blocked until the owner decides on an online service or drops it."
trigger_phrases:
  - "public profile and find plan"
  - "find people plan"
  - "open a public profile plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 13: public-profile-and-find

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend in `app/backend/internal/profiles`, TypeScript and Svelte 5 in `app/frontend` |
| **Framework** | Go `net/http` with `webserver` router, SvelteKit with existing parts and `lib/profiles` |
| **Storage** | Existing fork tables from phases 002, 006 and 010. No new table or migration. |
| **Testing** | Go tests with `httptest` stand-in, structure checks, Vitest, Playwright `profiles`, phone audit, design system check, skill citation checker |

### Overview
This phase extends `GET /api/v1/profiles/{handle}` to return only opened parts plus local overlap labels and local on-server tags. It adds `GET /api/v1/profiles/find` to rank the people of this server, plus public directory rows from the outbound hosted client when its address is set. It updates the public profile and adds the Find people screen and its tab. The phase is blocked until the owner decides who runs an online profiles service or drops this phase. All hosted reads go outbound to a stand-in in tests with no real host named.

**Upstream files edited in this phase** are `app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`, `app/frontend/src/structure-graph.ts`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `app/tests/whole-app/phone-audit.spec.ts`, plus design system and skill docs. A conflict on a move to a newer release is solved by keeping the new files, replaying the small route, nav and message edits by hand, regenerating snapshots, and rerunning the Go and frontend checks.
<!-- /ANCHOR:summary -->

### Screen Owners

Create `design-system/pages/profiles/find/` with its `README.md` and pictures and add its `pages.json` entry (shared decision 90). Add `/profiles/find` as `Core` to the screen owner table `app/backend/internal/core/parts/table_screens.go`, because `TestEveryScreenHasAPart` walks every page.

### People Of This Server

The find answer holds, first, every person of this server whose profile the viewer may see (`PartVisible(..., "profile")`, level `server` or `public`, no block), read live. `in_common_count` counts the titles in their lists the viewer may see that the viewer has a play for, from `mediaservers.ProfilePlays`. Each such row carries `local: true`, `follow_state` and `approve_followers`. The button reads "Follow", or "Ask" when `approve_followers` is true, or "Following". A row from the service carries `local: false` and shows no button. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil.

As in Spotify (searching a friend), people are offered before anything is typed.

"Makers of your add-ons": `GET /api/v1/profiles/find` does not read them. The page reads the installed plugins and themes through the existing add-on calls, takes their GitHub logins and links each to `/add-ons/makers/{login}` of phase 005. The group shows only to a person who may read the add-ons list (the owner); others do not get it.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] Owner decision recorded on who runs the online service or that this phase is dropped

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles -count=1)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin HTTP handlers over a store and hosted read client, with a local overlap calculator and Svelte parts.

### Key Components
- **`profiles/routes_public.go`**: extends `getPublicProfile` for `GET /api/v1/profiles/{handle}` and adds `findPeople` for `GET /api/v1/profiles/find`. Both check `Caller.MaxRating != ""` and the owner switch and answer 404 for a Kid viewer or `feature_off` when switched off. Both set `Cache-Control: private, no-store`.
- **`profiles/store_visibility.go`**: `publicProfileView(ctx, q, viewerID, handle, limit, cursor)` reads local rows from `public_profiles`, `public_profile_parts` and `public_list_audiences`. It reads a person of this server live, never from `public_copy`, and reuses the builder of phases 004 and 006, so `PartVisible`, hidden titles and the delay of a day apply to every value (shared decisions section 7.81). It calls exported readers from features 1, 4, 7 and 8, `requests.ListsOfPerson` added by phase 002 and `requests.RatingsForProfile` from `012/002-ratings-table-store`, and returns only opened parts using the phase 004 `PublicProfile` field names and phase 007 `user_id` and `follow_state`. `localOverlap(ctx, q, viewerID, publicKeys, publicScores)` computes counts with local data and no SQL against tables owned by other modules and returns them in `in_common`. `display_name`, `avatar_url` and internal `avatar_etag` are filled only when the `profile` part is open to the viewer, and an empty name shows the handle, never the sign-in name. Local `cover_url` comes from `accounts.ProfileSettingsOf` only when both the `profile` and `favourites` parts are visible and the title is still a favourite (section 7.83). Each list carries `kind`, the page names a `watchlist` list with `requests.personalLists.watchlist`, and it fills an empty item name or poster with `resolveListDisplay` from `#lib/requests/index.ts`. With `profile` at `only_me` the answer returns the handle and a null avatar.
- **`profiles/hosted_client.go`**: adds `readDirectory(ctx, q, cursor)` and `readPublicProfile(ctx, q, handle, limit, cursor)`. Both go through `core/outbound` with `Target{Kind: "profiles", Identity: [baseURL]}`, `op, err := outbound.Begin(ctx, target)` and `op.Finish(outcome)`, the install credential, a 15 second timeout, offline refusal, and the response size limits in `plan.md`. Directory rows carry `opened_parts`; the local code drops any row with no opened public part and strips `display_name` and `avatar_etag` unless `profile` is opened.
- **`FindPeople.svelte`**: takes no required props. Holds `q`, rows, loading and error state. Calls `findPeople` from `api.ts` on mount and after a short typing delay. Renders a `PageHeader`, search `Field`, rows with `Avatar` and display name only when the profile part is open, `@handle`, overlap line, local on-server count and `PersonFollowButton.svelte` from phase 007. Shows `EmptyState` for no rows and `LoadError` on failure.
- **`PublicProfile.svelte`**: keeps phase 004 props `{ profile, loading, notFound, error }`. The route page loads `GET /profiles/{handle}` and passes the loaded answer. The component does not load itself. Renders `ProfileHeader.svelte`, the overlap card with In common with you, Similar taste and On your server labels, Favourites shelf, Public lists rows, Recently watched rows and Ratings rows. It renders only parts present in the answer and shows a not found state for 404. It has no comment, reaction or like controls.
- **`ProfileHeader.svelte`**: keeps phase 004 prop `profile` and adds only optional `published?: boolean`, `updatedOn?: string` and `followSlot?: Snippet`. Renders the avatar through `Avatar`, display name, `@handle`, cover and visible part chips from `profile`, plus a Published badge through `Badge` when `published`, the updated day when present and the follow slot through `PersonFollowButton.svelte`.
- **`api.ts`, `types.ts`, `index.ts`**: add `findPeople(q, limit, cursor)`, extend phase 004's exported `getProfile(handle, limit?, cursor?)` with optional paging query instead of adding a second `publicProfile` wrapper, add `FindRow`, `FindAnswer`, and extend phase 004's `PublicProfile` types (`PublicProfile`, `InCommon`, `ProfileList`, `FavouriteView`) with `user_id`, `follow_state`, `published`, `source`, `updated_on`, `next_cursor` and the local `in_common` counts. Export `FindPeople`, `PublicProfile`, `ProfileHeader`, `findPeople` and keep the `getProfile` export name.
- **"Find people" tab**: the route page passes `showFind` to `ProfileTabs.svelte` of phase 008, and the Following and profile pages do the same. `nav.ts`, `nav.test.ts`, `frame.json` and `appframe.spec.ts` are not changed (shared decisions section 6.27).
- **Message files**: `messages/en/profiles.json` gains `profiles.find.title`, `search`, `searchPlaceholder`, `similarTaste`, `inCommon`, `titlesInCommon`, `onYourServer`, `notOnYourServer`, `noResults`, `loadFailed`, `retry`, `empty`, `followedByYou`, `pendingFollow`, `profiles.publicProfile.publishedBadge`, `updatedOn`, `inCommonWithYou`, `bothLove`, `comparedOnServer`, `recentlyWatched`, `favourites`, `publicLists`, `titleFollows`, `ratings`, `notFound`, `private`, `noParts`, `openList`, `onYourServerTag`, `download`.. No key or value uses a word on the app banned list.

### Data Flow
The browser calls the local `/api/v1/profiles/{handle}` and `/api/v1/profiles/find` routes. For a local handle with a public profile row, the server reads local rows and calls exported feature readers including `requests.ListsOfPerson`, `requests.RatingsForProfile` and `accounts.ProfileSettingsOf`. For any other handle, it calls the hosted service outbound and keeps nothing: a profile of another server is never written to `public_copy`, so it cannot reach the local list reads or be taken for a person of this server (section 7.60). The home server then compares the returned public list titles and scores with local plays, ratings and Library keys on the home server. It returns only counts, labels and public data. The viewer's history never leaves the home server and the maker receives no overlap count.

**Tables read, owned by earlier phases (not defined here)**

| Table | Column | Type | Use in this phase |
|-------|--------|------|-------------------|
| `public_profiles` | `user_id` | `INTEGER PRIMARY KEY` | Local handle lookup and enabled check |
| `public_profiles` | `handle` | `TEXT NOT NULL UNIQUE COLLATE NOCASE` | Handle path lookup |
| `public_profiles` | `enabled` | `INTEGER NOT NULL DEFAULT 0` | Private profiles stay unlisted |
| `public_profiles` | `preview_hash` | `TEXT NOT NULL DEFAULT ''` | Preview freshness |
| `public_profiles` | `preview_at` | `TEXT` | Preview time |
| `public_profiles` | `created_at` | `TEXT NOT NULL` | Row creation |
| `public_profiles` | `updated_at` | `TEXT NOT NULL` | Row update |
| `public_profile_parts` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_profile_parts` | `part` | `TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows','totals'))` | Part key |
| `public_profile_parts` | `audience` | `TEXT NOT NULL DEFAULT 'only_me'` | Opened to viewer or not |
| `public_profile_parts` | `updated_at` | `TEXT NOT NULL` | Part change time |
| `public_list_audiences` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_list_audiences` | `list_id` | `INTEGER NOT NULL` | List key |
| `public_list_audiences` | `audience` | `TEXT NOT NULL DEFAULT 'only_me'` | Opened to viewer or not |
| `public_list_audiences` | `updated_at` | `TEXT NOT NULL` | List audience change time |
| `public_copy` | `id` | `INTEGER PRIMARY KEY` | Copy row key |
| `public_copy` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_copy` | `scope` | `TEXT NOT NULL CHECK (scope IN ('profile','list'))` | Profile or list copy |
| `public_copy` | `list_id` | `INTEGER NOT NULL DEFAULT 0` | List key |
| `public_copy` | `snapshot_json` | `TEXT NOT NULL CHECK (json_valid(snapshot_json))` | What a person of this server published |
| `public_copy` | `remote_id` | `TEXT NOT NULL DEFAULT ''` | Hosted id |
| `public_copy` | `published_at` | `TEXT NOT NULL` | Publish time |
| `public_copy` | `updated_at` | `TEXT NOT NULL` | Snapshot update time |
| `public_profile_hidden_titles` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_profile_hidden_titles` | `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` | Hidden kind |
| `public_profile_hidden_titles` | `tmdb_id` | `TEXT NOT NULL DEFAULT ''` | Hidden TMDB id |
| `public_profile_hidden_titles` | `ref` | `TEXT NOT NULL DEFAULT ''` | Hidden ref key |
| `public_profile_hidden_titles` | `hidden_at` | `TEXT NOT NULL` | Hidden time |

**Routes changed or added by this phase**

| Method and route | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|------------------|----------------|---------------|------------|-------|------------|----------|
| `GET /api/v1/profiles/{handle}` | Path `handle` 3 to 32 lowercase ASCII letters, digits or hyphen. Query `limit` 1 to 500 default 100, `cursor` opaque | Phase 004 names `handle`, `display_name`, `avatar_url`, `cover`, `visible_parts`, `watched`, `favourites`, `lists`, `ratings`, `title_follows`, `in_common`; phase 007 additions `user_id`, `follow_state`; extras `published`, `source` `this_server` or `published`, `updated_on`, `next_cursor` | `NeedSignedIn` | read via `ReadRoutes` | `Core` | 404 for Kid viewer or Kid target |
| `GET /api/v1/profiles/find` | Query `q` optional text of at most 64 characters, `limit` 1 to 100 default 20, `cursor` opaque | `people` each with `handle`, `display_name`, `avatar_url`, `in_common_count`, `similar_taste_count`, `on_your_server_count`, `not_on_your_server_count`, `follow_state` `none`, `pending`, `approved` or `declined`, and `next_cursor`. Only rows with an opened public part appear, and name and avatar appear only when `profile` is visible to the viewer: `PartVisible` for a person of this server, an opened `profile` part for a row of the service | `NeedSignedIn` | read via `ReadRoutes` | `Core` | 404 for Kid viewer |

Exact profile answer shape, using phase 004's `PublicProfile` names and phase 007's `user_id` and `follow_state`:

```json
{
  "handle": "nightowl",
  "user_id": 7,
  "display_name": "Night Owl",
  "avatar_url": "/api/v1/users/7/avatar?v=ab12cd34ef56",
  "cover": {"kind": "movie", "tmdb_id": "603"},
  "bio": "Slow sci-fi.",
  "approve_followers": true,
  "published": true,
  "source": "published",
  "updated_on": "2026-12-28",
  "visible_parts": ["profile", "watched", "ratings", "favourites", "lists", "title_follows"],
  "totals": {"episodes": 40, "movies": 12, "hours": 0},
  "watched": {"recent": [{"kind": "movie", "tmdb_id": "603", "title": "The Matrix", "day": "2026-12-27", "on_server": true, "title_id": 12, "poster": null}], "watching": []},
  "ratings": [{"kind": "movie", "tmdb_id": "603", "score": 9}],
  "favourites": [{"kind": "movie", "tmdb_id": "603", "ref": "", "title_id": 12, "name": "The Matrix", "year": 1999, "poster": "/poster.jpg", "on_server": true}],
  "lists": [{"list_id": 4, "kind": "personal", "name": "Films for a rainy train", "audience": "everyone", "item_count": 14, "on_server_count": 5, "not_on_server_count": 9}],
  "title_follows": [{"kind": "show", "tmdb_id": "66732", "name": "Stranger Things"}],
  "in_common": {
    "watched_both": 12,
    "favourites_both": 3,
    "titles": [{"kind": "movie", "tmdb_id": "603", "title": "The Matrix", "year": 1999, "poster": "/poster.jpg"}],
    "in_common_count": 38,
    "both_love_count": 6,
    "similar_taste_count": 29,
    "on_your_server_count": 5,
    "not_on_your_server_count": 9
  },
  "follow_state": "none",
  "next_cursor": ""
}
```

Only parts opened to the viewer appear in `visible_parts` and in the top-level part fields. `display_name`, `avatar_url` and the internal `avatar_etag` come only from an opened `profile` part; with `profile` at `only_me` the answer returns the handle and a null avatar. `on_server`, `title_id`, `poster` and every overlap count are local results and are never sent to the hosted service. `similar_taste_count` is the same local overlap count shown under Similar taste on Find people.

Exact find answer shape:

```json
{
  "people": [
    {
      "handle": "noor",
      "display_name": "Noor",
      "avatar_url": "/api/v1/users/9/avatar?v=ab12cd34ef56",
      "in_common_count": 41,
      "similar_taste_count": 41,
      "on_your_server_count": 12,
      "not_on_your_server_count": 29,
      "local": true,
      "approve_followers": false,
      "follow_state": "none"
    }
  ],
  "next_cursor": ""
}
```

`display_name` and `avatar_url` are absent or null unless the row has an opened `profile` part. Rows with no opened public part are excluded before ranking.

Overlap counts:
- `in_common_count`: number of distinct `(kind, tmdb_id, ref)` titles in the person's public lists that the viewer has at least one play for, from the feature 1 exported reader.
- `both_love_count`: equal to `favourites_both` of phase 004, the titles that are a favourite of both, only while the `favourites` part is open. One sentence means one thing on every profile: "you both love" is the heart, not a score.
- `similar_taste_count`: equal to `in_common_count` for the Find people row.
- `on_your_server_count`: number of distinct titles in the person's public list keys that match a non-removed local Library title.
- `not_on_your_server_count`: number of distinct public list keys with no local Library match.

**Find people: order, search and states**

- Rows are ordered by `in_common_count`, highest first, then handle. The cursor holds the count and the handle. A row with 0 in common still shows.
- `q` matches the handle, and the display name only when the viewer may see it. It never matches a sign-in name. A leading `@` is dropped. A search answers for the last typed text only, 300 ms after the last key.
- One request calls `ProfilePlays` once for the viewer and `ListsOfPerson` once per visible person.
- The line "{n} titles in common with you" uses `tn`. At 0 the row shows the handle only.
- Loading: skeleton rows. No person at all: "Nobody to find yet" / "People show here when they share their profile." No hit: "Nobody found for “{q}”". A failed load: `LoadError` with Try again. When only the online service fails, local rows still show, with the line "People on other servers can't be shown right now."
- Phone: one column, "Makers of your add-ons" first, then "Similar taste", then the line about the history. Desktop: two columns as `s-find`. The field has the label "Name or @handle", and the number of results is announced politely after a search.
- "Follow", "Ask" and "Following" behave as `015/follow-requests-and-privacy` describes, on the row, without a reload.

**Exact messages between the home server and the stand-in hosted service**

Base address comes from `HOLYARRS_PROFILES_URL` only. No other address source and no default address are used. Credential is stored encrypted under settings group `links`, key `profiles_service_installation_token`. Phase 010 owns transport and retry and the exact registration and copy paths. All calls use `core/outbound` with `Target{Kind: "profiles", Identity: [baseURL]}`, `op, err := outbound.Begin(ctx, target)` and `op.Finish(outcome)`, and offline mode refuses them. No real host is named. The home server sends only GET reads with the install credential and never sends viewer history, Library keys, ratings, requests or address. The paths, headers and answer shapes copy phase 010's hosted contract.

| Message | Request | Answer |
|---------|---------|--------|
| Register | Same as phase 010: `POST {base}/profiles/v1/installations` with `Content-Type: application/json`, `Accept: application/json` and body `{"schema_version":1}` | 201 `{"schema_version":1,"token":"<20 to 512 chars, no whitespace>"}` |
| Read profile | `GET {base}/profiles/v1/copies/{handle}/profile/0?limit=500&cursor=` with `Authorization: Bearer <token>` and `Accept: application/json` | 200 `{"schema_version":1,"handle":"nightowl","scope":"profile","list_id":0,"preview_hash":"<sha256>","audience":"everyone","generated_on":"2026-12-28","parts":{"profile":{"display_name":"Night Owl","avatar_etag":"ab12cd34ef56"},"watched":[],"ratings":[],"favourites":[],"lists":[],"title_follows":[]},"next_cursor":""}` or 404 `{"error":"no profile","code":"not_found"}` or 410 `{"error":"profile gone","code":"gone"}`. The local handler maps every refusal, including 404 and 410 from the service, to the same 404 status and body as an unknown handle. |
| Read directory | `GET {base}/profiles/v1/directory?q=<url encoded>&limit=20&cursor=` with `Authorization: Bearer <token>` and `Accept: application/json` | 200 `{"schema_version":1,"profiles":[{"handle":"noor","opened_parts":["profile","lists"],"display_name":"Noor","avatar_etag":"ab12cd34ef56","updated_on":"2026-12-28","public_lists":[{"list_id":4,"kind":"personal","name":"Kitchen shelf","items":[{"kind":"movie","tmdb_id":"603","name":"The Matrix"},{"kind":"show","tmdb_id":"66732","name":"Stranger Things"}]}]}],"next_cursor":""}`. `display_name` and `avatar_etag` are present only when `profile` is in `opened_parts`; rows with no opened part are dropped by the local code. |
| Read list detail | `GET {base}/profiles/v1/copies/{handle}/list/{list_id}?limit=500&cursor=` with `Authorization: Bearer <token>` | 200 with the phase 010 list snapshot envelope plus `schema_version`: 1, `preview_hash`, `audience`, and `items` with `kind`, `tmdb_id`, `ref`, `name`, `poster_path`, `position`, `next_cursor` |
| Busy or transient | `429` with optional `Retry-After` or `408`, `5xx`, transport error | Follow phase 010 retry rules and keep no viewer data |
| Error answer | any failed read | JSON `{"error":"<plain text>","code":"not_found|gone|busy|feature_off|forbidden"}` |

Control answers are read up to 8 KiB. Directory rows and list detail pages use `limit` of at most 500 and return `next_cursor` for more. A profile or find answer stores no viewer data and no write is sent in this phase.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/profiles/find`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/013`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Find people. States: loading, error, empty, no results, filled with makers and similar taste.
- Published profile with overlap labels: not found, partly open, fully open.

This phase waits for the online service choice and is not in the rows of `loop.md` yet, so the check above does not look for its mockups. Add the phase to round `feature-10` before it is built, then make and approve them.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Fable - Finding a user - 02.webp`: suggested people with a reason and Follow.
- `context/inspiration/phone/Spotify - Searching a friend - 02.webp`: a suggestion says why.
- `context/inspiration/phone/Spotify - User profile detail - 01.webp`: people search results.
- `context/inspiration/phone/Twitch - Friends - 02.webp`: empty page that explains the point.
- `context/inspiration/phone/Deezer - Compatibility check - 01.webp`: one figure for how alike two people are.
- `context/inspiration/phone/Fable - View followers - 01.webp`: match chip on another person's page.
- `context/inspiration/desktop/Spotify - Search results (users) - 02.webp`: grid of people on desktop.
- `context/inspiration/desktop/YouTube - Subscriptions - 04.webp`: one list with a short line and a state button.
- `context/inspiration/desktop/YouTube - Channel detail - 05.webp`: public lists as a grid.
- `context/inspiration/desktop/Twitch - Channel detail - 03.webp`: compact header with Follow.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms prerequisite tables, routes, exported readers and the stand-in pattern. Implementation adds the hosted read client, local overlap store, extended profile handler, find handler, scope and part entries, public profile and find parts, routes, the "Find people" tab, messages and tests. Verification runs the Go tests, structure checks, OpenAPI and part tests, frontend checks, `profiles` browser project, phone audit, design system check, skill citation checker, citation checker and spec validator.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

- `(go test ./app/backend/internal/profiles -run 'TestFindPeopleComputesOverlapLocally|TestCommonTasteLabelsAreLocal|TestListOverlapNotReportedToMaker|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused|TestPublicReadUsesOutboundOnly|TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicTimestampIsDayAndOneDayDelayed|TestNeverSentFields|TestNoCommentsReactionsOrLikes|TestSuggestedHandleDoesNotContainRealName|TestProfileDefaultsToPrivate|TestOwnerFeatureSwitchOff' -count=1)` exits 0.
- `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0.
- `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1)` exits 0.
- `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0.
- `(npm --prefix app/frontend run check)` exits 0.
- `(npm --prefix app/frontend run lint)` exits 0.
- `(npm --prefix app/frontend run test)` exits 0. The menu tests stay as they were.
- `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and runs `app/tests/profiles/public-profile.spec.ts` with a mocked stand-in answer.
- `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- `(node design-system/scripts/check.mjs)` exits 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/013-public-profile-and-find --strict` prints `RESULT: PASSED`.

The Go tests use an `httptest.Server` stand-in that records every path, header and body. Tests assert that no viewer key or history appears in any stand-in request and that each overlap count matches a local fixture. Do not add duplicate Go test functions: run or extend existing privacy tests in their owning files `visibility_test.go`, `follow_test.go`, `publish_test.go` and `public_test.go`, and add only genuinely new test names to `public_test.go`. Browser tests run from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. The full Go sweep uses `make test` with its 25 minute limit per `specs/context/decisions/review-notes.md` lines 7 and 8.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox`: `public_copy`, `public_outbox`, hosted client, credential and outbound transport.
- `specs/015-f10-public-profiles/002-visibility-settings-api`: `public_profiles`, `public_profile_parts`, `public_list_audiences`, owner feature switch, scope and plugin closed entries.
- `specs/015-f10-public-profiles/004-same-server-profiles`: first `ProfileHeader.svelte`, `PublicProfile.svelte`, `/profiles/[handle]` route and local profile read.
- `specs/015-f10-public-profiles/007-follow-requests-and-privacy`: `PersonFollowButton.svelte`, follow state and follow rules.
- `specs/015-f10-public-profiles/012-profile-preview`: published snapshot shape and `everyone` audience rule.
- `specs/015-f10-public-profiles/003-visibility-settings-screen`: mirror the owner switch in `visibility.svelte.ts` so the layout `off` callback hides `/profiles/find`. Request this small hook from that folder.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `004-personal-plays-api` and `005-synced-join-and-dedupe`: exported reader for viewer plays and public watched keys without naming `user_plays` in profiles SQL.
- `specs/015-f10-public-profiles/002-visibility-settings-api`: `requests.ListsOfPerson` with `PersonList` and `ListKey` for local public list keys and item names. The copy route is built by phase `011-public-lists-screen`.
- `specs/012-f07-personal-ratings/002-ratings-table-store`: `requests.RatingsForProfile(ctx, q, userID)` returning `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` without `note`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` and `007-profile-edit-view-api`: `ProfileFactsOf`, `ProfileSettingsOf`, `FavouritesOf`, display name, avatar and cover. This phase never reads the old profile settings.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill`: design system and skill files updated here.
- Existing Go packages `core/outbound`, `core/database`, `core/webserver`, `core/parts`, `core/model`, `accounts`, `mediafiles` and existing frontend parts `PageHeader`, `Avatar`, `Badge`, `Button`, `EmptyState`, `Field`, `LoadError`, `PosterCard`, `SegmentedControl`, `SettingRow`, `SettingsCard`.

The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a privacy test fails, a viewer history key or Library count appears in a hosted request, the find ranking shows overlap without local computation, or the owner drops this online phase. Command: revert the one commit for this phase. No migration exists. The public profile read returns phase 004's local profile view again and `/profiles/find` disappears. Local plays, lists, ratings, favourites and settings stay.
<!-- /ANCHOR:rollback -->

---
