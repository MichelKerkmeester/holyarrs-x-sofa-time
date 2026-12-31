# Iteration 1: What exists today for Viewing activity and Wrapped in HolyArrs 1.4.22

## Focus
Round 1 of 5. Verify the current 1.4.22 code behind feature 9 (`specs/context/holyarrs/concept/feature-09.md`) and re-check every file and claim the concept names, since the notes were written against 1.4.12. Also read `specs/context/decisions/shared-decisions.md`, `fork/holyarrs/AGENTS.md`, `fork/holyarrs/docs/dev/architecture.md` and `fork/holyarrs/docs/dev/modules.md`, and reuse the groundwork rules in the 001/002 research lineages instead of re-deriving them.

## Actions Taken
1. Read state files, config, strategy, registry and shared decisions before any research.
2. Read `fork/holyarrs/AGENTS.md` (55 lines), `docs/dev/architecture.md` (131 lines), `docs/dev/modules.md` (140 lines) and the content of `feature-09.md`, `feature-01.md`, `feature-07.md`, `feature-08.md`.
3. Checked existence and line counts of all seven files named in `feature-09.md`, the migrations folder tail, and searched for `wrapped`, `user_views`, `my/activity` across backend and frontend.
4. Opened the playback schema, `store_playback.go` query code, `routes_playback.go`, `store_watch.go`, `watched_mine.go`, the saved-views whitelist, delete-person list, part tables, scopes, docs `media-servers.md` and the playback Svelte page.
5. Read the groundwork rule sections in `specs/001-holyarrs-code-skill/.../lineages/{backend,frontend,build-test-repin}/research.md` and the design inventory headings in `specs/002-holyarrs-design-system/.../lineages/holyarrs-inventory/research.md`.

## Findings
1. All seven files the concept names still exist at release 1.4.22 with the same paths: `0222_plex_playback.sql` (40 lines), `store_playback.go` (520), `routes_playback.go` (214), `routes/activity/playback/+page.svelte` (71), `0112_watch_state.sql` (19), `store_watch.go` (394), `docs/library/media-servers.md` (240). All 1.4.22 version markers agree (`VERSION` = 1.4.22). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:10]
2. Concept claim "counts plays and watch time per day on the Playback page" holds: `readPlayback` builds `Days` with `substr(started_at, 1, 10)`, `plays`, `SUM(watch_ms)`, plus top titles/viewers/libraries and method totals. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:483] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:505]
3. Concept claim "owner and admin only access to playback, owner only to change it" holds in code: read routes are `NeedUsers` in `scopes_playback.go` and the handler checks `RoleOwner || RoleAdmin` with a browser session; write routes are `NeedOwner`. But `docs/library/media-servers.md:140` says "sign in as the HolyArrs owner", which contradicts the admin read path. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_playback.go:8] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_playback.go:34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_playback.go:74] [SOURCE: fork/holyarrs/docs/library/media-servers.md:140]
4. No personal month, Wrapped, summary or sharing feature exists in 1.4.22. `rg -i "wrapped|my/activity|user_views"` finds no month/Wrapped code; the only personal watch endpoint is `GET /api/v1/my/watched` (signed-in, returns watched movie ids and episode counts per season, not dates). [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:52] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:27]
5. `plex_playbacks` is keyed by `media_server_id`, `session_key`, `account_key`, `item_key`; it has no `user_id` and no season/episode column. It stores display `person`, `title` text, optional `title_id` with `ON DELETE SET NULL`, UTC `started_at`/`seen_at`, `watch_ms`, and later columns `stream_details`, `plex_thumb`, `source_part`, `file_id`, `version_id` (lines 34-38). Only Plex, Jellyfin and Emby servers with `monitor_playback = 1` feed it. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:10] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:58]
6. Concept claim "plex_playbacks names people by the server's account ... matching needs user_links" holds. `accountsOf` in `watched_mine.go` resolves `accounts.LinksOfPerson` through `user_links` (provider = server kind, external id = `account_key`) and adds a Plex server's account `1` when the person is the matching Plex link by name. This helper is in package `mediaservers` and operates on `watchReader`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:121] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:135]
7. Concept claim "Playback page uses UTC days ... a personal grid should use the person's own time zone, which HolyArrs does not store yet" holds. `started_at` is written with `database.FormatTime(at)` (UTC), day buckets use `substr(started_at, 1, 10)`, and the `from`/`through` filter parses `time.DateOnly` in UTC. The `users` table has no time zone column (0008_accounts.sql; no timezone column found in accounts or main migrations); the only `time_zone` is `titles.time_zone`, a show's broadcast time zone. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:191] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:505] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_playback.go:165] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0020_shows.sql:10]
8. Concept claim "watch_state keeps only the last watch date and a play count per episode" holds: PK `(media_server_id, account_key, title_id, season, episode)` with `plays` and `last_watched_at`, merged with `max(coalesce(last_watched_at, ''), ...)`. `SetWatchHistory(false)` deletes rows from `watch_state`, `trakt_watch_state` and `simkl_watch_state` in the same write; it leaves `watched_local` alone. `watched_local` has no `user_id` (owner marks only). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:30] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:44] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:4]
9. Concept claim "watch time comes from intervals observed between polls, short plays can be missed" holds: poll interval is 5 s and max gap 2 polls (10 s); `watch_ms` grows only when both the previous and current sample are `playing` and the gap is valid; `docs/library/media-servers.md:142` documents missed short streams and a 30-minute resume window staying one play. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/playback.go:19] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:195] [SOURCE: fork/holyarrs/docs/library/media-servers.md:142]
10. `user_views` exists (migration 0115: `user_id`, `name`, `value` JSON, PK `(user_id, name)`), reached via `GET`/`PUT /api/v1/my/views`, but `accounts/saved_views.go` accepts only the hardcoded `viewNames` keys (13 entries) and silently drops unknown names; values are capped at 256 bytes compact JSON. `removePersonRow` already clears `user_views` for a removed person. A new visibility key in `user_views` therefore requires editing upstream `accounts/saved_views.go`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:4] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:22] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:43] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:49]
11. Source-of-truth conflict between concept and shared decisions: `feature-09.md` says the smallest version reads `plex_playbacks` (with `watch_state` fallback) and keeps visibility in `user_views`, with no new table; `shared-decisions.md` assigns "Own plays and hidden plays" to feature 1 (read by 2,3,4,5,8,9,10), "Personal ratings" to feature 7 (read by 5,8,9,10), and lists feature 9 as a reader only, not a table owner; feature 9 is also absent from the fork-migration-series reader list (4,5,7,8,10). `feature-08.md` also proposes keeping its profile visibility in `user_views` even though shared decisions make feature 8 the owner of "Favourites and profile settings". Resolution is deferred to iteration 2; do not design directly around the concept's storage claim. [SOURCE: specs/context/holyarrs/concept/feature-09.md:30] [SOURCE: specs/context/holyarrs/concept/feature-09.md:41] [SOURCE: specs/context/decisions/shared-decisions.md:20] [SOURCE: specs/context/decisions/shared-decisions.md:21] [SOURCE: specs/context/decisions/shared-decisions.md:24] [SOURCE: specs/context/holyarrs/concept/feature-08.md:69]
12. Rules that bind the build: "Activity" is a banned word in labels, API names, descriptions and docs (`words_test.go`), so name the screen and new routes without it; the existing `/activity/playback` release path stays. Every route needs a permission (`RoutePerms`), an explicit scope (`ReadRoutes` or `RouteScopes`, GET must be in one), a part owner (`core/parts`), updated `route-table.txt` snapshot, `openapi.json` and `docs/dev/api-routes.md`. Every screen needs a part owner (`table_screens.go`) and phone-audit entry. English text goes in `messages/en/<module>.json`. Main migrations end at `0291_iptorrents_cookie_site.sql`; `plan()` applies only versions above the recorded max and raises `NewerDataError` when the database is newer than the build; shared decisions require any fork tables in feature 1's `migrations/fork/` series. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_playback.go:5] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:29] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:219] [SOURCE: specs/context/decisions/shared-decisions.md:14]

## Ruled Out
- Reading the personal month grid from `watch_state` as the primary source: it keeps only a `plays` count and one `last_watched_at` per episode, so it cannot place separate plays/rewatches on days and puts a binge on the last date.
- Treating `plex_playbacks.person` as a stable person key: it is a display name; matching must go through `user_links` via `accountsOf`.
- Reusing `watched_local` for personal plays: migration 0220 has no `user_id` column and is owner-only.

## Dead Ends
- Searching for an existing wrapped/month route or component in the 1.4.22 frontend/backend returned no hits (no dead end created; this is a missing feature).
- No existing browser image-export or share-image helper outside the canvas use in `routes/(home)/art-check.ts` (only colour probing); the Wrapped image export needs new code.

## Edge Cases
- Ambiguous input: concept says the month falls back to `watch_state` when monitoring is off; shared decisions says feature 9 reads feature 1's own plays and feature 7's ratings. Selected narrow interpretation for iteration 1: verify 1.4.22 facts and record the conflict as a finding; defer the storage decision to iteration 2.
- Contradictory evidence: docs `media-servers.md:140` says only the owner sees playback while code allows admins to read; code wins (routes_playback.go:34-45). Concept storage claims conflict with `shared-decisions.md` (finding 11); both cited, unresolved.
- Missing dependencies: the feature 1 and feature 7 research runs are only at iteration 1 and have no `research.md` yet, so exact table/column names from features 1 and 7 are not available; used their concept sketches (`user_plays`, `user_unwatched`, `ratings`) only as provisional names.
- Partial success: all Round 1 verification checks succeeded; status `complete`.

## Sources Consulted
- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-09.md`, `feature-01.md`, `feature-07.md`, `feature-08.md`
- `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md`, `docs/dev/modules.md`
- `fork/holyarrs/VERSION`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0020_shows.sql`
- `fork/holyarrs/app/backend/internal/mediaservers/store_playback.go`
- `fork/holyarrs/app/backend/internal/mediaservers/routes_playback.go`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go`
- `fork/holyarrs/app/backend/internal/mediaservers/playback.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes_playback.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/kid_max.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_playback.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go`
- `fork/holyarrs/app/frontend/src/routes/activity/playback/+page.svelte`
- `fork/holyarrs/app/frontend/src/lib/mediaservers/PlexPlayback.svelte`
- `fork/holyarrs/docs/library/media-servers.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend,build-test-repin}/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`

## Assessment
- New information ratio: 0.75 (6 of 12 findings are new code-level anchors, gaps or conflicts; 6 are partially new confirmations/corrections of concept claims)
- Questions addressed: Q1 (current 1.4.22 state and concept claim re-check)
- Questions answered: Q1

## Reflection
- What worked and why: reading the named files first and grepping for negative evidence (`wrapped`, `my/activity`, `user_views`) quickly separated existing behaviour from missing features; the groundwork lineages supplied the route/part/test rules without re-reading the structure checks.
- What did not work and why: the feature 1 and 7 research outputs do not exist yet, so their table names are provisional; the concept's storage plan also conflicts with shared decisions, which blocks a final schema/API design until iteration 2 reconciles it.
- What I would do differently: read the shared-decisions table before the concept's "what to build" section and flag the ownership conflict earlier, then check feature 1/7 status before drafting API shapes.

## Questions Answered
- What exists today for 'Viewing activity and Wrapped' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Questions Remaining
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus
Round 2: Determine the exact missing pieces and resolve the source conflict: whether the personal month reads feature 1's own plays (`user_plays`/`user_unwatched`), feature 7's ratings, the legacy `plex_playbacks`/`watch_state` rows, or a merge, then name exact tables, columns, keys, indexes, routes, permissions, scopes, part owners and frontend files. Check whether feature 1 and 7 research has advanced (their `research.md` and iteration files) before fixing names.

## SCOPE VIOLATIONS
None.

## Screens in feature-09.md (tracked for research.md)
- Your month, desktop: `shots/activity-d.jpg`
- Your month, phone: `shots/activity-p1.jpg`
- Open November (Wrapped card), desktop: `shots/wrapped-d.jpg`
- Open November (Wrapped card), phone: `shots/activity-p2.jpg`
