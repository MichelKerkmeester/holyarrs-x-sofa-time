# Iteration 2: Missing tables, columns, migrations, API routes, permissions and frontend parts

## Focus

Second key question: which tables, columns, migrations, API routes, permissions and frontend parts are missing for feature 5, with exact names, types and keys. I also list what feature 5 needs from features 1, 4 and 7. The fork migration rule and the groundwork rules for modules, routes, permissions, tests, parts and tokens were taken from `specs/context/decisions/shared-decisions.md` and the existing research lineages instead of being rediscovered.

## Actions Taken

1. Re-read the state files, `shared-decisions.md`, `feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md` and `research.md`.
2. Read the existing `/api/v1/my/simkl`, `/api/v1/my/trakt` and `/api/v1/my/wetrakr` route, permission, part ownership, job registration and wiring code.
3. Read the database migration loader, store embed and option code, `tableOwner` map and `removePersonRow` cleanup list.
4. Read the frontend module layer map, route-to-module map, settings sections, account cards, migrate step exports, message file layout, Playwright project list and phone audit references.
5. Searched the groundwork research packets for the structure tests, route snapshots and generated-file commands; none were re-derived from scratch.

## Findings

1. **The fork migration series does not exist in 1.4.22 and feature 5 must not add a main migration.** The database store embeds only `migrations/main` and `migrations/events` and its options replace only `MainMigrations` and `EventsMigrations`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:45-46] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:55-60] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:178-184] The highest main migration is `0291_iptorrents_cookie_site.sql`, and the loader rejects two files with one number, rejects session statements and refuses a database newer than its newest migration. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:151-190] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:219-243] Shared decisions put our tables in `migrations/fork/` with a `fork_schema_migrations` bookkeeping table, built by feature 1 phase 1; feature 5 depends on that phase and adds its file with the next free number in the fork series, not a fixed number now. [SOURCE: specs/context/decisions/shared-decisions.md:5-14] [INFERENCE: feature 1 must add a third migration source and bookkeeping table to `database.Options` before feature 5 can add any table]

2. **Feature 5 owns three new tables, proposed as `import_runs`, `import_run_parts` and `import_matches`, all owned by the `requests` module.** `import_runs` is the only table shared decisions assigns to feature 5, and features 1, 4 and 7 read it for undo. [SOURCE: specs/context/decisions/shared-decisions.md:16-28] Proposed exact schema, matching the integer-key, text-check, `NOT NULL` and FK style of `simkl_people` and `tmdb_follows`: [INFERENCE: derived from the concept requirements for run tagging, progress per part, undo and unmatched titles at feature-05:40, feature-05:54, feature-05:82, feature-05:33]

   - `import_runs`
     - `id INTEGER PRIMARY KEY`
     - `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
     - `source TEXT NOT NULL CHECK (source IN ('sofa_time', 'simkl', 'trakt'))`
     - `state TEXT NOT NULL DEFAULT 'previewed' CHECK (state IN ('previewed', 'queued', 'running', 'done', 'failed', 'undone'))`
     - `with_plays INTEGER NOT NULL DEFAULT 1 CHECK (with_plays IN (0, 1))`
     - `with_watchlist INTEGER NOT NULL DEFAULT 1 CHECK (with_watchlist IN (0, 1))`
     - `with_lists INTEGER NOT NULL DEFAULT 0 CHECK (with_lists IN (0, 1))`
     - `with_ratings INTEGER NOT NULL DEFAULT 0 CHECK (with_ratings IN (0, 1))`
     - `upload_path TEXT NOT NULL DEFAULT ''` and `upload_bytes INTEGER NOT NULL DEFAULT 0` for the temporary Sofa Time file
     - `counts TEXT NOT NULL DEFAULT '{}'` (JSON summary per part)
     - `error TEXT NOT NULL DEFAULT ''`
     - `created_at TEXT NOT NULL`, `updated_at TEXT NOT NULL`, `started_at TEXT`, `finished_at TEXT`, `undone_at TEXT`
     - index `import_runs_user ON import_runs(user_id, id)`
   - `import_run_parts`
     - `import_id INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE`
     - `part TEXT NOT NULL CHECK (part IN ('plays', 'watchlist', 'lists', 'ratings'))`
     - `state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'running', 'done', 'failed', 'skipped'))`
     - `total INTEGER NOT NULL DEFAULT 0`, `imported INTEGER NOT NULL DEFAULT 0`, `skipped INTEGER NOT NULL DEFAULT 0`, `unmatched INTEGER NOT NULL DEFAULT 0`, `failed INTEGER NOT NULL DEFAULT 0`
     - `error TEXT NOT NULL DEFAULT ''`, `updated_at TEXT NOT NULL`
     - `PRIMARY KEY (import_id, part)`
   - `import_matches`
     - `id INTEGER PRIMARY KEY`
     - `import_id INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE`
     - `part TEXT NOT NULL CHECK (part IN ('plays', 'watchlist', 'lists', 'ratings'))`
     - `kind TEXT NOT NULL CHECK (kind IN ('movie', 'show'))`
     - `source_title TEXT NOT NULL`, `source_year TEXT NOT NULL DEFAULT ''`
     - `candidates TEXT NOT NULL DEFAULT '[]'` (JSON list of candidate TMDB ids and labels)
     - `tmdb_id TEXT NOT NULL DEFAULT ''`, `resolved_at TEXT`
     - `UNIQUE (import_id, part, kind, source_title, source_year)`

   Table ownership is declared in `tableOwner`; only the owner module's `store*.go` files may name the table in SQL. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-79] The `requests` module already owns tables (`asks`, `outside_lists`, `wetrakr_*`). [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:112-114] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:182] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:197] The proposed entries are `"import_runs": "requests"`, `"import_run_parts": "requests"` and `"import_matches": "requests"` in `allow.go`. The existing `imports` table is not reused: it is the file-import record owned by `mediafiles`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:237-249] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:133] All three new tables contain a person, so `DELETE FROM import_runs WHERE user_id = ?` (with cascades on the child tables) must be added to `removePersonRow`, next to the Trakt and Simkl deletes. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-42] [SOURCE: specs/context/decisions/shared-decisions.md:34]

3. **Feature 5 needs one nullable `import_id` column on each table owned by features 1, 4 and 7, named as a request to those features.** Shared decisions say a feature that needs a column in another feature's table names it as a request, and table ownership keeps feature 5 SQL out of those tables. [SOURCE: specs/context/decisions/shared-decisions.md:28] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-79] The feature 5 import job therefore calls the owning modules' exported insert functions, passing the run id. Required requests:

   - Feature 1 `user_plays` (columns per concept: id, user_id, kind, tmdb_id, season, episode, title_id, watched_at, created_at): add `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL` and index `user_plays_import ON user_plays(import_id)`. No `import_id` is needed on `user_unwatched` unless the import creates hidden entries, which the concept does not ask for. [SOURCE: specs/context/holyarrs/concept/feature-01.md:40-44]
   - Feature 4 `user_list_items` (list_id, kind, tmdb_id, title_id, position, added_at) and `user_lists` for imported lists (id, user_id, name, kind, shared, sort, created_at): add `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL` and index on `import_id`. The Watchlist is a `user_lists` row with `kind = watchlist`, and `plantowatch` items become `user_list_items` rows for that list. [SOURCE: specs/context/holyarrs/concept/feature-04.md:104]
   - Feature 7 `ratings` (user_id, kind, tmdb_id, season, score, note, created_at, updated_at): add `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL` and index on `import_id`. [SOURCE: specs/context/holyarrs/concept/feature-07.md:40]
   - Undo then calls each owner's delete-by-import function (`DELETE ... WHERE import_id = ?`) or, if the owner exposes it, sets the tag; the owner modules also read `import_runs` for provenance, as shared decisions require. [SOURCE: specs/context/decisions/shared-decisions.md:23] [INFERENCE: this keeps SQL inside each owner module and avoids a cross-table mapping ledger]

   Naming conflict: `feature-05.md` calls the ratings table `user_ratings`, while the owning concept `feature-07.md` defines it as `ratings`; shared decisions call it "Personal ratings". [SOURCE: specs/context/holyarrs/concept/feature-05.md:78] [SOURCE: specs/context/holyarrs/concept/feature-07.md:40] [SOURCE: specs/context/decisions/shared-decisions.md:24] I use `ratings` as the owning spec's name and record the conflict for resolution before phase 1 of feature 7.

4. **The missing API routes, all under `/api/v1/my/import` or the existing `/api/v1/my/simkl|trakt` prefixes.** Existing personal routes are registered in `requests` with `m.HandleFunc("METHOD /api/v1/...", handler)` and route literals are single strings. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:20-27] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:16-21] The `requests` package is already in `routePackages`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:18-22] Add `requests/routes_my_import.go` and wire it in `cmd/holyarrs/router.go` next to `MyTraktRoutes` and `SimklRoutes`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:137-138] Proposed route set:

   - `GET /api/v1/my/simkl/preview`, read-only count of plays, watchlist, ratings and lists with Library match counts. [INFERENCE: concept suggests this name at feature-05:74]
   - `GET /api/v1/my/trakt/preview`, the Trakt twin.
   - `POST /api/v1/my/import/sofa-time`, multipart upload; reads the file on the server, stores a temporary copy and returns the same preview plus a run/token id; deletes the file when the import ends. [SOURCE: specs/context/holyarrs/concept/feature-05.md:70] [SOURCE: specs/context/holyarrs/concept/feature-05.md:97]
   - `POST /api/v1/my/import/runs`, starts a run from `{source, run_id/token, parts}` with the switch-off choices; enqueues `history_import`.
   - `GET /api/v1/my/import/runs/{id}`, per-part progress and final counts, also used to resume after leaving the page. [SOURCE: specs/context/holyarrs/concept/feature-05.md:33]
   - `POST /api/v1/my/import/runs/{id}/undo`, removes exactly the rows tagged with that run. [SOURCE: specs/context/holyarrs/concept/feature-05.md:40] [SOURCE: specs/context/holyarrs/concept/feature-05.md:82]
   - `GET /api/v1/my/import/runs/{id}/matches` and `PUT /api/v1/my/import/matches/{match_id}`, list uncertain titles and save a chosen TMDB id. [SOURCE: specs/context/holyarrs/concept/feature-05.md:47]
   - Optional later route: `POST /api/v1/my/import/runs/{id}/download`, only after the person chooses Download what is missing; it calls the normal add or Request path and never runs during import. [SOURCE: specs/context/holyarrs/concept/feature-05.md:80] [SOURCE: specs/context/decisions/shared-decisions.md:33]

5. **Permissions, scopes and gates for every new route.** All import routes need a `RoutePerms` entry of `webserver.NeedSignedIn`, as `/api/v1/my/simkl`, `/api/v1/my/trakt` and `/api/v1/my/watched` have. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:349-359] `RoutePerms` is at its size cap, so `scope_routes.go` already adds personal route permissions through its `init()` map that assigns `RoutePerms[r] = p`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:336-371] Each new GET must also appear in exactly one of `ReadRoutes` or `RouteScopes`; existing personal GETs are in `ReadRoutes`, which gives scope `read`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:238-259] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go:39-59] The route snapshot shows `GET /api/v1/my/simkl` as `auth=signed_in scope=read assurance=false part=core`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:238] Handlers must apply the narrower gate in code: `mayUseTrakt` requires `PermAsk`, refuses a Kid (`Role == "member"` with a `MaxRating`), refuses plugins and plugin call paths; the concept requires the flow hidden for those accounts. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:32-41] [SOURCE: specs/context/holyarrs/concept/feature-05.md:87] The preview and import paths must check the owner watch-history switch (`GET/PUT /api/v1/settings/watch-history` are `NeedOwner`, and `ReadWatchHistory` returns while it is off) and say so instead of looking broken. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-128] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:61-62] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:73-85]

6. **Every new route, screen and job kind needs a parts owner, and the import job needs a stored job kind.** Existing My account sign-in routes get `Core` ownership in a small `parts` init file. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:4-12] Screens have owners in `screenOwners` (for example `/settings/account` and `/settings/move`), and Job kinds have owners in `jobOwners` (for example `migrate_move` and `migrate_undo` are `Core`). [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13-31] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:55] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:74] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:150-160] Propose a new upstream file `app/backend/internal/core/parts/table_import.go` whose `init()` sets `routeOwners[r] = Core` for every new import route, `screenOwners["/settings/import-history"] = Core`, and `jobOwners["history_import"] = Core`, so existing parts files are not edited. The tests that fail without these rows are `TestEveryRouteHasAPart` and `TestEveryLoopAndJobKindHasAPart`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go:557-577] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/parts_test.go:64-81] Add `const KindHistoryImport = "history_import"` in `requests` (stored strings are never renamed), a `Register(q *jobs.Queue)` method calling `q.Handle(KindHistoryImport, ...)` like Wetrakr, and call it in `cmd/holyarrs/main.go` beside the other requests services. [SOURCE: fork/holyarrs/app/backend/internal/requests/wetrakr.go:31-45] [SOURCE: fork/holyarrs/app/backend/internal/core/jobs/kinds.go:3-18] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/main.go:509-511] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/main.go:548]

7. **Missing frontend parts: one new settings page, one new module, one messages file, one settings entry and one Playwright project.** None of the seven feature-05 screens exists today, and the account page renders only the WeTrakr, Trakt, Simkl and Calendar cards. [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/Account.svelte:589-592] [SOURCE: specs/context/holyarrs/concept/feature-05.md:1-51] Proposed pieces, following the existing frontend module rules:

   - `app/frontend/src/routes/settings/import-history/+page.svelte`, a thin page. Settings sections are declared in `lib/core/settings.ts`; add an entry `{ href: '/settings/import-history', group: 'profile', need: 'self', ... }` beside `/settings/account`. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-95] Its menu words go in `core.json` (`core.settings.importHistory.label` and `.about`), like the existing entries. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/core.json:88-91]
   - `app/frontend/src/lib/historyimport/` with `index.ts`, `ImportFlow.svelte`, `ImportSteps.svelte`, `SourcePick.svelte`, `SimklCode.svelte`, `SofaUpload.svelte`, `PreviewList.svelte`, `RunProgress.svelte`, `DonePanel.svelte`, `MatchPicker.svelte`, state `import.svelte.ts` and API helpers. Add `historyimport: 10` to `LAYER` (above `migrate: 9` only if it imports the `migrate` step parts) and a `ROUTES` regex `[/^routes\/settings\/import-history\b/, 'historyimport']`. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79-105]
   - Reuse the `lib/migrate` step parts and URL-held step state pattern (`MoveSteps`, `ChooseStep`, `ReadStep`, `DoneStep`, `StepFoot`, `PasswordCheck` exported from `lib/migrate/index.ts`), and shared UI parts from `lib/ui` such as `Button`, `Sheet`, `Field`, `SettingsCard`, `ProgressBar`, `Words`. [SOURCE: fork/holyarrs/app/frontend/src/lib/migrate/index.ts:1-43] [SOURCE: fork/holyarrs/app/frontend/src/routes/settings/move/+page.svelte:1-20]
   - `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` with dotted keys such as `historyImport.choose.title`; every visible word goes through `t()` or `<Words>` because `page-words.mjs` scans pages and `i18n.test.ts` fails missing keys. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/settings-move.json:1-5] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/accounts.json:1-5]
   - Tests: Vitest beside the module, Playwright spec `app/tests/historyimport/import.spec.ts` plus its own project entry in `playwright.config.ts` (projects use explicit `testMatch`), and the new path in `app/tests/whole-app/phone-audit.spec.ts` `pages` or `notAudited`. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:38-42] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:30-31] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:70-75] All screens must work in light and dark, on desktop and phone, and right to left, and our own words must avoid banned app words such as Activity and Discover. [SOURCE: specs/context/decisions/shared-decisions.md:36-38]

8. **Every concept screen and the phase that builds it.** Seven desktop/phone pairs exist in `feature-05.md`; each maps to one build phase from the draft phase list, with the Sofa Time pieces conditional on a real export. [SOURCE: specs/context/holyarrs/concept/feature-05.md:4-51]

   | Screen (concept lines) | Phase |
   |---|---|
   | Choose Sofa Time, Simkl or Trakt (`feature-05.md:4-9`) | Phase 4 guided page shell, over Phase 2 previews |
   | Sign in to Simkl (`feature-05.md:11-16`) | Phase 2 backend reuse of device sign-in plus Phase 4 UI |
   | Or choose a Sofa Time file (`feature-05.md:18-23`) | Phase 5; blocked until a real export sample defines the format (`feature-05.md:95`) |
   | Check what was found (`feature-05.md:25-30`) | Phase 4 UI over Phase 2 previews and Phase 5 upload preview |
   | The import runs (`feature-05.md:32-37`) | Phase 3 background job and progress plus Phase 4 progress view |
   | Your history is in (`feature-05.md:39-44`) | Phase 3 undo backend plus Phase 4 done view |
   | Choose matches (`feature-05.md:46-51`) | Phase 6 match resolution and chooser |

9. **Edge records and open choices.** The `ratings` versus `user_ratings` contradiction is recorded above. The Sofa Time export format remains unavailable and blocks Phase 5. [SOURCE: specs/context/holyarrs/concept/feature-05.md:95] Open choices recorded instead of asked: whether the Sofa Time file flow also uses the `mayUseTrakt` gate; whether preview and import are blocked or only warned when the owner watch-history switch is off; the upload size limit value (concept requires a limit and strict checks); whether re-importing skips existing plays or adds duplicates, since `user_plays` allows several rows per episode for rewatches; and whether undo needs a recent password proof (existing personal `/my/simkl` routes record `assurance=false`). [SOURCE: specs/context/holyarrs/concept/feature-05.md:85] [SOURCE: specs/context/holyarrs/concept/feature-05.md:97] [SOURCE: specs/context/holyarrs/concept/feature-01.md:40] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:820]

## Ruled Out

- Reusing the existing `imports` table for history import runs. It records file imports (`download_id`, `from_path`, `plan`) and is owned by `mediafiles`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:237-249] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:133]
- A mapping table in feature 5 to tag imported rows instead of `import_id` columns on the owning feature tables. Only the owner's store files may name its table in SQL, so the owning modules still need an API; an `import_id` column requested from features 1, 4 and 7 is simpler and matches the shared rule. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-79] [SOURCE: specs/context/decisions/shared-decisions.md:28]
- A new backend module for feature 5 routes. `requests` already owns the `/api/v1/my/simkl`, `/api/v1/my/trakt` and `/api/v1/my/wetrakr` routes, has store SQL files and receives the job queue; a new module would add `allow.go`, `routePackages` and wiring changes for no benefit. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:20-27] [SOURCE: fork/holyarrs/app/backend/internal/requests/wetrakr.go:43] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:112-114]
- Reusing the existing `/api/v1/imports` file import endpoints or the `PUT /api/v1/titles/{id}/watched` route. Iteration 1 already ruled out the watched route; the file import endpoints are for downloads and file processing, not per-person history.

## Dead Ends

- No existing import route, preview route, import-run table or import page exists to extend, as iteration 1 found; this iteration confirms no hidden personal schema exists under another name. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:238]

## Edge Cases

- Ambiguous input: concept route examples are prefixed "for example" (`GET /api/v1/my/simkl/preview`, `POST /api/v1/my/import/sofa-time`); I adopted those two names and proposed the remaining routes under the same prefixes. [SOURCE: specs/context/holyarrs/concept/feature-05.md:70] [SOURCE: specs/context/holyarrs/concept/feature-05.md:74]
- Contradictory evidence: ratings table has two names, `ratings` in feature 7 and `user_ratings` in feature 5. I use the owning feature 7 name and record the conflict. [SOURCE: specs/context/holyarrs/concept/feature-07.md:40] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78]
- Missing dependencies: the fork migration series must come from feature 1 phase 1; the `user_plays`, list and rating tables plus their `import_id` columns must come from features 1, 4 and 7; a real Sofa Time export is still missing. [SOURCE: specs/context/decisions/shared-decisions.md:14] [SOURCE: specs/context/decisions/shared-decisions.md:16-28]
- Partial success: none. The schema, routes, permissions, parts and frontend parts are enumerated; values marked as proposals are open choices recorded above, not unanswered blockers.

## Sources Consulted

- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go`, `store.go`, `migrations/main/0002_domain.sql`, `0195_simkl.sql`, `0054_tmdb_follows.sql`, `0220_watched_local.sql`, `0291_iptorrents_cookie_site.sql`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`, `scope_routes.go`, `scope_closed_test.go`, `store_delete_person.go`
- `fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go`, `routes_my_trakt.go`, `routes_outside_lists.go`, `outside_lists_simkl.go`, `wetrakr.go`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go`, `watch_history.go`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`, `table_my.go`, `table_screens.go`
- `fork/holyarrs/app/backend/internal/core/jobs/kinds.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/router.go`, `main.go`, `openapi_test.go`, `parts_test.go`, `controls_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`, `testdata/route-table.txt`, `snapshot_test.go`
- `fork/holyarrs/app/frontend/src/structure-graph.ts`, `lib/core/settings.ts`, `lib/core/i18n/messages/en/{core,accounts,settings-move}.json`, `lib/accounts/Account.svelte`, `lib/migrate/index.ts`, `routes/settings/move/+page.svelte`, `playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`
- Research lineages `specs/001-holyarrs-code-skill/.../{backend,frontend,build-test-repin}/research.md` and `specs/002-holyarrs-design-system/.../holyarrs-inventory/research.md`

## Assessment

- New information ratio: 0.72
- Questions addressed: second key question.
- Questions answered: second key question.

## Reflection

- What worked and why: reading the existing My account route, permission, part and job files gave exact names and insertion points, so the proposal follows the real structure rather than guessing file names.
- What did not work and why: the database loader currently supports only main and events sources, so the fork migration file name cannot be fixed until feature 1 phase 1 lands; any fixed number would be false precision.
- What I would do differently: in the next iteration, check what breaks for deleted people, Kid accounts, watch-history off and large libraries against these concrete tables and routes instead of describing the areas generically.

## Questions Answered

- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Questions Remaining

- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus

Investigate the third key question: the service boundaries and smallest useful version. In particular, decide whether the `requests` module's import service can call features 1, 4 and 7 through exported function types without import cycles, what each screen needs from those features, and whether Phase 1 can ship Simkl preview and counts over existing personal sign-in without the new tables.

## SCOPE VIOLATIONS

None.
