# Iteration 1: Existing Watched history code in HolyArrs 1.4.22

## Focus
Round 1 of 5: What exists today for 'Watched history' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

I opened every file named in `specs/context/holyarrs/concept/feature-01.md`, checked the 1.4.22 migration runner and route tables, and checked the existing frontend parts. The concept notes were written against 1.4.12. All 13 listed files still exist at the same paths. Most claims hold, and the gaps they name still exist. New findings are the exact 1.4.22 details: `watched_local` cascades on title delete, match changes delete watch history rows, `tmdb_movie_follows` now exists separately, and the Trakt/Simkl Kid block sits in `mayUseTrakt`.

## Actions Taken
- Read `specs/context/decisions/shared-decisions.md`, the concept page and `feature-01.md`.
- Read `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md`, `docs/dev/modules.md`.
- Checked all 13 cited code and migration files for existence and content.
- Checked `migrate.go`, `store.go`, route table, permission and scope files, change-match cleanup, and delete-person cleanup.
- Searched the two earlier research lineages for existing rules and recipes and used them instead of re-deriving them.

## Findings
1. All 13 files listed under "Existing code to reuse" exist at the stated paths in 1.4.22. Line counts: `routes_watched_local.go` 60, `store_watched_local.go` 78, `watched_mine.go` 190, `watched_push.go` 115, `store_delete_person.go` 72, `0220_watched_local.sql` 13, `0112_watch_state.sql` 19, `0222_plex_playback.sql` 40, `0054_tmdb_follows.sql` 11, `0021_show_asks.sql` 74, `0002_domain.sql` 291, `EpisodeList.svelte` 95, `Sheet.svelte` 311, `HideSheet.svelte` 143, `watched.svelte.ts` 20. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:15]
2. The migration rule in shared-decisions is confirmed in 1.4.22. `loadMigrations` refuses two files with one number, and `plan` applies only versions higher than `cur` and refuses data newer than this build. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:151] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:168] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:219] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:241] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:245]
3. Main migrations end at `0291_iptorrents_cookie_site.sql`; only `migrations/main` and `migrations/events` exist and are embedded; there is no `migrations/fork` folder or second bookkeeping table yet. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:45] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:180] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:355] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1]
4. `PUT /api/v1/titles/{id}/watched` is still owner only (`auth=owner scope=admin part=media`) and has no frontend caller or button. It accepts `watched`, `season`, `episode` and RFC 3339 `last_played`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:891] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:23] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:66]
5. `GET /api/v1/my/watched` still returns only movie ids and episode counts per show and season, not episode numbers, dates or sources. Route is `auth=signed_in scope=read part=media`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:243] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:24]
6. `WatchedBy` still returns early when watch history is off, merges Trakt, Simkl, Kodi and linked server accounts, and reads `watched_local` marks only for the owner. It returns counts per season. Trakt and Simkl rows join by `title_id` resolved from Library titles. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:32] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:62] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:103]
7. `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state`, and clears watch read marks and Simkl seen keys. It does not touch `watched_local`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:44] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:50] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:57]
8. `watched_local` is keyed by `(title_id, season, episode)` and has `ON DELETE CASCADE` on `titles(id)`, not `SET NULL`. It has no `user_id` and no TMDB id. The concept's new `user_plays`/`user_unwatched` tables, and the `SET NULL` rule for titles leaving the Library, are all still missing. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:4] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:12]
9. `playedSince` checks `watch_state` for any account on any server, with no person filter. This confirms the concept warning: personal marks need a person-scoped version, or another person's play can undo a personal hidden mark. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:73]
10. `watch_state` has a play count and one `last_watched_at` per server account and episode. `plex_playbacks` stores one row per monitored Plex playback with `started_at`, `title`, `item_key`, `account_key` and nullable `title_id`, and has no season or episode column. It also receives Tautulli imports. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:14] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:10] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_tautulli.go:45]
11. `tmdb_follows` accepts only `kind = 'show'`. Movies have a separate `tmdb_movie_follows` table with no `kind` column. New per-person play tables should not copy the single-kind limit. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:6] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql:3]
12. `asks.ref` stores refs such as `tmdb:<id>` and `tvmaze:<id>`, and `items.air_date` exists for episodes and movies. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0021_show_asks.sql:30] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:95]
13. A title match change calls `ForgetMatchTx`, which deletes `watch_state`, `trakt_watch_state`, `simkl_watch_state` and `watched_local` rows keyed by `title_id`. Any new per-person play table that stores `title_id` needs an explicit rule here so a re-match does not destroy or orphan personal rows. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:14] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:19]
14. Person removal is a hand-written list in `removePersonRow`, including `trakt_watch_state` and `simkl_watch_state`. The new per-person tables are not in that list yet. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:34]
15. Only Kodi receives marks written back (`PushWatched` filters `m.Kind == "kodi"`). The concept claim is correct. `markLocalPushed` only marks pushed after Kodi has the item. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_push.go:15] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_push.go:50]
16. The Kid block on Trakt and Simkl is `mayUseTrakt`: it refuses a member with `MaxRating != ""` (a Kid), anyone without `ask`, and plugins. Simkl reuses the same check. This confirms the concept claim that Kids cannot link Trakt or Simkl. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:32] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:62]
17. The frontend building blocks in the concept still exist: shared `watched.svelte.ts` calls `/my/watched`; `WatchedMark.svelte` is a passive badge; `EpisodeList.svelte` has `status`, `action` and `after` snippets per row; `Sheet.svelte` supports `placement` (including `bottom`) and dialog behaviour; `HideSheet.svelte` uses a toast with an Undo action. [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:15] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/WatchedMark.svelte:1] [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:25] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte:55] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/HideSheet.svelte:67]
18. A downloads History page already exists at `app/frontend/src/routes/downloads/history` with the label "History". The concept's naming choice for a separate "Watched history" is still needed. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/downloads.json:621] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/frame.json:19]
19. The earlier code-skill research already fixes the route, permission, part, migration and test rules to reuse, including: every route needs a part owner and an explicit GET scope; route/permission changes update `openapi.json`, the route snapshot and `docs/dev/api-routes.md`; new migrations update the migration baseline snapshot; new files are better than editing upstream files. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:58] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:52] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:56]

## Ruled Out
- Checking whether the concept's 13 files had moved or been deleted: all still exist.
- Assuming a `migrations/fork` folder already exists: it does not.
- Assuming the concept's claim that `WatchedBy` can show movie/episode dates: it cannot; it returns only ids and counts.
- Re-deriving module, route, permission, part and test rules from scratch: the earlier lineages cover them, so this run only rechecks code-specific facts.

## Dead Ends
- Looking for a per-person watch table already in 1.4.22: none exists; `watched_local` is owner-only and keyed by `title_id`.
- Looking for episode numbers or dates in any watched API: `GET /api/v1/my/watched` has neither; `watch_state` keeps only the latest date per account/episode.

## Edge Cases
- Ambiguous input: none material. The concept uses "current" and "1.4.22"; I checked against the checked-out `VERSION` = 1.4.22.
- Contradictory evidence: none. One wording nuance: `tmdb_follows` is not the only follows table, because `tmdb_movie_follows` now exists for movies.
- Missing dependencies: none. The earlier research lineages and all concept files were available.
- Partial success: none for this round.

## Sources Consulted
- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-01.md`
- `fork/holyarrs/AGENTS.md`
- `fork/holyarrs/docs/dev/architecture.md`, `docs/dev/modules.md`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go`, `routes_watched_local.go`, `watched_mine.go`, `store_watched_local.go`, `store_watch.go`, `watched_push.go`, `store_change_match.go`, `store_tautulli.go`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go`, `store.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql`, `0021_show_asks.sql`, `0054_tmdb_follows.sql`, `0056_tmdb_follows_movies.sql`, `0112_watch_state.sql`, `0220_watched_local.sql`, `0222_plex_playback.sql`, `0291_iptorrents_cookie_site.sql`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`, `kid_max.go`, `scope_routes.go`
- `fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go`, `routes_my_simkl.go`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts`, `watched.ts`, `WatchedMark.svelte`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte`
- `fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/HideSheet.svelte`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/downloads.json`, `frame.json`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`

## Assessment
- New information ratio: 0.61
- Questions addressed: Question 1 (existing code and concept claims).
- Questions answered: What exists today for 'Watched history' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Reflection
- What worked and why: Opening every concept-named file and the central route/migration tables gave a direct claim-by-claim check, and searching the earlier lineages avoided redoing module rules.
- What did not work and why: I could not verify the "nine main migrations added between 1.4.12 and 1.4.22" claim from the working tree alone, because 1.4.12 is not checked out here. I recorded it as unverified context, not a failure.
- What I would do differently: In round 2, map every missing table, route, permission and frontend piece into the ordered phase plan, and verify the exact column types and test commands against the existing test helpers.

## Recommended Next Focus
Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
