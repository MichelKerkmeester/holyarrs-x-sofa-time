# Iteration 5: Final reopening of cited lines, missed required edits, and final phase list

## Focus
Strategy Next Focus / dispatch Focus Area (round 5 of 5): open the remaining cited files and lines again, reject any earlier claim that no longer matches, and finalise the ordered build phases in `research.md` with exact files, tests and acceptance checks plus the concept screen-to-phase map. All five strategy key questions were already marked answered; this round verifies the final synthesis and closes gaps found on reopen.

## Actions Taken
1. Re-read state files: `deep-research-config.json`, last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, `deep-research-dashboard.md`, current `research.md`, `dispatch-focus.txt`, and the concept files `specs/context/holyarrs/concept/feature-03.md` and `specs/context/decisions/shared-decisions.md`.
2. Reopened backend anchors: `mediaservers/routes.go` (60-75), `accounts/scopes.go` (105-135, 435-448), `accounts/scope_routes.go` (240-260, 310-320), `core/parts/table.go` (515-535), `core/parts/table_screens.go` (40-60), `core/parts/screens_test.go` (1-45), `internal/library/calendar.go` (40-52, 140-160, 448-462, 478-490, 590-650, 676-686), `requests/routes_my_trakt.go` (25-50), `requests/routes_my_simkl.go` (20-55), `library/delete.go` (270-290), `accounts/store_delete_person.go` (20-45), migration `0023_alert_settings.sql`.
3. Reopened frontend and docs anchors: `routes/(frame)/nav.ts` (90-110), `routes/(frame)/nav.test.ts`, `lib/core/views.svelte.ts`, `lib/core/structure.test.ts` (1-95), `src/structure-graph.ts` (1-60), `lib/discover/index.ts`, `lib/mediafiles/index.ts`, `docs/dev/modules.md` (40-100), `docs/dev/testing.md` (30-100), `app/frontend/package.json` (1-40), `tests/whole-app/phone-audit.spec.ts` context, concept shots directory listing.
4. Confirmed `docs/dev/api-routes.md` exists and all 8 feature-3 screenshots exist.

## Findings
1. Earlier citation fails on reopen: `research.md` cited `lib/core/views.svelte.ts:8` for the `ViewName` union, but line 8 is `export const VIEW_SEED_WAIT = 3000;`; the union is on line 5 and must be extended with `'watch.view'` and `'watch.sort'`. Every other reopened frontend anchor matched. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts:5] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts:8]
2. Missed required edit in Phase 3: a new `/watch` page (each `+page.svelte`) and its menu entry must be added to the `Screens()` map in `app/backend/internal/core/parts/table_screens.go`, which currently has `"/calendar": Media` at line 51; `TestEveryScreenHasAPart` walks every `+page.svelte` and fails any page not in `Screens()`. The earlier phase list named `core/parts/table.go` for the API route but omitted `table_screens.go` for the screen. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/screens_test.go:14-38] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:51]
3. Missed required test edit in Phase 3: `app/frontend/src/routes/(frame)/nav.test.ts` asserts exact sidebar arrays under "Your stuff": `['Your stuff', ['Calendar', 'Requests']]` (owner, line 23), `['Your stuff', ['Downloads', 'Calendar', 'Requests']]` (member, line 41), and `['Downloads', 'Calendar', 'Requests']` (line 49). Adding a Watch nav item under `yours` fails these tests until the expected arrays are updated. [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:23] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:41] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts:49]
4. Frontend structure rules constrain the Watch page files: tests cannot live inside `routes/watch/` because route-local test folders are only `routes/(home)/`, `routes/(frame)/` and `routes/settings/(home)/`; every `lib/<module>/` folder needs an `index.ts`; a new module needs a `LAYER` entry in `src/structure-graph.ts`; modules import only lower-layer modules through `index.ts`, while pages import a module only through its `index.ts`. `searchBody` is already exported from `lib/discover/index.ts`, so the page can import `discover` directly; a new helper module that imports `discover` (layer 9) would need a higher layer number. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:5] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:20] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:48] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/index.ts:110]
5. Settings split-days placement holds: `docs/dev/modules.md` says each settings group has one owner module and to change another module's group call its owner; `mediaservers` already writes group `links` (`watchGroup = "links"`), and the settings CHECK allows `links`. A new `links/up_next_split_days` setting in `mediaservers` therefore follows the rule with no migration. [SOURCE: fork/holyarrs/docs/dev/modules.md:93] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:17] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:6]
6. Simkl sign-in restriction is the same guard as Trakt: `routes_my_simkl.go` calls `mayUseTrakt(r)` at the view, start and delete handlers (lines 67, 79, 134), and `mayUseTrakt` refuses a member with a non-empty `MaxRating` and requires `PermAsk` plus no plugin. This closes the earlier Kid/Sign-in note with exact Simkl line anchors. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:67] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:79] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:134] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:32-40]
7. Remaining reopened anchors match earlier claims: `GET /api/v1/my/watched` at `routes.go:67`, `NeedSignedIn` at `scopes.go:112`, `NeedOwner` at `scopes.go:128`, `PermManageLibrary` for search at `scopes.go:442`, `RouteScope` fail-closed at `scope_routes.go:244-257`, `ReadRoutes` entry at `scope_routes.go:315`, part `Media` at `parts/table.go:525`, `themes`/settings CHECK unchanged, `calendar.go` Slot state and alt-number display at lines 42-49, 148-150, 482-486, 594-647, `marks` unchunked at line 680, `nav.ts:97` `yours`, `searchBody` at `discover/calendar.ts:301-303`, all 8 concept screenshots (`watch-d.jpg`, `watch-p2.jpg`, `watch-list-d.jpg`, `watch-p1.jpg`, `watch-after-d.jpg`, `watch-after-p.jpg`, `upnext-d.jpg`, `watch-p3.jpg`) exist. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:244-257] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:97] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:301-303]

## Ruled Out
- Shipping a `/watch` page without adding `/watch` to `Screens()` in `core/parts/table_screens.go`: `TestEveryScreenHasAPart` fails on any `+page.svelte` absent from `Screens()`. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/screens_test.go:17-38]
- Putting the Watch page's Vitest tests inside `routes/watch/`: route-local tests are only allowed in `routes/(home)/`, `routes/(frame)/` and `routes/settings/(home)/`; put them beside the lib helper or under `app/tests/upnext/` for e2e. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:5] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:20]
- Citing `views.svelte.ts:8` for `ViewName`: line 8 is `VIEW_SEED_WAIT`, the union is line 5.

## Dead Ends
- None new. Earlier dead ends stand: no existing Up next route/component/table, `PosterCell` and `UpNextRow` greenfield, no new settings group, no SQL join of `items`/`slots` inside `mediaservers`, no `calendar` Playwright project, `watched_cleanup.go` reads only `watch_state`.

## Edge Cases
- Ambiguous input: none; dispatch focus matches strategy Next Focus and Q5.
- Contradictory evidence: earlier `views.svelte.ts:8` anchor contradicted the opened file; resolved in favour of line 5 and recorded above.
- Missing dependencies: none; all files opened exist.
- Partial success: none.

## Sources Consulted
- specs/context/holyarrs/concept/feature-03.md
- specs/context/decisions/shared-decisions.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/docs/dev/testing.md
- fork/holyarrs/app/backend/internal/mediaservers/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/parts/table_screens.go
- fork/holyarrs/app/backend/internal/core/parts/screens_test.go
- fork/holyarrs/app/backend/internal/library/calendar.go
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go
- fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.test.ts
- fork/holyarrs/app/frontend/src/lib/core/views.svelte.ts
- fork/holyarrs/app/frontend/src/lib/core/structure.test.ts
- fork/holyarrs/app/frontend/src/structure-graph.ts
- fork/holyarrs/app/frontend/src/lib/discover/index.ts
- fork/holyarrs/app/frontend/src/lib/discover/calendar.ts
- fork/holyarrs/app/frontend/package.json
- fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts
- specs/context/holyarrs/concept/shots/

## Assessment
- New information ratio: 0.75
- Questions addressed: Q5 (earlier claims reopen and ordered build phases), plus final screen map
- Questions answered: Q5

## Reflection
- What worked and why: reopening the parts screen table and the frame nav test uncovered two required edits missing from the phase list, and reopening the views union caught a wrong line anchor.
- What did not work and why: prior rounds checked backend route/part tables but not the parts screen table or the nav unit test assertions.
- What I would do differently: when a phase adds a page or menu item, grep the tests that enumerate pages and menu labels before writing the file list.

## Recommended Next Focus
Round 5 is the final round; all five key questions are answered and the final phase list is written into `research.md`. No further iteration is needed.

## SCOPE VIOLATIONS
- None. All writes stayed inside the research packet; no out-of-scope mutation was attempted.
