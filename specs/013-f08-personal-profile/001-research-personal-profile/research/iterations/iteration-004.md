# Iteration 4: What can break

## Focus
Answer key question 4: check the break list against the 1.4.22 code. Kid accounts and the unfiltered `/my/watched`; permissions for the other-person route and covers; watch history off with own plays surviving; deleted people and soft-removed titles on favourites and settings; episode order for show grouping; large-library read cost for totals and the shows groups; and the upstream files a newer HolyArrs release can change. Sources: HolyArrs 1.4.22 in `fork/holyarrs`, the concept file, shared decisions, feature 1 and feature 10 packets.

## Actions Taken
1. Read state: `deep-research-config.json`, tail of `deep-research-state.jsonl`, `deep-research-strategy.md`, `research.md`, `iterations/iteration-003.md`, `dispatch-focus.txt`.
2. Re-opened the permission and Kid paths: `core/webserver/perms.go:72-105`, `accounts/kid_max.go`, `accounts/users.go:26-120`, `mediafiles/kid.go:33-44,387-425`, `accounts/scopes.go:109-114,190-197,312-313,622-648`, `accounts/scope_routes.go:315-329`.
3. Re-opened deletion and soft removal: `accounts/store_delete_person.go:22-72`, `accounts/store_avatars.go:28-35`, `accounts/avatars.go:39-45,141-170`, `library/delete.go:272-280`, `core/database/migrations/main/0045_kid_limit.sql`, `0131_user_removed.sql`.
4. Re-opened watch history and episode order: `mediaservers/watched_mine.go:25-36,100-113`, `mediaservers/store_watch.go:26-70,120-180,323-335`, `shows/show_info.go:168-186,230-265`, `shows/episode_order.go:14-62`, `migrations/main/0112_watch_state.sql`, `frontend/src/lib/mediafiles/watched.ts:25-40`, `frontend/src/lib/mediafiles/watched.svelte.ts:1-22`.
5. Re-opened large-library and list paths: `mediafiles/titles_brief.go:10-40`, `cmd/holyarrs/titles_brief.go:26-48`, `cmd/holyarrs/wire_titles.go:80-210`, `cmd/holyarrs/titles_grid.go:1-130`, `cmd/holyarrs/router.go:51-122`, `discover/title_routes.go:55-61`.
6. Re-opened upstream/generated checks: `fork/holyarrs/AGENTS.md:17-20,32-37`, `specs/context/decisions/shared-decisions.md:5-8,35-38`, `tools/structurecheck/snapshot_test.go:69-106`, `tools/structurecheck/testdata/sql-outside-store.txt:1-20`, `accounts/routes.go:30-44`, `specs/context/holyarrs/concept/feature-08.md:45-55,77-84`, `specs/004-f01-watched-history/001-research-watched-history/research/research.md:65-74,89-93`.

## Findings
1. **Partially new: `/my/watched` ignores Kid limits and hidden parts, so a Kid's totals can count hidden titles.** `WatchedBy` reads every linked server account, Trakt and Simkl row and returns the whole movie list and per-show season counts without a rating filter (`watched_mine.go:27-34,103-112`). `KidGate` only checks routes owned by a hidden part, album routes, and `/api/v1/titles/{id}` (`kid.go:388-423`). A Kid is a member with `max_rating != ''` (`users.go:91-116`). Totals on a Kid profile computed from `len(movies)` and `len(shows)` will overcount titles the Library hides. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:27-34]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:103-112]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:388-423]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:91-116]`
2. **Partially new: `NeedSignedIn` passes every signed-in caller, so route permissions cannot keep Kids or hidden-part members out of new profile routes.** `Caller.Has` returns true for `NeedSignedIn`, `NeedSelf` and `NeedPublic` before checking perms (`perms.go:73-87`). The other-person profile and favourites routes must do handler-level checks: 404 when the viewer is a Kid (`KidMax(r).Max != ''`, `kid_max.go:14-25`) or the target is a Kid (`role = 'member'` with `max_rating != ''`); drop favourites in a part hidden from the viewer. The existing avatar route uses `NeedSignedIn` plus a read-scope entry (`scopes.go:192-194`, `scope_routes.go:327`), which proves the gate alone does not filter. `[SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:73-87]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-25]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:192-194]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:327]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:84]`
3. **New: mirroring the avatar rule for covers would expose covers to everyone signed in, even when the profile is private and even to Kids.** `GET /api/v1/users/{id}/avatar` is `NeedSignedIn` and `ReadRoutes`; `avatarOfActive` only checks `u.state = 'active'`, with no visibility or Kid check (`avatars.go:41-44`, `store_avatars.go:30-33`, `scope_routes.go:327`). The concept says a profile exposes only name, picture and favourites when the person allows it, and a Kid's page must not be visible to other members (`feature-08.md:51,78,84`). The new cover GET must apply the same visibility and Kid rule as the profile route; test a private person's cover as another member and as a Kid. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:41-44]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_avatars.go:30-33]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:51]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:78]`
4. **Partially new: with watch history off, `/my/watched` empties even after feature 1 keeps own plays, and the concept contradicts feature 1's rule.** Turning the switch off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` in the same step (`store_watch.go:30-52`); `WatchedBy` returns empty lists/maps and `enabled=false` (`watched_mine.go:30-34`). Feature 1 adds `user_plays` and resolves the conflict in favour of own plays counting when watch history is off; it changes `/my/watched` to read them before the early return (`004-f01-watched-history/research/research.md:69,93`). The concept says totals and My TV shows have nothing to count when the switch is off (`feature-08.md:80`). Phase 2 must keep the empty state only when `enabled=false` and no own plays exist, and its totals test must cover both states once feature 1 Phase 3 lands. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:30-52]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34]` `[SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69]` `[SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:93]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:80]`
5. **Partially new: person deletion is a soft delete, so the new tables' `ON DELETE CASCADE` never fires and the routes must reject removed people.** `removePersonRow` runs a hand-written list of deletes and then sets `state='disabled'`, `removed_at` and clears perms; the users row stays (`store_delete_person.go:22-71`). The list has no `favourites`, `profile_settings` or `user_covers` delete; add all three there (`store_delete_person.go:25-70`; the file is allowlisted for SQL outside its store, `testdata/sql-outside-store.txt:2`). `GET /users/{id}/profile` and `/cover` must 404 when `removed_at != ''` or `state != 'active'`; the avatar join already uses `state = 'active'` (`store_avatars.go:30-33`), and user lists filter `removed_at = ''` (`store_users.go:127`). `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:22-71]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt:2]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_avatars.go:30-33]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_users.go:127]`
6. **New: a soft-removed title keeps its row, so favourites joins must filter `state != 'removed'` and the heart must survive as an outside-Library entry.** Deleting a title sets `titles.state = 'removed'` and keeps the row (`library/delete.go:276`); existing queries treat `state != 'removed'` as on the server (`mediafiles/kid.go:40-44`). `favourites` has no title id, only kind plus `tmdb_id`/`ref`, so the row stays when the title goes; `on_server` and any name/poster join must filter `state != 'removed'`. If the title returns, the same key matches again. Test favourite, delete, list (`on_server=false`, metadata still shown), re-add (`on_server=true`). `[SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:40-44]`
7. **New: episode order breaks season-by-season watch grouping.** Shows with a chosen episode order store `alt_season`/`alt_episode`; show views renumber seasons by that order (`show_info.go:171-184,246-252`, `episode_order.go:17-62`). Watch rows keep the media server's season and episode (`0112_watch_state.sql:6-18`; `store_watch.go:323-335`), and `/my/watched` counts by that season (`watched_mine.go:108-111`). The frontend watched helper indexes `mine[s.number]` against the show view's seasons (`watched.ts:28-40`). An alternate-order show can therefore read as partly watched or as having unseen aired seasons, so finished/waiting/in-progress groups are wrong. Phase 5 must map counts through the same order or use a total-episode comparison for alternate-order shows, and test one. `[SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:171-184]` `[SOURCE: fork/holyarrs/app/backend/internal/shows/episode_order.go:17-62]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:108-111]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:28-40]`
8. **New: the large-library cost is the shows grouping, because no bulk summary-by-ids endpoint carries show seasons.** `/my/watched` returns one whole-library map with no paging; totals are cheap from it, and the frontend keeps it for the session (`watched_mine.go:27-34`, `watched.svelte.ts:12-19`). But `brief=1&ids=` has no show block; `ids` needs `brief=1` and is capped at 500 (`titles_brief.go:11-25`, `cmd/holyarrs/titles_brief.go:29-48`). Show seasons/status/next air date exist only in the full list or grid list, which builds every show's seasons (`titles_brief.go:11-15`, `wire_titles.go:126-136,179-190`, `titles_grid.go:102-121`), or one `GET /api/v1/titles/{id}` per show (`discover/title_routes.go:59`). Phase 5 must make one filtered `kind=show&grid=1` call and subset client-side, not N per-show calls; if that list is too large, extend `brief=1&ids` with a show block in a later backend phase. `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/titles_brief.go:11-25]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/titles_brief.go:29-48]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/wire_titles.go:126-136]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/titles_grid.go:102-121]` `[SOURCE: fork/holyarrs/app/backend/internal/discover/title_routes.go:59]`
9. **New: the release-break surface is the edited upstream wiring and generated snapshots; earlier claim about the migration baseline is wrong.** Upstream added nine main migrations between 1.4.12 and 1.4.22 (`shared-decisions.md:7`). Our edited upstream files are `scopes.go`, `scope_routes.go`, `accounts/routes.go`, `routes_profile.go`, `store_profiles.go`, `store_delete_person.go`, `core/parts/table.go`, `allow.go`, `cmd/holyarrs/router.go`, `nav.ts`, `+layout.svelte`, `structure-graph.ts`, `mediafiles/index.ts`, `phone-audit.spec.ts`, plus generated `openapi.json`, `route-table.txt` and `api-routes.md`; `AGENTS.md:19,35-37` and `shared-decisions.md:35-37` state the drift tests and new-files rule. Correction: `baseline-migrations.txt` covers only `migrations/main` and `migrations/events` (`snapshot_test.go:84-87`), so adding `migrations/fork/NNNN_f08_profile.sql` does not change it; the iteration 2 claim and Phase 1 line about a migration baseline update are wrong. `[SOURCE: specs/context/decisions/shared-decisions.md:7]` `[SOURCE: specs/context/decisions/shared-decisions.md:35-37]` `[SOURCE: fork/holyarrs/AGENTS.md:17-20]` `[SOURCE: fork/holyarrs/AGENTS.md:35-37]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:84-87]`

## Ruled Out
- Counting Kid totals straight from `/my/watched` lengths: leaks above-limit titles because the endpoint has no age filter (`watched_mine.go:27-34`, `kid.go:388-423`). Use a Kid-filtered intersection or the feature 1 merge.
- Serving covers with the avatar's open signed-in rule: exposes private covers to every member and Kid (`avatars.go:41-44`, `store_avatars.go:30-33`). Gate them with the profile visibility rule.
- Fetching show seasons with `brief=1&ids`: brief carries no show block, and per-show `/titles/{id}` calls multiply with the watched count (`titles_brief.go:11-25`, `discover/title_routes.go:59`). Use one filtered grid list or a later show block.
- Expecting `ON DELETE CASCADE` to clean up a deleted person's favourites, settings or cover: person deletion is soft and never deletes the users row (`store_delete_person.go:22-71`). Add explicit deletes.

## Dead Ends
- No bulk show-summary-by-ids endpoint exists for seasons/next air date; the only full show data is the whole filtered list or one title request at a time.
- No handler-level Kid/visibility guard exists on the avatar GET to reuse for covers; the new routes must add it.

## Edge Cases
- Ambiguous input: "moving the fork to a newer HolyArrs release" has no upgrade procedure in this repo; selected interpretation is the conflict surface of upstream files and generated snapshots we edit, deferred the rebase procedure itself.
- Contradictory evidence: concept line 80 says watch history off leaves nothing to count, while feature 1's resolution keeps own plays readable when off (`feature-08.md:80`; `004-f01.../research.md:93`). Both kept; Phase 2 must follow feature 1 after its Phase 3 merge and show the empty state only when no own plays exist.
- Missing dependencies: feature 1's `user_plays` and `/my/watched` merge, and feature 4's `user_list_people`, are not built; recorded as phase dependencies.
- Partial success: none; all target files were found and opened.

## Sources Consulted
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:25-36,100-113`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:26-70,120-180,323-335`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go:33-44,387-425`
- `fork/holyarrs/app/backend/internal/mediafiles/titles_brief.go:10-40`
- `fork/holyarrs/app/backend/internal/accounts/kid_max.go:1-40`
- `fork/holyarrs/app/backend/internal/accounts/users.go:26-120`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:109-114,190-197,312-313,622-648`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315-329`
- `fork/holyarrs/app/backend/internal/accounts/routes.go:30-44`
- `fork/holyarrs/app/backend/internal/accounts/avatars.go:39-45,141-170`
- `fork/holyarrs/app/backend/internal/accounts/store_avatars.go:28-35`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:22-72`
- `fork/holyarrs/app/backend/internal/accounts/store_users.go:127`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go:72-105`
- `fork/holyarrs/app/backend/internal/library/delete.go:272-280`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0045_kid_limit.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0131_user_removed.sql`
- `fork/holyarrs/app/backend/internal/shows/show_info.go:168-186,230-265`
- `fork/holyarrs/app/backend/internal/shows/episode_order.go:14-62`
- `fork/holyarrs/app/backend/internal/discover/title_routes.go:55-61`
- `fork/holyarrs/app/backend/cmd/holyarrs/titles_brief.go:26-48`
- `fork/holyarrs/app/backend/cmd/holyarrs/wire_titles.go:80-210`
- `fork/holyarrs/app/backend/cmd/holyarrs/titles_grid.go:1-130`
- `fork/holyarrs/app/backend/cmd/holyarrs/router.go:51-122`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-106`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt:1-20`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:25-40`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:1-22`
- `fork/holyarrs/AGENTS.md:17-20,32-37`
- `specs/context/decisions/shared-decisions.md:5-8,35-38`
- `specs/context/holyarrs/concept/feature-08.md:45-55,77-84`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md:65-74,89-93`

## Assessment
- New information ratio: 0.88 (5 fully new findings, 4 partially new = 0.78, plus 0.10 simplicity bonus for turning the break list into concrete phase guards and correcting the migration baseline claim)
- Questions addressed: key question 4
- Questions answered: key question 4

## Questions Answered
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Reflection
- What worked and why: opening the permission gate and the Kid helper together showed that route permissions cannot enforce the Kid rule; opening `titles_brief.go` and `titles_grid.go` together exposed the missing bulk show-summary path that makes Phase 5 expensive.
- What did not work and why: the iteration 2 generated-update list treated the fork migration as part of `baseline-migrations.txt`; the snapshot test only walks `main` and `events`. The old phase text also assumed Library show views were cheap to fetch by id.
- What I would do differently: check the snapshot test's file walk before listing a generated baseline as an update target, and check the list endpoint's id and brief rules before promising client reuse.

## Recommended Next Focus
Round 5: re-open every earlier claim against its cited file, especially the migration baseline, route table and OpenAPI update list, then finalise the ordered build phases with exact files, data and API changes, test commands and acceptance checks, and confirm every concept screen is mapped or left out. Ensure `research.md` ends with `Proposed build phases`.

## SCOPE VIOLATIONS
None.
