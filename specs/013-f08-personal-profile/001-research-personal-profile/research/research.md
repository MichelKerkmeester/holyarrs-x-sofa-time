# Research: HolyArrs fork feature 8, Personal profile

Working synthesis. Progressive updates after each iteration; the final build plan will end with the section `Proposed build phases`.

## Status

- Iteration 5 of 5 done. All five key questions answered.
- Source: HolyArrs 1.4.22 under `fork/holyarrs`. Paths in section 5 and `Proposed build phases` are relative to `fork/holyarrs/` unless prefixed with `specs/`.

## 1. What exists today (iteration 1)

- Profile storage: `user_profiles` has `display_name`, `language`, `opens_on` and `theme` only (`0066_user_profiles.sql:3-6`, `0098_user_language.sql:1-2`, `0166_user_opens_on.sql:1-2`, `0206_themes.sql:1-2`). No picture, cover or visibility column.
- Picture storage: separate `user_avatars(user_id PK, jpeg, etag, updated_at)` with a 256 px square JPEG (`0060_user_avatars.sql:3-8`, `accounts/avatars.go:28`). Routes `PUT`/`DELETE /api/v1/account/avatar`, `GET /api/v1/users/{id}/avatar` (`accounts/avatars.go:41-44`), read route needs any signed-in person (`accounts/scopes.go:194`).
- Profile API: `GET`/`PUT /api/v1/my/profile`, `PUT /api/v1/my/language`, `PUT /api/v1/my/opens-on` (`accounts/routes_profile.go:41-46`); answer fields `display_name`, `username`, `language`, `opens_on` (`routes_profile.go:16-21`).
- Watch data: `GET /api/v1/my/watched` (`mediaservers/routes.go:67`) returns `enabled`, `linked`, `movies` and per-show season counts (`mediaservers/watched_mine.go:15-25`). It is not a grouped shows rail. It returns empty when Read watch history is off (`watched_mine.go:30-34`); turning the switch off deletes watch rows (`mediaservers/store_watch.go:30-52`). The owner also sees Kodi plays and local marks, others do not (`watched_mine.go:60-81`).
- Favourites: none for people. `media_favourites` is Jellyfin/Emby sync keyed by `server_id` (`0191_media_favourites.sql:12-22`) and must not be reused. `tmdb_follows` is the pattern for out-of-library titles, but allows `kind = 'show'` only (`0054_tmdb_follows.sql:4-10`).
- Saved settings: `user_views(user_id, name, value JSON)` with a 256-byte cap and a `viewNames` allowlist (`0115_user_views.sql:4-9`, `accounts/store_saved_views.go:19-40`); routes `GET`/`PUT /api/v1/my/views`.
- Delete person: soft delete only, with a manual list of deletes in `removePersonRow` (`accounts/store_delete_person.go:25-70`). A new table must be added there.
- Permissions: `GET /api/v1/users` is `NeedUsers` and `ScopeAdmin` (`accounts/scopes.go:622`, `accounts/scope_routes.go:183`). Discover `/api/v1/people/*` routes mean TMDB people (`discover/people.go:22-30`), and `/people/[id]` is a movie-part screen (`core/parts/table_screens.go:14`).
- Kid limits: `KidGate` wraps only `/titles/{id}` routes (`mediafiles/kid.go:382-390`); `/my/watched` has no age filter. New lists must apply the Kid limit.
- Frontend: no `/profile` route; `/account` redirects to `/settings/account` (`routes/account/+page.ts:4-8`); profile settings group lists Account, Security, Appearance, Home and Explore, My alerts (`lib/core/settings.ts:89-93`). Sidebar section `yours` ("Your stuff") holds Downloads for members, Calendar and Requests (`routes/(frame)/nav.ts:96-106`). Phone tab items are built in `routes/+layout.svelte:361-375`; `TabBar.svelte` only renders the items prop.
- Downloads: the frontend downloads module and Home downloads helper already expose active downloads (`routes/(home)/home-downloads.svelte.ts:12-47`).
- Migrations: `migrations/main` ends at `0291`; feature 8 tables belong in feature 1's `migrations/fork/` series (`specs/context/decisions/shared-decisions.md` section 1).

## Concept claims checked against 1.4.22

| Claim | Verdict |
|---|---|
| `accounts/store_profiles.go`, `accounts/routes_profile.go`, `accounts/avatars.go`, `accounts/store_saved_views.go`, `accounts/store_delete_person.go` exist | right |
| `accounts/store_watch.go` | wrong module, it is `mediaservers/store_watch.go` |
| `accounts/favourites.go` | wrong module, it is `mediaservers/favourites.go` (Jellyfin/Emby only) |
| `0054_tmdb_follows.sql` | right, but its kind check allows shows only |
| `routes/(frame)/TabBar.svelte` gets a Profile tab | wrong file for the tab list, use `routes/+layout.svelte` |
| `GET /api/v1/my/watched` supplies totals | right for counts; no My TV shows rail exists yet |
| `GET /api/v1/users` needs owner or admin | right (`NeedUsers`, `ScopeAdmin`) |
| watch history off deletes rows | right |
| people soft-removed and tables deleted by hand | right |

## Screen plan

Superseded by the full screen table and phase mapping in section 3.3 and the `Proposed build phases` below. All six concept screens are covered: Your profile (Phase 2), Open Favourites (Phase 4), Your shows (Phase 5), Press Edit profile and See it as others do (Phase 6), Open Level and badges (Phase 7, optional).

## 2. Missing schema, routes, permissions and frontend parts (iteration 2)

### 2.1 Decisions settled

- **Visibility storage:** new fork table `profile_settings` owned by `accounts`, not `user_views` (closed allowlist in `accounts/saved_views.go:26-40`, 256-byte compact cap at `saved_views.go:20,57-64`, silent drops at `saved_views.go:82-107`) and not columns on upstream `user_profiles` (repin conflict). Iteration 3 amendment: only `visibility` and `show_favourites`; `show_totals` and `show_shows` were dropped because the concept says other people see only name, picture and favourites, with no totals, activity or scores. `GET /api/v1/my/profile` gains `cover`, `visibility`, `show_favourites` additively; `PUT /api/v1/my/profile-settings` writes them.
- **Other-person path:** `GET /api/v1/users/{id}/profile` and frontend `/profile/[id]`, not `/api/v1/people/{id}/profile` and `/people/[id]`, because `/api/v1/people/{id}` and `/people/[id]` already mean TMDB people (`discover/people.go:22-30`; `core/parts/table_screens.go:14`).
- **Favourites key:** `(user_id, kind, tmdb_id, ref)` with `kind IN ('movie','show')` and `CHECK (tmdb_id <> '' OR ref <> '')`, following feature 1's answer for shows without a TMDB id (`specs/004-f01-watched-history/001-research-watched-history/research/research.md:33-45`). Outside-Library titles are stored by kind + id/ref; no `title_id` column, so match changes need no extra cleanup.

### 2.2 Tables (one fork migration, next free number at build time)

File: `fork/holyarrs/app/backend/internal/core/database/migrations/fork/NNNN_f08_profile.sql` (feature 1 Phase 0 creates `0001_fork_schema.sql`, Phase 1 creates `0002_user_plays.sql`; never reserve a number across specs). Feature 10 also takes the next free number at build time for its own `<next>_f10_*.sql` files (`specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:141,379`). The earlier claim that feature 10's draft was named `0001_f10_public_profiles.sql` was stale and is removed.

```sql
CREATE TABLE favourites (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind       TEXT NOT NULL CHECK (kind IN ('movie','show')),
    tmdb_id    TEXT NOT NULL DEFAULT '',
    ref        TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, kind, tmdb_id, ref),
    CHECK (tmdb_id <> '' OR ref <> '')
);
CREATE INDEX favourites_title ON favourites(kind, tmdb_id, ref);
CREATE INDEX favourites_user ON favourites(user_id, created_at DESC);

CREATE TABLE profile_settings (
    user_id          INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    visibility       TEXT NOT NULL DEFAULT 'nobody' CHECK (visibility IN ('nobody','members')),
    show_favourites  INTEGER NOT NULL DEFAULT 0 CHECK (show_favourites IN (0,1)),
    updated_at       TEXT NOT NULL DEFAULT ''
);

CREATE TABLE user_covers (
    user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    jpeg       BLOB NOT NULL,
    etag       TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

Owners in `tools/structurecheck/allow.go` `tableOwner`: `favourites` -> `mediafiles`; `profile_settings` and `user_covers` -> `accounts`. All three are added to `accounts/store_delete_person.go` `removePersonRow` (`store_delete_person.go:25-71`, already allowlisted at `testdata/sql-outside-store.txt:2`). `mediafiles` owns `favourites` because `TestTableOwnership` forbids new store files naming other owners' tables (`modules_test.go:218-231`), and `mediafiles` owns `titles`, the `titles_tmdb`/`tvdb`/`tvmaze`/`imdb` indexes (`0154_missing_indexes.sql:36-40`), and the Kid helpers (`mediafiles/kid.go:33-45,155-230`). `accounts` is layer 2 and cannot import `mediafiles` layer 3 (`allow.go:13-18`).

Exported readers go in new stores: `accounts/store_profile_settings.go` exports `ProfileSettingsOf(ctx, q, userID)` and `ProfileFactsOf(ctx, q, userID)` (display name, username, avatar URL, role, `max_rating`, state, removed flag); `mediafiles/store_favourites.go` exports `FavouritesOf(ctx, q, userID)` and the CRUD helpers. The profile-view handler in `mediafiles` and feature 10 must call these functions, never query `users`, `user_profiles`, `user_avatars` or `profile_settings` directly (`modules_test.go:218-231`; existing `displayName` and `avatarOf` are unexported at `accounts/store_profiles.go:6` and `accounts/avatars.go:57`).

### 2.3 API routes, permissions, scopes, parts and Kid rules

| Route | File/module | Perm | API scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/my/favourites` | new `mediafiles/routes_favourites.go` | `NeedSignedIn` | `read` via `ReadRoutes` | `Media` | Returned list filtered by `KidMax`: above limit, unknown rating, hidden part omitted; row kept |
| `PUT /api/v1/my/favourites` body `{kind, tmdb_id?, ref?}` | new `mediafiles/routes_favourites.go` | `NeedSignedIn` | `write` (default) | `Media` | Validate kind and id/ref, check Kid rating and hidden part before `INSERT ON CONFLICT DO NOTHING` |
| `DELETE /api/v1/my/favourites` body `{kind, tmdb_id?, ref?}` | new `mediafiles/routes_favourites.go` | `NeedSignedIn` | `write` (default) | `Media` | Own row only; a Kid may always remove their own |
| `GET /api/v1/users/{id}/profile` | new `mediafiles/routes_profile_view.go` | `NeedSignedIn` | `read` via `ReadRoutes` | `Core` | 404 if viewer or target is a Kid; 404 if target removed/disabled; other viewers 404 when visibility is `nobody`; `members` returns only id, name, avatar, cover, and favourites when `show_favourites=1`; self gets `visible` flag for preview. Uses `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf`, `mediafiles.FavouritesOf`, no cross-owner SQL |
| `PUT /api/v1/my/profile-settings` body `{visibility, show_favourites}` | new `accounts/routes_profile_settings.go` | `NeedSignedIn` | `write` (default) | `Core` | Validate enum/boolean; Kid may not set `visibility=members` (400) |
| `GET /api/v1/my/profile` (existing, extended) | `accounts/routes_profile.go` | `NeedSignedIn` | `read` (`scope_routes.go:315`) | `Core` | Own only; adds `cover`, `visibility`, `show_favourites` |
| `PUT`/`DELETE /api/v1/account/cover` | new `accounts/routes_covers.go` | `NeedSelf` | `write` (default) | `Core` | Own only; own body limit via `CoverUploadPath` in `cmd/holyarrs/httpguard.go:25` |
| `GET /api/v1/users/{id}/cover` | new `accounts/routes_covers.go` | `NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Same visibility and Kid rule as `GET /users/{id}/profile`: 404 for a Kid viewer or Kid/removed target, 404 when visibility is `nobody` (do not copy the avatar's open signed-in rule, `avatars.go:41-44`, `store_avatars.go:30-33`) |

Answer shapes:
- `GET /api/v1/my/favourites` -> `{favourites: [{kind, tmdb_id, ref, title_id?, name?, year?, poster?, on_server, created_at}]}`; `on_server` is true when a Library title currently matches the key and `state != 'removed'`; Library fields come from that join, and for non-Library titles the frontend uses the existing metadata detail route (`GET /api/v1/metadata/{kind}/{tmdb_id}`) from the returned key; the list is Kid-filtered and ordered `created_at DESC`.
- `PUT /api/v1/my/favourites` returns the updated favourite state; `DELETE` returns the remaining state; `PUT` and `DELETE` take the same JSON body `{kind, tmdb_id, ref}`.
- `GET /api/v1/users/{id}/profile` -> `{id, name, avatar, cover?, favourites: [...], visible}` for a person allowed to view; a self preview gets `visible: false` when the target is private and sees what another person would see.
- `GET /api/v1/my/profile` gains `cover` (etag/url or null).

New files inside existing packages (avoids editing upstream map files): `accounts/scopes_favourites.go` and `accounts/scopes_profile_view.go` (`init()` adds `RoutePerms` + `ReadRoutes` entries, following `accounts/scopes_change_match.go:6`); `core/parts/table_favourites.go` and `core/parts/table_profile_view.go` (`init()` adds `routeOwners`, following `core/parts/table_my.go` and `table_disk_check.go`); `accounts/routes_profile_settings.go`, `accounts/routes_covers.go`, `accounts/store_profile_settings.go`, `accounts/store_covers.go`, `mediafiles/routes_favourites.go`, `mediafiles/routes_profile_view.go`, `mediafiles/store_favourites.go`. Required upstream edits: `accounts/routes.go` (call the new route methods), `accounts/routes_profile.go` (extend `myProfile` with `cover`, `visibility`, `show_favourites`), `accounts/store_delete_person.go` (three deletes; allowlisted at `testdata/sql-outside-store.txt:2`), `mediafiles/routes.go` (one line calling `h.favouriteRoutes(m)` and `h.profileViewRoutes(m)`), `cmd/holyarrs/httpguard.go:25` (add `accounts.CoverUploadPath` to `ownLimit`, else 1 MiB body cap rejects cover uploads; const lives in `routes_covers.go`), `tools/structurecheck/allow.go` (`tableOwner` entries). Generated updates run from `fork/holyarrs`: `go generate ./app/backend/cmd/holyarrs` (`app/backend/cmd/holyarrs/openapi.json`; `openapi.go:15`), `go test -tags structure ./app/backend/tools/structurecheck -update` (`app/backend/tools/structurecheck/testdata/route-table.txt`; `baseline-migrations.txt` also unchanged because it walks only `main` and `events`, `snapshot_test.go:84-87`), `go run ./app/backend/tools/apidoc` (`docs/dev/api-routes.md`). Test commands from `fork/holyarrs` (`AGENTS.md:40-49`): `go test ./...`, `go vet ./...`, `go test -tags structure ./app/backend/tools/structurecheck`, `npm --prefix app/frontend run build`, `check`, `lint`, `test`, `e2e -- --project=profile` (project added in `playwright.config.ts`), `test:e2e:phone-audit`. Every new route needs a test request in the package that registers it (`CheckRouteHits`, `accounts/main_test.go:13-21`, `cmd/holyarrs/nonet_test.go:33-36`); every new GET needs exactly one `ReadRoutes` or `RouteScopes` entry (`scope_closed_test.go:39-58`).

### 2.4 Frontend parts and upload/UI pieces (revised in iteration 3)

Layer rule: `structure-graph.ts` `LAYER` has `accounts: 2` and `mediafiles: 3`, and a module imports only lower-numbered modules through `index.ts` (`structure.test.ts:97-107`). So a page in `lib/accounts` cannot import the watched or favourites stores in `lib/mediafiles`.

- New routes: `app/frontend/src/routes/profile/+page.svelte` (own page), `routes/profile/favourites/+page.svelte` (Open Favourites), `routes/profile/[id]/+page.svelte` (other person).
- New module `lib/profile` with `index.ts`: `ProfileView.svelte`, `ProfileEdit.svelte`, `ProfileFavourites.svelte`, `ProfileShows.svelte`, `ProfileCover.svelte`, `ProfileLevel.svelte` (optional), `profile-settings.svelte.ts`, `profile-settings.ts`, `profile-download.svelte.ts`, `profile-shows.ts`, tests. Add `profile: 9` to `LAYER` and map `routes/profile` and `routes/profile/[id]` in `routeModule`.
- Favourites store goes in `lib/mediafiles/favourites.svelte.ts` and `favourites.ts`, exported from `lib/mediafiles/index.ts`, next to `watched.svelte.ts` and matching the backend owner. It holds the list keyed by `kind:tmdb_id:ref` and the `toggle` mutator; both `discover` and `profile` (layer 9) import it through `#lib/mediafiles/index.ts`. State uses exported `$state` + mutators + `onSignedOut` reset.
- `AvatarCrop.svelte` stays in `lib/accounts`; add a `ratio`-aware or separate cover crop part in `lib/profile` reusing its drag/zoom/pinch/shrink logic with a 16:9 frame. `ProfileCover.svelte` handles upload/remove and etag refresh.
- Edits: `routeModule` mapping in `app/frontend/src/structure-graph.ts:80-108` (map `^routes/profile\b` to `profile`); `LAYER` additions (`profile: 9`; imports only layers 2-3 and `core`/`ui`, `structure-graph.ts:10-33`); `app/frontend/src/routes/(frame)/nav.ts:96-106` Profile row; `app/frontend/src/routes/+layout.svelte:361-375` Profile tab and Manage/More consistency, `:421-422` and `:706` links to `/profile` (pageAllowed returns true for unknown paths at `:470`, so no extra branch is needed); `app/frontend/playwright.config.ts` add a `profile` project (`testMatch: '**/profile/*.spec.ts'`) because `--project=accounts` only runs `accounts/accounts.spec.ts` (`playwright.config.ts:48`); new `app/tests/profile/profile.spec.ts`; `app/tests/whole-app/phone-audit.spec.ts` add `/profile` to `pages` in Phase 2, `/profile/favourites` in Phase 4, and `/profile/[id]` to `notAudited` only in Phase 6 when that route exists (the audit fails on a missing or stale entry, `phone-audit.spec.ts:73-75`); new messages file `app/frontend/src/lib/core/i18n/messages/en/profile.json` (auto-loaded by `import.meta.glob('./messages/en/*.json')`, `i18n.svelte.ts:121-122`; feature 2's heart strings go in the existing `discover.json`, not here).
- Reuse shared parts only, from `#lib/ui/...`: `PageHeader.svelte`, `Avatar.svelte`, `SettingsCard.svelte`, `SettingsGroup.svelte`, `SettingsTile.svelte`, `SegmentedControl.svelte`, `Field.svelte`, `Button.svelte`, `EmptyState.svelte`, `PosterCard.svelte`, `Shelf.svelte`, `Sheet.svelte`, `SaveBar.svelte`; existing tokens from `app/frontend/src/lib/core/tokens.css` (`--t-*`, `--s-*`, `--r-card`, `--poster-ratio`, `--shelf-gap`). No new token. `AvatarCrop.svelte` stays in `lib/accounts`; the cover crop is a new part in `lib/profile` with a 16:9 frame reusing its drag/zoom/pinch logic.

### 2.5 Contract other features read

- Feature 2 reads the frontend `favourites.svelte.ts` store/toggle from `#lib/mediafiles/index.ts` and calls `GET`/`PUT`/`DELETE /api/v1/my/favourites` (body or query key `{kind, tmdb_id, ref}`); it defines no table and no route. Its research line 89 lists a 4-column `favourites` request without `ref`; the settled key keeps `ref` for shows without a TMDB id, so feature 2 must send `ref`.
- Feature 10 reads `profile_settings` through exported `accounts.ProfileSettingsOf(ctx, q, userID)`, profile facts through `accounts.ProfileFactsOf(ctx, q, userID)`, and favourites through exported `mediafiles.FavouritesOf(ctx, q, userID)` (never direct SQL, because of `TestTableOwnership`), and adds its own `public_profile_parts` in `migrations/fork/` with next free numbers. `profile_settings` stays the same-server switch; `public_profile_parts` (`only_me|this_server|followers|everyone`) is feature 10's public/follower switch. Feature 10's phase lists still name `baseline-migrations.txt` edits; the snapshot test walks only `main` and `events`, so feature 10 should drop that edit.

## 3. Dependencies, smallest useful version and screen data needs (iteration 3)

### 3.1 Feature dependencies

| Direction | Feature | What crosses | When |
|---|---|---|---|
| Needs | Feature 1 | Fork migration series `migrations/fork/` and `fork_schema_migrations` | Before Phase 1 |
| Needs | Feature 1 | `user_plays` for last-watched dates and totals that survive watch history off; bulk per-episode status | Later, not in smallest useful version |
| Needs | Feature 4 | `user_list_people` and `PUT /api/v1/my/lists/{id}/sharing` for the lists shared on the other-person screen | Phase 6, after feature 4 |
| Serves | Feature 2 | `favourites` table and three `/api/v1/my/favourites` routes; frontend store/toggle in `lib/mediafiles` | Phase 3, enables feature 2 Phase 6 |
| Serves | Feature 10 | Read-only `accounts.ProfileSettingsOf` and `mediafiles.FavouritesOf`; `profile_settings` stays the same-server switch, feature 10 owns `public_profile_parts` | Feature 10 Phases 1, 4, 5, 6 |
| Reads (unused in v1) | Feature 7 | Personal ratings are listed as read by feature 8; no feature 8 screen shows a score | Only if a later own-profile screen adds scores |

### 3.2 Smallest useful version

The concept's smallest useful version (`specs/context/holyarrs/concept/feature-08.md:62`) is `/profile` for the signed-in person only, with totals, the current download and My TV shows, and empty states for watch history off and password-only accounts. Phase 2 ships a smaller first cut (no shows row): name, picture, totals, current download and empty states. Phase 5 completes the concept's smallest useful version with My TV shows. No favourites and nothing visible to others until Phase 4 and Phase 6; no levels or badges until optional Phase 7. The tables phase still comes first because features 2 and 10 read the favourites table and profile settings before the profile screen ships.

### 3.3 What each concept screen needs

| Concept screen | Shots | Data and API | New code needed | Phase |
|---|---|---|---|---|
| Your profile | `profile-d.jpg`, `profile-p1.jpg` | `GET /my/profile`; `GET /my/watched` for totals (movies = len(movies), shows = len(shows), episodes = sum of season counts excluding season 0; `enabled=false` vs `linked=false` empty states); `GET /downloads/view` for the current download (already per-person for non-managers, hidden parts removed); favourites below once Phase 4 exists | `/profile` page in `lib/profile`; nav under Your stuff and a phone tab in `+layout.svelte`; empty states | 2 |
| Your shows | `my-shows-d.jpg`, `profile-p2.jpg` | `/my/watched.shows` + Library show views (`seasons[].aired/in_library/not_out_there`, `show.next_air_date`, `status`); reuse `watched.ts` `titleWatched`/`seasonWatched`; no new table | Grouping helper: finished = all aired numbered seasons seen; waiting = all aired seen plus `next_air_date`/`not_out_yet`; in progress = partial. Order by next air date then name until feature 1 plays provide recency | 5 |
| Open Favourites | `p-fav-d.jpg`, `p-fav-p.jpg` | `GET /my/favourites`; Library or metadata poster/name; `on_server` badge on every poster; Kid-filtered list | `/profile/favourites` page; `ProfileFavourites.svelte`; empty state | 4 |
| Open Level and badges | `p-badge-d.jpg`, `p-badge-p.jpg` | Derived only from the same totals; no table and no route | Optional `ProfileLevel.svelte` and pure helper test; leave out if not wanted | 7 (optional) |
| Press Edit profile | `p-edit-d.jpg`, `p-edit-p.jpg` | Existing `PUT /my/profile` name and avatar upload/delete; new cover routes; new `PUT /my/profile-settings` with `visibility` and `show_favourites` | Cover crop (16:9, 1280x720 JPEG, mirroring `makeAvatar`), `ProfileEdit.svelte`, `ProfileCover.svelte`; `Sheet`/`SaveBar` | 6 |
| See it as others do | `p-other-d.jpg`, `p-other-p.jpg` | `GET /api/v1/users/{id}/profile` returns name, id, avatar, cover and favourites only when `visibility=members` and `show_favourites=1`; self preview gets the same answer with `visible`; 404 for Kids and for `nobody`; shared lists from feature 4 | `/profile/[id]` page; `ProfileView` read-only mode; shared-lists block after feature 4 | 6 |

All six concept screens are in scope; Level and badges is optional and can be left out without breaking the rest.

Open choices recorded from the concept text:
- "With Manage moved into Profile" (`feature-08.md:71`): v1 adds a Profile tab beside the existing Manage/More phone tab and keeps the Manage sheet (`+layout.svelte:361-374`); moving Manage into Profile changes the manager tab flow and can follow without data change.
- "One visibility switch per part" (`feature-08.md:75`): lines 44 and 51 allow others to see only name, picture, cover and favourites, never totals, shows, activity or scores; v1 stores only `visibility` (`nobody|members`) and `show_favourites`. No switches exist for parts that are never shown; more parts can be added as columns later if the concept changes.
- "Manage your profile" screen `/profile/favourites` is linked from `/profile` in Phase 4; the Edit and See-it-as-others controls link to Phase 6 screens once available.

## 4. What can break (iteration 4)

### 4.1 Kid accounts and permissions

- `GET /api/v1/my/watched` is not filtered by age rating or hidden parts. `WatchedBy` reads every own linked account, Trakt and Simkl row, and returns the full movie list and per-season show counts (`watched_mine.go:27-34,103-112`). `KidGate` only 404s `/api/v1/titles/{id}` and `/api/v1/albums/{id}` routes plus routes owned by a hidden part; it does not inspect `/api/v1/my/watched` (`kid.go:388-423`). The Library list endpoints do filter by Kid limit and hidden parts: `buildTitleRows` skips `!a.titleAllowed(r,t)` (`cmd/holyarrs/wire_titles.go:209-211`) and brief lists pass the same check (`cmd/holyarrs/titles_brief.go:21-26`). Fix in Phase 2: for a Kid (role `member` with `max_rating != ''`, `users.go:91-116`), fetch `GET /api/v1/titles?kind=movie&brief=1` and `?kind=show&brief=1` (the Kid-filtered sets) and intersect their ids with `/my/watched` ids before counting, or have the feature 1 change that adds own plays to `WatchedBy` apply the Kid view. Add a test with an above-limit show.
- `NeedSignedIn` and `NeedSelf` return true for every signed-in caller, including a Kid and a member with a hidden part (`perms.go:73-87`). The permission gate therefore cannot enforce "Kids cannot view profiles or favourites"; each new handler must check. `accounts.KidMax(r)` gives the viewer's view (max rating for members, hidden parts; empty for owner/admin/plugin, `kid_max.go:14-25`). The other-person route and cover GET must 404 when the viewer is a Kid (`KidMax(r).Max != ""`) or the target is a Kid (`role = 'member' AND max_rating != ''`), and must drop favourites in a part hidden from the viewer. Favourites list/PUT already need the same checks per row. Register new `RoutePerms`/`ReadRoutes`/`routeOwners` entries in new `init()` files (`accounts/scopes_*.go`, `core/parts/table_*.go`), not in the upstream map files; use `accounts.ProfileFactsOf` so the `mediafiles` handler never queries `users` directly.
- Cover privacy break: the existing avatar precedent is `GET /api/v1/users/{id}/avatar` with `NeedSignedIn` and a `ReadRoutes` entry, and `avatarOfActive` checks only `state = 'active'` (`avatars.go:41-44`, `store_avatars.go:30-33`, `scopes.go:194`, `scope_routes.go:327`). Copying that for covers would serve every signed-in person's cover even when `visibility = 'nobody'` and to a Kid. Cover GET must apply the same visibility and Kid rule as the profile route, or the cover stays private until the profile is visible; test a private person's cover as another member and as a Kid. Cover upload also needs its route path in `cmd/holyarrs/httpguard.go:25` (`ownLimit`), else the app-wide 1 MiB body cap at `httpguard.go:18-19` rejects photos before the handler.

### 4.2 Switched-off watch history

- Turning off Read watch history deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` in the same step (`store_watch.go:30-52`). `WatchedBy` returns empty lists/maps and `enabled=false` when the switch is off (`watched_mine.go:30-34`). Feature 1 will add `user_plays` and change `/my/watched` so own plays survive the off switch (`004-f01-watched-history/research` finding "own plays count when watch history is off"). The concept says the opposite empties the page (`feature-08.md:80`). Until feature 1 Phase 3 lands, a Phase 2 screen on existing `/my/watched` shows the empty state even for a person with own plays; after it lands, totals and My TV shows must read the merged answer. Keep the precedence rule and the Phase 2 test for both states; do not treat `enabled=false` as "no data" once feature 1's merge exists.

### 4.3 Deleted people and soft-removed titles

- Deleting a person is a soft delete: `removePersonRow` runs a hand-written list of `DELETE` statements and then sets `state='disabled'`, `removed_at` and clears perms; the users row stays (`store_delete_person.go:22-71`). The `ON DELETE CASCADE` keys on `favourites`, `profile_settings` and `user_covers` therefore never fire. Add `DELETE FROM favourites WHERE user_id = ?`, `DELETE FROM profile_settings WHERE user_id = ?` and `DELETE FROM user_covers WHERE user_id = ?` to `removePersonRow` in Phase 1; `store_delete_person.go` is already allowlisted to run SQL outside its store (`testdata/sql-outside-store.txt:2`). Add a delete test that these three tables are empty while the users row remains.
- New routes must treat a removed or disabled person as missing: `GET /users/{id}/profile` and `GET /users/{id}/cover` should 404 when `removed_at != ''` or `state != 'active'`; the avatar route's `state = 'active'` join is the precedence (`store_avatars.go:30-33`). Existing user lists also filter `removed_at = ''` (`store_users.go:127`). A removed person's profile settings and covers are gone after the delete list above, so the 404 is both semantics and safety.
- A deleted title is soft-removed too: `library/delete.go:276` sets `titles.state = 'removed'` and keeps the row. Existing Library queries treat `state != 'removed'` as on the server (`kid.go:40-44`). `favourites` stores only `kind`, `tmdb_id`, `ref` with no title id, so a hearted title survives deletion as an outside-Library favourite; `on_server` and any title join must filter `state != 'removed'`. If the title is added again with the same key, the heart matches again. Add a test: favourite a title, delete it from the Library, list still returns it with `on_server=false` and metadata name/poster, no dangling Library join; re-add and `on_server=true`.

### 4.4 Episode order

- Shows with a chosen TMDB episode order store `alt_season`/`alt_episode` on items; show views renumber seasons by that order (`groupSeasons`, `episode_order.go:17-62`; `show_info.go:171-184,246-252`). Watch rows keep the media server's own season and episode (`watch_state.season/episode`, `0112_watch_state.sql:6-18`; `eachWatchedBy` reads them unchanged, `store_watch.go:323-335`). `/my/watched` counts by that season number (`watched_mine.go:108-111`), and the existing frontend watched helper indexes `mine[s.number]` against the show view's seasons (`watched.ts:28-40`). For a show with an alternate episode order, watched counts can land on the wrong season: a fully watched show can read as partly watched or as having unseen aired seasons, so the My TV shows groups (finished/waiting/in progress) are wrong. Phase 5 must handle this explicitly: either map watched counts through the same episode order before comparing seasons, or mark shows with a non-default `episode_order` as "watched" from a total-episode comparison instead of season-by-season grouping, and test one alternate-order show.

### 4.5 Large libraries

- `/api/v1/my/watched` returns the whole person's map in one response: a movie id array and a show-id to season-count map, with no paging (`watched_mine.go:27-34,103-113`). The frontend keeps it for the whole session (`watched.svelte.ts:12-19`). Totals are cheap to compute from the map, but read cost grows with every watch row of every linked account plus Trakt/Simkl, and the response is sent on every sign-in. This is acceptable for the first version; note the cost and do not add a second full list fetch for totals.
- Show grouping is the expensive part. The brief list used by posters (`GET /api/v1/titles?brief=1&ids=...`) carries no show seasons, next air date or status (`titles_brief.go:11-25`); `ids` is refused unless `brief=1` (`cmd/holyarrs/titles_brief.go:36-48`) and capped at 500 ids (`:29-31`). Full show detail is available only through the full list / grid list, which builds every show's seasons and status (`titles_brief.go:11-15`, `wire_titles.go:126-136,179-190`, `titles_grid.go:102-121`), or through `GET /api/v1/titles/{id}` one show at a time (`discover/title_routes.go:59`). On a large library, Phase 5's "reuse Library show views" therefore either downloads and stitches every show in the Library (`/api/v1/titles?kind=show&grid=1`) or makes one request per watched show. For v1, use the single filtered `kind=show&grid=1` request and subset to watched show ids client-side; if that list is too big, add a small batch-by-ids show summary (extend `brief=1&ids` with a show block, an upstream edit) rather than per-show requests. Phase 5's acceptance check should include a library with many unwatched shows.

### 4.6 Moving the fork to a newer HolyArrs release

- Upstream changed nine main migrations between 1.4.12 and 1.4.22 (`shared-decisions.md:7`), which is why the fork series exists. The fork migration avoids main numbering churn, but the wiring and snapshot files we edit still conflict on a rebase: `accounts/routes.go`, `accounts/routes_profile.go`, `accounts/store_delete_person.go`, `mediafiles/routes.go`, `cmd/holyarrs/httpguard.go`, `tools/structurecheck/allow.go`, frontend `routes/(frame)/nav.ts`, `routes/+layout.svelte`, `src/structure-graph.ts`, `src/lib/mediafiles/index.ts`, `playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`, plus generated `openapi.json`, `tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`. The scopes, read-route and route-owner maps are extended from new `init()` files (`accounts/scopes_favourites.go`, `accounts/scopes_profile_view.go`, `core/parts/table_favourites.go`, `core/parts/table_profile_view.go`), following `scopes_change_match.go:6` and `core/parts/table_my.go`, so `accounts/scopes.go`, `accounts/scope_routes.go` and `core/parts/table.go` are not edited. `AGENTS.md:18-19,25,35-37` and `shared-decisions.md:35-37` state the route snapshot/OpenAPI drift tests and the new-files-over-edits rule. Keep every table, route and store in new files; limit upstream edits to one-line registrations, the delete rows, the body-limit row and field additions, and list them per commit.
- Earlier-claim correction: adding `migrations/fork/NNNN_f08_profile.sql` does not change `baseline-migrations.txt`. `TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events` (`snapshot_test.go:84-87`), so the migration baseline update listed in iteration 2 and Phase 1 is wrong; the route table, OpenAPI and API routes doc still change when routes are added. Feature 10's phase lists still name `baseline-migrations.txt`; flag for feature 10.

## 5. Round 5 verification and corrections

Re-opened the cited files on 1.4.22. Corrections that change the plan or the record:

- **Cover GET rule:** section 2.3's row had said "same signed-in access as existing avatar" while section 4.1 forbids it. Verified: `GET /api/v1/users/{id}/avatar` is `NeedSignedIn` with no Kid or visibility check (`avatars.go:41-44`, `store_avatars.go:30-33`, `scopes.go:194`, `scope_routes.go:327`), so cover GET uses the profile visibility + Kid rule. Row corrected.
- **Cover upload body limit:** `cmd/holyarrs/httpguard.go:18-28` caps request bodies at 1 MiB and exempts only `accounts.AvatarUploadPath` (line 25). Add `accounts.CoverUploadPath` (new const in `accounts/routes_covers.go`) to that list and to `cmd/holyarrs/httpguard_test.go`; without it a cover photo is refused 413 before the handler runs.
- **New-file registrations instead of upstream map edits:** `accounts` already lets new files add entries in `init()` (`accounts/scopes_change_match.go:6`, `scope_routes.go:279,336`) and `core/parts` does the same for `routeOwners` (`table_my.go`, `table_disk_check.go`). Put feature 8's entries in new files `accounts/scopes_favourites.go`, `accounts/scopes_profile_view.go`, `core/parts/table_favourites.go`, `core/parts/table_profile_view.go`; do not edit `accounts/scopes.go`, `accounts/scope_routes.go` or `core/parts/table.go`.
- **Route test gates:** every new route must be hit by at least one test request in the package that registers it (`CheckRouteHits`, `accounts/main_test.go:13-21`, `cmd/holyarrs/nonet_test.go:33-36`, `webserver/routehits.go:73-90`). Every new GET must be listed in exactly one of `ReadRoutes` or `RouteScopes`, else `TestEveryGETHasAnExplicitScope` fails (`scope_closed_test.go:39-58`). Add both to phase acceptance checks.
- **Cross-module target facts:** `mediafiles` is layer 3 and may import `accounts` layer 2 (`allow.go:13-18`), but must not name `users`, `user_profiles`, `user_avatars` or `profile_settings` in SQL (`modules_test.go:218-231`), and `accounts`' `displayName` and `avatarOf` are unexported (`store_profiles.go:6`, `avatars.go:57`). Add exported `accounts.ProfileSettingsOf(ctx, q, id)` and `accounts.ProfileFactsOf(ctx, q, id)` in `accounts/store_profile_settings.go`; the profile-view handler and feature 10 call them.
- **Frontend paths and test project:** messages live at `app/frontend/src/lib/core/i18n/messages/en/<module>.json` and are auto-merged by `import.meta.glob('./messages/en/*.json')` (`i18n.svelte.ts:121-122`); the new file is `app/frontend/src/lib/core/i18n/messages/en/profile.json`. A new `app/tests/profile/profile.spec.ts` does not run under `--project=accounts`, whose `testMatch` is only `**/accounts/accounts.spec.ts` (`playwright.config.ts:48`); add a `profile` project to `playwright.config.ts`. `npm run e2e` expects `npm run build` first (`playwright.config.ts:7-8`). Phone audit enumerates every page: add `/profile` to `pages` in Phase 2, `/profile/favourites` in Phase 4, and `/profile/[id]` to `notAudited` only in Phase 6 when the route exists, or the stale-entry check fails (`phone-audit.spec.ts:73-75`).
- **Commands and snapshots (from `fork/holyarrs`):** `openapi.json` is refreshed by `go generate ./app/backend/cmd/holyarrs` (`openapi.go:15` runs `go test -run TestOpenAPIGenerated -update .`); `go test -tags structure ./app/backend/tools/structurecheck -update` refreshes `app/backend/tools/structurecheck/testdata/route-table.txt`; `go run ./app/backend/tools/apidoc` rewrites `docs/dev/api-routes.md`. `baseline-migrations.txt` covers only `main` and `events` (`snapshot_test.go:84-87`) and `migrations/main` ends at `0291_iptorrents_cookie_site.sql`, confirmed. Phase 1 does not need `-update` because no route lands there.
- **Feature 10 migration claim was stale:** current feature 10 research uses `<next>_f10_profiles.sql` and sibling `<next>_f10_*.sql` files with the next free number (`013-f10.../research.md:141,379`); the old `0001_f10_public_profiles.sql` claim is removed. Feature 10's phase lists still name `baseline-migrations.txt` as an edit (`:379,406,424,433`), which conflicts with `snapshot_test.go:84-87`; flag for feature 10.
- **Smallest useful version wording:** `feature-08.md:62` includes My TV shows in its smallest useful version; Phase 2 is a smaller first cut and Phase 5 completes that version.
- **Feature 2 request:** its research line 89 lists `favourites (user_id, kind, tmdb_id, created_at)` without `ref`; feature 8's settled key keeps `ref` for shows without a TMDB id (`shared-decisions.md:32`; feature 1 research line 43).
- **Open choices:** concept line 71 asks to move Manage into Profile; v1 adds Profile beside the existing Manage/More tab and keeps the Manage sheet (`+layout.svelte:361-374`). Concept line 75 says one visibility switch per part; lines 44 and 51 forbid showing totals, shows, activity or scores to others, so v1 stores only `visibility` and `show_favourites` and has no switches for the hidden parts.

Re-opened and still true: `migrations/main` tail at `0291`; the fork-series rule (`shared-decisions.md:5-14`); `MyWatched` fields and the watch-history-off early return (`watched_mine.go:15-34`); the unexported profile and avatar readers; the `AvatarCrop.svelte` square crop used only by `SigninLoginForm.svelte:7,113`; the shared UI parts exist at `app/frontend/src/lib/ui/` (`PageHeader`, `EmptyState`, `PosterCard`, `Shelf`, `SettingsCard`, `SettingsGroup`, `SettingsTile`, `SegmentedControl`, `Sheet`, `SaveBar`, `Button`, `Field`, `Avatar`); settings groups list Account, Security, Appearance, Home and Explore, My alerts (`settings.ts:89-93`); no `/profile` route exists today (`/account` redirects to `/settings/account`, `routes/account/+page.ts:4-8`).

## Proposed build phases

Paths are relative to `fork/holyarrs/`; commands run from `fork/holyarrs/`. Each phase can be built, tested and committed alone, in this order. Phase 0 is owned by feature 1 and is not built by feature 8. Concept screens map as: Your profile -> Phase 2 (favourites link Phase 4), Your shows -> Phase 5, Open Favourites -> Phase 4, Open Level and badges -> Phase 7 (optional), Press Edit profile -> Phase 6, See it as others do -> Phase 6 (shared lists after feature 4). Full screen table in section 3.3.

### Phase 0: Fork migration series (owned by feature 1, prerequisite)

- Goal: run `migrations/fork/` on `holyarrs.db` with `fork_schema_migrations`, after the main migrations.
- Files: feature 1's `app/backend/internal/core/database/forkmigrate.go`, `app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql`, `app/backend/internal/core/database/store.go` (open hook), tests.
- Data and API: `fork_schema_migrations(version, name, applied_at)`; no HTTP change.
- Tests: `go test ./app/backend/internal/core/database/...`; `go test -tags structure ./app/backend/tools/structurecheck`.
- Depends on: nothing. Feature 8 does not build this.
- Newer-release breakage: database open order in `app/backend/internal/core/database/store.go`.

### Phase 1: Profile tables and cleanup

- Goal: add fork migration `NNNN_f08_profile.sql` with `favourites`, `profile_settings` and `user_covers`; owners, delete-person cleanup and exported Go readers for feature 10.
- Files: new `app/backend/internal/core/database/migrations/fork/NNNN_f08_profile.sql` (next free number; DDL in section 2.2); `app/backend/tools/structurecheck/allow.go` (`tableOwner` entries); `app/backend/internal/accounts/store_delete_person.go` (three deletes); new `app/backend/internal/accounts/store_profile_settings.go` (`ProfileSettingsOf`, `ProfileFactsOf`, writes), `app/backend/internal/accounts/store_covers.go`, `app/backend/internal/mediafiles/store_favourites.go` (`FavouritesOf` and CRUD helpers); tests in those packages.
- Data and API: exact DDL in section 2.2; no HTTP route yet. `ProfileSettingsOf` returns defaults `visibility='nobody'`, `show_favourites=false` when no row exists; `ProfileFactsOf` returns display name, username, avatar URL, role, `max_rating`, state and removed flag.
- Tests: `go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/...`; `go test -tags structure ./app/backend/tools/structurecheck` (no `-update`; route table unchanged); acceptance: person-delete cleanup deletes `favourites`, `profile_settings`, `user_covers`; `TestTableOwnership` and `TestSQLOnlyInStore` pass; default-private settings; soft-removed title stays matchable as a key; reader functions have unit tests.
- Depends on: Phase 0.
- Newer-release breakage: `tools/structurecheck/allow.go`, `accounts/store_delete_person.go` delete list. No fork migration baseline snapshot exists (`snapshot_test.go:84-87`).

### Phase 2: Own profile first cut

- Goal: `/profile` for the signed-in person with name, picture, totals, current download and the two empty states; no favourites, shows rail, other-person view or badges yet.
- Files: new `app/frontend/src/routes/profile/+page.svelte`; new `app/frontend/src/lib/profile/index.ts`, `ProfileView.svelte`, `profile-download.svelte.ts` and unit test; edits `app/frontend/src/structure-graph.ts` (`profile: 9`, route regex), `app/frontend/src/routes/(frame)/nav.ts:96-106`, `app/frontend/src/routes/+layout.svelte:361-375,421-422,706`, `app/frontend/playwright.config.ts` (add `profile` project), `app/tests/whole-app/phone-audit.spec.ts` (add `/profile` to `pages`); new `app/frontend/src/lib/core/i18n/messages/en/profile.json`; new `app/tests/profile/profile.spec.ts`.
- Data and API: existing `GET /api/v1/my/profile`, `GET /api/v1/my/watched`, `GET /api/v1/downloads/view`; no new table, no backend change. Totals: movies = `movies.length`; shows = `shows` keys; episodes = sum of season counts excluding season 0. Empty states: `enabled=false` (watch history off) vs `linked=false` (password-only); after feature 1 Phase 3, own plays survive `enabled=false`, so show the empty state only when `enabled=false` and no own plays exist. Kid totals: fetch `GET /api/v1/titles?kind=movie&brief=1` and `?kind=show&brief=1` (Kid-filtered, `wire_titles.go:209-211`, `titles_brief.go:21-26`) and count only watched ids present in those lists. No `brief=1&ids` for seasons.
- Tests: `npm --prefix app/frontend run build`; `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profile`; `npm --prefix app/frontend run test:e2e:phone-audit`; acceptance e2e cases: profile shows totals and download; watch-history-off empty state; password-only empty state; Kid totals with an above-limit title; phone audit covers `/profile`.
- Depends on: Phase 1 (tables ready for other features); feature 1 Phase 3 for own plays with watch history off.
- Newer-release breakage: `nav.ts`, `+layout.svelte` tab list, `structure-graph.ts` `LAYER`/route regex, `playwright.config.ts`, phone-audit page list, message glob, `watched.ts` shape (`watched_mine.go`), `/my/watched` response.

### Phase 3: Favourites API and store (enables feature 2)

- Goal: signed-in person can list, add and remove favourites for Library and non-Library movies and shows with Kid filtering; feature 2 gets its routes and store.
- Files: new `app/backend/internal/mediafiles/routes_favourites.go`, `app/backend/internal/mediafiles/favourites.go` (types/validation/answer shapes); extend `app/backend/internal/mediafiles/store_favourites.go` writes if not in Phase 1; new `app/backend/internal/accounts/scopes_favourites.go` (init: `RoutePerms`, `ReadRoutes`); new `app/backend/internal/core/parts/table_favourites.go` (init: `routeOwners`); edit `app/backend/internal/mediafiles/routes.go` (one line calling `h.favouriteRoutes(m)`); frontend new `app/frontend/src/lib/mediafiles/favourites.svelte.ts`, `favourites.ts`, unit tests; edit `app/frontend/src/lib/mediafiles/index.ts`; generated `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`.
- Data and API: `GET /api/v1/my/favourites`, `PUT /api/v1/my/favourites`, `DELETE /api/v1/my/favourites` (sections 2.3 and 2.5). `GET` returns `{favourites:[{kind,tmdb_id,ref,title_id?,name?,year?,poster?,on_server,created_at}]}` ordered `created_at DESC`; `PUT` and `DELETE` take `{kind, tmdb_id, ref}` and return state. `on_server` and title joins filter `titles.state != 'removed'`; a soft-removed title remains as an outside-Library favourite. `NeedSignedIn` passes Kids, so handlers check `KidMax`: list omits above-limit/unknown-rated titles and hidden-part rows (row kept); PUT refuses Kid-hidden titles with 404; DELETE allows a Kid to remove their own row. `PUT` is idempotent (`INSERT ... ON CONFLICT DO NOTHING`).
- Tests: `go test ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs`; acceptance: `TestOpenAPIGenerated`, `TestOpenAPIServed`, `TestEveryGETHasAnExplicitScope`, `TestTableOwnership`, `CheckRouteHits` for all three routes, `go test -tags structure ./app/backend/tools/structurecheck`; frontend `npm --prefix app/frontend run check`, `test`; unit/e2e coverage for listed Kid filtering, hidden part, outside-Library title, soft-removed title (`on_server=false` then re-add `true`), idempotent PUT/DELETE, and `GET` route scope read vs write routes.
- Depends on: Phase 1; feature 2 consumes the store/routes in its Phase 6.
- Newer-release breakage: `app/backend/internal/mediafiles/routes.go` registration, `app/backend/cmd/holyarrs/openapi.json`, route-table snapshot, `docs/dev/api-routes.md`; new scope/part files are additive; `app/frontend/src/lib/mediafiles/index.ts` exports.

### Phase 4: Open Favourites screen

- Goal: `/profile/favourites` lists every hearted show and movie with name, poster and an on-server badge, Kid-filtered, with an empty state; link from `/profile`.
- Files: new `app/frontend/src/routes/profile/favourites/+page.svelte`; new `app/frontend/src/lib/profile/ProfileFavourites.svelte`, helper test; edit `app/frontend/src/routes/profile/+page.svelte` (link); edit `app/frontend/src/lib/core/i18n/messages/en/profile.json`; edit `app/frontend/src/structure-graph.ts` if the route regex needs the nested path; edit `app/tests/whole-app/phone-audit.spec.ts` (add `/profile/favourites` to `pages`); extend `app/tests/profile/profile.spec.ts` or add `favourites.spec.ts`; reuse `#lib/ui/PosterCard.svelte`, `Shelf.svelte`, `EmptyState.svelte`.
- Data and API: `GET /api/v1/my/favourites`; Library fields from the response, metadata details for non-Library titles via existing `GET /api/v1/metadata/{kind}/{tmdb_id}`; no new table and no new route.
- Tests: `npm --prefix app/frontend run build`; `check`; `lint`; `test`; `e2e -- --project=profile`; `test:e2e:phone-audit`; `go test ./app/backend/internal/mediafiles/...`; acceptance: empty state, poster badge `on_server` on every card, Kid-filtered list hides above-limit favourites, deleted-title favourite still shows with badge off, phone layout passes audit.
- Depends on: Phase 3; Phase 2 for the page shell and `/profile` link.
- Newer-release breakage: `structure-graph.ts` route map, `messages/en/profile.json`, `#lib/ui/PosterCard`/`Shelf` props, phone-audit list.

### Phase 5: My TV shows grouping

- Goal: group the person's watched shows into in progress, waiting and finished on desktop and as the phone row below the profile, with no new tracking table; completes the concept's smallest useful version.
- Files: new `app/frontend/src/lib/profile/ProfileShows.svelte`, `profile-shows.ts`, tests; edit `app/frontend/src/routes/profile/+page.svelte`; edit `app/frontend/src/lib/core/i18n/messages/en/profile.json`; extend `app/tests/profile/profile.spec.ts`.
- Data and API: existing `/api/v1/my/watched` and one filtered Library show list `GET /api/v1/titles?kind=show&grid=1` (`cmd/holyarrs/wire_titles.go:126-136,179-190`, `cmd/holyarrs/titles_grid.go:102-121`), subset client-side to watched show ids; Kid-filtered by the same list; no new table and no per-show `GET /api/v1/titles/{id}` requests; do not use `brief=1&ids` for seasons because it has no show block (`mediafiles/titles_brief.go:11-25`). For alternate episode order, map watched counts through the show's chosen `episode_order`/`alt_season` (`shows/episode_order.go:17-62`, `shows/show_info.go:171-184`) or use total-episode comparison for those shows.
- Tests: `npm --prefix app/frontend run check`; `lint`; `test`; `e2e -- --project=profile`; `test:e2e:phone-audit`; `go test ./app/backend/internal/shows/... ./app/backend/internal/mediafiles/...`; acceptance unit tests for one alternate-episode-order show and a library with many unwatched shows; one grid request captured in the e2e/network assertion.
- Depends on: Phase 2; feature 1 Phase 3 for own plays/recency; Phase 3 only if favourites sit above the shows row.
- Newer-release breakage: `mediafiles/watched.ts` shape, show view season fields (`shows/show_info.go`, `shows/episode_order.go`), grid show shape (`cmd/holyarrs/titles_grid.go`), `messages/en/profile.json`.

### Phase 6: Edit profile, cover, visibility and other-person view

- Goal: edit name, picture, cover and the favourites visibility switches; upload/remove a 16:9 cover; show another person only name, picture, cover and allowed favourites; block Kids; add shared lists once feature 4 exists.
- Files: new `app/backend/internal/accounts/routes_profile_settings.go`, `app/backend/internal/accounts/routes_covers.go` (`CoverUploadPath`, upload/delete/get handlers), `app/backend/internal/mediafiles/routes_profile_view.go`, `app/backend/internal/accounts/scopes_profile_view.go` (init: perms/scopes), `app/backend/internal/core/parts/table_profile_view.go` (init: routeOwners); edit `app/backend/internal/accounts/routes.go` (call new methods), `app/backend/internal/accounts/routes_profile.go` (extend `myProfile` with `cover`, `visibility`, `show_favourites`), `app/backend/internal/mediafiles/routes.go` (call `h.profileViewRoutes(m)`), `app/backend/cmd/holyarrs/httpguard.go:25` (add `accounts.CoverUploadPath` to `ownLimit`; test in `httpguard_test.go`); frontend new `app/frontend/src/lib/profile/ProfileEdit.svelte`, `ProfileCover.svelte`, `ProfileCrop.svelte`, `profile-settings.svelte.ts`, `profile-settings.ts`; new `app/frontend/src/routes/profile/[id]/+page.svelte`; edits `app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profile.json`, `app/frontend/src/structure-graph.ts`, `app/tests/whole-app/phone-audit.spec.ts` (add `/profile/[id]` to `notAudited`), `app/tests/profile/profile.spec.ts` or new `edit.spec.ts`; generated API files.
- Data and API: `profile_settings` (`visibility`, `show_favourites`) and `user_covers` (1280x720 JPEG, 16:9 crop; `PUT/DELETE /api/v1/account/cover`, `GET /api/v1/users/{id}/cover`); `PUT /api/v1/my/profile-settings`; `GET /api/v1/users/{id}/profile` returns only id, name, avatar, cover and favourites when allowed; self preview returns `visible` false when private and shows what another person would see. Handler checks: 404 when viewer or target is a Kid (`KidMax(r).Max != ""`, `accounts/kid_max.go:14-25`; target `role='member' AND max_rating!=''`, `users.go:91-116`), target removed/disabled (`store_users.go:127`, `store_avatars.go:30-33`), or visibility `nobody`; drop favourites in viewer-hidden parts. Cover GET uses the same visibility/Kid rule, never the avatar's open signed-in rule (`avatars.go:41-44`); uploads are accepted up to the avatar-sized limit via `httpguard.go:25`.
- Tests: `go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/... ./app/backend/cmd/holyarrs`; `go test -tags structure ./app/backend/tools/structurecheck`; `npm --prefix app/frontend run build`; `check`; `lint`; `test`; `e2e -- --project=profile`; `test:e2e:phone-audit`; acceptance: Kid viewer gets 404 on profile and cover; Kid target gets 404; private profile/cover get 404 for member and Kid; self preview works; removed/disabled person 404; cover upload >1 MiB accepted and crop is 1280x720; settings enum validation and Kid cannot set `visibility=members`; route-hit and GET-scope tests pass; shared lists block absent until feature 4.
- Depends on: Phases 1-3; feature 4's `user_list_people`/sharing for the shared-lists block; feature 10 reads `ProfileSettingsOf`, `ProfileFactsOf` and `FavouritesOf`.
- Newer-release breakage: `accounts/routes.go`, `accounts/routes_profile.go`, `mediafiles/routes.go`, `cmd/holyarrs/httpguard.go`, avatar/profile route shapes (`avatars.go`, `store_profiles.go`), route table, OpenAPI, `docs/dev/api-routes.md`, phone-audit list, message keys, `structure-graph.ts`.

### Phase 7: Level and badges (optional)

- Goal: derive level and badges from watch counts, or leave the screen out; no table and no route.
- Files: optional new `app/frontend/src/lib/profile/ProfileLevel.svelte` and pure helper test; edits `app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profile.json`; e2e test if shown.
- Data and API: none new; same totals as Phase 2; derived rules tested without a backend call.
- Tests: `npm --prefix app/frontend run check`; `lint`; `test`; `e2e -- --project=profile` if shown; `go test ./app/backend/...`.
- Depends on: Phase 2; can be skipped without breaking any other phase.
- Newer-release breakage: `messages/en/profile.json`, profile page components, totals shape from `/my/watched`.

## Corrections after review

- The cover upload, `user_covers`, the cover routes and the crop are wrong: the cover is the backdrop of a favourite, kept in `profile_settings` (shared decision 53).
- `visibility` plus `show_favourites` is wrong: there are five switches, favourites and shared lists on by default (shared decision 54).
- "Level and badges derived only from totals, on `/profile`" is wrong: it is a page of its own and includes score, rewatch, finished show and list badges.
- Totals and My TV shows from `GET /api/v1/my/watched` are wrong: that index is empty with watch history off (`lib/mediafiles/watched.ts:21`), so new reads use the reader of everything watched (shared decision 45).
- "v1 adds a Profile tab beside Manage" is wrong: the phone tab bar changes once, in `011/manage-into-profile`, and new pages stand in the menu sheet until then (shared decision 68).
- The specs stand on HolyArrs 1.4.26, whose newest main migration is 0338 (shared decision 130). Every release, migration number and line cited here is older, so a builder opens the cited line again before relying on it.
