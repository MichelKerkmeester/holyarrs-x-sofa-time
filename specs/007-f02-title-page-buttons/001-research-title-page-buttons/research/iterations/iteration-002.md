# Iteration 2: Missing tables, columns, migrations, API routes, permissions and frontend parts

## Focus
Round 2 of 5: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

Selected interpretation: enumerate every missing surface feature 2 needs, name the exact existing upstream anchors (route patterns, permission map keys, scope lists, part-owner keys, JSON fields, component paths and props), and name the tables and APIs owned by features 1, 4 and 8 as dependencies without defining them. Also close two open items carried from iteration 1: whether the delete title route cascades watch history, and whether six season searches can overload the job queue.

## Actions Taken
- Re-read state files (`deep-research-config.json`, last rows of `deep-research-state.jsonl`, strategy, registry) and `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-01.md`, `feature-04.md`, `feature-08.md`.
- Checked the migration embed in `fork/holyarrs/app/backend/internal/core/database/store.go` and the highest main migration (`0291_iptorrents_cookie_site.sql`); confirmed there is no fork migration folder or fork bookkeeping table in 1.4.22.
- Inspected `mediaservers` watched route registration/response/handler, `show`/season/search route bodies, `accounts` `RoutePerms`/`RouteScopes`/`ReadRoutes`/`Gate`, `core/parts/table.go` route owners, `core/webserver/perms.go` and `accounts/users.go` Kid limit.
- Inspected the delete-title path (`library/routes_organise.go`, `library/delete.go`), the job pools (`core/jobs/pools.go`, `kinds.go`), and `shows/routes_search.go` season search enqueue/dedupe keys.
- Opened frontend action wiring (`TitlePage.svelte`, `watched.svelte.ts`, `watched.ts`, `SeasonFolds.svelte`, `EpisodeList.svelte`, `playwright.config.ts`, `package.json`) and the test/build command docs (`docs/dev/testing.md`, `tools/apidoc/main.go`, `cmd/holyarrs/openapi.go`, `tools/structurecheck/snapshot_test.go`).
- Reused groundwork rules from `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md` and `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md` instead of re-deriving module, permission, test and token rules.

## Findings
1. **No fork migration folder, series or bookkeeping table exists in 1.4.22; feature 2 adds no migration or table.** The embedded database opens only `migrations/main` and `migrations/events` (`store.go:180-183`); the highest main file is `0291_iptorrents_cookie_site.sql`, matching `shared-decisions.md:7`. Shared decisions require a separate `migrations/fork/` series with its own bookkeeping table (for example `fork_schema_migrations`) built by feature 1's first phase (`shared-decisions.md:14`). Feature 2 defines zero tables and depends on that phase for anything it stores later. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:180-183]` `[SOURCE: specs/context/decisions/shared-decisions.md:7-14]`

2. **Existing watch tables have no person key; per-person watched data must come from feature 1.** `watch_state` is keyed by `(media_server_id, account_key, title_id, season, episode)` and stores `plays`, `last_watched_at`, `read_at` (`migrations/main/0112_watch_state.sql:6-19`); `watched_local` is keyed by `(title_id, season, episode)` and stores `watched`, `last_watched_at`, `pushed_at`, `updated_at`, `updated_by` (`migrations/main/0220_watched_local.sql:3-12`). Neither table has `user_id`; `watched_local` is one owner-wide mark per episode, not per person. The feature 1 concept names the missing per-person tables `user_plays (id, user_id, kind, tmdb_id, season, episode, title_id, watched_at, created_at)` keyed by kind, TMDB id, season and episode, and `user_unwatched (user_id, kind, tmdb_id, season, episode, title_id, at)` (`feature-01.md:40-42`). Feature 2 requests them and adds no table. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-19]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-12]` `[SOURCE: specs/context/holyarrs/concept/feature-01.md:40-42]`

3. **The read API is missing episode numbers, dates and source fields.** `GET /api/v1/my/watched` is registered at `mediaservers/routes.go:67` and answered by `myWatched` (`watched_mine.go:182-190`), passing only `who.UserID`. The response `MyWatched` has `enabled bool`, `linked bool`, `movies []int64`, and `shows map[int64]map[int]int` (season number to count) with no episode numbers, no last-watched dates, no source (own mark/Plex/Trakt/Simkl), and it returns an empty payload when watch history is off or the person has no linked account (`watched_mine.go:15-34`). Missing surface: extend `GET /api/v1/my/watched` additively with episode numbers/dates/source per season, or add `GET /api/v1/my/watched/{titleId}` (feature 1 also proposes `GET /api/v1/my/watched/{kind}/{tmdb_id}`, `feature-01.md:46`). Pick one route with feature 1 to avoid duplicate endpoints. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-34]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67]` `[SOURCE: specs/context/holyarrs/concept/feature-01.md:46]`

4. **The write API is owner-only, one item per call, and lacks per-person and batch routes.** `PUT /api/v1/titles/{id}/watched` is `NeedOwner` (`accounts/scopes.go:128`), takes `{"watched": bool, "season": int, "episode": int, "last_played": RFC3339}` (`mediaservers/routes_watched_local.go:23-42`), and accepts only one movie or one episode (`routes_watched_local.go:47-57`). Missing per-person write routes are the ones feature 1 owns: `POST /api/v1/my/plays` with `kind`, `tmdb_id`, `episodes` and a date choice, `PUT` and `DELETE /api/v1/my/plays/{id}`, and `GET /api/v1/my/plays` by month and kind (`feature-01.md:44`). Batch season/show marking maps to one `POST /api/v1/my/plays` request; feature 2 calls it and does not define it. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:23-57]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128]` `[SOURCE: specs/context/holyarrs/concept/feature-01.md:44]`

5. **Download already has per-season keep and per-season/per-episode search calls, but no multi-season endpoint.** `PUT /api/v1/titles/{id}/seasons/{number}` is registered at `shows/routes.go:127`; its body is `{keep_up_to_date *bool, other_names *[]SeasonWord}` (`shows/routes.go:191-235`). `POST /api/v1/titles/{id}/search` takes `TitleSearchIn {choose *bool, slot_id *int64, item_id *int64, season *int, version_id *int64, album_id *int64, words *string}` (`sources/routes_search_title.go:18-30`, route at `:70`). Both need `PermManageLibrary` (`accounts/scopes.go:386`, `:442`) and are owned by part `shows` and `ByTitle` (`parts/table.go:717`, `:621`). No batch route exists; a frontend loop calls these once per missing season. Season searches enqueue as `KindSearchSeason` with dedupe key `hand_search_season:<partID>:<versionID>` (`shows/routes_search.go:68-96`), run in the I/O pool that starts with 2 workers (`jobs/pools.go:31`, `:46-47`), so six simultaneous season searches queue two at a time instead of firing six parallel indexer requests. This closes the iteration-1 queue question. `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes.go:127-235]` `[SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:18-30]` `[SOURCE: fork/holyarrs/app/backend/internal/core/jobs/pools.go:31]` `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes_search.go:68-96]`

6. **Correction to iteration 1: the delete title route does not delete the `titles` row, so history does not cascade.** `POST /api/v1/titles/{id}/delete` (`library/routes_organise.go:47`, handler `:125-170`) calls `Remove` (`library/delete.go:236`), which executes `UPDATE titles SET state = 'removed', ... WHERE id = ?` (`delete.go:276`) and never `DELETE FROM titles` in production code. The `ON DELETE CASCADE` on `watched_local.title_id` (`0220_watched_local.sql:4`) and `watch_state.title_id` (`0112_watch_state.sql:10`) therefore never fires on a user delete. Any one-tap movie add Undo that reuses this delete leaves a removed title row plus its history and asks; a true hard delete or a short-lived client-side undo window is an open design decision. The iteration-1 research.md Phase 2 statement that these tables cascade on title delete is wrong. `[SOURCE: fork/holyarrs/app/backend/internal/library/routes_organise.go:47]` `[SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:4]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:10]`

7. **Every new route needs three exact registry entries plus generated snapshots, or tests fail.** Route permission keys are full patterns such as `"PUT /api/v1/titles/{id}/watched"` in `accounts.RoutePerms` (`scopes.go:12`, `:128`); a route missing from `RoutePerms` defaults to `NeedOwner` in `Gate` (`scopes.go:774-776`). Every GET must be listed in `accounts/scope_routes.go` `ReadRoutes` or `RouteScopes` (`scope_routes.go:315` contains `GET /api/v1/my/watched`; `:326` is the other scope list); tests require exactly one list (`scope_routes.go` rules in code-skill backend research). Every route needs a part owner in `core/parts/table.go` `routeOwners` (`table.go:525` assigns `GET /api/v1/my/watched` to `Media`). Changing routes requires refreshing the route-table snapshot (`snapshot_test.go:150-180`, `TestRouteTableUnchanged`), regenerating OpenAPI (`openapi.go:15`: `go generate ./app/backend/cmd/holyarrs` runs `go test -run TestOpenAPIGenerated -update .`) and API docs (`tools/apidoc/main.go:4`: `go run ./app/backend/tools/apidoc`). For a new read route such as `GET /api/v1/my/watched/{titleId}`, the missing entries are: `RoutePerms["GET /api/v1/my/watched/{titleId}"] = webserver.NeedSignedIn`, `ReadRoutes` append, and `routeOwners["GET /api/v1/my/watched/{titleId}"] = Media`. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:774-776]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315-326]` `[SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-180]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15]`

8. **Kid rule gap: `NeedSignedIn` is open to Kids, and the current watched read has no age-limit filter.** `Caller.Has` returns true for `NeedSignedIn` for every role including a Kid (`core/webserver/perms.go:73-81`); Kid accounts may only hold ask-type permissions (`accounts/users.go:91-118`) and never `save_files` when `MaxRating` is set (`perms.go:83-84`). `WatchedBy`/`myWatched` take only `userID` and apply no Kid age-rating filter (`watched_mine.go:30-34`, `:182-190`), so a new per-title watched endpoint must hide titles above a Kid's limit itself (or reuse the Library's age-limit filter) and the Save to device action must stay hidden for Kids. `[SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:73-84]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:91-118]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:182-190]`

9. **Exact external tables and APIs feature 2 consumes but does not define.** Feature 1 owns the fork migration series, `user_plays` and `user_unwatched` (`feature-01.md:40-42`) and the `/api/v1/my/plays` routes (`feature-01.md:44`), reads own plays before the watch-history-off early return (`feature-01.md:57`), and must list its person tables in `accounts/store_delete_person.go` `removePersonRow` (`store_delete_person.go:25-65` currently lists Trakt/Simkl watch tables only, lines 32-36). Feature 4 owns `user_lists (id, user_id, name, kind watchlist or personal, shared, sort, created_at)` and `user_list_items (list_id, kind movie or show, tmdb_id, title_id when in the Library, position, added_at)` (`feature-04.md:104`). Feature 8 owns `favourites (user_id, kind, tmdb_id, created_at)` with `GET`, `PUT`, `DELETE /api/v1/my/favourites` (`feature-08.md:67`). Feature 2 requests from feature 1: dated own plays, rewatch rows, batch season/show writes, hidden plays and date/history return; from feature 4: membership query for a title, list picker data, add/remove and removal from Watchlist; from feature 8: favourite state and toggle. Lists and heart are omitted until those exist. `[SOURCE: specs/context/holyarrs/concept/feature-01.md:40-44]` `[SOURCE: specs/context/holyarrs/concept/feature-04.md:104]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:67]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-65]`

10. **Missing frontend parts and exact edit points.** New Svelte parts: `lib/discover/TitleDownloadButton.svelte` (movie five-state download plus show missing-seasons label), `lib/discover/TitleWatchedButton.svelte`, `lib/discover/TitleWatchedSheet.svelte`, `lib/discover/title-watched.svelte.ts`, `lib/discover/TitleListButton.svelte`, `lib/discover/TitleFavouriteButton.svelte`, `lib/discover/TitlePhoneBar.svelte`, and `lib/shows/SeasonCard.svelte`. Existing edit points: `TitlePage.svelte` hero `actions` snippet (`:565-591`, including `hero-library` and the unowned add buttons), `title-owned.svelte.ts` menu/state, `mediafiles/watched.svelte.ts` (`watchedNow` state and `refreshWatched`, `:10-13`) and `mediafiles/watched.ts` (`MyWatched`/`WatchedMark` types, `:3-7`); `shows/SeasonFolds.svelte` takes only `{tmdb, seasons, fallback}` (`:18`, pills `:83-96`); `shows/EpisodeList.svelte` already offers an `action?: Snippet<[number]>` slot per row (`:35`, render `:56`). Message JSON files: `lib/core/i18n/messages/en/discover.json` (existing `discover.titlePage.*` keys around `:98-107`), `shows.json`, `mediafiles.json`. E2E project must be registered in `app/frontend/playwright.config.ts` (existing projects include `shows`, `kid` at `:158`, `phone`, `a11y`; no title-buttons project exists yet). `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:565-591]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:10-13]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:3-7]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:3-18]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:29-56]` `[SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:158]`

11. **Test and build commands for the new surfaces are confirmed in this tree.** Frontend scripts: `build` (includes `scripts/check-words.mjs` banned-word scan), `check`, `lint`, `test` (vitest), `e2e` (`package.json:7-17`); Go tests need the web app built first and full `go test ./...` is slow, run via `make test` (`docs/dev/testing.md:11-40`). Route snapshot update is `go test -tags structure ./app/backend/tools/structurecheck -update`; generated docs are `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`; `TestRouteTableUnchanged` fails on any route/permission/scope/part mismatch (`snapshot_test.go:150-180`). New Go tests sit beside code in `mediaservers`, `accounts`, `core/database`, `cmd/holyarrs`; new frontend component tests use `*.test.ts` beside `.svelte` and e2e specs under `app/tests/**/*.spec.ts`. `[SOURCE: fork/holyarrs/app/frontend/package.json:7-17]` `[SOURCE: fork/holyarrs/docs/dev/testing.md:11-40]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-180]`

## Questions Answered
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Questions Remaining
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out
- Assuming `POST /api/v1/titles/{id}/delete` hard-deletes the `titles` row and cascades watch tables: the handler only sets `titles.state = 'removed'`. `[SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]`
- Assuming `GET /api/v1/my/watched` already exposes episode numbers: it returns per-season counts only. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-24]`
- Assuming a multi-season download endpoint exists: only per-season keep and per-season/per-episode search exist. `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes.go:127]` `[SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:18-30]`

## Dead Ends
- No production hard-delete of titles exists (`DELETE FROM titles` appears only in tests); an Undo that truly removes the row needs a new route or a client-side grace period.
- No personal watched, list or favourite table exists in 1.4.22; none can be defined by feature 2.

## Edge Cases
- Ambiguous input: two reasonable read endpoints exist: extend `GET /api/v1/my/watched` or add `GET /api/v1/my/watched/{titleId}` (feature 1 also proposes `GET /api/v1/my/watched/{kind}/{tmdb_id}`). Chosen interpretation: extend the existing signed-in collection endpoint additively and coordinate a single per-title endpoint with feature 1 so no duplicate route is registered.
- Contradictory evidence: iteration 1's research.md Phase 2 said `watched_local` and `watch_state` cascade on title delete. The schema has `ON DELETE CASCADE`, but the delete route updates state to `removed` instead of deleting the row, so the cascade never runs. Resolution: correction recorded in Finding 6; Phase 2 text must be updated by the synthesis.
- Missing dependencies: feature 1 fork migration series and own/hidden plays; feature 4 lists tables/API; feature 8 favourites table/API. All named, none defined here.
- Partial success: none; all targeted files were readable. The single remaining open design decision is Undo semantics for a one-tap movie add.

## SCOPE VIOLATIONS
None. No file outside the research packet was written or modified.

## Sources Consulted
- `specs/context/decisions/shared-decisions.md:7-37`
- `specs/context/holyarrs/concept/feature-01.md:34-70`
- `specs/context/holyarrs/concept/feature-04.md:104`
- `specs/context/holyarrs/concept/feature-08.md:67`
- `fork/holyarrs/app/backend/internal/core/database/store.go:180-183`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:1-19`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-13`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go:66-68`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-34,180-190`
- `fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:20-60`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:100-135,386,442,756-800`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315-326`
- `fork/holyarrs/app/backend/internal/core/parts/table.go:525,621,717`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go:1-110`
- `fork/holyarrs/app/backend/internal/accounts/users.go:85-120`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-65`
- `fork/holyarrs/app/backend/internal/shows/routes.go:118-240`
- `fork/holyarrs/app/backend/internal/shows/routes_search.go:55-115`
- `fork/holyarrs/app/backend/internal/sources/routes_search_title.go:10-70`
- `fork/holyarrs/app/backend/internal/library/routes_organise.go:40-70,120-185`
- `fork/holyarrs/app/backend/internal/library/delete.go:236-320`
- `fork/holyarrs/app/backend/internal/core/jobs/pools.go:25-65`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:145-180`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15`
- `fork/holyarrs/app/backend/tools/apidoc/main.go:4`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:555-600`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:1-20`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:1-30`
- `fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:1-100`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:1-60`
- `fork/holyarrs/app/frontend/playwright.config.ts:38-170`
- `fork/holyarrs/app/frontend/package.json:7-17`
- `fork/holyarrs/docs/dev/testing.md:1-60`

## Assessment
- New information ratio: 0.86 (8 fully new findings, 3 partially new; 0 redundant)
- Questions addressed: Q2 (missing tables/columns/migrations/routes/permissions/frontend parts)
- Questions answered: Q2

## Reflection
- What worked and why: Reading the central permission, scope and part-owner tables alongside the route registrations produced exact keys and file:line anchors for every missing registry entry; opening `delete.go` rather than trusting the schema cascade corrected a wrong iteration-1 claim.
- What did not work and why: No blockers. The delete-title wording in the concept ("Undo deletes the just-added title") cannot be implemented as a cascade without a new route; recorded as an open decision.
- What I would do differently: Next iteration should open the concept screens one by one and map each acceptance check to the now-exact API and component names, then finalize ordered phases with the corrected Undo and Kid-filter notes.

## Recommended Next Focus
Move to Q3 and Q4/Q5: name feature dependencies and the smallest useful version, map each screen of `feature-02.md` to its phase and component with acceptance checks, verify Kid/allowed-title filtering and deleted-person cleanup, then write the final ordered build phases with test commands and newer-release breakage notes.
