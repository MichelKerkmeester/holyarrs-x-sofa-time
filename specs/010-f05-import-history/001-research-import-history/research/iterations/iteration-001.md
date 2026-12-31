# Iteration 1: Existing 1.4.22 watch-history import surface and concept audit

## Focus

The focus is the first key question: what exists today in HolyArrs 1.4.22 for importing watch history from Sofa Time, Simkl or Trakt, and which claims and files in `specs/context/holyarrs/concept/feature-05.md` still hold. The notes were written against 1.4.12. I checked every one of the 11 reuse files, the relevant routes, permissions, migrations, history readers, UI cards and the 1.4.12 to 1.4.22 diff. I treated the Sofa Time export format as external evidence that the source tree cannot provide.

## Actions Taken

1. Read `deep-research-config.json`, `deep-research-strategy.md`, `findings-registry.json`, the state log tail, `specs/context/decisions/shared-decisions.md` and `specs/context/holyarrs/concept/feature-05.md`.
2. Read `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md` and `docs/dev/modules.md` before reading code.
3. Opened the 11 files named as reusable code, the Simkl/Trakt route and permission tables, the watch-history switch and store, the history migrations and readers, Outside list sync and request code, the account cards and the settings labels.
4. Diffed `1.4.12..1.4.22` for the 11 named files and for the watch-history store, permission table and migrations.
5. Searched the 1.4.22 tree for the proposed import routes, tables and part names, and searched for any Sofa Time code or export sample.
6. Searched the groundwork research packets for module, route, permission, migration, test, part and token rules instead of restating them from scratch.

## Findings

1. All 11 reuse files in `feature-05.md` exist in 1.4.22. `git diff --stat 1.4.12 1.4.22` shows only three changed in this set: `watch_history.go`, `simkl_auth.go` and `outside_lists_simkl.go`. The other eight files have no diff across those releases. [SOURCE: specs/context/holyarrs/concept/feature-05.md:101-122] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:70-106] [SOURCE: fork/holyarrs/app/backend/internal/metadata/simkl_auth.go:470-475] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_simkl.go:14-20] [INFERENCE: git diff --stat 1.4.12 1.4.22 over the 11 named paths reports only those three files changed]

2. The 1.4.12 personal Simkl and Trakt sign-in still exists. Simkl registers `GET`, `PUT`, `POST`, `POST .../check` and `DELETE` on `/api/v1/my/simkl` in `SimklRoutes`; Trakt registers the matching five routes on `/api/v1/my/trakt`. Both use the device-code flow and both gate on `mayUseTrakt(r)`, which requires `PermAsk`, refuses a Kid (`Role == "member"` with a `MaxRating`), refuses plugin identities and refuses plugin call paths. The Simkl view reuses `mayUseTrakt` through `mySimkl`. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:20-27] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:66-88] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:16-41] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:58-68] [SOURCE: specs/context/holyarrs/concept/feature-05.md:67-68] [SOURCE: specs/context/holyarrs/concept/feature-05.md:87-89]

3. The app credentials are still needed before personal sign-in. Simkl and Trakt return `409` when the owner has not saved a client id; Simkl and Trakt key routes require `PermSettings`, while the Trakt client secret and the older Trakt sign-in under Settings require the owner. The personal routes themselves are registered as `NeedSignedIn`, and the narrower Kid, restricted-account and plugin rule lives inside the handlers. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:78-88] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:32-40] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:58-67] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:349-361] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:593-599] [SOURCE: specs/context/holyarrs/concept/feature-05.md:89]

4. The watch-history owner switch is still owner-only and destructive when turned off. `GET` and `PUT /api/v1/settings/watch-history` are registered with `NeedOwner`; `PUT` requires a strong proof, accepts `{"enabled": bool}`, and turning it off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state`, then clears Simkl's seen stamp. `ReadWatchHistory` returns before reading anything while the switch is off. The concept is right that nothing is read for anyone while it is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:15-38] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-128] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:25-71] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:73-106] [SOURCE: specs/context/holyarrs/concept/feature-05.md:85]

5. Existing history rows are tied to Library titles. `simkl_watch_state`, `trakt_watch_state` and `watch_state` all store `title_id INTEGER NOT NULL REFERENCES titles(id) ON DELETE CASCADE`; `simkl_watch_state` and `trakt_watch_state` are per person, while `watch_state` is per media-server account. `watched_local` is one owner-only row per title or episode and has no `user_id`. The Simkl and Trakt readers look up `TitlesBySourceID` and skip any item with id `0`, so titles outside the Library are dropped. This matches the conept warning that only Library titles get marks in 1.4.12. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:20-33] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-20] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-12] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:50-61] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:96-116] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:67-76] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:118-128] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go:554-580] [SOURCE: specs/context/holyarrs/concept/feature-05.md:72] [SOURCE: specs/context/holyarrs/concept/feature-05.md:91]

6. There is no history-import subsystem in 1.4.22. A repository search found zero files for `import_runs`, `user_plays`, `user_unwatched`, `user_ratings`, `user_lists`, `user_list_items`, `/api/v1/my/import` and `/api/v1/my/simkl/preview`. The existing `imports` table is the file-import record with `download_id`, `from_path` and `plan`, not an undoable watch-history import run. The account page renders only the Trakt and Simkl cards, and those cards contain sign-in and the history switch, not a preview or import run. None of the seven feature-05 screens exists as a route in 1.4.22. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:237-249] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/Account.svelte:590-592] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/SimklCard.svelte:96-126] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/TraktCard.svelte:96-126] [INFERENCE: repository-wide rg over `fork/holyarrs/app/backend` and `fork/holyarrs/app/frontend/src` returned 0 files for each proposed table, route and preview name] [SOURCE: specs/context/holyarrs/concept/feature-05.md:1-51]

7. The Outside list path cannot be reused as a passive watchlist copy. An Outside list is described as reading lists and adding movies or shows to the Library. Its sync `addOne` calls `s.Library.Add` when the list is in add mode, and with `make_requests` it calls the normal ask path through `requestEntry` as the person who saved the list. That confirms the concept statement that a watchlist today can only arrive as an Outside list that adds or requests every title. Simkl custom lists are explicitly not read: the current source says they need a paid account and only the statuses `watching`, `plantowatch`, `hold`, `completed` and `dropped` are supported. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:32-33] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:120-142] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:170-208] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:271-320] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_requests.go:1-4] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_simkl.go:14-20] [SOURCE: specs/context/holyarrs/concept/feature-05.md:62] [SOURCE: specs/context/holyarrs/concept/feature-05.md:76] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78]

8. Three concept details need correction or sharper wording for 1.4.22. First, the watch-history pass is in `watch_history.go`, but the owner switch is in `mediaservers/store_watch.go` and its routes are in `mediaservers/routes_watch.go`; `feature-05.md` lists only `watch_history.go` for both. Second, the Settings navigation label is `Lists & Tracking`, not `Outside lists`, and `/account` redirects to `/settings/account`; the page title inside is still `Outside lists`. Third, the concept says the Simkl custom-list question was not checked; 1.4.22 code comments now state custom lists are not read. The Sofa Time export format remains genuinely unchecked: there is no Sofa Time reader, parser or sample in the HolyArrs tree, so the concept's warning still stands and blocks that part of the build until a real export is supplied. [SOURCE: specs/context/holyarrs/concept/feature-05.md:87] [SOURCE: specs/context/holyarrs/concept/feature-05.md:95-99] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-71] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:15-38] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:73-88] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/core.json:88-91] [SOURCE: fork/holyarrs/app/frontend/src/routes/account/+page.ts:4-8] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/settings-outside-lists.json:17] [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_simkl.go:14-20] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78]

9. Feature 5 cannot satisfy its writes yet because the tables it must write into are owned by features 1, 4 and 7 and do not exist in 1.4.22. Shared decisions assign own plays and hidden plays to feature 1, Watchlist/lists to feature 4, personal ratings to feature 7, and import runs to feature 5. The current delete-person list clears `trakt_watch_state` and `simkl_watch_state` but has no rows for the future import, play, list or rating tables, and then-current cleanup rules require those rows to be added when the tables land. [SOURCE: specs/context/decisions/shared-decisions.md:16-28] [SOURCE: specs/context/holyarrs/concept/feature-01.md:39-46] [SOURCE: specs/context/holyarrs/concept/feature-04.md:100-106] [SOURCE: specs/context/holyarrs/concept/feature-07.md:39-42] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-42] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-34]

## Ruled Out

- Deriving the Sofa Time export schema from HolyArrs source. No Sofa Time code, parser, fixture or format reference exists in the tree. A real export is required before building that reader.
- Using Outside lists as the Watchlist destination. Their sync either adds titles to the Library or makes Requests through the normal ask path, which conflicts with the feature requirement that nothing downloads or gets requested until the person chooses.
- Treating `/api/v1/titles/{id}/watched` as the import write path. It is owner-only, writes `watched_local` without a `user_id`, and cannot represent another person's imported plays.

## Dead Ends

- Searching 1.4.22 for a hidden import route or migration under another name found none.
- Reusing the older owner-only Trakt Settings sign-in for personal imports. The current per-person flow is the My account device sign-in; the older Settings sign-in is a separate owner-only path.
- Using `Simkl` custom lists as a preview source. Only status lists are read.

## Edge Cases

- Ambiguous input: the focus asks about Sofa Time, Simkl and Trakt claims, but the repository can verify only code-backed claims. I selected the narrow interpretation that the code audit answers the question and that the missing Sofa Time export format is recorded as an unresolved external dependency.
- Contradictory evidence: none between sources. One concept citation is incomplete: it names `watch_history.go` for the owner switch, while the switch lives in `store_watch.go` and `routes_watch.go`. I recorded the correction instead of treating the concept line as exact.
- Missing dependencies: the Sofa Time export format and sample are unavailable. The per-person plays, lists and ratings tables from features 1, 4 and 7 are not present yet, so no real import write can be implemented before those land.
- Partial success: none for this question. The code-backed part of the question is answered; the external Sofa Time format remains unknown by design.

## Sources Consulted

- `specs/context/holyarrs/concept/feature-05.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-01.md`, `feature-04.md`, `feature-07.md`
- `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md`, `docs/dev/modules.md`
- `fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go`, `routes_my_trakt.go`, `outside_lists_sync.go`, `outside_lists_requests.go`, `outside_lists_simkl.go`
- `fork/holyarrs/app/backend/internal/metadata/simkl_auth.go`, `trakt_auth.go`
- `fork/holyarrs/app/backend/internal/mediaservers/watch_history.go`, `store_watch.go`, `routes_watch.go`, `simkl_watch.go`, `trakt_watch.go`, `watched_mine.go`, `store_watched_local.go`, `routes_watched_local.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql`, `0195_simkl.sql`, `0112_watch_state.sql`, `0220_watched_local.sql`, `0002_domain.sql`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`, `scope_routes.go`, `store_delete_person.go`
- `fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go`
- `fork/holyarrs/app/frontend/src/lib/accounts/SimklCard.svelte`, `TraktCard.svelte`, `Account.svelte`, `simkl.ts`, `trakt.ts`
- `fork/holyarrs/app/frontend/src/routes/account/+page.ts`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/core.json`, `settings-outside-lists.json`, `settings-media-servers.json`, `accounts.json`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend,build-test-repin}/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`

## Assessment

- New information ratio: 0.81
- Questions addressed: the first key question.
- Questions answered: the first key question.
- Source diversity: code, migrations, permission tables, concept notes, shared decisions and prior groundwork packets.

## Reflection

- What worked and why: opening the exact route, store and migration files turned the concept notes into checkable claims, and the 1.4.12 to 1.4.22 diff isolated the changed reuse files quickly. The repository-wide zero-count search was a reliable way to show that the proposed import schema and routes do not exist yet.
- What did not work and why: there is no local Sofa Time artifact, so source inspection cannot resolve the export schema or its identifier model. Treating that as a code question would have produced a guess.
- What I would do differently: start the next iteration from the exact table ownership and route contracts in features 1, 4 and 7 so the import schema and undo provenance are designed against the actual future tables instead of provisional names.

## Recommended Next Focus

Investigate the second key question: enumerate the missing tables, columns, keys, migrations, API routes, permissions and frontend parts, including the fork migration series and the exact interfaces feature 5 needs from features 1, 4 and 7. Include the import-run undo ledger and the split between Simkl/Trakt adapters and the Sofa Time upload reader.
