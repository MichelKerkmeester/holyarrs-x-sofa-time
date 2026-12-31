# Iteration 4: Failure modes, guards, and release risk

## Focus
Round 4 of 5: what can break across Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release. State files, strategy, registry and the Round 3 synthesis were read first. Each risk was checked against the 1.4.22 source at named lines, and then turned into a concrete guard and test list for the build phases. No question was reopened for its own sake; the Round 3 consumer contract and schema stay as written.

## Actions Taken
1. Read `deep-research-config.json`, the reducer summary in `deep-research-strategy.md`, the last 50 state-log rows and `findings-registry.json`.
2. Opened the Kid and permission code: `mediafiles/kid.go`, `metadata/view.go`, `metadata/age_ratings.go`, `requests/routes.go`, `core/parts/table.go`.
3. Opened the watch-history, person-delete, and title-remove paths: `mediaservers/watched_mine.go`, `mediaservers/store_watch.go`, `accounts/store_delete_person.go`, `accounts/delete_person.go`, `library/delete.go`, `library/library.go`, `cmd/holyarrs/change_match.go`, `requests/store_change_match.go`, `requests/relink.go`.
4. Opened episode-order and count code: `shows/show_info.go`, `shows/episode_order.go`.
5. Opened the guard tests and snapshots: `tools/structurecheck/snapshot_test.go`, `tools/structurecheck/modules_test.go`, `docs/dev/testing.md`, and checked the feature 1 research claims again.

## Findings
1. **Kid gating does not cover personal-list routes by itself.** `KidGate` checks only a hidden part owner and routes whose pattern contains `/api/v1/titles/{id}`; a route such as `GET /api/v1/my/lists/{id}` is neither, so it passes the gate unchanged. `requests.Deps` does carry `KidMax`, so every list handler must filter items, adds, and counts itself with `KidMax`, `TitleAllowed`, `KidAllowed` or `AllowedTitleIDs`. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:388-420] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes.go:14-15]
2. **Kid filtering is fail-closed and capped per request.** `KidAllowed` allows only rated titles within the limit, refuses titles with no rating, and stops rating lookups at `RatingLookupsPerRequest = 24` per answer and 120 per person per minute; refs past that stay false (hidden). A Kid viewing a personal list with more than 24 non-Library titles with unknown ratings will lose every entry after the 24th lookup, so the list answer needs a stable "rating unknown" state or cached lookups and a test. Music is never allowed for a Kid. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:47-54] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:193-238] [SOURCE: fork/holyarrs/app/backend/internal/metadata/age_ratings.go:48-75] [SOURCE: fork/holyarrs/app/backend/internal/metadata/view.go:47-49]
3. **Switched-off watch history empties `WatchedBy`, and own list ticks must still count.** `WatchedBy` returns `Enabled: false` with empty Maps when `WatchHistoryOn` is false; `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` but not `watched_local`. Feature 1 explicitly plans to read personal plays before that early return and records the conflict with feature 8. Feature 4 progress must use feature 1's per-viewer merge, not `WatchedBy`, and return `history_off: true` while keeping ticks and own-play counts. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-33] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-52] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:93]
4. **Deleted people do not trigger the new foreign-key cascades.** `deletePerson` deletes sessions and keys, then `removePersonRow` runs a hand-written delete list and ends with `UPDATE users SET state = 'disabled', removed_at = ?`; the user row is never deleted, so `ON DELETE CASCADE` on `user_lists.user_id` and `user_list_people.user_id` never fires. Add explicit deletes for the deleted person's lists (items and viewers cascade from list delete) and for `user_list_people WHERE user_id = ?`, then recompute `user_lists.shared` on lists that lost a viewer. Live sessions are already gone because `deleteSessionsOf` runs before cleanup. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:66-76]
5. **Deleting a title from the Library keeps its row, so `ON DELETE SET NULL` does not fire.** `library.Service.Remove` only sets `titles.state = 'removed'` and emits `EventTitleRemoved`; a removed title is looked up and reused by id later. No `DELETE FROM titles` exists in backend source. A list item added from the Library therefore keeps a `title_id` pointing at a removed row; queries must treat `state = 'removed'` as off-server and keep the item listed. If a hard delete ever happens, the FK clears it. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:334] [SOURCE: fork/holyarrs/app/backend/internal/library/library.go:195-202]
6. **Match changes need one clear and one event-driven relink.** `forgetMatch` in `cmd/holyarrs/change_match.go` calls `requests.ForgetMatchTx`; it must add `UPDATE user_list_items SET title_id = NULL WHERE title_id = ?` so a list item never points at the new match of the same title row. The existing `WatchRelink` and `WatchTMDBFollows` handlers already react to `EventTitleAdded` and `EventMatchChanged`; copies of that event loop in `requests` can relink items by `(kind, tmdb_id, ref)` with no new SQL in `mediaservers`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/change_match.go:31-34] [SOURCE: fork/holyarrs/app/backend/internal/requests/store_change_match.go:10-25] [SOURCE: fork/holyarrs/app/backend/internal/requests/relink.go:30-43]
7. **Episode order and specials change what "watched" means.** When a show has a chosen episode group, `mainSeasons` calls `groupSeasons`; seasons are read from `alt_season` and episodes outside the chosen order are skipped, while a specials season 0 is added when the show has a parts row 0. Without an episode group, `Seasons` returns every season part including 0, and `SeasonSummary.Aired` counts every episode with `air_date <= now`, specials included. `WatchedBy` also stores counts by season, treats `season 0, episode 0` as a movie, and counts specials under season 0. List progress must count only season > 0 for the show total and use the same episode-order grouping as `shows.Seasons`; otherwise a special can keep a show permanently unfinished and an alternate-order show shows the wrong count. [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:232-251] [SOURCE: fork/holyarrs/app/backend/internal/shows/episode_order.go:45-60] [SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:308-315] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:104-111]
8. **Large lists hit N+1 and the lookup ceiling.** `AllowedTitleIDs` opens one `SELECT kind, rating FROM titles WHERE id = ?` per distinct id, so a 1,000-item list costs 1,000 queries for a Kid check. `KidAllowed` also batches rating lookups only up to 24 per answer (see finding 2); `WatchedBy` returns whole-Library maps, so a list built on it would fetch every watched id per person per request. Progress and rating checks for a list must be batched by list id, with one SQL query or one feature 1 helper call, and one list answer must not repeat the title lookup per item. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:366-380] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:193-238] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:13-27]
9. **A newer HolyArrs release changes guard files and snapshot tests.** `TestMigrationsUnchanged` hashes only `migrations/main` and `migrations/events`, so fork files in `migrations/fork` do not disturb `baseline-migrations.txt`; `TestRouteTableUnchanged` and `TestOpenAPIGenerated` still fail on every new list route until regenerated, and `-update` rewrites structurecheck snapshots. `TestTableOwnership` requires `user_lists`, `user_list_items` and `user_list_people` in `tableOwner`, and `TestSQLOnlyInStore` requires list SQL to stay in store files. Upstream edits to `allow.go`, `store_delete_person.go`, `store_change_match.go`, `routes.go` deps, `scope_routes.go`, `saved_views.go` and message/playwright files remain the conflict edges. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-109] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-183] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:218-230] [SOURCE: fork/holyarrs/docs/dev/testing.md:151]
10. **Earlier claim checked again: "`title_id` is set to NULL when that title leaves the Library" is not true in 1.4.22 code.** Feature 1's research states that at line 46, but `Remove` sets `state = 'removed'` and leaves the row; `ON DELETE SET NULL` only runs on a real row delete, which the backend does not perform. This does not change the table design, but the feature 1 plan must either rely on `state = 'removed'` and an `EventTitleRemoved` cleanup, or add the explicit NULL itself; Round 5 should reconcile the wording in both research files. The same check confirms the feature 1 line 132 claim that `removePersonRow` is a hand-written delete list and the user-row `UPDATE` means `ON DELETE CASCADE` never fires. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:46] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:132]

## Questions Answered
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out
- Relying on `ON DELETE CASCADE` for deleted people or `ON DELETE SET NULL` for removed titles: users are updated, not deleted, and titles are marked removed, not deleted.
- Relying on `KidGate` alone for list routes: it only checks `/api/v1/titles/{id}` title ratings and hidden part owners, not `/api/v1/my/lists`.
- Using `WatchedBy` as the list progress source: it returns empty data when watch history is off; own plays must be read through feature 1's new merge.
- Treating every season in `shows.Seasons` as part of the show total: season 0 specials and alternate episode groups need explicit filtering.

## Dead Ends
- Adding a new per-feature cleanup hook to `accounts`: not needed; the existing hand-written delete list already accepts three more statements.
- Relying on `titles` delete hooks for list cleanup: title rows are not hard-deleted; use `state = 'removed'` and the existing `EventTitleRemoved` event.

## Edge Cases
- Contradictory evidence: feature 1 research line 46 claims title id is set NULL when a title leaves the Library; `library/delete.go:276` only marks `state = 'removed'`. Both cited above; feature 4 design will treat removed titles as off-server and Round 5 must correct the wording.
- Ambiguous input: "deleted titles" in the question could mean Library removal or match change; both were covered separately (findings 5 and 6).
- Missing dependencies: feature 1's `user_plays`, `user_unwatched` and per-viewer episode merge do not exist in 1.4.22; the guards are specified as requests to feature 1, not implemented here.
- Partial success: all risks were checked statically; no runtime tests or migrations could be run in this read-only round.

## Sources Consulted
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/metadata/view.go
- fork/holyarrs/app/backend/internal/metadata/age_ratings.go
- fork/holyarrs/app/backend/internal/requests/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/delete_person.go
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/library/library.go
- fork/holyarrs/app/backend/cmd/holyarrs/change_match.go
- fork/holyarrs/app/backend/internal/requests/store_change_match.go
- fork/holyarrs/app/backend/internal/requests/relink.go
- fork/holyarrs/app/backend/internal/shows/show_info.go
- fork/holyarrs/app/backend/internal/shows/episode_order.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go
- fork/holyarrs/app/backend/tools/structurecheck/modules_test.go
- fork/holyarrs/docs/dev/testing.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md
- specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md

## Assessment
- New information ratio: 0.75 (5 fully new findings, 5 partially new; no synthesis bonus)
- Questions addressed: Question 4
- Questions answered: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Reflection
- What worked and why: tracing each risk through the exact enforcement point (`KidGate`, `removePersonRow`, `library.Remove`, `groupSeasons`, `AllowedTitleIDs`) exposed concrete gaps instead of restating the concept.
- What did not work and why: relying on FK actions or generic error assumptions would have missed that users and titles are updated rather than deleted; source reading corrected that.
- What I would do differently: in Round 5, open each citation one last time before writing the phase acceptance checks, because one feature 1 claim was already stale.

## Recommended Next Focus
Round 5: reopen every cited file and verify each earlier claim, especially the `title_id` behaviour on title removal and the ON DELETE assumptions, then finalize the ordered build phases with exact files, tests, commands and acceptance checks, and merge the failure guards from this iteration into each phase.
