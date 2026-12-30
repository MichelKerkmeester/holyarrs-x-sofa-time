# Iteration 2: Missing tables, settings keys, API routes, permissions and frontend parts

## Focus
Round 2 of 5: which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys. The focus also covers the carried-forward questions on Trakt/Simkl Kid restrictions, `watched_cleanup.go` use of watch history, and episode-order/specials handling. Selected interpretation: the smallest useful read-only Up next build ships on the existing watch tables; fork tables remain owned by feature 1. Deferred: final phase ordering and acceptance checks (round 5).

## Actions Taken
1. Read state files (`deep-research-config.json`, last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, `findings-registry.json`), `specs/context/holyarrs/concept/feature-03.md`, `specs/context/decisions/shared-decisions.md`, and current `research/research.md`.
2. Checked route registration, permissions, scopes, part owners and snapshots: `mediaservers/routes.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `core/parts/table.go`, `core/parts/table_my.go`, `docs/dev/testing.md`.
3. Checked schema and existing queries for `items`, `slots`, `titles`, `settings`, watch tables, season-0 exclusion and main-Slot state: migrations `0001`, `0002`, `0020`, `0023`, `0107`, `0112`, `0151`, `0195`, `0220`; `library/calendar.go`, `shows/schedule.go`, `shows/routes_episodes.go`, `mediafiles/store_watched_titles.go`.
4. Checked module boundaries and settings ownership: `docs/dev/modules.md`, `mediaservers/watched_cleanup.go`, `store_watched_cleanup.go`, `mediafiles/kid.go`, `accounts/kid_max.go`, `requests/routes_my_trakt.go`, `requests/routes_my_simkl.go`.
5. Checked frontend route, view switch, nav and message conventions: `routes/calendar/+page.svelte`, `lib/discover/calendar.ts`, `lib/discover/calendar-scroll.svelte.ts`, `lib/core/views.svelte.ts`, `routes/(frame)/nav.ts`, `routes/(frame)/nav.test.ts`, `lib/core/i18n/messages/en/frame.json`, `i18n.svelte.ts`, `app/frontend/playwright.config.ts`, `words_test.go`.

## Findings
1. Feature 3 needs no new table, column or migration for the smallest read-only build. It reads the four existing watch tables and the existing `titles`, `items`, `slots` and `versions` tables. The existing `settings` table already accepts a new key in an allowed group, so the split-days setting needs no migration. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:42-103] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:276-291] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:4-18] [SOURCE: specs/context/decisions/shared-decisions.md:14-22]

2. Exact missing route: `GET /api/v1/my/up-next`. It is not registered today; `GET /api/v1/my/watched` is the only personal watch route. New handler belongs in `mediaservers` with `routes.go` registration next to line 67. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:43-78] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:182-190]

3. Exact permission, scope and part owner for the new route: permission `webserver.NeedSignedIn` in `accounts/scopes.go` beside `GET /api/v1/my/watched`, part `Media` in `core/parts/table.go` beside condition line 525, and an explicit entry in `ReadRoutes` in `accounts/scope_routes.go`. The last item is required: `RouteScope` returns `ScopeAdmin` for a GET route missing from `ReadRoutes` (fail closed), while `GET /api/v1/my/watched` is read scope, signed-in, part `media`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:238] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:244-257] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:243]

4. Kid filtering needs two new injectable fields on `mediaservers.Handlers`: `KidMax func(*http.Request) metadata.View` and `AllowedTitleIDs func(context.Context, metadata.View, []int64) (map[int64]bool, error)`, using the same shapes and defaults as `discover` and `movies`. `accounts.KidMax` returns the rating limit only for role member with a `MaxRating`; `mediafiles.Handlers.AllowedTitleIDs` is the existing implementation to wire in `cmd/holyarrs`. Apply them as `discover/calendar.go` does: compute ids, call `AllowedTitleIDs`, keep only allowed title ids. [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-24] [SOURCE: fork/holyarrs/app/backend/internal/discover/routes.go:34-35] [SOURCE: fork/holyarrs/app/backend/internal/discover/routes.go:74-77] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:366]

5. Module-boundary constraint on the new query: `mediaservers` must not SQL-join `items` or `slots`; SQL stays in the owning module. `mediafiles.TitlesWithFilesUnprotected` called from `mediaservers.watched_cleanup.go` is the existing pattern. Proposed split: new store in `mediaservers` reads the person's watch rows and returns per-show watched pairs, watched count and max `last_watched_at`; new read function in `library` (same package as `calendar.go`) selects aired episodes and main-Slot state for title ids using the existing `calendarState` expression. `mediaservers` is layer 8 and already imports `library`. [SOURCE: fork/holyarrs/docs/dev/modules.md:45-62] [SOURCE: fork/holyarrs/docs/dev/modules.md:93] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:157-172] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_watched_titles.go:20-64] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:148-150] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/cleanup_rules.go:22]

6. Watch-source union and keys are already fixed by existing tables: `watch_state` key `(media_server_id, account_key, title_id, season, episode)` with `plays`, `last_watched_at`; `trakt_watch_state` key `(user_id, title_id, season, episode)` with `plays`, `last_watched_at`; `simkl_watch_state` key `(user_id, title_id, season, episode)` with `last_watched_at` and no `plays`; `watched_local` key `(title_id, season, episode)` with `watched`, `last_watched_at`. Owner-only local marks must be included only when `userID == accounts.OwnerID(ctx, q)`, as `WatchedBy` does. Per-person linked accounts come from `accountsOf`; Kodi plays are owner-only. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-19] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-32] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-13] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-115]

7. Proposed new API contract for `GET /api/v1/my/up-next` (all names are new): top level `{"enabled": bool, "linked": bool, "days": int, "shows": []}`; each show `{"title_id": int64, "name": string, "year": int, "poster": string, "next": {...}, "left": int, "watched": int, "total": int, "last_watched_at": string}`; each `next` episode `{"item_id": int64, "season": int, "episode": int, "name": string, "air_date": string, "state": string, "keep_up_to_date": bool}`. `enabled` mirrors the watch-history switch; `linked` mirrors `MyWatched.Linked`; `state` is the main Version Slot state; dates use `database.TimeLayout`. With history off return `enabled:false` and empty `shows`. `total` counts aired regular episodes, `watched` counts distinct watched regular episodes, `left` counts aired regular episodes after `next`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:42-49] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:86-103] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:276-291]

8. Next-aired episode rule can reuse the existing aired predicate: `json_extract(numbers, '$.season') > 0 AND air_date IS NOT NULL AND air_date <= now`, plus `dropped_at IS NULL` and `titles.state != 'removed'`, both used by the Calendar query. Watch rows store raw numbers with no alt columns, so select the next item by raw `numbers.season/episode` greater than the highest watched regular pair and compare against raw numbers, not `alt_season/alt_episode`. For display, reuse the episode-order rule from `shows/routes_episodes.go`: with `episode_group_id` present and positive alt numbers, show alt numbers, otherwise raw numbers; Specials keep their own numbers. This resolves the episode-order question at a stated risk: media server history from a show numbered in alt order may not match raw numbers, so a test with an episode-group show is required. [SOURCE: fork/holyarrs/app/backend/internal/shows/schedule.go:63-64] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:429-434] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:102-115] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0107_episode_group.sql:3]

9. Split-days setting exact proposal: key `up_next_split_days` in settings group `links` (same group and writer module as `watch_history`, default 30, accepted range 1 to 3650). The settings table `grp` check allows `links` and already stores keys per group with unique `(grp, key)`. Routes: `GET /api/v1/settings/up-next` and `PUT /api/v1/settings/up-next` with `NeedOwner`, scope `ScopeAdmin` (default for `NeedOwner`), part `Media` (same as watch-history settings), body `{"days": 30}` and response same. Owner module is `mediaservers`. Alternative noted: store days in per-person `/my/views`, but concept says a server setting; selected server setting. No migration is needed because the key sits in an existing group. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:17-28] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:4-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/settings.go:31-37] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-127] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:74] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:319-320] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:244-257]

10. Frontend files missing: `app/frontend/src/routes/watch/+page.svelte` (the Calendar route is the matching top-level shape at `app/frontend/src/routes/calendar/+page.svelte`), new `app/frontend/src/lib/mediafiles/watch-view.ts` or `lib/upnext/` helper for grouping/sort and API types, new `UpNextRow.svelte` and `PosterCell.svelte` components (ripgrep finds neither name today), a nav entry under `yours` in `app/frontend/src/routes/(frame)/nav.ts` after Calendar at line 102, label key `frame.nav.watch` in `messages/en/frame.json`, and new page strings in `messages/en/watch.json` (all `messages/en/*.json` files are merged automatically by the i18n loader). Add `'watch.view'` and `'watch.sort'` to `ViewName` in `lib/core/views.svelte.ts`; reuse `readView`, `saveView`, `startView` and `?view=` pattern from `lib/discover/calendar.ts` and the two-option segment in `routes/calendar/+page.svelte`. [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:33] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:461-490] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:205-230] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:260-262] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts:8] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-105] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/frame.json:12] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts:122]

11. Download and Ask rules: `POST /api/v1/titles/{id}/search` needs `PermManageLibrary`; `searchBody` sends `{"item_id": <id>}` for one episode. Frontend must gate the Download button on `manage_library` and show Ask (or omit) for members without it. "Watch" and "Up next" are not in the banned-word list in `words_test.go`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:299-302] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14-15]

12. Carried-forward checks closed. Trakt/Simkl Kid restriction is `mayUseTrakt`: role member with non-empty `MaxRating` is refused, plus `PermAsk` required; Simkl reuses the same gate and GET returns `allowed:false`. `watched_cleanup.go` uses only `watch_state` per media-server account (`cleanupPeople`, `cleanupSeen`), not Trakt, Simkl or `watched_local`; feature 1's own plays do not change it unless explicitly added later. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:28-47] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:78-81] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go:16-61] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:178-219]

13. Missing member mark pieces belong to feature 1: the fork migration series, own-plays and hidden-plays tables and their mark route do not exist in 1.4.22; feature 3 only reads them later for per-person Tick. No feature 3 migration file is proposed. [SOURCE: specs/context/decisions/shared-decisions.md:14-22] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1]

## Ruled Out
- Adding a new `settings` group for split days: the table check constraint only allows existing groups and widening it would need a schema migration that feature 3 does not need. Reuse `links` group.
- Joining `items`/`slots` inside a `mediaservers` store: table ownership and SQL-placement checks forbid SQL outside the owning module. Use a `library` read helper.
- Storing split days only in the browser: concept says a server setting adjustable for the household.

## Dead Ends
- No existing Up next route, component or table. `PosterCell` and `UpNextRow` do not exist; `NextEpisode` in metadata/details.go is still an external airing field, not personal next unwatched.

## Edge Cases
- Ambiguous input: split-days key name and storage location were not specified beyond "for example 30 days"; selected `links/up_next_split_days`, default 30, server setting, documented alternative `/my/views` deferred.
- Contradictory evidence: none.
- Missing dependencies: feature 1 own-plays/hidden-plays tables and mark route do not exist; read-only phase can ship without them; Tick for members deferred to a later phase depending on feature 1.
- Partial success: episode-order mapping remains a stated assumption for episode-group shows; needs a focused test, not a contradiction.
- State conflict recorded: the first gateway call used a shared temp event path (`.../opencode/iter-002-event.json`) that a concurrent feature 2 worker overwrote, so `deep-research-state.jsonl` gained a foreign iteration 2 row (findingsCount 11, newInfoRatio 0.86, timestamp 2026-12-29T17:43:03.134Z). A second gateway call with a process-unique temp path committed this iteration's record (findingsCount 13, newInfoRatio 0.85, timestamp 2026-12-29T17:44:12.093Z, ledger sequence 6). The projection now has two iteration 2 rows; this agent did not edit the projection or ledger directly. Dispatcher or operator cleanup is needed to remove the foreign row/frame.

## Sources Consulted
- specs/context/holyarrs/concept/feature-03.md
- specs/context/decisions/shared-decisions.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/docs/dev/testing.md
- fork/holyarrs/app/backend/internal/mediaservers/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/cleanup_rules.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/accounts/kid_max.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/parts/table_my.go
- fork/holyarrs/app/backend/internal/core/database/settings.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0001_settings.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0020_shows.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0107_episode_group.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql
- fork/holyarrs/app/backend/internal/library/calendar.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/mediafiles/store_watched_titles.go
- fork/holyarrs/app/backend/internal/shows/schedule.go
- fork/holyarrs/app/backend/internal/shows/routes_episodes.go
- fork/holyarrs/app/backend/internal/discover/routes.go
- fork/holyarrs/app/backend/internal/discover/calendar.go
- fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go
- fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go
- fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts
- fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte
- fork/holyarrs/app/frontend/src/lib/discover/calendar.ts
- fork/holyarrs/app/frontend/src/lib/discover/calendar-scroll.svelte.ts
- fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts
- fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts
- fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/frame.json
- fork/holyarrs/app/frontend/playwright.config.ts
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go

## Assessment
- New information ratio: 0.85 (10 fully new findings, 2 partially new, 1 redundant)
- Questions addressed: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Questions answered: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Reflection
- What worked and why: opening the route/permission tables, schema checks and settings table together gave exact names and avoided inventing a migration or a new settings group. Reading `RouteScope` exposed that a GET route omitted from `ReadRoutes` fails closed to admin scope.
- What did not work and why: ripgrep for `PosterCell`/`UpNextRow` returned nothing, confirming greenfield frontend work; the calendar page is large, so only the view-switch and toolbar lines were read.
- What I would do differently: in the next round verify each phase's tests and acceptance commands against `docs/dev/testing.md`, and list every concept screen to phase mapping.

## Questions Remaining
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus
Round 3: enumerate the dependencies on feature 1 (own plays, hidden plays, member mark route), the smallest useful version versus the full two-group page, and map all 8 concept screens to phases. Confirm break scenarios (Kid accounts, watch history off, deleted person/title, episode-group order, large-history query shape, upstream file edits) and test commands.
