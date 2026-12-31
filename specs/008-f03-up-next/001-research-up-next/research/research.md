# Feature 3 research: Up next

Living synthesis after iteration 5 of 5 (final). Round 1 verified what exists in HolyArrs 1.4.22 and which claims in `specs/context/holyarrs/concept/feature-03.md` still hold. Rounds 2-3 mapped tables, routes, parts, break risks and screens. Rounds 4-5 reopened the cited files and finalised the phase list with exact test, screen and migration anchors.

## What the feature is

A signed-in person gets a list of the shows they are partway through, with the next episode, how many are left, a tick to mark it watched, whether the episode is on the server, and a Download action when it is missing. The full Up next page splits "watching recently" from "haven't watched in a while" by `last_watched_at`. The concept file names 4 sections and 8 screenshots; all 8 image files exist under `specs/context/holyarrs/concept/shots/`:

| Concept section | Images | Draft phase |
|---|---|---|
| Watch as posters | `watch-d.jpg`, `watch-p2.jpg` | Phase 4 (grid view) builds cards and progress; Phase 5 (full page) adds split groups and downloads column |
| Watch as a list | `watch-list-d.jpg`, `watch-p1.jpg` | Phase 3 (read-only list) |
| Tick Severance S2 E3 | `watch-after-d.jpg`, `watch-after-p.jpg` | Phase 3 for the list tick; Phase 6 for grid tick and top move |
| Open all of Up next | `upnext-d.jpg`, `watch-p3.jpg` | Phase 5 (groups, sort, Download) |

Screen-phase mapping is final. Every one of the eight screenshot files exists under `specs/context/holyarrs/concept/shots/`; no screen is left out.

## What exists in 1.4.22

- No Up next endpoint, route, page, or nav entry exists. Ripgrep finds no personal next-unwatched logic. `NextEpisode` in `metadata/details.go:86-87` is only TMDB's next episode to air. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:86-87]
- `GET /api/v1/my/watched` is signed-in, read scope, part `media`; it returns `{enabled, linked, movies, shows}` where `shows` maps show id to season number to watched episode count. No episode numbers, dates, or next episode. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:243] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525]
- `WatchedBy` reads `watch_state` via linked accounts (`accountsOf`), `trakt_watch_state` by `user_id`, `simkl_watch_state` by `user_id`; the owner also gets Kodi rows and every `watched_local` mark. `Linked` becomes true when any of these yield a row or linked account exists. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:35-86]
- Watch history switch is setting `links/watch_history` = `on`. Turning it off deletes `watch_state`, `trakt_watch_state`, `simkl_watch_state` and clears read and mark settings; `watched_local` survives. `WatchedBy` returns empty lists when off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-28] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-72] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-34]
- `RecentShows(ctx, q, userID, since)` returns shows with an episode played since a time, from Trakt, Simkl and linked server accounts; a NULL `last_watched_at` counts as recent; owner Kodi and local marks are left out. It is used only by the personal Calendar view. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:340-373] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:101-102]
- `PUT /api/v1/titles/{id}/watched` is owner only (`NeedOwner`, admin scope, part `media`), accepts `watched`, `season`, `episode`, and optional `last_played`, and writes `watched_local` via `setLocalWatched`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:17-59] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:73]
- `POST /api/v1/titles/{id}/search` needs `manage_library` and write scope; `searchBody` sends `{ item_id }` for one episode. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:300-302]
- Slot state and season counts live in `library/calendar.go`: missing files turn `in_library`/`better_wanted` into `wanted`; `CalendarEpisodes` reads `items` with `Numbers.Season/Episode`, swapping to `AltSeason/AltEpisode` when `titles.episode_group_id` is set; `addSeasonCounts` computes `SeasonTotal`, `SeasonHave`, `SeasonLast`. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:42-49] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:148-150] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:594-647]
- Kid filtering reuses `h.KidMax(r)` and `h.AllowedTitleIDs(ctx, max, ids)` as in `discover/calendar.go`. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129]
- Frontend: `watchedNow` and `refreshWatched()` call `/my/watched`; `watched.ts` has `titleWatched` and `seasonWatched`. Nav section `yours` (`frame.nav.yours`) holds non-manager Downloads, Calendar and Requests; no Watch entry. No `routes/watch` directory. [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:8-20] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:4-52] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-105]

## Watch-source tables

| Table | Key | Fields | Notes |
|---|---|---|---|
| `watch_state` | `(media_server_id, account_key, title_id, season, episode)` | `account_name`, `kind`, `plays`, `last_watched_at`, `read_at` | Server playlist numbering, raw |
| `trakt_watch_state` | `(user_id, title_id, season, episode)` | `account_name`, `kind`, `plays`, `last_watched_at`, `read_at` | Per person, raw |
| `simkl_watch_state` | `(user_id, title_id, season, episode)` | `kind`, `last_watched_at`, `read_at` | No `plays` column, raw |
| `watched_local` | `(title_id, season, episode)` | `watched`, `last_watched_at`, `pushed_at`, `updated_at`, `updated_by` | Owner only, no `user_id`; not deleted when history is off |

[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-19] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-32] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-13]

Feature 1 defines the fork migration series (`migrations/fork/`) and the own-plays and hidden-plays tables that feature 3 must read for per-person marks. Neither exists in 1.4.22: main ends at `0291_iptorrents_cookie_site.sql` and only `main` and `events` folders exist. [SOURCE: specs/context/decisions/shared-decisions.md:14-22] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1]

## Known gaps and risks (to close in later rounds)

1. Episode order: watch rows store raw `season`/`episode`; shows with `episode_group_id` display `AltSeason`/`AltEpisode`. A next-episode query must pick a mapping rule and treat season 0 specially. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:484-485]
2. Per-person ticks: `watched_local` is owner only; members need feature 1's own-plays table (and route) before the tick works for them.
3. Watch history off: endpoint should answer `enabled:false` with an empty list and the UI needs an empty state that explains the switch; `watched_local` and own plays should still be visible if feature 1 keeps them out of the delete.
4. Download permission: only `manage_library` may call `POST /api/v1/titles/{id}/search`; others should get Ask or no button.
5. Kid accounts: filter by `KidMax` and `AllowedTitleIDs` as the Calendar does; no Kid history from Trakt/Simkl.
6. Performance: one bounded query over the four tables and items, not one per show; large-history timing not measured.
7. No fork migration is needed by feature 3 itself if it stays read-only; a split-days setting needs a settings key and an owner module (decide in round 2).
8. Upstream move risk: each edited upstream file can conflict on repin; prefer new route file, new store file and new frontend module folder, with minimal edits to `routes.go`, `scopes.go`, `scope_routes.go`, `parts/table.go`, `nav.ts`, `openapi.json`, route snapshot and docs.

## Missing pieces after iteration 2

No new table, column or migration is needed for the read-only build. Feature 1 still owns `migrations/fork/` and the own-plays and hidden-plays tables.

- Route: `GET /api/v1/my/up-next` in `mediaservers/routes.go`, `webserver.NeedSignedIn` in `accounts/scopes.go`, entry in `ReadRoutes` in `accounts/scope_routes.go` (a GET route missing there falls back to `ScopeAdmin`), part `Media` in `core/parts/table.go`. Update `openapi.json`, `tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:244-257] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315]
- Response proposal: `{enabled, linked, days, shows:[{title_id, name, year, poster, next:{item_id, season, episode, name, air_date, state, keep_up_to_date}, left, watched, total, last_watched_at}]}`.
- Watch union: `watch_state` via linked accounts (`accountsOf`), `trakt_watch_state`, `simkl_watch_state`; owner only gets Kodi plays and `watched_local`, exactly as `WatchedBy`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-115]
- Next aired item: raw `numbers.season/episode` greater than highest watched regular pair; predicate `json_extract(numbers,'$.season') > 0 AND air_date IS NOT NULL AND air_date <= now` plus `dropped_at IS NULL` and title not removed. Specials (season 0) excluded. Display can swap to alt numbers via the `episode_group_id` rule; watch matching stays on raw numbers with a test for episode-group shows. [SOURCE: fork/holyarrs/app/backend/internal/shows/schedule.go:63-64] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:102-115]
- Module split: `mediaservers` store reads watch rows only; new `library` read helper selects aired items and main-Slot state via `calendarState`. `mediaservers` must not SQL-join `items`/`slots`. [SOURCE: fork/holyarrs/docs/dev/modules.md:45-62] [SOURCE: fork/holyarrs/docs/dev/modules.md:93]
- Split-days setting: `links/up_next_split_days`, default 30, range 1 to 3650, owner module `mediaservers`, routes `GET/PUT /api/v1/settings/up-next` with `NeedOwner`, scope `ScopeAdmin`, part `Media`. No migration because the group already exists. `docs/dev/modules.md` says each settings group has one owner module, and `mediaservers` already writes group `links` for `watch_history`, so the placement follows the rule. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:4-18] [SOURCE: fork/holyarrs/docs/dev/modules.md:93] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:17]
- Kid filter: add `KidMax` and `AllowedTitleIDs` to `mediaservers.Handlers`, wired like `discover`; use `accounts.KidMax` and `mediafiles.Handlers.AllowedTitleIDs`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-24] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129]
- Frontend: new `routes/watch/+page.svelte`, new helper (for example `lib/mediafiles/watch-view.ts`), new `UpNextRow.svelte` and `PosterCell.svelte`, nav entry under `yours` in `routes/(frame)/nav.ts`, `frame.nav.watch` in `messages/en/frame.json`, page strings in `messages/en/watch.json`, `'watch.view'` and `'watch.sort'` added to the `ViewName` union at `lib/core/views.svelte.ts:5`, view switch pattern from `lib/discover/calendar.ts`. Download only with `manage_library`, else Ask or omit. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts:5] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:461-490]
- Required screen and test edits found in iteration 5: add `"/watch": Media` to the `Screens()` map in `app/backend/internal/core/parts/table_screens.go` (beside `"/calendar": Media` at line 51) or `TestEveryScreenHasAPart` fails; update the exact "Your stuff" arrays in `app/frontend/src/routes/(frame)/nav.test.ts` (lines 23, 41, 49). [SOURCE: fork/holyarrs/app/backend/internal/core/parts/screens_test.go:14-38] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:51] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:23] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:41] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:49]
- Frontend structure constraints on the phase files: route-local tests cannot live in `routes/watch/` (only `routes/(home)/`, `routes/(frame)/`, `routes/settings/(home)/` allow them), so Vitest tests go beside the lib helper; every `lib/<module>/` folder needs an `index.ts`; a new module needs a `LAYER` entry in `app/frontend/src/structure-graph.ts` (layer order lines 10-33); modules import only lower layers through `index.ts` and pages import modules only through `index.ts`; `searchBody` is exported from `lib/discover/index.ts:110`. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:5] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:20] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:48] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/index.ts:110]
- Carried questions closed: Trakt/Simkl Kid refusal is `mayUseTrakt` in `requests/routes_my_trakt.go`, reused by Simkl; `watched_cleanup.go` reads only `watch_state` per media-server account and is unaffected by feature 1 own plays. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:28-40] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go:16-61]

## Dependencies on other features (iteration 3)

- Up next needs feature 1 for the per-person own plays and hidden plays tables (`user_plays`, `user_unwatched`) and for the signed-in mark route `POST /api/v1/my/plays` used by the Tick. Feature 3 defines no table and adds nothing to `migrations/fork/`; feature 1 owns that series as its first phase. [SOURCE: specs/context/decisions/shared-decisions.md:14-21] [SOURCE: specs/context/holyarrs/concept/feature-01.md:40-44]
- Up next serves feature 1 as one of three marking surfaces that feed the single Watched history record: the title page, Watch and lists. No other feature reads Up next or its endpoint; features 2, 4, 5, 8, 9 and 10 read feature 1's plays directly. [SOURCE: specs/context/holyarrs/concept/feature-01.md:26] [SOURCE: specs/context/holyarrs/concept/feature-01.md:68]
- The smallest useful version is independent of feature 1: a read-only list from the existing watch tables, with Download gated on `manage_library`, no grid, no split groups and no Tick. Two phases: backend endpoint and list page. [SOURCE: specs/context/holyarrs/concept/feature-03.md:44] [SOURCE: specs/context/holyarrs/concept/feature-03.md:47] [SOURCE: specs/context/holyarrs/concept/feature-03.md:51-53]

## Screens and their phases (iteration 3)

| Concept section | Images | Phase | Needs |
|---|---|---|---|
| Watch as posters | `watch-d.jpg`, `watch-p2.jpg` | Phase 4 grid; download rail in Phase 5 | Poster cards with progress and next episode; "next to what is downloading" needs the Downloads-in-progress panel beside the list |
| Watch as a list | `watch-list-d.jpg`, `watch-p1.jpg` | Phase 3 | List row with next episode, progress, server state, sort |
| Tick Severance S2 E3 | `watch-after-d.jpg`, `watch-after-p.jpg` | Phase 6 | Tick route from feature 1, row moves to S2 E4, watched count updates, row goes to top |
| Open all of Up next | `upnext-d.jpg`, `watch-p3.jpg` | Phase 5 | Watching recently vs Haven't watched in a while split, most-recent-show header, Download button |

## Break scenarios (iteration 3)

- **Kid accounts:** apply `KidMax` and `AllowedTitleIDs` like `discover/calendar.go`; Trakt/Simkl sign-in is refused for a member with a `MaxRating` by `mayUseTrakt`, so Kid Up next uses media-server history and later own plays only. [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-24] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:28-47]
- **Watch history off:** `SetWatchHistory(false)` deletes the three watch tables and clears read/mark settings; `watched_local` survives and `WatchedBy` returns `enabled:false`. Endpoint returns `enabled:false`; page explains the switch; own plays must later be read before the early return. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-52] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-35] [SOURCE: specs/context/holyarrs/concept/feature-01.md:91]
- **Deleted person:** `removePersonRow` deletes `trakt_watch_state` and `simkl_watch_state`, `endOutsideLinks` deletes `user_links`, so `accountsOf` returns nothing and server-account `watch_state` rows become unreachable; new feature 1 tables must be added to `store_delete_person.go`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:70-77] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:27-38] [SOURCE: fork/holyarrs/app/backend/internal/accounts/reset_owner.go:164-175] [SOURCE: specs/context/decisions/shared-decisions.md:34]
- **Deleted title:** Library remove sets `titles.state = 'removed'` and marks Slots removed but keeps the titles row, so watch rows stay; filter `titles.state != 'removed'`. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276-282] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:231]
- **Episode order and specials:** watch rows store raw numbers; display swaps to `AltSeason`/`AltEpisode` only when `episode_group_id` and both alt values exist; specials stay season 0; aired predicate uses `json_extract(numbers,'$.season') > 0`. Match and find next on raw regular numbers, display alt numbers, and test an episode-group show. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:102-115] [SOURCE: fork/holyarrs/app/backend/internal/shows/schedule.go:63-64]
- **Large libraries:** per-person reads use the leading keys of each watch table and `items_title`; `marks` builds unchunked `IN (?,...)` lists, so batch title ids to stay under SQLite's variable limit. Timings not measured. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:451-459] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:680] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:86-101]
- **Upstream move and tests:** fork series protects migration numbering; route edits need `TestOpenAPIGenerated` and the route snapshot; everyday commands are `go build ./...`, `go vet ./...`, `go test ./...`, `npm --prefix app/frontend run check`, `lint`, `test`, `go test -tags structure ./app/backend/tools/structurecheck`, and an e2e project run. [SOURCE: fork/holyarrs/docs/dev/testing.md:31-45] [SOURCE: fork/holyarrs/docs/dev/testing.md:151]

## Verification (iteration 4)

- All five key questions are answered; no key question remains open.
- Rejected earlier claim: there is no `calendar` Playwright project in 1.4.22 (`fork/holyarrs/app/frontend/playwright.config.ts:38-61`; nearest is `calendartoday`; `testing.md:57-76` lists no calendar). A new `watch` project must be added to `playwright.config.ts` projects array, e2e specs go under `app/tests/upnext/` (`testing.md:94`), the run command is `npm --prefix app/frontend run e2e -- --project=watch`, and a new `/watch` page must be added to `pages` or `notAudited` in `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:15-31`. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:38-61] [SOURCE: fork/holyarrs/docs/dev/testing.md:57-95] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:15-31]
- Migration series is hardcoded in more places than the folder: `store.go:179-184` loads only `migrations/main` and `migrations/events`; `store.go:227-243` plans and migrates only those two; `store.go:353-370` `SchemaVersions` loops only those two; `migrate.go:197,219-225,345` hardcodes `schema_migrations`. Phase 1 edits `store.go` and `migrate.go` for a third series with `fork_schema_migrations`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:179-184] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:227-243] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:353-370] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:195-225]
- Migration assertions: `TestMigrationsUnchanged` walks only `main`/`events` under a `migrations` parent (`snapshot_test.go:71-104`), so `migrations/fork` does not change `baseline-migrations.txt`; `TestLoaderRejectsSessionStatements` loops only main and events (`migrate_rules_test.go:26`) and must add fork; `TestUpgradeFromOlderSchemas` asserts one `schema_migrations` row per main migration and one `main-pre-update-` backup (`upgrade_path_test.go:171-183`). [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71-104] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go:23-31] [SOURCE: fork/holyarrs/app/backend/internal/core/database/upgrade_path_test.go:171-183]
- Exact route-change commands: from `app/backend/cmd/holyarrs`, `go test -run TestOpenAPIGenerated -update .` (or `go generate ./app/backend/cmd/holyarrs`; `openapi.go:15`); `go test -tags structure ./app/backend/tools/structurecheck -update` (`snapshot_test.go:21,152-183`); `go run ./app/backend/tools/apidoc` (`tools/apidoc/main_test.go:11-30`). [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:12-16] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: fork/holyarrs/app/backend/tools/apidoc/main_test.go:11-30]
- Dashboard citation WARNs were quote formatting, not wrong claims: `watched_mine.go:15-25`, `kid_max.go:14-24` (`v.Max` at line 21), `discover/calendar.ts:301-303`.
- Concept reuse list holds: all nine files exist in 1.4.22, `frame.nav.yours` is "Your stuff" (`frame.json:10`, `nav.ts:97`), and `words_test.go:14-15` does not ban "Watch" or "Up next". `watched_cleanup.go` reads only `watch_state` (`store_watched_cleanup.go:15-19`).

## Verification (iteration 5)

- All five key questions are answered; no key question remains open. Every remaining reopened anchor matched earlier claims (`routes.go:67`, `scopes.go:112/128/442`, `scope_routes.go:244-257/315`, `parts/table.go:525`, `calendar.go:42-49/148-150/482-486/594-647/680`, `nav.ts:97`, `discover/calendar.ts:301-303`), and all eight feature-3 screenshots exist.
- Corrected earlier anchor: `lib/core/views.svelte.ts:8` is `VIEW_SEED_WAIT`; the `ViewName` union is line 5 (`views.svelte.ts:5`). The proposal adds `'watch.view'` and `'watch.sort'` there.
- Two required edits were missing from the Phase 3 list and are now added: `"/watch": Media` in `app/backend/internal/core/parts/table_screens.go` (checked by `TestEveryScreenHasAPart`, `screens_test.go:14-38`) and updated expected arrays in `app/frontend/src/routes/(frame)/nav.test.ts` lines 23, 41, 49.
- Frontend structure rules now recorded for Phase 3: no tests in `routes/watch/` (`structure.test.ts:5,20`), `index.ts` required in every lib module folder (`structure.test.ts:48`), new module needs a `LAYER` entry (`structure-graph.ts:10-33`), and `searchBody` is exported from `lib/discover/index.ts:110`.
- Simkl sign-in refusal uses the same `mayUseTrakt` guard as Trakt (`routes_my_simkl.go:67,79,134`; `routes_my_trakt.go:32-40`). Settings group ownership rule confirmed (`docs/dev/modules.md:93`; `mediaservers` writes `links` at `store_watch.go:17`).

## Proposed build phases

Final after iteration 4 verification. Phases 2-6 are each committable alone; Phase 1 is owned by feature 1.

### Phase 1: Fork migration series and feature 1 own plays (owned by feature 1)
- Goal: create `migrations/fork/` with the `fork_schema_migrations` bookkeeping table and the own-plays and hidden-plays tables that Up next reads.
- Files: `app/backend/internal/core/database/migrate.go` (generalise `plan`, `version` and `migrate` off the hardcoded `schema_migrations` table at lines 197, 219-225, 345 or add a fork path), `app/backend/internal/core/database/store.go` (third `fs.Sub(embedded, "migrations/fork")` beside lines 180/183, third `plan`/`migrate` step after line 231, and `SchemaVersions` at line 355), new `app/backend/internal/core/database/migrations/fork/*.sql`, `migrate_rules_test.go:26` loop, `accounts/store_delete_person.go`, feature 1 routes/stores.
- Data/API changes: new `fork_schema_migrations` table and fork series running after main and events on `holyarrs.db` with the same backup and checks; own-plays and hidden-plays tables; no Up next API yet.
- Tests: add fork assertions to `migrate_rules_test.go` and `upgrade_path_test.go`; `go build ./...`, `go vet ./...`, `go test ./app/backend/internal/core/database/...`, `go test ./...`, `go test -tags structure ./app/backend/tools/structurecheck` (fork folder is not in `baseline-migrations.txt`; only rerun `-update` if a route/migration/main/events snapshot changes).
- Depends on: nothing; prerequisite for any per-person mark.
- Upstream-move risk: `store.go` and `migrate.go` are upstream files and may conflict on a newer release; the new `migrations/fork/` folder does not change `TestMigrationsUnchanged` (it walks only `main`/`events`) and does not collide with upstream main numbers. Fork SQL reading upstream `watch_state`, `titles` or `items` must be re-checked when upstream alters those tables.
- Acceptance: a 1.4.22 database opens, fork series runs once after main, `fork_schema_migrations` holds its rows while `schema_migrations` stays at the main count, second start runs none, one checked pre-update backup is made and not duplicated, person delete clears fork tables.

### Phase 2: Read-only Up next backend from existing watch history
- Goal: `GET /api/v1/my/up-next` for the signed-in person from `watch_state`, `trakt_watch_state`, `simkl_watch_state` (and owner `watched_local`), with per-person accounts, next aired episode, remaining count, watched count, total, `last_watched_at`, and Slot state per item.
- Files: new `mediaservers/store_upnext.go` and `mediaservers/routes_upnext.go`, new `library/upnext.go` (aired episodes plus main Slot state), registration in `mediaservers/routes.go` at the `my/watched` block, `NeedSignedIn` in `accounts/scopes.go`, entry in `ReadRoutes` in `accounts/scope_routes.go`, part `Media` in `core/parts/table.go`, `KidMax`/`AllowedTitleIDs` fields on `mediaservers.Handlers`, `openapi.json`, `tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`.
- Data/API changes: new route `GET /api/v1/my/up-next` returning `{enabled, linked, days, shows:[{title_id, name, year, poster, next, left, watched, total, last_watched_at}]}`; signed-in, read scope, part `Media`; no table.
- Tests: Go handler tests with fake watch rows beside the new files; permission and Kid tests; from `app/backend/cmd/holyarrs` run `go test -run TestOpenAPIGenerated -update .`; from repo root run `go test -tags structure ./app/backend/tools/structurecheck -update` then `go run ./app/backend/tools/apidoc`; run `go build ./...`, `go vet ./...`, `go test ./app/backend/internal/mediaservers/...`, `go test ./app/backend/cmd/holyarrs/...`, `go test ./...`.
- Depends on: Phase 1 only for own marks; read-only version can ship on existing watch tables.
- Upstream-move risk: edits to `routes.go`, `scopes.go`, `scope_routes.go`, `parts/table.go`, `openapi.json`, route-table snapshot, `docs/dev/api-routes.md`; keep logic in new store file. A newer release adds routes/migrations to the same snapshot files, so re-run the update commands after rebasing.
- Acceptance: endpoint returns `enabled:false` when history off; no next aired episode drops the show; Kid filter hides disallowed titles; removed titles (`titles.state = 'removed'`) absent; one query set for whole list; route-table snapshot and API doc tests green.

### Phase 3: Watch page and list view
- Goal: new `routes/watch` page with the list view, next episode, progress "12 of 19", last-watched sort and Tick for people who may mark.
- Files: `app/frontend/src/routes/watch/+page.svelte`, new helper files under `app/frontend/src/lib/mediafiles/` or a new `lib/upnext/` (new module folder needs `index.ts` and a `LAYER` entry in `app/frontend/src/structure-graph.ts`, lines 10-33; reuse existing `mediafiles` or keep the page importing `discover` and `mediafiles` through their `index.ts`), `routes/(frame)/nav.ts` entry under `yours` (label `frame.nav.yours` = "Your stuff", `frame.json:10`), update expected arrays in `routes/(frame)/nav.test.ts` (lines 23, 41, 49), add `"/watch": Media` to `Screens()` in `app/backend/internal/core/parts/table_screens.go` (beside line 51), add `'watch.view'` and `'watch.sort'` to the `ViewName` union in `app/frontend/src/lib/core/views.svelte.ts:5`, `messages/en/*.json`, `app/frontend/playwright.config.ts` new `watch` project, new `app/tests/upnext/*.spec.ts`, `app/tests/whole-app/phone-audit.spec.ts` `/watch` entry. Route-local Vitest tests are not allowed in `routes/watch/` (only `routes/(home)/`, `routes/(frame)/`, `routes/settings/(home)/` may hold tests; `structure.test.ts:5,20`), so put helper tests beside the lib helper.
- Data/API changes: consumes Phase 2 endpoint; Tick calls feature 1 mark route, not owner-only `PUT /titles/{id}/watched`.
- Tests: Vitest helper tests beside the lib helper, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` (includes `nav.test.ts` and `structure.test.ts`), `npm --prefix app/frontend run build`, `go test ./app/backend/internal/core/parts/...`, `go test -tags structure ./app/backend/tools/structurecheck`, `npm --prefix app/frontend run e2e -- --project=watch`, `npm --prefix app/frontend run test:e2e:phone-audit`.
- Depends on: Phase 2 and feature 1 mark route for member ticks.
- Upstream-move risk: nav, message key, `playwright.config.ts` project-list, `table_screens.go` Screens row, `nav.test.ts` expectation and `views.svelte.ts` ViewName union conflicts; new route folder and module are low conflict.
- Acceptance: list works on phone and desktop in light/dark and RTL; empty state explains watch history off; no Download shown to users without `manage_library`; `/watch` is covered by the phone audit; the `watch` Playwright project passes; `TestEveryScreenHasAPart` and `structure.test.ts` pass with the new page and nav row.

### Phase 4: Poster grid view
- Goal: card/grid view reusing Calendar view switch pattern with `PosterCell` and progress bar.
- Files: `routes/watch` page, new `PosterCell` component, view/sort helper store, message keys, tests; extend the `watch` project spec and phone-audit coverage.
- Data/API changes: none beyond Phase 2.
- Tests: Vitest view/sort tests, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run e2e -- --project=watch`, `npm --prefix app/frontend run test:e2e:phone-audit` (plus `a11y`/`phone` layout projects if the layout changes).
- Depends on: Phase 3.
- Upstream-move risk: low if Calendar helpers are imported rather than edited; `playwright.config.ts` project list may conflict.
- Acceptance: view choice saved like Calendar; cards show next episode, progress and server state.

### Phase 5: Full Up next page with groups, sort and Download
- Goal: split "watching recently" and "haven't watched in a while" by adjustable days (for example 30), Download for permitted users and Ask for others, header with most recent show.
- Files: Up next page route or mode of `routes/watch`, split-days setting in `mediaservers` (`links/up_next_split_days`, routes `GET/PUT /api/v1/settings/up-next`; `mediaservers` already writes group `links` for `watch_history`, matching the one-owner-per-group rule at `docs/dev/modules.md:93`), Download action reusing `searchBody` from `lib/discover/index.ts:110`, message keys, tests.
- Data/API changes: new settings key `up_next_split_days` in group `links`, default 30; `days` already in `GET /api/v1/my/up-next`; no migration (the settings CHECK already allows `links`, migration `0023_alert_settings.sql:6`).
- Tests: Go settings test in `internal/core/database/settings_test.go` or the owning package; Vitest grouping tests; `npm --prefix app/frontend run e2e -- --project=watch` for download and ask flows; `go test ./...`; rerun the openapi, route snapshot and apidoc commands for the new settings routes.
- Depends on: Phases 2-4.
- Upstream-move risk: settings group ownership, route-table snapshot and message keys (rerun the openapi, snapshot and apidoc commands after a rebase).
- Acceptance: split default works with no setting; missing episode Download appears only with `manage_library`; groups change when days value changes.

### Phase 6: Tick moves the row and updates totals
- Goal: ticking an episode advances the row to the next episode, increments watched count and moves row to the top when sorted by last watched.
- Files: Watch page state, feature 1 mark route client, optimistic update logic and tests.
- Data/API changes: none new; reads feature 1 play response and refreshes list.
- Tests: Vitest state tests; Go API tests for own marks; `npm --prefix app/frontend run e2e -- --project=watch` for the tick flow; `go test ./...`.
- Depends on: Phases 3 and 5 plus feature 1 routes.
- Upstream-move risk: low in new files; watch feature 1 route field names.
- Acceptance: tick updates next episode, watched count and order without full reload; failed mark restores previous state.

## Corrections after review

- The line "no screen is left out" was wrong: the phone tab bar, the Movies to watch panel, the header buttons and the full Up next page had no building phase. Phases 006 and 010 build them.
- The phone tab bar is not built by phase 010: `011/manage-into-profile` makes that change (shared decision 68).
- All build specs stand on release 1.4.26, newest main migration 0338 (shared decision 130). This research read 1.4.22, so check every cited file and line again.
