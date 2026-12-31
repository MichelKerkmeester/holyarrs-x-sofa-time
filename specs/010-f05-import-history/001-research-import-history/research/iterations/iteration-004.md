# Iteration 4: Breakage cases for the import design

## Focus

Fourth key question: what can break in the proposed watch-history import when Kid accounts, restricted accounts, plugins, the owner watch-history switch, deleted people, removed titles, episode order or large libraries are involved, and what conflicts on a move to a newer HolyArrs release. I also re-opened the files behind earlier claims that these cases touch: `mayUseTrakt`, the personal Simkl/Trakt routes, the watch-history switch, the person delete list, title deletion, the Trakt/Simkl readers and the repin script.

## Actions Taken

1. Read the state files, strategy, config, prior iteration 3 narrative and current `research.md`.
2. Read `shared-decisions.md`, `feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md` and the prior backend research for the known gates, table ownership and episode-order warning.
3. Re-opened the permission and identity files: `routes_my_trakt.go`, `routes_my_simkl.go`, `scopes.go`, `scope_routes.go`, `webserver/perms.go`, `parts/table_my.go`, `parts/table_screens.go` and `tools/structurecheck/allow.go`.
4. Checked breakage state in code: `store_delete_person.go`, `store_watch.go`, `watched_mine.go`, `routes_watch.go`, `library/delete.go`, `0107_episode_group.sql`, `trakt_auth.go`, `metadata/reviews.go`, `simkl_auth.go`, `trakt_watch.go`, `store_catalog_reads.go`, `router.go`, `main.go`, `fork/repin.sh` and `fork/README.md`.
5. Classified each breakage case and recorded corrections to earlier phase wording.

## Findings

1. **Kid, restricted and plugin accounts are blocked from personal Simkl/Trakt in the handler, not by the route permission.** The new import routes will get `NeedSignedIn` like `/api/v1/my/simkl`, so the generic gate lets a signed-in Kid through; each handler must call `mayUseTrakt` or reuse the same rule. `mayUseTrakt` requires a signed-in person with `PermAsk` and refuses `Role == "member"` with a non-empty `MaxRating`, plugins and plugin call paths. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:34-41] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:66-88] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:349-359] A plugin token also has `UserID == 0` or `Via == "plugin"` and is refused. The smallest version hides the whole import flow for these accounts. Ambiguity: a Sofa Time file needs no external account, so it could later be allowed for Kids when feature 1 writes only the Kid's own plays; the smallest version keeps one gate to match the concept. [SOURCE: specs/context/holyarrs/concept/feature-05.md:87]

2. **Every new route, screen and job must be registered in the central permission, scope and part tables or the structure tests fail.** New route permissions go in the `scope_routes.go` `init()` map because `RoutePerms` is at its size cap; every new GET must also be listed in `ReadRoutes` or `RouteScopes`, or it gets the admin scope. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:234-259] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:336-371] A new `parts/table_import.go` can own routes, screen `/settings/import-history` and job `history_import` without editing existing part tables. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:4-12] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13-31] The job also needs `const KindHistoryImport` and a `Register` call beside `ol.Register(q)` in `main.go`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/main.go:511-519] New routes must be registered beside `lists.MyTraktRoutes(m)` and `lists.SimklRoutes(m)`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:137-138]

3. **The owner watch-history switch is separate from the person's "Bring in what I watch" flag, and turning history off hides imported plays unless feature 1 changes `WatchedBy`.** `GET/PUT /api/v1/settings/watch-history` is owner-only and `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` only. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-128] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:30-71] A member cannot turn that switch on; `PUT /api/v1/my/simkl` calls `SimklAuth.SetOn` for that person's own flag. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:90-103] `WatchedBy` returns early when the owner switch is off, before reading any history, so imported `user_plays` will be invisible unless feature 1 reads personal plays before that early return. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] The import page must show the owner switch as a warning, not try to flip it, and imported rows must not be added to the `SetWatchHistory(false)` delete list.

4. **Deleted people are soft-deleted and cleared by a hand-written list, so every new table and running import needs an explicit delete or stop rule.** `removePersonRow` sets `state = 'disabled'`, clears permissions and keeps the `users` row, so `ON DELETE CASCADE` on `user_id` will not fire. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72] The list already deletes `trakt_people`/`trakt_watch_state` and `simkl_people`/`simkl_watch_state` and their secrets. New tables `import_runs`, `import_run_parts`, `import_matches`, plus the owner-held `import_id` rows in `user_plays`, `user_lists`/`user_list_items` and `ratings`, must be cleared explicitly. A queued or running `history_import` job must also check that the person still exists and is still allowed before each write, and stop without leaving rows behind, because a soft-deleted person no longer has tokens to read from.

5. **Titles are soft-deleted, so `ON DELETE SET NULL` on `title_id` does not fire when a title leaves the Library.** Library removal sets `titles.state = 'removed'` and keeps the row. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] `TitlesBySourceID` filters `state != 'removed'`, so later imports will not match that title again. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go:556-563] Imported plays, list items and ratings keep the TMDB key and stay valid without a Library title; but any `title_id` left on imported plays or list items must be cleared when the title is removed, or readers must ignore `title_id` pointing at a removed title. This corrects the phase 2 wording that relied on the foreign key alone.

6. **Episode order can make imported episode numbers land on a different episode.** Shows can carry a TMDB `episode_group_id`; NULL keeps TMDB numbering. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0107_episode_group.sql:1-3] Trakt and Simkl return their own season/episode numbers, and `user_plays` is proposed keyed by `(kind, tmdb_id, season, episode)` in TMDB numbering. [SOURCE: specs/context/holyarrs/concept/feature-01.md:40] The concept already warns that a mark made on TMDB numbers before a show is added can land on another episode if the Library uses another order. [SOURCE: specs/context/holyarrs/concept/feature-01.md:71] The import must record the source number, resolve it through the show's chosen order before showing ticks or watched counts, or flag shows with a non-default episode order for the match step. Specials (season 0) also need one rule: existing Trakt/Simkl readers accept any episode with `Number > 0`, including season 0. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:118-155] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:96-116]

7. **Large libraries and large histories can hit single-request reads, response limits and per-show calls.** `TraktAuth.Read` sends one GET and decodes one response; it discards the response headers, so it cannot page through `X-Pagination-*` answers. [SOURCE: fork/holyarrs/app/backend/internal/metadata/trakt_auth.go:585-601] The Trakt JSON decoder is capped at 4 MiB. [SOURCE: fork/holyarrs/app/backend/internal/metadata/reviews.go:225-233] The existing Trakt history pass reads `/sync/watched/movies` and `/sync/watched/shows`, then calls `/shows/{ref}/progress/watched?specials=true` once per show, which is N+1 requests for a large library. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:100-155] Simkl `Read` is one GET as well, with a 32 MiB answer cap. [SOURCE: fork/holyarrs/app/backend/internal/metadata/simkl_auth.go:376-408] [SOURCE: fork/holyarrs/app/backend/internal/metadata/simkl_auth.go:485-517] The import must fetch confirmed data in a background job with explicit paging/limits, retry/429 handling, progress per part and partial-failure reporting; preview must not read an entire huge history synchronously in one request. Local matching with `TitlesBySourceID` builds a full map of all movie/show titles in memory, which is acceptable at household size but unmeasured at very large Library size. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go:556-576]

8. **A move to a newer HolyArrs release can conflict in the upstream files this feature must edit; the fork migration series protects only migration numbers.** `repin.sh` rebases the fork onto the new tag and aborts if both sides changed the same lines, leaving the fork unmoved. [SOURCE: fork/repin.sh:41-45] [SOURCE: fork/README.md:23-25] Feature 5 must edit at least `cmd/holyarrs/router.go`, `cmd/holyarrs/main.go`, `internal/accounts/scope_routes.go`, `internal/accounts/store_delete_person.go`, frontend `structure-graph.ts` and `lib/core/settings.ts`, plus the OpenAPI and route-table snapshots. New files such as `requests/routes_my_import.go`, `requests/store_import.go`, `parts/table_import.go`, a `migrations/fork/` migration, `lib/historyimport/` and the settings page are additive and unlikely to conflict. The fork migration series avoids the main migration number collision, but the upstream loader and table-ownership allowlist can still change. [SOURCE: specs/context/decisions/shared-decisions.md:5-14] Every repin must re-run the structure, OpenAPI and route-table checks.

9. **The import job runs outside the request, so a permission or account change between preview and run can leave orphaned or wrongly written rows.** Permissions are read from the caller per request, and the job queue stores work after the response; the job must carry the person id, re-check the account is present and not disabled, re-check the same `mayUseTrakt`/Kid rule, and write only through owner functions that validate `user_id`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:70-88] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:34-41] A run that loses its person or permission should end with a clear failed state and leave nothing that Undo cannot remove; undo and delete-by-import-id must be idempotent because a retried job can partially write then fail.

## Ruled Out

- Relying on route `NeedSignedIn` alone to keep Kids and restricted accounts out of the import routes: the existing personal Simkl/Trakt routes depend on in-handler `mayUseTrakt`. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:34-41]
- Relying on `ON DELETE SET NULL` to clear `title_id` when a Library title is removed: titles are soft-deleted, not deleted. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]
- Reusing `SimklAuth.SetOn`/`TraktAuth.SetOn` as if it were the owner watch-history switch: it is the person's own flag, and the owner switch is `NeedOwner`. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:90-103] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-128]

## Dead Ends

- No active breakage case in 1.4.22 needs a new backend module or a feature-5 mapping table; earlier module-boundary and table-ownership decisions hold under these cases.
- No local Sofa Time format exists, so the Sofa Time upload size/format checks remain a blocked phase, not a source-verifiable breakage case.

## Edge Cases

- Ambiguous input: whether Kids may use the Sofa Time file path once feature 1 owns their plays. Selected narrow rule: gate all import routes with `mayUseTrakt` in the smallest version; record Sofa Time for Kids as a later product decision.
- Contradictory evidence: earlier phase text said "turns on the existing history switch" and relied on `ON DELETE SET NULL` for removed titles. Both are corrected in `research.md`: the member can only set their own Simkl/Trakt flag, and title removal is a soft delete so `title_id` needs an explicit clear or reader rule.
- Missing dependencies: feature 1's `user_plays`/`title_id` clearing rule and feature 4/7 owner delete-by-import functions are not built yet; the breakage rules are recorded as requests to those features.
- Partial success: none. All named breakage cases were checked against source.

## Sources Consulted

- `specs/context/decisions/shared-decisions.md`, `concept/feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md`
- `fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go`, `routes_my_simkl.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`, `scope_routes.go`, `store_delete_person.go`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go`, `core/parts/table_my.go`, `table_screens.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`, `watched_mine.go`, `routes_watch.go`, `trakt_watch.go`, `simkl_watch.go`
- `fork/holyarrs/app/backend/internal/library/delete.go`
- `fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go`
- `fork/holyarrs/app/backend/internal/metadata/trakt_auth.go`, `simkl_auth.go`, `reviews.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0107_episode_group.sql`
- `fork/holyarrs/app/backend/cmd/holyarrs/router.go`, `main.go`
- `fork/repin.sh`, `fork/README.md`

## Assessment

- New information ratio: 0.89
- Questions addressed: fourth key question (breakage cases).
- Questions answered: fourth key question.

## Reflection

- What worked and why: opening the exact handlers and store files turned each breakage case into a concrete rule; the two corrections (soft-deleted titles and member versus owner history switch) came from reading the write paths, not from the concept text.
- What did not work and why: Trakt/Simkl large-history limits cannot be fully proven from local source because the external API page behavior is outside the repo; the code clearly has a single GET with no pagination loop and fixed response caps, which is enough to require explicit paging in the job.
- What I would do differently: in the final iteration, re-check each cited file and earlier claim once more and finalize the ordered build phases with exact tests and acceptance checks, keeping the breakage rules in the phase contract.

## Recommended Next Focus

Final iteration: re-open the files behind earlier claims where needed, then finalize the ordered list of build phases with exact files, tests, commands, dependencies, acceptance checks, every concept screen and its phase, and the upstream-conflict list for a newer HolyArrs release.

## Questions Answered

- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## SCOPE VIOLATIONS

None.
