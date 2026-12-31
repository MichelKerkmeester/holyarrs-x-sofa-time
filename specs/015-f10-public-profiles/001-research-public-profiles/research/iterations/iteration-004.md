# Iteration 4: Risks, failure modes and release moves

## Focus
Round 4 of 5: "What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?"

This iteration attacked each failure mode named in the strategy's Next Focus against 1.4.22 code and the current feature research files. It does not re-open the concept files beyond the fixed privacy rules already quoted in research.md, and it treats the feature 1/4/7/8 contracts from iteration 3 as current.

## Actions Taken
1. Read state (`deep-research-config.json`, last rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, dashboard, `findings-registry.json` head, `research-ideas.md` missing).
2. Read `research/research.md` sections 4, 8.5, 9, 12, 13 and Proposed build phases, and `iterations/iteration-003.md`.
3. Opened Kid and permission code (`accounts/users.go`, `core/webserver/caller.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `core/webserver/perms.go`, `mediafiles/kid.go`).
4. Opened watch history switch and personal read code (`mediaservers/store_watch.go`, `routes_watch.go`, `watched_mine.go`), delete-person code (`accounts/delete_person.go`, `store_delete_person.go`), title removal code (`library/delete.go`), episode order code (`shows/routes_episodes.go`, `metadata/shows.go`), body/row limits (`core/webserver/respond.go`, `requests/routes_asks.go`, `plugins/hooks/mediaserver.go`, `metadata/hosted.go`) and outbound/offline code (`core/outbound/outbound.go`, `offline.go`).
5. Opened `fork/repin.sh` and `fork/README.md`, and re-used the build-test-repin lineage findings already confirmed in the strategy.

## Findings

### F-1. Kid rule must be a handler check, not a permission check, and all reads must agree on the viewer rule
A Kid is a `member` with a non-empty `max_rating`; `kidLimit` allows only ask-related permissions for a Kid, and the owner/admin role rule rejects an age limit on non-members. [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:95-119] The request `Caller` carries `MaxRating` and `RatingCountry`, read from the `users` row on every request so a changed limit holds at once. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78] Because every signed-in route (`NeedSignedIn`) passes a Kid session, feature 10 must check `Caller.MaxRating` inside every profile, list, feed, find and title-row handler, not only in route permissions. Feature 8's route returns 404 when the viewer or the target is a Kid [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:92] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:148]; iteration 3 recommends aligning with that rule and iteration 2's "Kid reads filtered" route is the conflict to retire. Kid-filtered title cards also pass through the TMDB rating lookup budget: `RatingLookupsPerRequest = 24` and `ratingLookupsPerMinute = 120`, and titles past those caps stay hidden. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:48-54] A Kid viewing a large profile list will therefore see a truncated (fail-closed) list unless the viewer's Library has stored ratings for those titles.

### F-2. New routes fail closed to owner-only and GET routes need explicit read-scope entries
`RoutePerms` says routes missing from the map are for the owner only, and `Gate` sets `NeedOwner` for any unknown pattern. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:774-777] `RouteScope` makes a GET admin-scoped unless that exact pattern is listed in `ReadRoutes`; an unlisted non-GET route is write. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:234-258] Failure mode: forgetting an entry for a feature-10 route does not leak data (it closes the route), but it breaks member access and read-scoped API keys. Every new route must land in `RoutePerms`, every GET in `ReadRoutes`, and the generated checks `TestEveryGETHasAnExplicitScope`, route table snapshot and `TestOpenAPIGenerated` must be rerun. The owner-only settings routes stay `NeedOwner` and are therefore admin-scoped by `RouteScope`.

### F-3. Watch history off deletes synced state only, so the exported reader choice and a stale hosted watched part are both real risks
`links/watch_history` is the owner switch; `WatchHistoryOn` reads it, and `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state`, clears the read marks, and leaves `user_plays` and `user_unwatched` alone. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:17-20] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:26-28] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-57] `WatchedBy` returns early when the switch is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] Feature 1 records the rule that personal reads happen before that early return and that synced rows vanish while own plays stay. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:140] Failure modes for feature 10: (a) if its exported plays reader takes `WatchedBy`'s path or checks `WatchHistoryOn`, it returns empty on a switch meant to affect synced history, not personal history; (b) if the switch is turned off after publishing, the hosted `public_copy` still holds old synced rows because `putWatchHistory` emits no domain event to feature 10. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:22-38] Recommended fail-closed rule: while watch history is off, the published `watched` part is cleared (or never republished) and a cleanup/republish job is queued for the person; this needs a small hook in `SetWatchHistory` or `putWatchHistory`, requested from feature 1/mediaservers and listed as an upstream edit in Phase 4.

### F-4. Deleted people never trigger FK cascades; a hosted delete must survive the cleanup and the transaction
`deletePerson` checks ownership rules, runs `clearTwoFactor`, `endOutsideLinks`, session and key deletes, then `removePersonRow` inside one `s.WriteCore` transaction and emits an account event. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:62-77] `removePersonRow` is a hand-written DELETE list and then runs `UPDATE users SET ... state = 'disabled', removed_at = ?`; the user row stays, so `ON DELETE CASCADE` on feature-10 `user_id` columns never fires. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72] Two-sided tables must delete both `follower_user_id`/`followed_user_id`, `blocker_user_id`/`blocked_user_id`, `reporter_user_id`/`reported_user_id`, `from_user_id`/`to_user_id`. Risk: a hosted delete cannot be an outbound HTTP call inside this transaction, and deleting `public_outbox` by `user_id` would erase the pending delete job. Solution: insert a tombstone row carrying the handle (or service-side user id) in the same transaction, drain it later from a worker outside the transaction, and only then drop local rows; a person delete while offline must retry.

### F-5. Deleted titles are soft-removed rows plus an event, not row deletes; public copies can stay stale
Library delete sets `titles.state = 'removed'` and keeps the row, so `ON DELETE SET NULL` never fires in normal use. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] It emits `EventTitleRemoved` (`title_removed`) and publishes a `"title"` change with `state: "removed"`. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:332-335] [SOURCE: fork/holyarrs/app/backend/internal/core/model/events.go:55] Feature 10 keys hidden titles and payload references by `kind, tmdb_id, ref`, not `title_id`, so local rows need no cleanup and survive a title leaving the Library; feature 4's research already records the same event hook and the off-server display rule for removed titles. [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:171] Risk: a hosted profile or list copy still names a title after the local Library removes it and cannot query the home server to check. Feature 10 should include an `on_server` flag in list payloads, refresh or mark the copy stale when `EventTitleRemoved` touches a title present in a published list, and test that a removed title never shows as on-server on the next publish.

### F-6. Episode order and the unreached-episode rule must use TMDB keys and the viewer's chosen order
Episode views are moved onto the show's chosen order by `EpisodeView.byOrder`: specials keep their numbers, episodes without `AltSeason`/`AltEpisode` are marked `OutsideOrder`, and remapped episodes keep `TMDBSeason`/`TMDBEpisode`. [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:100-116] `AltSeason`/`AltEpisode` are the release-name numbers kept on metadata episodes. [SOURCE: fork/holyarrs/app/backend/internal/metadata/shows.go:92-96] Risk for the Following feed: grouping ten episodes of one show into one line and hiding "an episode you haven't reached" cannot compare raw `season, episode` across two people or across one viewer's remapped show; it must group by TMDB key, compute the viewer's furthest reached episode in the viewer's chosen order with specials excluded from the reach bound, and hide every episode after it. If the viewer has no plays for that show, every follower episode is hidden. Feature 1 stores plays in TMDB/source numbers and maps display order through the same `byOrder` helper, so feature 10 should ask feature 1 for the mapped read rather than re-deriving order itself. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:184-185]

### F-7. Large libraries hit request-size, pagination, lookup and hosted-retry limits
The shared JSON decoder allows at most 64 KiB (`maxJSONBody = 1 << 16`) and returns 413 over it. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/respond.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/respond.go:62-69] Existing list endpoints cap `?limit=` at 1 to 500. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:790] Plugin history pages cap one page at 5000 rows (`maxServerRows = 5000`), with explicit over-limit tests. [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:19] [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:134] [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:168] The owner's `MyWatched` answer covers the whole Library in one response with no paging. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:14-15] On the hosted side the client's response reads are capped at 8 KiB and discarded at 4 KiB. [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:105] [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:172] Consequences: preview, publish and selection routes must carry only part names and ids (never a whole list of titles) in the POST body; feed/profile/list reads need bounded `limit` + cursor (<=500); outbox batches need chunking keyed by `(watched_at, id)` using feature 1's indexes and an idempotent batch key; Kid filtering adds the 24-lookup per-request cap already noted in F-1.

### F-8. Outbound is off in offline mode and never retries; the hosted queue must own retries
The outbound package's circuit breaker "never retries: callers keep their own retry and pacing rules". [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:1-4] Offline mode (`HOLYARRS_OFFLINE`) blocks every address HolyArrs runs (`holyarrs.com` and subdomains), returning the offline error at dial. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:12-24] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:58-65] The metadata hosted client's registration backs off from 30 seconds to 15 minutes and honours `Retry-After`. [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:53-79] Risk: a publish or delete attempted while offline or while the hosted service is busy must not fail the local action or be lost; `public_outbox` rows stay pending and a worker retries with the same backoff and idempotency key, while the UI says the copy is waiting. The hosted service address must also be registered as a HolyArrs address so offline mode covers it.

### F-9. Moving to a newer release: repin aborts on conflicts, and every upstream edit point must be small
`fork/repin.sh` moves the branch with `git rebase --onto`, aborts and prints both-side changed files on conflict, stores `refs/repin/before`/`after`, and tells the user to run HolyArrs checks; it never pushes. [SOURCE: fork/repin.sh:35-50] The fork rules require small per-feature commits, checking migration numbers after each repin, and no public release without the owner's yes. [SOURCE: fork/README.md:19-24] Because our tables live in `migrations/fork/` with their own bookkeeping (decided in shared-decisions line 14), main migration number collisions are avoided, but Feature 1's loader hook in the database open path, `allow.go` layers/table owners, `store_delete_person.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `wiring.go`, `openapi_test.go`, and the frontend registry/nav/phone-audit/Playwright/settings edits are all both-side conflict candidates; snapshots (`baseline-migrations.txt`, route table, `openapi.json`, `docs/dev/api-routes.md`) must be regenerated, never hand-merged. [SOURCE: specs/context/decisions/shared-decisions.md:7-14] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:62-64] A newer release can also add a layer 12 package or a table with a feature-10 name, so re-run `TestTableOwnership`, `TestEveryGETHasAnExplicitScope`, route/snapshot tests and `check-words` right after each repin.

## Questions Answered
- question 4: "What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?"

## Questions Remaining
- question 5: "Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?"

## Ruled Out
- Treating route permissions alone as the Kid rule: a Kid holds only ask permissions, so `NeedSignedIn` still admits a Kid session and the handler must check `MaxRating`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:110-119] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78]
- Relying on `WatchHistoryOn` or `WatchedBy` for feature 10's plays read: the early return drops the personal play view, and feature 1's exported reader must live before that return. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69]
- Relying on FK cascades for person or title deletes: both are soft updates in normal use. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]

## Dead Ends
- No existing hook event for the watch-history switch (`putWatchHistory` has no domain event); a small hook request is required, not an existing listener. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:22-38]
- No existing cache or bulk endpoint for Kid rating lookups beyond the 24-per-request/120-per-minute caps; large Kid-filtered pages stay fail-closed hidden past those caps. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:48-54]

## Edge Cases
- Ambiguous input: the Kid viewer rule conflicts between iteration 2 (filtered Kid reading) and feature 8 (404 for Kid viewer or target). Selected for this build: align with feature 8's 404 rule until an operator decision says otherwise; the alternative stays recorded.
- Contradictory evidence: none new; the feature 8 route overlap remains recorded from iteration 3.
- Missing dependencies: no watch-history-off event hook; no copy route or list cleanup hook yet from feature 4; no hosted service operation decision. All are named as phase dependencies/requests, not assumed present.
- Partial success: none; all targeted files were readable. `research-ideas.md` is absent, which is expected for a run with no operator idea capture.

## Sources Consulted
- `fork/holyarrs/app/backend/internal/accounts/users.go`
- `fork/holyarrs/app/backend/internal/core/webserver/caller.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`
- `fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go`
- `fork/holyarrs/app/backend/internal/accounts/delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/library/delete.go`
- `fork/holyarrs/app/backend/internal/core/model/events.go`
- `fork/holyarrs/app/backend/internal/shows/routes_episodes.go`
- `fork/holyarrs/app/backend/internal/metadata/shows.go`
- `fork/holyarrs/app/backend/internal/core/webserver/respond.go`
- `fork/holyarrs/app/backend/internal/requests/routes_asks.go`
- `fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go`
- `fork/holyarrs/app/backend/internal/metadata/hosted.go`
- `fork/holyarrs/app/backend/internal/core/outbound/outbound.go`
- `fork/holyarrs/app/backend/internal/core/outbound/offline.go`
- `fork/repin.sh`
- `fork/README.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md`
- `specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md`
- `specs/011-f08-personal-profile/001-research-personal-profile/research/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/deep-research-strategy.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/deep-research-dashboard.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/findings-registry.json`

## Assessment
- New information ratio: 0.72
- Questions addressed: question 4
- Questions answered: question 4

## Reflection
- What worked and why: opening the actual 1.4.22 handlers and store functions for each named failure mode exposed specific limits and lifecycle gaps (soft deletes, no watch-off event, 64 KiB body cap, 24 Kid lookups) that iteration 3's feature-contract map could not show.
- What did not work and why: the watch-history-off hook does not exist in 1.4.22, so the recommendation is a request/small upstream edit rather than reuse; the Kid conflict remains a design choice because feature 8 and iteration 2 disagree.
- What I would do differently: run the event-subscription search before the route/limit pass next time, because it changes Phase 4's dependency list.

## Recommended Next Focus
Round 5: re-open each cited file to verify earlier claims, list claims that fail or changed, and finalize the ordered build phases with exact files, commands, acceptance checks, screens, dependencies and newer-release break points. Carry the new risks into Phase 1 (permissions/Kid/delete-person), Phase 2 (Calendar privacy and episode order), Phase 4 (watch-history-off hook, outbox retry/offline, hosted body limits), Phase 5 (deleted titles and Kid lookup caps) and Phase 6 (feed order/unreached rules, paging).
