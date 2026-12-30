# Iteration 1: What exists today for Watchlist and personal lists in 1.4.22

## Focus
Round 1 of 5: inventory the HolyArrs 1.4.22 code for anything that serves a Watchlist or personal list, and re-check every file and claim named in `specs/context/holyarrs/concept/feature-04.md` (written against 1.4.12). Per the prompt, `specs/context/decisions/shared-decisions.md` was read first. The narrow interpretation chosen: verify the 11 "existing code to reuse" files, the data model claims (watched history tables, `user_plays`, `watch_state` scope), and the permission claims. The count of nine upstream migrations between 1.4.12 and 1.4.22 was not checked against git history; it is left to a later iteration.

## Actions Taken
1. Read state files, strategy, registry, `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-04.md`, `fork/holyarrs/AGENTS.md`, `fork/holyarrs/docs/dev/architecture.md` and `fork/holyarrs/docs/dev/modules.md`.
2. Checked existence and line counts of all 11 files named under "Existing code to reuse" in the concept note.
3. Searched `fork/holyarrs/app/backend` and `app/frontend/src` for `watchlist`, `user_lists`, `user_list_items`, `user_list_people`, `user_plays` and list pages/routes.
4. Opened the watched-history stores, routes, permissions and migrations (`watched_mine.go`, `routes_watched_local.go`, `store_watched_local.go`, `0220_watched_local.sql`, `0112_watch_state.sql`, `0151_trakt.sql`, `0195_simkl.sql`, `watched.ts`, `watched.svelte.ts`).
5. Read the permission tables and Kid/age-limit helpers (`accounts/scopes.go`, `core/webserver/perms.go`, `mediafiles/kid.go`), plus `accounts/saved_views.go`, `shows/show_info.go`, `core/database/migrations/main/0054_tmdb_follows.sql`, and groundwork rule summaries in the code-skill and design-system lineages.

## Findings
1. **No personal lists exist in 1.4.22.** Only "Outside lists" (TMDB, Trakt, MDBList, Simkl, plugin lists) exist; their kinds are declared in `app/backend/internal/requests/outside_lists.go:20-24` and routes in `app/backend/internal/requests/routes_outside_lists.go:43-48`. A search for `user_lists`, `user_list_items`, `user_list_people` and frontend list pages found no table, route or page. The frontend has only `src/routes/settings/outside-lists` and no `/lists` route. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists.go:19-24] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_outside_lists.go:42-48]
2. **Outside list permission claim still holds, but the concept names the wrong route file.** All six `/api/v1/outside-lists` routes require `webserver.PermSettings`, exactly as the concept says, but the permission table is in `accounts/scopes.go:604-608` while the route registrations are in `routes_outside_lists.go`, not `outside_lists.go`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:604-608] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_outside_lists.go:42-48]
3. **`user_plays` does not exist in 1.4.22.** A repository-wide search for `user_plays` under `app/backend` returned nothing. The concept note's claim that own plays live in a table `user_plays` keyed by kind, tmdb_id, season and episode is gone. Own marks now live in `watched_local` (`title_id`, `season`, `episode`, `watched`, `last_watched_at`, `pushed_at`, `updated_at`, `updated_by`), keyed by Library `title_id`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-13]
4. **Own marks are owner-only, single-user and Library-only.** `watched_local` has no `user_id`; `PUT /api/v1/titles/{id}/watched` requires `NeedOwner` and its comment says "one mark the owner set in HolyArrs". `WatchedBy` reads `localWatches` only inside `if userID == accounts.OwnerID(...)`. So for a member, "own plays" cannot currently exist; any per-person list tick either needs a new per-person marks table (feature 1's own plays table) or must reuse the synced history for members. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128-128] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:15-17] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:10-14] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:60-80]
5. **`WatchedBy` and `GET /api/v1/my/watched` match the concept's description.** The answer is `{enabled, linked, movies, shows}` where `shows` is counts per show id and season only, no dates. It merges the person's media-server accounts, Trakt and Simkl, and for the owner Kodi and local marks, de-duplicating episodes in a map before counting. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:13-27] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-106]
6. **The watch-history switch still blanks member history, and own marks survive it only for the owner.** `WatchedBy` returns empty when `WatchHistoryOn` is false; turning the switch off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` but not `watched_local`. Combined with finding 4, a member sees 0 watched with the switch off and has no local fallback today. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-33] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:43-55]
7. **The frontend watched helpers still count against the Library, not aired episodes.** `watched.ts` counts `s.in_library ?? s.aired ?? 0` per season, and `watched.svelte.ts` loads one `GET /my/watched` answer per session. So the double-count concern about joining `my/watched` with own plays still applies, and an aired-based list count would differ from today's Library marks. [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:4-14] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:1-20]
8. **Aired and in-Library episode counts per season exist.** `shows.SeasonSummary` carries `aired` and `in_library`; `shows.Info` also carries `in_library`. The API already exposes both per season. [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:128-129] [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:148-153]
9. **All three remote watch-state tables are Library-keyed, as the concept warns.** `watch_state`, `trakt_watch_state` and `simkl_watch_state` all reference `titles(id) ON DELETE CASCADE`. A listed title outside the Library has no row in any of them, so its watched state would need TMDB or the new own-plays table. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:3-15] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-20] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-33]
10. **The remaining reuse files exist and still match their roles.** `0054_tmdb_follows.sql` keeps follows by TMDB id until a show enters the Library; `outside_lists_requests.go` makes Requests as the saver through the normal ask path; `mediafiles/kid.go` provides `TitleAllowed`, `KidAllowed`, `AllowedTitleIDs`; `accounts/saved_views.go` keeps per-person page picks but only for names in `viewNames` (no Rows/Covers key yet); `PosterCard.svelte` still accepts `progress`; `Shelf.svelte` and `SegmentedControl.svelte` exist. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:1-11] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_requests.go:1-7] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:34-37] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:23-37] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/PosterCard.svelte:62-79]
11. **Ground rules for new code are already captured.** Routes must be string literals in a listed route package, have a `RoutePerms` entry and a `ReadRoutes`/`RouteScopes` entry for GET, and a part-owner entry. New migrations must not go in `migrations/main` per shared decisions; feature 1 builds `migrations/fork/` first. Frontend words must go in `messages/en/*.json`, a new Playwright project entry is needed, and phone-audit routes must be listed. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:58-67] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:36-53] [SOURCE: specs/context/decisions/shared-decisions.md:7-15]
12. **Migration tail and follow precedent are confirmed.** The highest `migrations/main` file is `0291_iptorrents_cookie_site.sql`, matching the shared-decisions claim. The fork series itself does not exist yet. [SOURCE: specs/context/decisions/shared-decisions.md:7-14]

## Questions Answered
- What exists today for 'Watchlist and personal lists' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone? (core answer; the nine-upstream-migrations count and TMDB freshness for non-Library aired counts are still open)

## Questions Remaining
1. Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
2. Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
3. What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
4. Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Edge Cases
- Ambiguous input: concept note says "Build on Watched history ... user_plays there". In 1.4.22 there is no per-person own-plays table; `watched_local` is owner-only. Selected interpretation: treat per-person own plays as feature 1's table (shared decisions table 2) and record a request to feature 1, while lists use `WatchedBy` counts plus that table when available. Deferred: whether lists add a marks column on their own items.
- Contradictory evidence: none.
- Missing dependencies: fork migration series (`migrations/fork/`) not yet present, owned by feature 1 phase 1.
- Partial success: `user_plays` absent confirmed by search; the count of nine upstream migrations between 1.4.12 and 1.4.22 was not verified, so this iteration does not claim it.

## Dead Ends
- Reusing `watched_local` as a personal list tick store for members: blocked because it has no `user_id` and the route is `NeedOwner`; this would also write to media servers.
- Building list routes under `requests` with `PermSettings`: Outside lists use it, but personal lists are per-person, so they need `NeedSignedIn` plus per-list ownership checks.

## Sources Consulted
- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-04.md
- fork/holyarrs/AGENTS.md
- fork/holyarrs/docs/dev/architecture.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/saved_views.go
- fork/holyarrs/app/backend/internal/core/webserver/perms.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql, 0112_watch_state.sql, 0151_trakt.sql, 0195_simkl.sql, 0220_watched_local.sql, and directory listing
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go, routes_watched_local.go, store_watched_local.go, store_watch.go, routes_watch.go
- fork/holyarrs/app/backend/internal/requests/outside_lists.go, routes_outside_lists.go, outside_lists_requests.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/shows/show_info.go
- fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts, watched.svelte.ts
- fork/holyarrs/app/frontend/src/lib/ui/PosterCard.svelte
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md
- specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md (headings only)

## Assessment
- New information ratio: 0.90
- Questions addressed: [Q1]
- Questions answered: [Q1 core]

## Reflection
- What worked and why: checking the actual migrations first exposed the missing `user_plays` and the owner-only `watched_local`, which changes the data design for feature 1 and lists. Reading the route-permission table confirmed which claims of 1.4.12 survived.
- What did not work and why: initially assuming `watched_local` was per person; the schema and scope check corrected it. The concept's file `outside_lists.go` for routes was stale; routes moved to `routes_outside_lists.go`.
- What I would do differently: check per-person marks and feature 1 dependencies first in future iterations, and verify the upstream migration delta from git log rather than trusting the shared decision note.

## Recommended Next Focus
Round 2: design the exact missing schema for Watchlist, lists, list items and list sharing, including how list item ticks read `WatchedBy` per viewer and where per-person own plays come from (request to feature 1). Check the fork migration series expectations and the route/permission names.
