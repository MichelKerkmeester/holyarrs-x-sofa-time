# Iteration 1: What exists today for Personal profile in HolyArrs 1.4.22

## Focus
Checked every file and claim that `specs/context/holyarrs/concept/feature-08.md` names against the 1.4.22 source in `fork/holyarrs`, plus the docs named in the dispatch (`AGENTS.md`, `docs/dev/architecture.md`, `docs/dev/modules.md`) and the groundwork research files under `specs/001-holyarrs-code-skill/.../lineages/*/research.md` and `specs/002-holyarrs-design-system/.../lineages/holyarrs-inventory/research.md`. This answers key question 1 and sets the ground for the table and API design in later rounds.

## Actions Taken
1. Read state: `deep-research-config.json`, `deep-research-state.jsonl` (only config and `iteration_start` rows exist), `deep-research-strategy.md`, `findings-registry.json`. Config: 5 iterations, `progressiveSynthesis: true`, `maxToolCallsPerIteration: 60`, session `hl-011-20261229T183138`, lineage mode `new`.
2. Read `specs/context/decisions/shared-decisions.md` and `specs/context/holyarrs/concept/feature-08.md`.
3. Read `fork/holyarrs/docs/dev/architecture.md` (131 lines) and `docs/dev/modules.md` (140 lines) whole.
4. Read groundwork research: backend rules (`lineages/backend/research.md:41-126`), frontend rules (`lineages/frontend/research.md:13-80`), and the proposed skill recipe list (backend research lines 100-112).
5. Opened in 1.4.22: `accounts/store_profiles.go`, `accounts/routes_profile.go`, `accounts/avatars.go`, `accounts/store_saved_views.go`, `accounts/store_delete_person.go`, `accounts/scopes.go` select lines, `accounts/scope_routes.go` select lines, `mediaservers/favourites.go`, `mediaservers/store_favourites.go`, `mediaservers/watched_mine.go`, `mediaservers/store_watch.go`, `mediaservers/routes.go`, `discover/people.go`, `mediafiles/kid.go`, `core/parts/table.go`, `core/parts/table_screens.go`, migrations `0054`, `0060`, `0066`, `0098`, `0115`, `0166`, `0191`, `0206`, `migrate.go`, frontend `routes/+layout.svelte`, `routes/(frame)/TabBar.svelte`, `routes/(frame)/nav.ts`, `routes/settings/account/+page.svelte`, `routes/account/+page.ts`, `routes/(home)/home-downloads.svelte.ts`, `lib/accounts/profile.svelte.ts`, `lib/accounts/index.ts`, `lib/accounts/Account.svelte`, `lib/core/settings.ts`.

## Findings
1. **Concept file paths are mostly right, two are in the wrong module.** `store_profiles.go` and `routes_profile.go` are in `accounts`, as named. But `store_watch.go` and `favourites.go` live in `mediaservers`, not `accounts`: `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-52]` and `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/favourites.go:18-22]`. There is no `accounts/store_watch.go` and no `accounts/favourites.go`.
2. **Profile columns today are display name, language, start page and theme. No picture column, no cover, no visibility.** `user_profiles(user_id PK, display_name)` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:3-6]`, `language` added `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0098_user_language.sql:1-2]`, `opens_on` limited to `home|explore|popular|library` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0166_user_opens_on.sql:1-2]`, `theme` added `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0206_themes.sql:1-2]`. Pictures are a separate `user_avatars(user_id PK, jpeg, etag, updated_at)` table `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:3-8]`.
3. **My profile API is display name, language pick and start page only.** `GET`/`PUT /api/v1/my/profile`, `PUT /api/v1/my/language`, `PUT /api/v1/my/opens-on` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:41-46]`; the answer type has `display_name`, `username`, `language`, `opens_on` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:16-21]`. The avatar is not in this answer; the frontend gets it through the session (`session.s.avatar`) and uploads through `/account/avatar` `[SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/Account.svelte:309-345]`.
4. **Avatars are 256 px square JPEGs and the read route is signed-in only.** Upload/delete on `/api/v1/account/avatar`, read on `GET /api/v1/users/{id}/avatar` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:28-44]` with `NeedSignedIn` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:194]`. The concept's "readable by anyone signed in" is right.
5. **`GET /api/v1/my/watched` exists and is the only per-person watch endpoint.** Registered in `mediaservers` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67]`, handler `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:182-190]`. It returns `enabled`, `linked`, `movies` (title ids) and `shows` (title id -> season -> count) `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25]`. It is a count feed behind the Library watched marks, not a rail `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:12-14]`; the frontend reads it into `watchedIndex` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:17]`. A "My TV shows" rail with in progress / waiting / finished groups does not exist yet.
6. **The concept's watch-history rules hold.** With Read watch history off, `WatchedBy` returns `Enabled: false` with empty maps `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34]`, and turning the switch off deletes every row of `watch_state`, `trakt_watch_state` and `simkl_watch_state` in the same write `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:30-52]`. A person with only a password has no linked accounts, so `Linked` stays false `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:39-39]`. The owner also gets Kodi plays and local marks; other people do not `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:60-81]`.
7. **No personal favourites exist. `media_favourites` is Jellyfin/Emby sync and must not be reused.** It is keyed by `(user_id, server_id, title_id)` and stores server item state `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:9-22]`, written by the media-server favourite pass `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_favourites.go:18-31]`; the comment says it covers requested titles that arrived on Jellyfin or Emby `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/favourites.go:18-22]`. `tmdb_follows` is the pattern for a title kept by TMDB id out of the Library, but its `kind` check allows only `'show'` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:4-10]`, so the favourites table needs `kind IN ('show','movie')` and follows feature 1's rule for shows without a TMDB id.
8. **Soft delete means a new table must be added to the manual delete list.** `removePersonRow` deletes `user_profiles`, `user_avatars`, `user_views`, `tmdb_follows`, `media_favourites` and others by hand, then only updates the `users` row with a hidden suffix and `state='disabled'` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70]`. Because the person row is not deleted, `ON DELETE CASCADE` on a new favourites table never fires; the table must be added to this list or rows stay behind as the concept warns.
9. **`user_views` exists and is a valid home for a visibility setting, with limits.** Schema `(user_id, name, value JSON, PK(user_id,name))` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:4-9]`, helper SQL `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_saved_views.go:9-36]` and routes `GET`/`PUT /api/v1/my/views` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_saved_views.go:42-45]`. Only names in `viewNames` are kept and the value is capped at 256 bytes `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_saved_views.go:19-40]`, so a visibility setting in `user_views` needs a new name added there; a `user_profiles` column is the alternative. Recorded as an open choice.
10. **Route permissions: `/my/watched` is signed-in (read scope), `/users` is owner or admin, and `/people/*` today means TMDB people.** `GET /api/v1/my/watched` is `NeedSignedIn` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112]` and in `ReadRoutes` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315]`; `GET /api/v1/my/profile` is in the same read list. `GET /api/v1/users` is `NeedUsers` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:622]` with `ScopeAdmin` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:183]`, so the concept's "members cannot list other people" is right. Discover's `/api/v1/people/search|popular|shelves|{id}` routes are outside TMDB people `[SOURCE: fork/holyarrs/app/backend/internal/discover/people.go:22-30]`, and the frontend `/people/[id]` page is owned by the `movies` part `[SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:14]`. A new `GET /api/v1/people/{id}/profile` would sit beside those routes and needs its own handler in `discover` (layer 13, can call `accounts`), its own permission, scope and part owner.
11. **Frontend has no profile page; profile settings live under Settings > Profile.** `/account` redirects to `/settings/account` `[SOURCE: fork/holyarrs/app/frontend/src/routes/account/+page.ts:4-8]`; the `profile` settings group holds Account, Security, Appearance, Home and Explore, and My alerts `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-93]`. The existing `profile` store in `lib/accounts` holds display name, language and start page only `[SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts:8-48]`. The sidebar's "Your stuff" is section id `yours` with Downloads (for non-managers), Calendar and Requests `[SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-106]`; it is the natural place for a Profile row.
12. **Phone tab bar correction: the tabs are built in `+layout.svelte`, not in `TabBar.svelte`.** `TabBar.svelte` only renders the `items` prop `[SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/TabBar.svelte:11-12]`; the list is Home, Explore, Library, Search, Requests for non-managers, then Manage (for managers) or More `[SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:361-375]`. "Profile in the phone tab bar" and "Manage moved into Profile" both edit this list and the More sheet title `[SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:686]`.
13. **Kid filtering is absent on `/my/watched` and only wraps title routes.** `KidGate` wraps `/titles/{id}` routes and refuses 404 `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-390]`; `myWatched` calls `WatchedBy` with no age filter `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:182-190]`. `AllowedTitleIDs` exists in `mediafiles` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:365-380]`; any favourites or shows list returned to a Kid (or another person) must filter titles through `KidMax` or an allowed-id check in the owning module.
14. **Current download data is already available to the frontend.** Home builds its download counts from the downloads module `[SOURCE: fork/holyarrs/app/frontend/src/routes/(home)/home-downloads.svelte.ts:12-47]`, so a profile page can reuse that store without a new backend route.
15. **Migrations and groundwork rules confirmed.** `migrations/main` ends at `0291_iptorrents_cookie_site.sql` in 1.4.22; `loadMigrations` and `plan` are in `migrate.go` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:151-225]`. The shared decision on a separate fork series (`migrations/fork/`, own bookkeeping table) holds and is built by feature 1 first; feature 8 must not add a file to `migrations/main`. The groundwork rules stand: table owner in `tools/structurecheck/allow.go` `tableOwner`, part owner in `core/parts/table.go`, screenshot `Screens` table, `ReadRoutes` or `RouteScopes` for each new GET, `TestRouteTableUnchanged`/`TestMigrationsUnchanged` snapshot updates, and new pages in `structure-graph.ts` `ROUTES` (see `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:52-120` and `.../frontend/research.md:13-80`).

## Ruled Out
- Reusing `media_favourites` as personal favourites: its key includes `server_id`, its rows mean server sync state, and `media_favourites` is in the `Media` screen part `[SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:134]`. Ruled out.
- Adding a migration file with the next free number in `migrations/main`: conflicts with `specs/context/decisions/shared-decisions.md` section 1 and with upstream numbering at 1.4.22 (`0291`). Ruled out.
- Editing `TabBar.svelte` to add a Profile tab: the tab list is in `+layout.svelte:361-375`. Ruled out.

## Dead Ends
- None yet. "My TV shows" rail with waiting/finished states has no existing source beyond season counts in `/my/watched`; needs a `shows`/episode-order lookup from the Library in a later iteration design.

## Edge Cases
- Ambiguous input: the concept says "a page per person (and /people/{id} for others)" while `/people/[id]` already means a TMDB person. Selected interpretation: the profile page for the signed-in person is `/profile`; the other-person view is an API `GET /api/v1/people/{id}/profile` whose screen path is deferred to the phase design and must not replace `/people/[id]`.
- Contradictory evidence: the concept lists `favourites.go` and `store_watch.go` under `accounts/`; both are in `mediaservers/`. Recorded above; no concept intent is harmed.
- Missing dependencies: none. `accounts/store_watch.go` and `accounts/favourites.go` do not exist; the files are at `mediaservers/store_watch.go` and `mediaservers/favourites.go`.
- Partial success: none; all named files were found and read.

## Sources Consulted
- `fork/holyarrs/docs/dev/architecture.md:1-131`
- `fork/holyarrs/docs/dev/modules.md:1-140`
- `fork/holyarrs/AGENTS.md:1-100`
- `fork/holyarrs/app/backend/internal/accounts/store_profiles.go:1-85`
- `fork/holyarrs/app/backend/internal/accounts/routes_profile.go:1-163`
- `fork/holyarrs/app/backend/internal/accounts/avatars.go:1-166`
- `fork/holyarrs/app/backend/internal/accounts/store_saved_views.go:1-90`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:1-72`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:112,194,622`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go:149-150,183,289-327`
- `fork/holyarrs/app/backend/internal/mediaservers/favourites.go:1-80`
- `fork/holyarrs/app/backend/internal/mediaservers/store_favourites.go:1-60`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:1-190`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:1-120`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go:40-90`
- `fork/holyarrs/app/backend/internal/discover/people.go:1-60`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go:360-395`
- `fork/holyarrs/app/backend/internal/core/parts/table.go:261-310,522-528`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13-60,134`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:1-11`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:1-8`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:1-6`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0098_user_language.sql:1-2`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:1-9`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0166_user_opens_on.sql:1-2`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:1-22`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0206_themes.sql:1-2`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go:151-225`
- `fork/holyarrs/app/frontend/src/routes/+layout.svelte:350-382,630-690`
- `fork/holyarrs/app/frontend/src/routes/(frame)/TabBar.svelte:1-47`
- `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:30-131`
- `fork/holyarrs/app/frontend/src/routes/settings/account/+page.svelte:1-18`
- `fork/holyarrs/app/frontend/src/routes/account/+page.ts:1-8`
- `fork/holyarrs/app/frontend/src/routes/(home)/home-downloads.svelte.ts:1-76`
- `fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts:1-60`
- `fork/holyarrs/app/frontend/src/lib/accounts/Account.svelte:280-345`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts:7,46,89-93`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:17`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:41-126`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:13-80`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md` (index only; sections read in later rounds)

## Assessment
- New information ratio: 0.95
- Questions addressed: key question 1 (what exists today and which concept claims hold in 1.4.22)
- Questions answered: key question 1

## Questions Answered
- What exists today for 'Personal profile' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Questions Remaining
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Reflection
- What worked and why: searching each named concept path with one shell check found all files and exposed the two module mismatches at once; reading the small 1.4.22 files whole gave exact line anchors without a second pass.
- What did not work and why: an early grep ran from `fork/holyarrs` and missed `specs/context/...` paths; re-ran from repo root. No content loss.
- What I would do differently: open the design-system inventory sections on parts/tokens before designing screens in round 3, not now.

## Concept screens and where they stand (input for the phase plan)
All six screens come from `specs/context/holyarrs/concept/feature-08.md` and its shots under `specs/context/holyarrs/concept/shots/`:
1. Your profile (`profile-d.jpg`, `profile-p1.jpg`): level, totals, current download, favourites below. Missing page; pieces exist (`/my/watched`, `/my/profile`, downloads store, `Avatar`).
2. Your shows (`my-shows-d.jpg`, `profile-p2.jpg`): 38 shows by in progress, waiting, finished. No rail or grouped state exists; needs show status data.
3. Open Favourites (`p-fav-d.jpg`, `p-fav-p.jpg`): everything with a heart, shows and movies. Needs new table and routes; no personal favourites today.
4. Open Level and badges (`p-badge-d.jpg`, `p-badge-p.jpg`): what you earned and what is close. No storage exists; concept allows leaving out or deriving from counts.
5. Edit profile (`p-edit-d.jpg`, `p-edit-p.jpg`): picture, name, cover, visibility. Picture and name editing exist in Settings > Account; cover and visibility do not.
6. See it as others do (`p-other-d.jpg`, `p-other-p.jpg`): only favourites and shared lists, no totals or activity. Needs the other-person API and visibility rules; list sharing belongs to feature 4.

## Recommended Next Focus
Round 2: define the missing table, columns, keys and the exact API route, permission, scope, part owner and Kid rule list for feature 8, and settle the two open choices (visibility in `user_views` name versus `user_profiles` column; favourites key and title-not-in-Library rule under feature 1's migration series).
