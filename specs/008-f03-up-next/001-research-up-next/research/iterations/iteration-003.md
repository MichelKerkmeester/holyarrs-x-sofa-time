# Iteration 3: Feature dependencies, smallest useful version, screen mapping and break scenarios

## Focus
Round 3 of 5: which other features Up next needs or serves, what the smallest useful version is, and what each concept screen needs. Also confirms the strategy's Next Focus break scenarios and test commands. Selected interpretation of "smallest useful version": the concept's read-only list from existing watch history, with no grid, no split groups and no tick. Deferred: final re-verification of every earlier cited claim and the final ordered phase list (round 5).

## Actions Taken
1. Re-read state files: `deep-research-config.json`, last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, and the round-2 iteration and current `research.md`.
2. Read `specs/context/decisions/shared-decisions.md` and `specs/context/holyarrs/concept/feature-01.md` for table ownership and the own-plays tables and routes.
3. Searched all concept files for Up next and Watch references to find which features depend on or serve feature 3.
4. Read the delete-person path (`delete_person.go`, `store_delete_person.go`, `reset_owner.go`, `store_links.go`) and the Library title-remove path (`library/delete.go`).
5. Read watch-table definitions and indexes (`0112`, `0151`, `0195`, `0220`, `0002`), `store_watch.go`, `watched_mine.go`, `calendar.go` and `shows/routes_episodes.go` for the break scenarios.
6. Read `docs/dev/testing.md` for the exact test commands; checked the 8 concept screenshots exist in `specs/context/holyarrs/concept/shots/`.

## Findings
1. Up next needs feature 1 in exactly two ways: feature 1's `user_plays` and `user_unwatched` tables (read by feature 3 per the shared table map) and feature 1's signed-in mark route `POST /api/v1/my/plays` for the Tick. Feature 3 defines no table and adds nothing to the fork migration series; feature 1 owns `migrations/fork/` as its first phase. [SOURCE: specs/context/decisions/shared-decisions.md:14-21] [SOURCE: specs/context/holyarrs/concept/feature-01.md:40-44]
2. Up next serves feature 1 as one of the three marking surfaces that feed the single Watched history record ("on the title page, in Watch and in lists"). No other feature concept names Up next or its endpoint as an input; features 2, 4, 5, 8, 9 and 10 consume feature 1's plays directly, not feature 3. [SOURCE: specs/context/holyarrs/concept/feature-01.md:26] [SOURCE: specs/context/holyarrs/concept/feature-01.md:68] [SOURCE: specs/context/decisions/shared-decisions.md:21]
3. The smallest useful version is independent of feature 1: a read-only Up next list from existing watch history (`watch_state`, `trakt_watch_state`, `simkl_watch_state`, owner `watched_local`) served by `GET /api/v1/my/up-next`, showing next episode, remaining, watched, total, `last_watched_at`, server state and Download only for people with `manage_library`, with no grid, no split groups and no Tick. That is two build phases: backend endpoint and list page. [SOURCE: specs/context/holyarrs/concept/feature-03.md:44] [SOURCE: specs/context/holyarrs/concept/feature-03.md:47] [SOURCE: specs/context/holyarrs/concept/feature-03.md:51-53]
4. Full-page additions on top of the smallest useful version: split Watching recently vs Haven't watched in a while with an adjustable server setting by `last_watched_at`, poster grid, sort, most-recent-show header, Downloads in progress beside the list, Ask for people without `manage_library`, and per-person Tick that advances the row (the Tick requires feature 1's route). [SOURCE: specs/context/holyarrs/concept/feature-03.md:49] [SOURCE: specs/context/holyarrs/concept/feature-03.md:51] [SOURCE: specs/context/holyarrs/concept/feature-03.md:53] [SOURCE: specs/context/holyarrs/concept/feature-03.md:57] [SOURCE: specs/context/holyarrs/concept/feature-01.md:68]
5. Screen-to-phase map (all 8 shots exist under `specs/context/holyarrs/concept/shots/`):
   - `watch-list-d.jpg`, `watch-p1.jpg` (Watch as a list): Phase 3, list with server state on every row, next episode, progress and sort.
   - `watch-d.jpg`, `watch-p2.jpg` (Watch as posters): Phase 4, poster grid with progress; the "next to what is downloading" part of this shot needs the Downloads-in-progress panel, which is Phase 5 (or left out if no existing panel is reused).
   - `watch-after-d.jpg`, `watch-after-p.jpg` (Tick Severance S2 E3): Phase 6, Tick, row moves to next episode, totals update and row goes to the top; depends on feature 1's mark route.
   - `upnext-d.jpg`, `watch-p3.jpg` (Open all of Up next): Phase 5, split groups, Download button, header, phone variant.
   [SOURCE: specs/context/holyarrs/concept/feature-03.md:5-30] [SOURCE: specs/context/holyarrs/concept/feature-03.md:51-57]
6. Kid break: the endpoint must apply the same filter as the Calendar: `KidMax` (rating limit only for role member with `MaxRating`) and `AllowedTitleIDs`, injected into `mediaservers.Handlers`. Kid accounts cannot sign in with Trakt or Simkl (`mayUseTrakt` refuses a member with a non-empty `MaxRating` and requires `PermAsk`), so a Kid's Up next is built from linked media-server history and later own plays only. [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-24] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:28-47] [SOURCE: specs/context/holyarrs/concept/feature-03.md:62] [SOURCE: specs/context/holyarrs/concept/feature-03.md:66]
7. Watch-history-off break: `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` and clears read/mark settings; `watched_local` is not deleted, and `WatchedBy` returns `enabled:false` with empty lists. Under the read-only MVP the endpoint should return `enabled:false` and the page shows the empty state explaining the switch. When feature 1's own plays exist they must be read before that early return so personal marks survive the switch. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-52] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-35] [SOURCE: specs/context/holyarrs/concept/feature-01.md:91] [SOURCE: specs/context/holyarrs/concept/feature-03.md:60]
8. Deleted-person break: deleting a person runs `removePersonRow`, which removes `trakt_watch_state` and `simkl_watch_state` rows, and `endOutsideLinks` deletes the person's `user_links`, so `accountsOf` returns nothing and their `watch_state` rows (keyed by media server and account, no `user_id`) become unreachable. The users row stays with `removed_at` set and state disabled. Any new feature 1 tables containing a person must be added to `store_delete_person.go`, as the shared rules require. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:70-77] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:27-38] [SOURCE: fork/holyarrs/app/backend/internal/accounts/reset_owner.go:164-175] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_links.go:120-122] [SOURCE: specs/context/decisions/shared-decisions.md:34]
9. Deleted-title break: removing a Library title sets `titles.state = 'removed'`, sets `keep_up_to_date = 0` and marks its Slots removed, but it does not delete the `titles` row, so the `ON DELETE CASCADE` on the watch tables does not fire and watch rows remain. Up next must filter `titles.state != 'removed'` as the Calendar and watched-title queries already do, otherwise deleted shows stay in the list. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276-282] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:231] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_watched_titles.go:25] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18]
10. Episode-order and specials break: watch rows store the raw `season`/`episode` received; the shown numbers are swapped to `AltSeason`/`AltEpisode` only when `episode_group_id` is set and both alt values exist, and specials keep season 0 while `byOrder` flags episodes missing from the chosen order as `OutsideOrder`. The aired predicate used elsewhere is `json_extract(numbers,'$.season') > 0 AND air_date IS NOT NULL AND air_date <= now`. Chosen rule: match watched and next on raw regular numbers with season > 0 (specials excluded from next), display alt numbers on the chosen order, and add a test for an episode-group show; the cross-source numbering semantics of Trakt/Simkl were not proven from code. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:102-115] [SOURCE: fork/holyarrs/app/backend/internal/shows/schedule.go:63-64] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18] [SOURCE: specs/context/holyarrs/concept/feature-03.md:68]
11. Large-history and module-boundary break: per-person reads can use the leading key of each watch table: `watch_state` PK `(media_server_id, account_key, ...)`, `trakt_watch_state` and `simkl_watch_state` PK `(user_id, ...)`, `watched_local` PK `(title_id, season, episode)`; `items` has `items_title`. The Calendar builds `IN (?,...)` lists with one placeholder per id (`marks`) and does not chunk, so a very large history can hit SQLite's variable limit and should be batched by title ids. Timings were not measured. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-19] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-20] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-33] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:86-101] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:451-459] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:680] [SOURCE: specs/context/holyarrs/concept/feature-03.md:70]
12. Upstream-move and test break: fork tables stay out of `migrations/main`, so no main migration number collides with a newer release; feature 3 edits upstream route, scope, part, nav, view and message files and relies on the project tests that fail on drift (`TestOpenAPIGenerated` and the route-table snapshot). Exact commands are `go build ./...`, `go vet ./...`, `go test ./...`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test`, `go test -tags structure ./app/backend/tools/structurecheck`, and `npm --prefix app/frontend run e2e -- --project=calendar` (the nearest project to reuse or add a `watch` project). [SOURCE: specs/context/decisions/shared-decisions.md:14-22] [SOURCE: specs/context/decisions/shared-decisions.md:37] [SOURCE: fork/holyarrs/docs/dev/testing.md:31-45] [SOURCE: fork/holyarrs/docs/dev/testing.md:59] [SOURCE: fork/holyarrs/docs/dev/testing.md:151] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14-15]

## Questions Answered
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus
Round 4/5: open each cited file again and verify the final ordered build phases with exact files, tests and acceptance checks, including the `watch` Playwright project name and migration-series assertions; reject any earlier claim that no longer matches the opened line.

## Ruled Out
- Making Up next depend on feature 1 for its first release: the read-only list works on the existing four watch tables; feature 1 is only needed for per-person Tick and own-play rows.
- Treating a removed Library title as already gone: `remove` only sets state to removed, so watch rows survive and must be filtered.
- Treating `watch_state` as cleaned up when a person is deleted: only `user_links` and the Trakt/Simkl rows are removed; the server-account rows remain unreachable until the link is gone.

## Dead Ends
- Searching for any other feature concept that calls the Up next endpoint or page: only feature 1 names Watch, as a marking surface. Other features read feature 1's plays directly.

## Edge Cases
- Ambiguous input: "smallest useful version" could include the Tick because the feature idea says "with a tick", but the concept's implementation suggestion explicitly calls it a read-only list with no grid or groups. Selected: read-only list, Tick deferred to the feature-1 dependent phase.
- Ambiguous screen need: `watch-d.jpg` says "next to what is downloading", but the implementation text names only "Downloads in progress beside the list". Recorded as Phase 5 optional reuse of existing Downloads state; not a new feature requirement.
- Contradictory evidence: none.
- Missing dependency: feature 1 own-plays table and mark route are unbuilt in 1.4.22; Phase 6 depends on them, Phases 2-3 do not.
- Partial success: none (all planned checks completed).

## Sources Consulted
- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-03.md
- specs/context/holyarrs/concept/feature-01.md
- specs/context/holyarrs/concept/shots/ (8 filenames confirmed)
- fork/holyarrs/app/backend/internal/accounts/delete_person.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/reset_owner.go
- fork/holyarrs/app/backend/internal/accounts/store_links.go
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/library/calendar.go
- fork/holyarrs/app/backend/internal/mediafiles/store_watched_titles.go
- fork/holyarrs/app/backend/internal/shows/routes_episodes.go
- fork/holyarrs/app/backend/internal/shows/schedule.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/accounts/kid_max.go
- fork/holyarrs/app/backend/internal/discover/calendar.go
- fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go
- fork/holyarrs/docs/dev/testing.md
- fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts

## Assessment
- New information ratio: 0.79 (7 fully new, 5 partially new, 0 redundant)
- Questions addressed: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? What can break?
- Questions answered: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? What can break?

## Reflection
- What worked and why: reading the delete and remove paths side by side with the table DDL showed two concrete break fixes (skip `state = 'removed'`; own-play cleanup in `store_delete_person.go`). Mapping the screen captions one by one to the implementation lines removed the earlier vague phase table.
- What did not work and why: the concept screenshots were mapped from their captions, not pixel-inspected; the "next to what is downloading" panel has no implementation detail in feature 3, so its Phase 5 placement is an assumption.
- What I would do differently: in the final round inspect the existing Downloads state component and confirm whether a `watch` Playwright project is needed or the calendar project is reused.

## SCOPE VIOLATIONS
None.
