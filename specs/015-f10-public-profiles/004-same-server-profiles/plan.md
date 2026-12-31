---
title: "Implementation Plan: Phase 4: same-server-profiles"
description: "Add two same-server profile read routes that return only opened parts and local overlap labels, plus a profile page and a Calendar follower privacy fix. Register the routes and screen, regenerate snapshots and prove the rules with Go and Playwright tests."
trigger_phrases:
  - "same server profiles plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: same-server-profiles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 backend and TypeScript Svelte 5 frontend |
| **Framework** | HolyArrs `profiles` module at layer 12 and SvelteKit route page |
| **Storage** | SQLite `holyarrs.db` tables from phase 002, no new table |
| **Testing** | Go package and structure tests, OpenAPI snapshot, Vitest and Playwright `profiles` project, design system check |

### Overview
Add `profiles/routes_public.go` with a directory route and a handle read route. The handlers read visibility from the phase 002 tables, call exported readers from lower modules, and build answers with only opened parts and a local `in_common` block. Update `discover/calendar.go` to add `followers_hidden` and filter follower names through `profiles.TitleFollowsVisible`. Add `ProfileHeader.svelte`, `PublicProfile.svelte` and `/profiles/[handle]`, then prove the privacy rules with Go and Playwright tests and regenerated snapshots.

The profile takes from TIDAL (profile) its calm shape: the person first, then titled blocks, and nothing for a part that has no content.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/internal/discover/calendar_waiting.go`: filter the follower names of `waitingEpisodes` the same way.
- `app/backend/internal/discover/calendar.go`: add `FollowersHidden int ` + `` `json:"followers_hidden,omitempty"` `` to `calendarRow` and filter other follower names through `profiles.TitleFollowsVisible` inside `calendarFollows`.
- `app/backend/internal/core/parts/table_screens.go`: add one row `"/profiles/[handle]": Core` so `TestEveryScreenHasAPart` passes. This row is not in the short file list in `phases.json`, and the code test proves it is needed.
- `app/backend/internal/accounts/plugin_scopes.json`: add `GET /api/v1/profiles` and `GET /api/v1/profiles/{handle}` to the closed list.
- `app/frontend/src/structure-graph.ts`: add the `routes/profiles` mapping if phase 003 did not add it for the route prefix.
- `app/frontend/src/lib/core/i18n/messages/en/profiles.json`: new file from phase 003, extended with profile keys.
- `app/tests/whole-app/phone-audit.spec.ts`: add `'/profiles/[handle]'` to `notAudited` with the reason `needs a public profile handle`.
- `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt` and `docs/dev/api-routes.md`: generated files, never hand-merged.
- `design-system/pages/pages.json` and `pictures.json`: add the page row and screenshots. The design system folder is inside the fork so a repin never touches it.

Files created in phase 002 or 003 that this phase extends: `profiles/store_visibility.go`, `profiles/service.go`, `accounts/scopes_profiles.go`, `core/parts/table_fork.go`, `frontend/src/lib/profiles/api.ts`, `types.ts`, `index.ts`. They are fork files, not upstream files, so a repin keeps them.

New files are `profiles/routes_public.go`, `profiles/public_test.go`, `discover/calendar_privacy_test.go`, `ProfileHeader.svelte`, `PublicProfile.svelte`, `routes/profiles/[handle]/+page.svelte`, `tests/profiles/profile-local.spec.ts` and the design system page folder. Skill files live in `sk-code--holyarrs/`, outside the code of HolyArrs.

On a move to a newer release, `fork/repin.sh` stops and names the edited upstream files. Keep the upstream Calendar date and follow logic and reapply the `followers_hidden` field and the follower filter loop. Reapply the one screen owner row, the route map line, the phone audit entry and the message keys. Regenerate snapshots and screenshots rather than merging hand edits. Then rerun `go test ./app/backend/internal/discover ./app/backend/internal/profiles`, the structure check with `-tags structure`, and the frontend checks.

### Components and Message Files

| Component or file | Role |
|---|---|
| `src/lib/profiles/types.ts` | Add `ProfileCard {handle, display_name, avatar_url}`, `PublicProfile {handle, display_name, avatar_url, cover, bio, approve_followers, visible_parts, totals?, watched?, favourites?, lists?, ratings, title_follows, in_common}`, `PublicWatched {recent, watching}`, `FavouriteView`, `ProfileList`, `TitleKey` and `InCommon {watched_both, favourites_both, titles}`. `recent` rows may carry `episodes: number` |
| `src/lib/profiles/api.ts` | Add `getProfiles(limit?, cursor?)` and `getProfile(handle, limit?, cursor?)`. `getProfile` adds `tz` itself from `Intl.DateTimeFormat().resolvedOptions().timeZone` |
| `src/lib/profiles/ProfileHeader.svelte` | Props `profile`. Renders the cover, `Avatar`, display name, `@handle` and bio |
| `src/lib/profiles/PublicProfile.svelte` | Props `profile`, `loading`, `notFound`, `error`. Renders `ProfileHeader`, the blocks of Profile Screen below |
| `src/routes/profiles/[handle]/+page.svelte` | Thin page. Reads `page.params.handle`, calls `getProfile(handle)`, renders `PublicProfile`, and shows the not found state on 404 |
| `src/lib/profiles/index.ts` | Export the new parts, types and API calls |
| `src/lib/core/i18n/messages/en/profiles.json` | Add English keys `profiles.profile.title`, `profiles.profile.notFound`, `profiles.profile.loading`, `profiles.profile.inCommon`, `profiles.profile.comparedOnServer`, `profiles.profile.favourites`, `profiles.profile.watched`, `profiles.profile.lists`, `profiles.profile.movies`, `profiles.profile.episodes`, `profiles.profile.openLists`, `profiles.profile.error` and `profiles.profile.handleLabel` |

Shared parts reused from `#lib/ui`: `PageHeader`, `Avatar`, `PosterCard`, `Shelf`, `Sheet`, `ProgressBar`, `EmptyState`, `Badge`, `Chip`, `PageLoader`, `LoadError` and `Button`. Tokens come from `src/lib/core/tokens.css`. No new token name and no new file under `lib/core`.

### Profile Screen

The page draws the pictures `s-pub` and `s-priv`. Each text is one key in `profiles.json`.

| Block | What it shows | Source |
|---|---|---|
| Header | Cover, picture, display name, "@handle · bio" | Part `profile` |
| Numbers | "Episodes" and "Movies" totals | Part `totals` |
| In common with you | "{n} titles you both watched, {m} you both love", "Compared on your server", five posters and a button that opens all of them in a sheet | `in_common` |
| Favourites | Posters and "View all ({n})", which opens a sheet with all | Part `favourites` |
| Public lists | Rows with poster, name and "{n} titles", "View all ({n})". Phase 011 adds "saved by {n} people" and the link to the list | Part `lists` |
| Watching now | Up to two shows with "Ahead of you" or "{n} of {m} episodes" and a progress bar. Left out when there is none | Part `watched` |
| Recently watched | Posters with the day ("Yesterday", "20 Dec"), "On your server" or the Download action, and "View all" | Part `watched` |
| Nothing open | When the viewer sees no part besides `profile`: the card "{name} approves each follower", "You can see more after a yes. {name} can remove you later, and you won't get a message about it." (only when the person approves followers), and the group "Open to everyone" with the lists that are open | `approve_followers`, `lists` |

Rules:
- `totals` is `{episodes:int, movies:int, hours:int}` from the plays of `mediaservers.ProfilePlays`, with imported plays counted (shared decisions sections 7.45 and 7.56). `hours` comes from the running time in the Library or from TMDB, is marked as an estimate on the page (section 6 item 7) and is left 0 when no runtime is known.
- "Recently watched" and "Watching now" leave out imported plays, because an import is never new activity. Totals, "watched" counts and overlap keep them. A title removed from the Library stays, with `on_server:false`. `on_server` means everywhere what `013/favourites-api-store` says: the Library title has a present file in its main Version.
- A day is worked out in the viewer's time zone, which the page sends as `tz` (an IANA name, default UTC).
- The delay of a day (section 7.81): another person sees only what is at least 24 hours old. That holds for plays behind totals, recent rows, Watching now and overlap, for favourites by `CreatedAt` and for list items by `AddedAt`. Phase `015/hide-title` moves this rule into its `PublicDay` and `FilterNewActivity` helpers.
- A show counts as finished when every aired episode has a play. Aired means the air day is known and not after today (section 7.44).
- The overlap "you both love" counts titles that are a favourite of both.
- With `showPeople()` false (phase 003), the page shows the empty state "You have switched off other people".
- A title that is not on the server has one button, "Download" or "Request". It is `ListDownload.one(item)` of `009/watchlist-ui-and-download` (imported from `lib/requests/index.ts`, where that phase exports it, shared decision 91). The page builds the `DownloadTitle` of `009/watchlist-ui-and-download` for it: `{kind, tmdb_id, ref, title_id, name, watched: false, server_state: 'not_on_server'}`, only when `on_server` is false. The `name` is the row's `title` or `name`, and `ref` is empty for a row with a `tmdb_id`. Its `actionFor` picks the right dialog from the viewer's rights and shows no button when the viewer may do neither. `titleActions` is a place on the title page, not a button, so it is not used here. A press on the poster or name opens the title page.

### What Each Block Holds

- A person taken over with only Viewing activity on has `watched` at `only_me`, so their profile shows no title (shared decision 95). `TestProfileBlocksShape` has this case.

- `watched.recent`: at most 30 rows, newest day first. One row per title and day. A show with one episode that day has `season` and `episode`; with more it has `episodes` (their number) and no `season` or `episode`, and the row reads "{n} episodes". The page shows three rows. "View all" opens a sheet with all the rows of the answer.
- `watched.watching`: at most two shows that have a not-imported play in the last 30 days and at least one aired episode without one, newest play first. When the viewer watched an episode of that show and the person's latest one is later, the row reads "Ahead of you". Else it reads "{n} of {m} episodes" of the person. The bar is `watched / aired`.
- `in_common.watched_both` counts only when the `watched` part is visible, `favourites_both` only when `favourites` is. `titles` holds the union of both, at most 500, newest of the viewer first. The page shows five posters. The block is left out when both counts are 0. The sentence uses `tn` and drops the half that is 0.
- The handler calls `ProfilePlays` once for the person and once for the viewer, and derives totals, recent rows, Watching now and overlap from those two results. It reads no part that is not visible.
- Sheets are `Sheet` with the block title, close with Escape and give focus back to the button. Each progress bar has the accessible name "{show}: {n} of {m} episodes".

### Left Out of the Picture

`s-pub` also shows "Verified maker" and "Made for HolyArrs". HolyArrs has no GitHub sign-in, so it cannot know which person made a plugin (`015/visibility-settings-api`, Out of Scope). "Follow", the three-dot menu and the Followers and Following counts come with `015/follow-requests-and-privacy`. "saved by {n} people" comes with `015/public-lists-screen`.

### Routes, Permissions, Scopes, Part Owner and Kid Rule

| Method and path | Who may call | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/profiles` | Signed-in person | `NeedSignedIn` | read via `ReadRoutes` | `Core` | 404 for Kid viewer. Other viewers see only enabled profiles whose `profile` part is `this_server` or `everyone` |
| `GET /api/v1/profiles/{handle}` | Signed-in person | `NeedSignedIn` | read via `ReadRoutes` | `Core` | 404 for Kid viewer, Kid target, removed or disabled target, unknown handle, feature off, or no visible part. Other viewers see only `this_server` and `everyone` parts |

Both routes are added through package `init` in `accounts/scopes_profiles.go` and `core/parts/table_fork.go`. The feature-off check runs before handler work and answers 404 `{"error":"Public profiles are switched off","code":"feature_off"}`. No route is public.

### Request and Answer Fields

`GET /api/v1/profiles` query:
- `limit`: integer 1 to 500, default 50. Out of range returns 400.
- `cursor`: opaque handle cursor from `next_cursor`, empty for the first page.

Answer: `{"profiles":[{"handle":"nightowl","display_name":"Night Owl","avatar_url":"/api/v1/users/3/avatar?v=abc"}],"next_cursor":""}`. Ordered by `handle COLLATE NOCASE`. `next_cursor` is empty when no more rows exist.

`GET /api/v1/profiles/{handle}` takes the query field `tz` (IANA time zone name, default UTC, 400 code `bad_tz` when unknown). Answer `PublicProfile`:

| Field | Type | Rule |
|---|---|---|
| `handle` | string | Requested handle normalized to lowercase |
| `display_name` | string | Only when `profile` part is visible, else empty. An empty display name falls back to the handle, never the sign-in name |
| `avatar_url` | string | Only when `profile` part is visible, else empty |
| `cover` | object or omitted | Only when both the `profile` and `favourites` parts are visible and the title is still a favourite (section 7.83). `{kind, tmdb_id}` of the favourite whose backdrop feature 8 keeps in `profile_settings` (shared decisions section 7.53). The page draws that backdrop. No upload and no `user_covers` table |
| `bio` | string | Only when `profile` part is visible |
| `approve_followers` | bool | From `public_profiles` |
| `totals` | object or omitted | Present only when `totals` part is visible. See Profile Screen |
| `visible_parts` | array of strings | Part names visible to this viewer among the seven parts |
| `watched` | object or omitted | Present only when `watched` part is visible. `{recent:[{kind, tmdb_id, ref, title_id, season, episode, title, day, on_server}], watching:[{tmdb_id, title, season, episode, watched:int, aired:int, ahead_of_viewer:bool}]}`. `day` is a date-only string in the viewer's time zone, shown only a day later. `watching` counts only plays at least 24 hours old |
| `favourites` | array or omitted | Present only when `favourites` part is visible. Entries use the `mediafiles.FavouritesOf` fields `{kind, tmdb_id, ref, title_id, name, year, poster, on_server}` |
| `lists` | array or omitted | Present only when `lists` part is visible. Entries `{list_id, name, audience}` where the list audience is `this_server` or `everyone` |
| `ratings` | array | Empty in this phase. Present only when `ratings` part is visible and a later feature 7 reader is injected |
| `title_follows` | array | Empty in this phase. Present only when `title_follows` part is visible and a later reader is injected |
| `in_common` | object | Always present: `{watched_both:int, favourites_both:int, titles:[{kind, tmdb_id, title, year, poster}]}` with every shared title, at most 500. See What Each Block Holds |

Visibility helper: `profiles.CanSeePart(ctx, q, viewerID, targetID, part) (bool, error)` keeps this signature for every later phase and delegates to phase 002 `profiles.PartVisible`. It returns true only when the target's row has audience `this_server` or `everyone` for that part and the target is active and not removed. `followers` returns false in this phase. Phase 007 keeps the signature and widens only the `followers` case through its own unexported `audienceAllowsFollow` helper. `profiles.VisibleParts(ctx, q, viewerID, targetID) ([]string, error)` returns the subset in fixed order: `profile`, `watched`, `ratings`, `favourites`, `lists`, `title_follows`, `totals`.

Plays are read only through `mediaservers.ProfilePlays` from `specs/006-f01-watched-history/005-synced-join-and-dedupe/`, called with the time zone and bounds the caller gives (shared decisions section 7.69), with the parameter list that phase defines (fields `Kind`, `TMDBID`, `Ref`, `TitleID`, `Season`, `Episode`, `WatchedAt`, `Imported`, `Hidden`). `profiles` merges nothing itself. Local overlap: the handler reads the viewer's plays through that reader and the target's visible favourites through `mediafiles.FavouritesOf`. It counts shared keys in Go and never writes or sends the viewer's history. Title entries use the target's visible data and Library metadata already returned by the readers. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.

### Calendar Privacy Rule

`calendarRow` in `app/backend/internal/discover/calendar.go` gains:
`FollowersHidden int ` + `` `json:"followers_hidden,omitempty"` ``

In `calendarFollows`, collect every active non-disabled follower id for each title as today. Always keep the viewer's own row when the viewer follows. For all other follower ids, call `profiles.TitleFollowsVisible(ctx, db, me, ids)` once per request. The exported function delegates to the unexported `titleFollowsVisible` store query. That function returns true for an id only when the person has an enabled profile row and a `public_profile_parts` row for `title_follows` with audience `this_server` or `everyone`. While the owner switch is off, `TitleFollowsVisible` returns true for every id and nothing is hidden, so the Calendar stays as it is today (decision 100). With the switch on it also applies the refusals of `PartVisible` to each id, because the store query never names `users`: an id is false for a target who is a Kid, removed, disabled or at level `private`. The exported function reads the switch once and these facts for all ids in one batch through the same `Deps` person lookup that `PartVisible` uses. In this phase `followers` is false because approved follows do not exist yet. A false id is not added to `Followers` and increments `FollowersHidden` for that title. With the switch on, a Kid viewer gets false for every other id. `TitleFollowsVisible` returns a map so one query serves a whole page.

The same rule holds for the second reader of follower names. `waitingEpisodes` in `discover/calendar_waiting.go` lists who follows a show that is not in the Library yet, from `tmdb_follows`. It must filter through the same call, or a private person stays visible on every such date. Put the split (names to show, number hidden) in one helper that both use.

The web needs no change. `lib/discover/calendar.ts` already reads `followers_hidden` in `followerNames` and `followedByAnyone`, and writes "You and 2 others".

`discover` imports `profiles` through its root package only, which is allowed because `discover` is layer 13 and `profiles` is layer 12.

### Privacy Rules Kept in This Phase

| ID | Rule | Test |
|---|---|---|
| PR-02 | "Others see the day, never the time, and only a day later." | `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` watched assertions |
| PR-05 | "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." | `TestKidViewerIsRefused` and the Kid target case |
| PR-06 | "Private is the normal state, and it isn’t a lesser version." | `TestPrivateProfileIsUnsearchableAndUnpublished` |
| PR-07 | "Nobody can find you, and none of your data leaves your server." | `TestPrivateProfileIsUnsearchableAndUnpublished` and `TestCalendarFollowerHiddenWhenPrivate` |
| PR-10 | "Never sent: your library, downloads, requests, server address, email and sign-in name." | `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` absent-field checks and no outbound imports |
| PR-13 | "Until someone approves you, you see only what they opened to everyone." | `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` treats `followers` as hidden |
| PR-14 | "You see only what this person opened. What you have in common is worked out on your own server." | `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` |

### Snapshot Commands

Run from the repository root:
- `go test -tags structure ./app/backend/tools/structurecheck -run 'TestRouteTableUnchanged|TestHeaderAndJSONLiteralsUnchanged' -update`
- `go generate ./app/backend/cmd/holyarrs`
- `go run ./app/backend/tools/apidoc`

After `go generate`, fill the summary, request and answer descriptions for both new routes in `openapi.json`.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase `../002-visibility-settings-api/` and phase `../003-visibility-settings-screen/` are complete.
- [ ] `specs/006-f01-watched-history/005-synced-join-and-dedupe/` and `specs/013-f08-personal-profile/007-profile-edit-view-api/` are complete and their exported readers exist. `specs/009-f04-watchlist-and-lists/010-watchlist-ui-and-download/` is complete for `ListDownload.svelte`.
- [ ] `app/backend/internal/profiles/routes_public.go` and `app/frontend/src/routes/profiles/[handle]/` are absent.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/profiles ./app/backend/internal/discover ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` prints `ok` for every package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks) and the design system page and skill references updated.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module monolith on the backend with a thin SvelteKit read page on the frontend.

### Key Components
- **`profiles/routes_public.go`**: `publicRoutes(m *http.ServeMux)` registers `GET /api/v1/profiles` and `GET /api/v1/profiles/{handle}` as literals and calls handlers `listPublicProfiles` and `getPublicProfile`.
- **`profiles/store_visibility.go`**: adds `PublicProfileByHandle`, `ListPublicProfiles` with cursor and limit, `VisiblePartsFor` and unexported `titleFollowsVisible(ctx, q, viewerID, ids)` over the four feature 10 tables only. It never names `users`, `user_profiles`, `user_avatars`, `favourites`, `user_lists`, `user_plays` or `watch_state`.
- **`profiles/service.go`**: adds `CanSeePart`, `VisibleParts`, exported `TitleFollowsVisible(ctx, q, viewerID, ids) (map[int64]bool, error)`, `PublicProfileAnswer` builder and `ComputeInCommon`. Cross-feature data comes from `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf` (cover kind and TMDB id), `mediafiles.FavouritesOf`, `mediaservers.ProfilePlays`, and `requests.ListsOfPerson` added by phase 002. It never reads old profile settings.
- **`discover/calendar.go`**: adds `FollowersHidden` and filters other follower names through `profiles.TitleFollowsVisible`.
- **`ProfileHeader.svelte`**: renders the top of the profile with cover, `Avatar`, name or handle, `@handle` and bio, as `s-pub` draws it: left-aligned over the cover on desktop, centred under it on a phone. No part chips.
- **`PublicProfile.svelte`**: renders only fields present in the answer. Each section has its own heading from `profiles.profile.*`. The `in_common` block always carries the local label Translated from `profiles.profile.comparedOnServer`.
- **`routes/profiles/[handle]/+page.svelte`**: reads the route param, calls `getProfile`, and passes the result to `PublicProfile`. It does not read the signed-in person's history for the page.

### Data Flow
The browser opens `/profiles/nightowl`. The page calls `GET /api/v1/profiles/nightowl`. The permission gate checks `NeedSignedIn`, the scope gate reads `ReadRoutes`, and the part gate uses `Core`. The handler checks the feature switch, the Kid rule and the target state, loads the target's audience rows and returns an answer with only visible parts. The frontend renders the header, each returned part and the `in_common` block. Calendar calls `profiles.TitleFollowsVisible` once per request and splits followers into visible names and a hidden count.

### Answer Rules and Error Codes
- Unknown handle, private profile, disabled profile, removed target, Kid target or Kid viewer: 404 `{"error":"Profile not found","code":"profile_not_found"}`.
- Feature off: 404 `{"error":"Public profiles are switched off","code":"feature_off"}`.
- Bad `limit` or cursor: 400 `{"error":"limit must be from 1 to 500","code":"bad_limit"}` or `{"error":"unknown cursor","code":"bad_cursor"}`.
- `GET /api/v1/profiles` never returns a handle whose `profile` part is not `this_server` or `everyone`.
- A caller who opens the own handle is treated as an adult on this server who does not follow (section 7.81).
- Each entry of `lists` carries `kind`. The page names a `watchlist` list with `requests.personalLists.watchlist`.
- `GET /api/v1/profiles/{handle}` returns 404 when `visible_parts` would be empty. The `profile` part follows the level, so a shared profile with nothing else open answers 200 with the header.
- Unknown, private, blocked, removed and Kid answer the same 404 body (section 7.18).
- No field carries a username, email, library path, download, request, IP address or server address.
- Watched rows use day-only labels and only rows older than 24 hours.
- `followers` audience is false for every viewer in this phase.

### Frontend Screen States

| State | What shows |
|---|---|
| Loading | `PageLoader` or skeleton in the profile shell |
| Found | `ProfileHeader`, `In common with you` block with `Compared on your server`, then only the returned parts: Favourites, totals, Public lists, Watching now and Recently watched |
| Not found | `EmptyState` with `profiles.profile.notFound` and a button back to the previous page |
| Error | `LoadError` with retry |
| Right to left | Logical CSS properties and `ltr()` around `@handle` |
| Desktop and phone | One column on phone, header and sections stack with no sideways scroll at 360 and 390 pixels |

### Design System Page and Skill Files

Design system files in `design-system/`:
- `pages/profiles/[handle]/README.md`: title, summary, main picture, fact table, What you can do, Layout, States table for loading, found, not found and error, and Rules for opened parts, local overlap and follower hiding.
- `pages/profiles/[handle]/screenshots/`: desktop and phone shots of the found and not-found states.
- `pages/pages.json`: one row `{"folder":"profiles/[handle]","name":"Profile","code":["ProfileHeader.svelte","PublicProfile.svelte","+page.svelte"],"screenshots":[...]}`.
- `pictures.json`: entries for the new screenshots.

Skill files in `sk-code--holyarrs/`, outside the code of HolyArrs:
- `references/backend-accounts-and-kids.md`: record the 404 for Kid viewer and Kid target on profile reads.
- `references/recipes/add-a-kid-check.md`: record the shared Kid check on profile read routes.
- `references/frontend/routes-and-guards.md`: record the `/profiles/[handle]` page and not-found guard.

Review note 001 removed the per-feature recipe `recipes/frontend/feature-10-public-profiles.md` named in the research file list. This phase adds what it teaches to the three existing skill files above instead.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/profiles`, `GET /api/v1/profiles/{handle}`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/004`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Profile of another person on this server at `/profiles/{handle}`. States: loading, not found, only the header, some parts open, all parts open, a list of titles not on the server.
- Calendar rows with hidden follower names.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Letterboxd - Member profile - 02.webp`: page top with cover, picture, bio and four favourites.
- `context/inspiration/phone/Plex - Friend profile - 02.webp`: totals on another person's page.
- `context/inspiration/phone/Apple Music - Blocking a user - 04.webp`: a private profile says so.
- `context/inspiration/phone/Fable - User detail - 02.webp`: a profile with nothing to show.
- `context/inspiration/phone/Plex - User detail - 02.webp`: only what is open is shown.
- `context/inspiration/phone/Spotify - User profile detail - 02.webp`: picture, counts and lists.
- `context/inspiration/desktop/Spotify - Profile - 03.webp`: private and public sections with clear labels.
- `context/inspiration/desktop/TIDAL - Profile - 04.webp`: wide cover header over the sections.
- `context/inspiration/desktop/TIDAL - Profile - 05.webp`: plain page without a cover.
- `context/inspiration/desktop/YouTube - Channel detail - 02.webp`: clear wide header.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms phases 002 and 003 and the exported readers are present. Implementation adds the profile routes, visibility and overlap helpers, the Calendar fix, frontend page, tests, snapshots, design system page and skill updates. Verification runs the profiles, discover, accounts, OpenAPI, structure, frontend, browser, design system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repo root, from a path without spaces:
- `(go test ./app/backend/internal/profiles -run 'TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused')` must print `ok` for the profiles package.
- `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` must print `ok` for the discover package.
- `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` must print `ok`.
- `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` must print `ok`.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(npm --prefix app/frontend run check && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` must exit 0.
- `(npm --prefix app/frontend run e2e -- --project=profiles)` must pass `visibility.spec.ts` and the new `profile-local.spec.ts`.
- `(node design-system/scripts/check.mjs)` must exit 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` must exit 0.

`profile-local.spec.ts` covers a private profile 404, a profile with only `favourites` open, a profile with `this_server` and `only_me` parts, the local `Compared on your server` label, a Kid viewer 404, and light and dark phone layout. The full Go suite uses `make test` with its 25 minute limit when run.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/015-f10-public-profiles/002-visibility-settings-api/` for tables, feature gate, Kid rules and audience matrix.
- `specs/015-f10-public-profiles/003-visibility-settings-screen/` for the frontend module, message file, Playwright project and screen owner pattern.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for merged plays and the watched part.
- `specs/009-f04-watchlist-and-lists/010-watchlist-ui-and-download/` for `ListDownload.svelte`.
- `specs/013-f08-personal-profile/007-profile-edit-view-api/` for `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf` and `mediafiles.FavouritesOf` readers.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the `requests.ListsOfPerson` reader used by the lists part.
- `specs/002-holyarrs-design-system/` for the design system folder and check script.
- `specs/001-holyarrs-code-skill/` for the named skill references and recipes.
- Go 1.27.5, Node, npm and Playwright already present. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a private or Kid target is visible, a `followers` audience leaks before approved follows exist, Calendar still shows a private follower's name, or the profile page renders a field that was not opened. Revert the phase commit with `git revert <commit>` and regenerate `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md` from the reverted tree. Remove the screen owner row, phone audit entry, Playwright spec, design system page and skill wording in the same revert. No table or stored row is changed by this phase, so there is no data rollback. Calendar returns to its upstream shape after the revert.
<!-- /ANCHOR:rollback -->

---
