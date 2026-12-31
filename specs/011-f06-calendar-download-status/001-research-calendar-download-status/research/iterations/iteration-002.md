# Iteration 2: Missing tables, routes, permissions and frontend parts

## Focus

Round 2 of 5. I checked which tables, columns, migrations, API routes, permissions and frontend parts are missing for Calendar with download status, with exact names, types and keys. I followed the reducer's narrowed next focus: confirm whether the release gate needs new `CalendarEntry` JSON fields and whether those trigger `testdata/json-keys.txt`; identify the Add and Ask actions for `tmdb_follows` waiting shows; and map the Month view to existing tokens, shared parts, `CalendarView` URL helpers, message keys and Playwright project entries.

## Actions Taken

1. Re-read the state summary, config, strategy, dashboard/state tail, findings registry and iteration 1 narrative. Verified the write root and that `iteration-002.md` and `iter-002.jsonl` did not exist.
2. Re-opened the backend contract files for this focus: `library/calendar.go`, `library/gate.go`, `mediafiles/types.go`, `discover/title_view.go`, `discover/title_routes.go`, `discover/calendar_waiting.go`, `shows/routes_add.go`, `requests/routes_asks.go`, `sources/routes_search_title.go`, `accounts/scopes.go`, `accounts/scopes_calendar.go`, `accounts/saved_views.go`, `core/webserver/perms.go`, and the migration files `0002_domain.sql`, `0007_m1_titles.sql`, `0054_tmdb_follows.sql`.
3. Checked the generated-contract guards: `tools/structurecheck/literals_test.go`, `tools/structurecheck/snapshot_test.go`, `testdata/json-keys.txt`, `cmd/holyarrs/openapi.json` and `cmd/holyarrs/openapi_test.go`.
4. Re-opened the frontend calendar surface: `lib/discover/calendar.ts`, `calendar-captions.ts`, `calendar-scroll.svelte.ts`, `CalListRows.svelte`, `CalTile.svelte`, `CalWindow.svelte`, `MiniMonth.svelte`, `routes/calendar/+page.svelte`, `lib/core/types-system.ts`, `lib/core/i18n/messages/en/discover.json`, `playwright.config.ts`, `app/tests/discover/calendar-today.spec.ts` and `app/tests/whole-app/phone-audit.spec.ts`.
5. Reused the prior groundwork rules instead of re-deriving them: code-skill frontend and backend research, the design-system inventory, `docs/dev/testing.md` and `specs/context/decisions/shared-decisions.md`.

## Findings

1. No table, column or migration is missing for feature 6. `shared-decisions.md` gives no feature 6 table, the fork migration series belongs to feature 1 and only table-owning features depend on it, and 1.4.22 already ends at main migration 0291. The data needed for the smallest version already exists: `titles.release_gate` and `titles.gate_delay_days` are in migration 0002, `gate_driver` and `gate_opens_at` were added in 0007, and `tmdb_follows(user_id, kind, tmdb_id, created_at)` is in 0054. `library.Calendar` already selects whole `mediafiles.Title` rows for movies before building `CalendarEntry` values, so no new query, table or migration is needed. [SOURCE: specs/context/decisions/shared-decisions.md:5-28] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:42-60] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0007_m1_titles.sql:12] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:4-10] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:231-256]

2. `CalendarEntry` is missing the movie release-gate contract. `TitleView` already exposes `release_gate` (string), `gate_delay_days` (int), `gate_driver` (string), `gate_opens_at` (`*time.Time`, omitted when absent), `gate_open` (bool) and `gate_reason` (string), and computes `GateOpen` with `library.GateOpen`. `CalendarEntry` has no such fields. The proposed backend fields, mirroring `TitleView` names and tags, are `ReleaseGate string `json:"release_gate"``, `GateDelayDays int `json:"gate_delay_days"``, `GateDriver string `json:"gate_driver"``, `GateOpensAt *time.Time `json:"gate_opens_at,omitempty"``, `GateOpen bool `json:"gate_open"`` and `GateReason string `json:"gate_reason"``, filled for movie entries from the loaded `ti` at `library/calendar.go:255-256` with `GateOpen` computed as `library.GateOpen(ti.GateDriver, ti.GateOpensAt, now)`. The frontend type `CalendarEntry` in `types-system.ts` must gain the matching optional fields, and the hand-written `CalendarEntry` schema in `openapi.json` should document them. Critically, all six JSON key names already appear in `testdata/json-keys.txt`, so reusing these names does not add a new literal and `TestHeaderAndJSONLiteralsUnchanged` needs no snapshot update; only a brand-new key name would fail `compare` until `go test -tags structure ./app/backend/tools/structurecheck -update` rewrites the snapshot. [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:94-105] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:236] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:18-73] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:57-105] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.json:1582] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/literals_test.go:112] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21-51] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt:945-950] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt:2013]

3. No new API route, permission, scope or part-owner row is needed; the existing routes cover Download, Keep up to date, Add and Ask with the exact permissions and bodies below. `POST /api/v1/titles/{id}/search` needs `PermManageLibrary`, accepts `TitleSearchIn` (`choose`, `slot_id`, `item_id`, `season`, `version_id`, `album_id`, `words`) and skips the release gate and protocol wait on a hand search. `PUT /api/v1/titles/{id}` needs `PermManageLibrary` and accepts `keep_up_to_date`. `POST /api/v1/titles` needs `PermManageLibrary` for movie adds; for a followed show not in the Library, Add is `POST /api/v1/shows` with `{"id":"tmdb:<number>"}` and `PermManageLibrary`. Ask is `POST /api/v1/asks` with `{"kind":"show","id":"tmdb:<number>"}` (seasons optional) and `PermAsk`, which every Member holds by default while only admins/owner default to `PermManageLibrary`. `GET /api/v1/calendar` stays `NeedSignedIn` and its feed scope entry stays in `scopes_calendar.go`. Because no route is added, `RoutePerms`, `RouteScopes`, `testdata/route-table.txt` and `openapi.json` route operations do not change. [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:18-27] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:70-77] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_routes.go:148] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_add.go:68] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:51] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:274-294] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:394] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:297] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:381-382] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:385] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:473] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go:10] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:20] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:32] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:67]

4. The Month view is missing from the `CalendarView` contract and the saved-view path. `CalendarView` is `'cards' | 'list'`; `viewFromAddress`, `readView`, `saveView` and `startView` only accept or write those two values; `calendar-scroll.svelte.ts` `pickView` writes `views.set('calendar.view', v)`, sets `?view=` in the URL, deletes `span` and calls `saveView`; the page's segmented control offers only Cards and List and its two icon toggles assume a binary cards/list switch; the render branch has only `view === 'cards'` and the list fallback. Adding `'month'` requires editing `calendar.ts` (`CalendarView`, all four view helpers), `calendar-scroll.svelte.ts` (`pickView`), `+page.svelte` (segmented options, icon toggles, render branch and a month layout), and `lib/discover/index.ts` if any new helper is exported. The backend saved-views table needs no change: `calendar.view` is already an allowed key and `putViews` accepts any compact JSON value up to 256 bytes, with the page re-checking the value on read. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:205-260] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar-scroll.svelte.ts:329-362] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:461-470] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:490-502] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:534-544] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:24-34] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:63-67] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views_test.go:25]

5. The missing frontend parts are concrete and small: a visible status line in List rows and Cards, a Month view, action controls in the shared window/rows, a count above the agenda, and new message keys. List rows have `dotWord` but render it only in the dot `title` and `.sr-only` text; Cards only append "· In the Library" when all entries are in the Library; the details sheet already shows the visible status word. There is no `CalMonth.svelte`; `monthRange`, `monthGrid` and `dayMarks` already exist in `calendar.ts` and MiniMonth uses them. There is no Download button in rows or cards, no Keep up to date control in the calendar components opened, and no Add or Ask control for waiting shows; worse, `CalWindow` offers "Search now" for everything where `canSearch` is true and the week batch posts `/titles/${e.title_id}/search`, both wrong for waiting rows where `title_id` is absent. The existing per-action checks are `session.can('manage_library') && !session.kid` on the page and in the window; Member Ask is `session.can('ask') && !manage` at `TitlePage.svelte:157` and the existing show Ask posts to `/asks` with `kind: 'show'` at `QuickAsk.svelte:133`. The new helpers (proposed in `research.md`) are `calendar-status.ts` for status words/download eligibility/waiting-show detection/counts and `CalMonth.svelte` for the month grid; existing shared parts are `PageHeader`, `SegmentedControl`, `Button`, `IconButton`, `Icon`, `EmptyState`, `LoadError`, `Sheet` and `Popover`, and existing tokens include `--text`, `--text-muted`, `--text-faint`, `--surface-2`, `--surface-3`, `--bg`, `--ok`, `--fail`, `--wait`, `--info`, `--r-btn`, `--r-pill`, `--focus-ring`, `--t-subhead`, `--t-footnote`, `--t-caption`. Existing message keys cover some words (`discover.calendar.inTheLibrary`, `missing`, `comingUp`, `downloading`, `needsAttention`; `discover.titleLibrary.notKeptUpToDate`), but new keys are needed under `discover.calendar.*` for `month`, the view label, `downloadsItselfEpisode` ("Downloads by itself when it airs"), `downloadsItselfMovie` ("Downloads by itself when out at home"), `waitsForPress`, `download`, `keepUpToDate`, `add`, `ask`, and the two count labels; cores/cards should share one status-word helper instead of the three duplicated `dotWord` maps. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:36] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:131-134] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:41] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:83] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:36-37] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:48-63] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:87] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:90] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:86] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:102-109] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:116-159] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:3-4] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:286-299] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:221-300] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:553] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:707-741] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:846-865] [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:256-323]

6. Test coverage and Playwright wiring for this feature are mostly absent but the existing hooks are enough. Backend calendar tests exist in `library/calendar_*_test.go` and `discover/calendar_*_test.go` plus `accounts/scope_organise_test.go` (asserts `GET /api/v1/calendar` needs `NeedSignedIn`), and the commands are `go build ./...`, `go vet ./...`, `go test ./...`, `go test -tags structure ./app/backend/tools/structurecheck`; frontend checks are `npm --prefix app/frontend run check`, `lint`, `test`, `build`, and e2e uses named project `calendartoday` matching `**/discover/calendar-today.spec.ts`; a new Playwright spec file needs its own project entry because projects use explicit `testMatch`, while `/calendar` is already listed in the phone audit route list so a new view of the same route does not need a new phone-audit path. New frontend tests belong in `calendar.test.ts`/`calendar-captions.test.ts` or new `calendar-status.test.ts` and a new calendar month spec; test and gate output should be logged and checked for failures. [SOURCE: fork/holyarrs/docs/dev/testing.md:31-59] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_organise_test.go:32] [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:61] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:49-52] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:17]

## Ruled Out

- A new table, column or migration for the smallest Calendar status version. The needed data already exists in `titles`, `items`, `slots` and `tmdb_follows`, and adding a fork migration would pull in feature 1 for no benefit. [SOURCE: specs/context/decisions/shared-decisions.md:16-28] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:42-60] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:4-10]
- A new permission or route for Add, Ask, Download or Keep up to date. Existing routes already have the exact permissions and request shapes. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:297-473]

## Dead Ends

- Looking for an existing Month value or helper in `CalendarView`/view persistence: none exists; `CalendarView` is only cards/list and `saved_views` has no value validation to change. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:24-34]
- Trying to reuse `POST /api/v1/titles` for adding a followed show: the show add route is `POST /api/v1/shows`; the ask route is `POST /api/v1/asks` with `kind: "show"`. [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_add.go:68] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:274-294]

## Edge Cases

- Ambiguous input: the concept's screen captions name Month, List and Cards in desktop and phone variants; I mapped them to the phase table below and found no left-out screen. The exact component name `CalMonth.svelte` and helper name `calendar-status.ts` are proposed names, not existing code.
- Contradictory evidence: none new. Iteration 1's doc/code conflict about dot meanings remains and is not resolved by this iteration.
- Missing dependencies: none blocking. I did not open the internal `metadata.KidGate` implementation in this iteration; Kid behavior beyond the existing UI guards and route permissions is deferred to the risk question.
- Partial success: none. All research actions completed; the earlier shell quoting failure on `types-system.ts` was corrected in the next read.

## Questions Answered

- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys? Answered with six cited findings: no tables/columns/migrations; six release-gate fields missing from `CalendarEntry`; existing routes and permissions for Download, Keep up to date, Add and Ask; missing `month` in `CalendarView` and view persistence; missing frontend components/controls/keys; and missing tests/project entries.

## Questions Remaining

- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Sources Consulted

- `fork/holyarrs/app/backend/internal/library/calendar.go`
- `fork/holyarrs/app/backend/internal/library/gate.go`
- `fork/holyarrs/app/backend/internal/mediafiles/types.go`
- `fork/holyarrs/app/backend/internal/discover/title_view.go`
- `fork/holyarrs/app/backend/internal/discover/title_routes.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_waiting.go`
- `fork/holyarrs/app/backend/internal/sources/routes_search_title.go`
- `fork/holyarrs/app/backend/internal/shows/routes_add.go`
- `fork/holyarrs/app/backend/internal/requests/routes_asks.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views_test.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_organise_test.go`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0007_m1_titles.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql`
- `fork/holyarrs/app/backend/tools/structurecheck/literals_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.json`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-captions.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-scroll.svelte.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`
- `fork/holyarrs/app/frontend/src/lib/requests/QuickAsk.svelte`
- `fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte`
- `fork/holyarrs/app/frontend/src/lib/core/types-system.ts`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/tests/discover/calendar-today.spec.ts`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `fork/holyarrs/docs/dev/testing.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-06.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`

## Assessment

- New information ratio: 0.92. Five findings (no schema/migration; exact `CalendarEntry` gate fields and json-keys answer; exact Add/Ask/Download/Keep routes and permissions; missing frontend parts/keys/tokens; test/Playwright wiring) are fully new to this packet; the Month view helper gap is partially new because iteration 1 already established that no Month view exists. Formula: (5 + 0.5 * 1) / 6 = 0.9167, rounded to 0.92.
- Questions addressed: the Round 2 key question about missing tables, columns, migrations, API routes, permissions and frontend parts.
- Questions answered: the Round 2 key question is answered with exact names, types, keys, routes and tests.
- Questions remaining: 3 of 5 strategy questions remain open for rounds 3 to 5.

## Reflection

- What worked and why: starting from the backend response type and the route/permission tables, then following the same fields into the TypeScript type, message keys, view persistence and Playwright config, exposed the exact contract gaps (six gate fields, no new route, `month` in four helpers, no `CalMonth.svelte`, and the waiting-show Add/Ask route) with line-level evidence.
- What did not work and why: one shell quoting substitution failed while printing `types-system.ts`; reading the range directly fixed it. I did not need to re-read the earlier concept claim tables because the reducer's confirmed claims and iteration 1 narrative covered them.
- What I would do differently: in the next rounds, reuse the exact route/permission and helper names above to test each build phase's dependencies and failure modes, especially Kid, deleted-title and wait-history cases.

## Recommended Next Focus

Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? Use the six findings to mark the smallest useful version (visible status words, Download on missing/not kept, Month view, release-gate words and count) and map every desktop and phone concept screen to its phase.

## Concept screens and build phases (draft, to refine in iteration 5)

Every concept screen in `specs/context/holyarrs/concept/feature-06.md` is built; none is left out:

- Month Desktop (`screen shots/calendar-d.jpg`) and Month Phone (`cal-month-p.jpg`): Phase 4 builds the Month view, its desktop side agenda and its phone layout.
- List Desktop (`cal-list-d.jpg`) and List Phone (`calendar-p1.jpg`): Phase 3 builds visible status words and Download/Keep/Add/Ask actions; Phase 5 adds the count and release-gate words above the agenda.
- Cards Desktop (`cal-cards-d.jpg`) and Cards Phone (`calendar-p2.jpg`): Phase 3 builds visible status words and actions on cards.

Draft ordered phases (details and exact test commands to be finalized after the remaining questions):

1. Backend release-gate contract: add the six fields to `library.CalendarEntry`, fill them from `ti`, document them in `openapi.json` and `types-system.ts`, and test `CalendarEntry` JSON and gate values.
2. Calendar status helpers: add `calendar-status.ts` and Vitest tests for status words, download eligibility, waiting-show detection and counts, using existing `itemDot` values.
3. Visible words and actions in existing views: edit `CalListRows.svelte`, `CalTile.svelte`, `CalWindow.svelte` and `+page.svelte`, add the message keys, wire Download/Keep up to date and Add/Ask for waiting shows, and add Playwright checks.
4. Month view: extend `CalendarView` and view persistence, add `CalMonth.svelte`, wire the page view switch and desktop side agenda, add tokens/parts and tests, and add a Playwright project entry if a new spec file is used.
5. Finish words, count and docs: add release-gate movie wording and the agenda count, update `docs/discover/calendar.md`, and run full backend, frontend, structure and phone/dark/right-to-left checks.
