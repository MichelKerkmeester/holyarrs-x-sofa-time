# Iteration 4: Risks and failure modes for Watched history

## Focus

What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release. Source is the 1.4.22 tree in `fork/holyarrs`. Earlier iterations fixed the tables and phases, so this round reopens only the code paths that those plans depend on.

## Actions Taken

- Read the state files, strategy, registry and the progressive `research.md`.
- Searched and opened the Kid/permission gates, the watch-history switch and its early returns, person removal, title removal and match change, episode order mapping, watch-state schemas and indexes, the clean-up query, and the repin script.
- Used `rg -n` on each target and opened only the matching slices.

## Findings

1. **`auth=signed_in` routes are open to Kids automatically.** `Caller.Has` returns true for `NeedSignedIn`, `NeedSelf` and `NeedPublic` for every caller (`core/webserver/perms.go:77-79`), while `kidLimit` gives a Kid only ask permissions (`accounts/users.go:110-115`). A new `/api/v1/my/plays` route with `auth=signed_in` therefore does not need a new permission, and it also does not get a permission block for a Kid. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:77-79] [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:110-115]

2. **`KidGate` does not cover `/my/*` routes, so plays routes must do their own age filtering.** `KidGate` returns 404 only for title routes (`/api/v1/titles/{id}`) and album routes, plus hidden Library parts; it never inspects `/api/v1/my/...` (`mediafiles/kid.go:382-410`). `AllowedTitleIDs` checks `titles.kind` and `titles.rating` (`mediafiles/kid.go:365-380`) and `metadata.View.Allows` applies the Kid limit and hidden parts (`metadata/view.go:18-30`). A Kid's history or per-title state must filter Library titles through `AllowedTitleIDs`/`View.Allows`, and a Kid must not be able to add marks for non-Library titles whose rating is unknown. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:365-410] [SOURCE: fork/holyarrs/app/backend/internal/metadata/view.go:18-30]

3. **The old watched route allows a 5-minute future time, while the concept says no future dates.** `putWatched` rejects `last_played` only when it is after `time.Now().Add(5*time.Minute)` (`routes_watched_local.go:34-35`). Phase 2's date validation should either share one helper and keep the small clock-skew allowance, or refuse strictly future times; the phase text should name which rule it uses so tests do not disagree with `putWatched`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:34-35]

4. **New personal routes must stay outside the vault guard, as earlier rounds found.** `Handlers.Routes` returns before registering anything when `h.Vault == nil` (`mediaservers/routes.go:44-46`), and `/api/v1/my/watched` is registered after that check (`routes.go:68`). The plays handler belongs in its own route function, not inside this guarded block. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:44-46] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:68]

5. **Turning watch history off clears only synced state, but three existing readers return before personal data could be read.** `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` and clears read/mark settings (`store_watch.go:32-57`). It leaves `watched_local` and the new tables alone. However, `WatchedBy` returns immediately when the switch is off (`watched_mine.go:30-34`), `store_watched_when.go:16` returns 0 when it is off, and `watch_history.go:83,207` also exits on it. Phase 3 must read `user_plays` before these early returns, not through `WatchedBy`'s current early path. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-57] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_when.go:16] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:83] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:207]

6. **Own plays do not enter watched clean-up in 1.4.22; clean-up reads only `watch_state`.** `WatchedCleanupList` returns an empty list as soon as `WatchHistoryOn` is false, and `cleanupSeen` reads only `watch_state` for all accounts (`watched_cleanup.go:179-182`, `store_watched_cleanup.go:37-40`). `watched_local` is not in clean-up either. Phase 3 should leave clean-up unchanged and keep "own marks count for clean-up" as a separate owner decision, since it can delete files. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:179-182] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go:37-40]

7. **Person removal is soft, so `ON DELETE CASCADE` on `user_id` never fires.** `removePersonRow` is a hand-written delete list ending with `UPDATE users SET name = ... , state = 'disabled'` (`accounts/store_delete_person.go:25`, `:69`), not `DELETE FROM users`. Both `user_plays` and `user_unwatched` must be added to that list (`store_delete_person.go:27-62`). If omitted, the rows survive for a disabled person id even though the FK says `ON DELETE CASCADE`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:69]

8. **Leaving the Library sets `titles.state = 'removed'`; it does not delete the title row, so `ON DELETE SET NULL` never fires.** Library delete marks `titles.state = 'removed'` (`library/delete.go:276`). Folder delete removes files and versions only (`library/folders.go:692`), and a search of non-test code found no `DELETE FROM titles`. This corrects the Phase 1 acceptance text "title delete sets `title_id` NULL": the FK is only defensive. The store/read path must treat `state = 'removed'` as outside the Library, clear or ignore `title_id` for it, and relink when a title is restored or re-added (holding restore puts `state` back to `active`). [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/folders.go:692]

9. **A match change deletes rows keyed by `title_id` today; personal rows must not join that delete.** `ForgetMatchTx` deletes `watch_state`, `trakt_watch_state`, `simkl_watch_state`, `watched_local` and other rows for the old `title_id` (`store_change_match.go:14-23`), then raises the match generation. As planned, Phase 1 must clear `title_id` on `user_plays`/`user_unwatched` and relink by `kind + tmdb_id/ref`, not add the new tables to that delete loop. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:14-23]

10. **Episode order swaps the numbers a UI shows, so a play keyed by the shown number can land on the wrong episode.** The schema allows `episode_order` values `aired`, `absolute`, `dvd`, `daily`, `provider_alt` (`0002_domain.sql:56`), while the app's `ValidOrder` accepts only `aired`, `daily`, `absolute` (`library/show_shared.go:138`). Items store source (TMDB) season/episode in `Numbers.Season/Episode` and release-order numbers in `Numbers.AltSeason/AltEpisode` (`shows/service.go:548`, `metadata/shows.go:92-96`). The API's `EpisodeView.byOrder` replaces `Season`/`Episode` with `AltSeason`/`AltEpisode` when they differ, keeps the original in `TMDBSeason`/`TMDBEpisode`, and marks `OutsideOrder` when the chosen order has no number (`routes_episodes.go:103-116`). Therefore: store the TMDB/source numbers in `user_plays`, and have the UI send `TMDBSeason`/`TMDBEpisode` (or resolve by item id) rather than the displayed `season`/`episode`; episodes marked `OutsideOrder` need an explicit rule. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:56] [SOURCE: fork/holyarrs/app/backend/internal/library/show_shared.go:138] [SOURCE: fork/holyarrs/app/backend/internal/shows/service.go:548] [SOURCE: fork/holyarrs/app/backend/internal/metadata/shows.go:92-96] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:103-116]

11. **Large libraries: synced watch tables have no `last_watched_at` index.** `watch_state`'s primary key is `(media_server_id, account_key, title_id, season, episode)` and its only secondary index is `title_id` (`0112_watch_state.sql:5-18`); `trakt_watch_state` and `simkl_watch_state` are keyed by `(user_id, title_id, season, episode)` (`0151_trakt.sql:8-20`, `0195_simkl.sql:23-33`). None has a date index. A month read of synced rows must scan all watched rows for the person's accounts/users and filter in SQL. By contrast, the proposed `user_plays` index `(user_id, watched_at DESC, id DESC)` works with a fixed-width UTC string range because `database.FormatTime` is always `2006-01-02T15:04:05.000000000Z` (`database/rows.go:15-17`, `:45`). Also call `accountsOf` once per request, not per row, since it performs several queries (`watched_mine.go:121-160`). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:5-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-20] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-33] [SOURCE: fork/holyarrs/app/backend/internal/core/database/rows.go:15-17] [SOURCE: fork/holyarrs/app/backend/internal/core/database/rows.go:45] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:121-160]

12. **Moving to a newer release: repin replays our commits and stops on shared-file conflicts.** `fork/repin.sh` rebases `sofa-time` onto the newer tag, aborts on conflict and lists conflicting files (`fork/repin.sh:42-46`); the README warns to check migration numbers after a repin (`fork/README.md:22-23`). Our new migration series avoids main-number collisions, but the phases still edit shared upstream files (`store.go`, `watched_mine.go`, `store_watched_local.go`, `store_change_match.go`, `store_delete_person.go`, `allow.go`, `table.go`, `scopes.go`, `scope_routes.go`, `routes.go`, `openapi.json`, `route-table.txt`, `api-routes.md`, `settings.ts`, `table_screens.go`, `structure-graph.ts`, `phone-audit.spec.ts`, `TitlePage.svelte`, `SeasonFolds.svelte`, `ShowPage.svelte`, `playwright.config.ts`). A repin also needs the snapshot refresh (`snapshot_test.go:21`). Keep edits as small mounts/append lines, and avoid depending on upstream JSON internals (`json_extract(source_ids,'$.tmdb')`) without a test. [SOURCE: fork/repin.sh:42-46] [SOURCE: fork/README.md:22-23] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21]

13. **The owner copy must split `watched_local` by `watched` and must replace the all-account `playedSince` check.** `watched_local` stores `watched INTEGER` (0 or 1) plus `last_watched_at` (`0220_watched_local.sql:4-12`); `setLocalWatched` upserts both states (`store_watched_local.go:24-40`), and `playedSince` checks every `watch_state` row for the key with no account filter (`store_watched_local.go:71-77`). Phase 1 copy should map `watched=1` to `user_plays` and `watched=0` to `user_unwatched` (hidden before that time), not copy every row as a play. Phase 3 must add a person-scoped version of `playedSince` so another person's server play cannot undo a hidden mark. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:4-12] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:24-40] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:71-77]

## Questions Answered

- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks? (Round 5)

## Ruled Out

- Relying on `ON DELETE SET NULL` for a title leaving the Library: Library delete marks `state = 'removed'`; the row is not deleted. Use an explicit clear/filter plus relink.
- Relying on `ON DELETE CASCADE` for person removal: `removePersonRow` updates the user row, so the new tables must be in its delete list.
- Adding own plays to watched clean-up in this feature: clean-up reads only `watch_state` and returns empty when watch history is off. Keep it unchanged; decide separately whether own plays should ever count toward file deletion.

## Dead Ends

- Looking for a `DELETE FROM titles` path in non-test backend code: none found; folder delete removes versions/files only.
- Expecting `KidGate` to cover `/my/*` routes: it only checks title and album routes (plus hidden parts), so it cannot be reused as the plays age filter.
- Expecting `watch_state`/`trakt_watch_state`/`simkl_watch_state` to have a date index: none exists in 1.4.22.

## Edge Cases

- Ambiguous input: none.
- Contradictory evidence: the concept says `ON DELETE SET NULL` handles a title leaving the Library, while 1.4.22 soft-marks `titles.state = 'removed'` and never deletes the row during normal use (`library/delete.go:276`). Resolution recorded in finding 8: code truth wins; FK is defensive only and the read/store path must clear or ignore `title_id` for removed titles.
- Missing dependencies: none.
- Partial success: none; all planned paths were opened.

## Sources Consulted

- fork/holyarrs/app/backend/internal/core/webserver/perms.go
- fork/holyarrs/app/backend/internal/accounts/users.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/metadata/view.go
- fork/holyarrs/app/backend/internal/metadata/shows.go
- fork/holyarrs/app/backend/internal/mediaservers/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_when.go
- fork/holyarrs/app/backend/internal/mediaservers/watch_history.go
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/library/folders.go
- fork/holyarrs/app/backend/internal/library/show_shared.go
- fork/holyarrs/app/backend/internal/shows/service.go
- fork/holyarrs/app/backend/internal/shows/routes_episodes.go
- fork/holyarrs/app/backend/internal/core/database/rows.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go
- fork/repin.sh
- fork/README.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md

## Assessment

- New information ratio: 0.85 (9 fully new findings, 4 partially new or confirming earlier claims)
- Questions addressed: Q4 risks and failure modes
- Questions answered: Q4

## Reflection

- What worked and why: reading the gate and delete paths instead of the concept text showed three wrong assumptions at once: `signed_in` is Kid-open, title removal is a soft state, and the episode API renumbers display values. Checking schema indexes explained why a month read is still bounded by total watched rows, not month rows.
- What did not work and why: I did not measure real query times on a large database, because no large play table exists yet and the research packet forbids implementing the feature. The cost claim rests on the missing date indexes and the query shapes.
- What I would do differently: next round, reopen each earlier citation once to catch stale line numbers and phase claims, then finalize the ordered build phases with acceptance commands.

## Recommended Next Focus

Round 5: Reopen the earlier cited files and confirm every line claim, then finalize the ordered build phases with exact files, tests and acceptance checks, incorporating the four corrections from this round (Kid filter on personal routes, soft title removal, TMDB episode keys, synced date-index cost).
