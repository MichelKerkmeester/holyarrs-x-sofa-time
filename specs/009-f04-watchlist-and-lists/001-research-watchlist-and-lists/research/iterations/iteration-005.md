# Iteration 5: Reopen cited files, correct stale claims, finalize build phases

## Focus
Round 5 of 5: reopen every cited file and verify the earlier claims, especially the `title_id` behaviour on title removal and the ON DELETE assumptions, then finalize the ordered build phases with exact files, tests, commands and acceptance checks, and merge the failure guards from iteration 4 into each phase. State files, strategy, registry, and the progressive `research.md` were read first. The packet boundary was verified before any write: `research/iterations/iteration-005.md` and `research/deltas/iter-005.jsonl` did not exist, and `progressiveSynthesis` is `true` in config.

## Actions Taken
1. Read `deep-research-config.json`, the reducer summary in `deep-research-strategy.md`, the last 50 state-log rows, `specs/context/decisions/shared-decisions.md`, and the current `research.md`.
2. Reopened the citations for the core claims: `library/delete.go:276,334`, `accounts/store_delete_person.go:25-70`, `accounts/delete_person.go:66-76`, `library/library.go:190-206`, `accounts/scopes.go:128,604-608`, `cmd/holyarrs/change_match.go:25-40`, `requests/store_change_match.go:1-30`, `requests/relink.go:1-120`.
3. Reopened the route, wiring and guard files: `cmd/holyarrs/router.go:80,153`, `cmd/holyarrs/main.go:725`, `internal/requests/follows_tmdb.go:315-332`, `internal/requests/routes.go:8-20`, `internal/requests/routes_follows.go:24-42`, `cmd/holyarrs/openapi_test.go:1-40`, `cmd/holyarrs/openapi.go:10-30`, `tools/structurecheck/snapshot_test.go:15-105,146-186`, `tools/structurecheck/modules_test.go:206-235`, `tools/structurecheck/allow.go:1-40,175-200`, `core/parts/table.go:40-65`, `core/parts/table_my.go:1-14`, `core/parts/table_screens.go:1-60`, `accounts/scope_routes.go:1-35,334-372`, `accounts/saved_views.go:20-44`.
4. Reopened the Kid, watch-history, show and episode-order claims: `internal/mediafiles/kid.go:44-58,190-240,362-422`, `internal/mediaservers/watched_mine.go:10-38,56-84,100-115`, `internal/mediaservers/store_watch.go:28-56`, `internal/shows/show_info.go:118-132,228-256,304-318`, `internal/shows/episode_order.go:40-64`.
5. Reopened the frontend and test-setup claims: `app/frontend/playwright.config.ts:50-75`, `app/tests/requests/lists.spec.ts:1-25`, `app/tests/whole-app/phone-audit.spec.ts:10-60`, `app/frontend/src/structure-graph.ts:9-32,85-95`, `app/frontend/src/routes/(frame)/nav.ts:80-120`, `app/frontend/src/lib/requests/index.ts:1-40`, `docs/dev/testing.md:24-90`, `cmd/holyarrs/words_test.go:1-45`, and the concept shots folder.

## Findings
1. **Re-verified core claims hold in 1.4.22.** Title removal only marks `titles.state = 'removed'` and emits `EventTitleRemoved`; no `DELETE FROM titles` exists, so `ON DELETE SET NULL` on `user_list_items.title_id` never fires on Library removal. Person removal runs a hand-written delete list ending in `UPDATE users SET ... state = 'disabled'`, so `ON DELETE CASCADE` on `user_lists.user_id` and `user_list_people.user_id` never fires. Outside lists stay `PermSettings`, the existing watched route stays `NeedOwner`, `KidGate` checks only hidden part owners and `/api/v1/titles/{id}`, and `WatchedBy` still returns early when watch history is off. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:334] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:604-608] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:388-420] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-33]
2. **Contradiction stays open and is out of feature 4 write scope: feature 1's research says `title_id` is set NULL when a title leaves the Library, which the 1.4.22 code does not do.** Feature 4 keeps its design (keep the item, treat removed `title_id` as off-server via `state != 'removed'`, clear `title_id` only on match change, relink by key on `EventTitleAdded`/`EventMatchChanged`). Feature 1's `research.md` line 46 and the `user_plays` row need the same wording fix in a later feature 1 edit; this iteration did not touch it. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:46] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]
3. **Correction: Phase 2 handler wiring belongs in `app/backend/cmd/holyarrs/router.go`, not `wiring.go` or `routes.go`.** `router.go:153` registers `FollowHandlers` with `.Routes(m)` and `router.go:80` builds `OutsideListHandlers`; no handler registration appears in `wiring.go` or `routes.go`. The finalized phase names `router.go` and adds the new list handler there. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:153] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:80]
4. **Correction: `WatchRelink` is not called directly from `main.go`.** `WatchTMDBFollows` calls `s.WatchRelink()` (`follows_tmdb.go:323-324`), and `main.go:725` calls `requestsSvc.WatchTMDBFollows()`. The event loop that reacts to `EventTitleAdded`/`EventMatchChanged` is inside `WatchRelink` (`relink.go:33-53`). Phase 1 therefore extends that existing event handler in `relink.go` (or adds a list relink call inside `WatchRelink`), with no new main.go registration required. [SOURCE: fork/holyarrs/app/backend/internal/requests/follows_tmdb.go:323-324] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/main.go:725] [SOURCE: fork/holyarrs/app/backend/internal/requests/relink.go:33-53]
5. **Correction: a Playwright project named `lists` already exists for Outside lists settings.** `playwright.config.ts:62` maps `lists` to `**/requests/lists.spec.ts`, and `app/tests/requests/lists.spec.ts:5` says `// Outside lists settings against the fake TMDB and fake Trakt in fakes/.` Feature 4 keeps the new project name `personal-lists` and new spec file `app/tests/requests/personal-lists.spec.ts`; it must not reuse the `lists` project or spec filename. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:62] [SOURCE: fork/holyarrs/app/tests/requests/lists.spec.ts:5]
6. **New upstream files can extend route owners, permissions and screens through package `init`.** `parts/table_my.go:4-11` adds to `routeOwners` in an `init()`, and `accounts/scope_routes.go:334-372` adds `RoutePerms` entries in an `init()` explicitly because `RoutePerms` is "at its size cap". So new `core/parts/table_lists.go` and `accounts/scopes_lists.go` work without editing `table.go`, `scopes.go` or `scope_routes.go`; `table_screens.go` and `saved_views.go` still need small edits. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:4-11] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:334-372] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:26-40]
7. **Gap fixed: earlier phase test lists omitted the regeneration steps for route-table and OpenAPI snapshots.** `-update` rewrites structurecheck snapshots (`snapshot_test.go:21,45-52`), `go generate ./app/backend/cmd/holyarrs` rewrites `app/backend/cmd/holyarrs/openapi.json` (`openapi.go:15`), and `go run ./app/backend/tools/apidoc` writes `docs/dev/api-routes.md` from the route-table snapshot. The finalized phases list these commands in order. `TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events` (`snapshot_test.go:85`), so `migrations/fork` stays outside that hash. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:45-52] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15] [SOURCE: fork/holyarrs/app/backend/tools/apidoc/main.go:1-5] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:85]
8. **Confirmed extension points and test commands.** `routePackages` already lists `../../internal/requests` (`openapi_test.go:22`); `structure-graph.ts:22-23` puts `requests` at layer 8 below `discover` at 9; `structure-graph.ts:91` still needs `lists` added to its route regex; `saved_views.go:26-40` has no `lists.view`; `phone-audit.spec.ts:14-30,73-75` requires every new page to be in `pages` or `notAudited`; `docs/dev/testing.md` confirms the commands `go test ./...`, `go test -tags structure ./app/backend/tools/structurecheck`, `npm --prefix app/frontend run e2e -- --project=<name>`, and `npm --prefix app/frontend run test:e2e:phone-audit`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:22] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:22-23] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:91] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:14-30] [SOURCE: fork/holyarrs/docs/dev/testing.md:45] [SOURCE: fork/holyarrs/docs/dev/testing.md:59] [SOURCE: fork/holyarrs/docs/dev/testing.md:83]
9. **All 22 concept shots for feature 4 are present.** `specs/context/holyarrs/concept/shots` contains the 22 files named in `feature-04.md` (`lists-d`, `lists-p1`, `lists-cov-d`, `lists-p2`, `l-open-d`, `lists-p3`, `l-tick-d`, `l-tick-p`, `l-new-d`, `l-new-p`, `m-empty-d`, `m-empty-p`, `m-add-d`, `m-add-p`, `m-menu-d`, `m-menu-p`, `m-edit-d`, `m-edit-p`, `m-share-d`, `m-share-p`, `m-del-d`, `m-del-p`), matching the 11 screens in section 6 of `research.md`. [SOURCE: specs/context/holyarrs/concept/feature-04.md:9-83] [SOURCE: specs/context/holyarrs/concept/shots/lists-d.jpg]
10. **Banned words check stays in mind for new labels and API names.** `cmd/holyarrs/words_test.go:14-15` bans "Activity", "Discover", "Collections", "Series" and other coined words; "Lists" and "My lists" are allowed, and `build` runs `check-words.mjs` on source and built output. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14-15] [SOURCE: fork/holyarrs/app/frontend/package.json:9]

## Questions Answered
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining
- None for feature 4. Open cross-feature follow-ups: feature 1 research line 46 needs the `title_id` removal wording corrected; feature 5 must call `DeleteListItemsByImportRun`; feature 10 owns visibility and copy.

## Ruled Out
- Reusing the existing Playwright `lists` project for personal lists: it is already bound to `app/tests/requests/lists.spec.ts` for Outside lists settings.
- Editing `cmd/holyarrs/wiring.go` or `routes.go` to register list handlers: the actual handler registration file is `cmd/holyarrs/router.go`.
- Adding a second `WatchRelink` registration in `main.go`: `WatchTMDBFollows` already starts `WatchRelink`.

## Dead Ends
- Looking for a `DELETE FROM titles` path or FK-driven list cleanup: the backend only marks removed titles and soft-deletes users.
- Looking for a separate `user_plays` or list-tick table in feature 4: feature 1 owns plays; feature 4 defines only the three list tables.

## Edge Cases
- Contradictory evidence: feature 1 research line 46 vs `library/delete.go:276`. Feature 4 design is unaffected; the feature 1 wording correction is recorded and deferred because it is outside this packet's write scope.
- Ambiguous input: "deleted titles" was checked as both Library removal (soft) and match change (event-driven relink); both are covered in Phase 1.
- Missing dependencies: `migrations/fork/`, `user_plays`, play routes and the exported per-viewer merge do not exist in 1.4.22; phases 0 to 3 depend on feature 1 delivering them.
- Partial success: verification was static (file opens and searches only); no build, migration or test was run in this read-only round.

## Sources Consulted
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/library/library.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/delete_person.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/accounts/saved_views.go
- fork/holyarrs/app/backend/cmd/holyarrs/change_match.go
- fork/holyarrs/app/backend/cmd/holyarrs/router.go
- fork/holyarrs/app/backend/cmd/holyarrs/main.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go
- fork/holyarrs/app/backend/internal/requests/store_change_match.go
- fork/holyarrs/app/backend/internal/requests/relink.go
- fork/holyarrs/app/backend/internal/requests/follows_tmdb.go
- fork/holyarrs/app/backend/internal/requests/routes.go
- fork/holyarrs/app/backend/internal/requests/routes_follows.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/parts/table_my.go
- fork/holyarrs/app/backend/internal/core/parts/table_screens.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/shows/show_info.go
- fork/holyarrs/app/backend/internal/shows/episode_order.go
- fork/holyarrs/app/backend/tools/structurecheck/allow.go
- fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go
- fork/holyarrs/app/backend/tools/structurecheck/modules_test.go
- fork/holyarrs/app/backend/tools/apidoc/main.go
- fork/holyarrs/app/frontend/playwright.config.ts
- fork/holyarrs/app/frontend/package.json
- fork/holyarrs/app/frontend/src/structure-graph.ts
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- fork/holyarrs/app/frontend/src/lib/requests/index.ts
- fork/holyarrs/app/tests/requests/lists.spec.ts
- fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts
- fork/holyarrs/docs/dev/testing.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md
- specs/context/holyarrs/concept/feature-04.md
- specs/context/holyarrs/concept/shots

## Assessment
- New information ratio: 0.60 (10 findings: 4 fully new — router.go wiring correction, WatchRelink wiring correction, Playwright project collision, snapshot/OpenAPI regeneration gap; 4 partially new — core re-verification, init extension points, test command and phone-audit confirmation, banned words confirmation; 2 redundant — the feature 1 line 46 re-confirmation and the 22-shot count already recorded in iteration 3. Calculation: (4 + 0.5 * 4) / 10 = 0.60)
- Questions addressed: Question 5
- Questions answered: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Reflection
- What worked and why: reopening each original file with exact line ranges confirmed most claims and exposed three concrete corrections in wiring and test setup (`router.go`, `WatchRelink`, existing `lists` E2E project) plus one missing regeneration step.
- What did not work and why: treating "wiring.go or routes.go" as an acceptable placeholder in Phase 2 would have sent the build to files that do not register handlers.
- What I would do differently: in early rounds, verify exact registration call sites before naming edit files, and always include snapshot/OpenAPI regeneration commands in phase test lists.

## Recommended Next Focus
No further feature 4 research. Hand the finalized phases to the operator; the next work is implementation, plus the cross-feature request to feature 1 to correct the `title_id` removal wording and export the per-viewer episode merge.

## SCOPE VIOLATIONS
- None. The only would-be edit outside the packet is feature 1's `research.md` line 46 wording, which was recorded as a finding and not changed.
