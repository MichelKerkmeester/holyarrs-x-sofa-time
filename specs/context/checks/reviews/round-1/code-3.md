# Code review 3: topics 007 and 008

## Scope checked

I read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first. Then I opened every `plan.md` in the two topics:

- Topic 007 `007-f04-watchlist-and-lists`: 10 plans, phases 001 to 010.
- Topic 008 `008-f05-import-history`: 10 plans, phases 001 to 010.

That is 20 plans and 3,543 lines. I checked every statement about an existing function, file, route, column, hook, test or line. I also opened both sides of contradictions in the plans, specs, tasks, `phases.json`, shared decisions and the source.

The plans contain 40 explicit `file:line` references across 32 distinct paths plus 16 written "line N" references. I opened each one with `nl -ba`, `rg -n`, `sed -n` or `cat`. The source areas opened in `fork/holyarrs` were:

- Database and migrations: `core/database/store.go`, `migrate.go`, `rows.go`, `query.go`, `migrate_rules_test.go`, `0002_domain.sql`, `0007_m1_titles.sql`, `0043_title_details.sql`, `0060_user_avatars.sql`, `0066_user_profiles.sql`, `0107_episode_group.sql`, `0115_user_views.sql`, `0131_user_removed.sql`, `0020_shows.sql` and `0286_slot_ids.sql`.
- Requests and routing: `internal/requests/routes.go`, `routes_outside_lists.go`, `routes_my_trakt.go`, `routes_my_simkl.go`, `routes_asks.go`, `routes_my_lists` references, `store_change_match.go`, `relink.go`, `outside_lists_simkl.go`, `cmd/holyarrs/router.go`, `main.go` and `mediafiles_wiring.go`.
- Accounts, views and people: `internal/accounts/scopes.go`, `scope_routes.go`, `scope_closed_test.go`, `saved_views.go`, `saved_views_test.go`, `store_delete_person.go`, `store_users.go`, `store_asker.go`, `store_avatars.go`, `avatars.go`, `account` tables and the `GET /api/v1/users` route.
- Mediafiles, titles, episodes and Kid rules: `internal/mediafiles/kid.go`, `store_change_match.go`, `store_title_ids.go`, `store_catalog_reads.go`, `store_episode_file.go`, `titles_brief.go`, `store_title_search.go`, `internal/shows/episode_order.go`, `routes_add.go`, `routes_episodes.go`, `routes_wiring.go`, `internal/library/store_episode_lists.go`, `internal/discover/routes.go`, `details.go`, `title_routes.go`, `internal/sources/routes_search_title.go`, `cmd/holyarrs/titles_brief.go` and `wire_titles.go`.
- Metadata and media servers: `internal/metadata/simkl_auth.go`, `trakt_auth.go`, `shows.go`, `details.go`, `tmdb_tv.go`, `internal/mediaservers/store_watch.go`, `simkl_watch.go`, and `GET /api/v1/settings/*` and add routes in scopes and parts.
- Parts, structure check and tests: `internal/core/parts/table.go`, `table_my.go`, `table_screens.go`, `screens_test.go`, `tools/structurecheck/allow.go`, `modules_test.go`, `snapshot_test.go`, `testdata/route-table.txt`, `testdata/sql-outside-store.txt`, `cmd/holyarrs/controls_test.go`, `openapi_test.go`, `hiddenroutes_test.go`, `words_test.go`, `cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md` and `tools/apidoc/main.go`.
- Frontend and messages: `lib/core/api.ts`, `views.svelte.ts`, `settings.ts`, `session.svelte.ts`, `toasts.svelte.ts`, `paths.ts`, `i18n/i18n.svelte.ts`, `i18n/server-words.ts`, message JSON files under `messages/en/`, `lib/ui` components (`Sheet`, `PageHeader`, `SettingsCard`, `Button`, `LoadError`, `EmptyState`, `ProgressBar`, `PosterCard`, `Shelf`, `Confirm`, `Field`, `Icon`, `Avatar`, `SegmentedControl`, `Words`), `lib/requests` dialogs and `QuickAsk.svelte`, `lib/mediafiles/index.ts`, `plays` references, `lib/shows`, `lib/migrate/index.ts`, `structure-graph.ts`, `core/structure.test.ts`, `routes/(frame)/nav.ts`, `tests/whole-app/phone-audit.spec.ts`, `playwright.config.ts`, `scripts/page-words.mjs`, `scripts/check-words.mjs`, `scripts/precompress.mjs` and `scripts/server-words.mjs`.
- Fork and lab files: `fork/repin.sh`, `fork/README.md`, `go.mod`, `app/frontend/package.json`, timestamps and line counts of cited source files.

I also checked the earlier review files `specs/review/code-1.json` and `specs/review/tables.json` so I did not repeat the table-schema findings already recorded there.

## Commands run

- `find specs/007-f04-watchlist-and-lists specs/008-f05-import-history -name plan.md | wc -l` printed 20.
- `find ... -name plan.md -print0 | xargs -0 wc -l` printed 3,543 total lines.
- `nl -ba` and `sed -n` on every plan file in both topics.
- A Python scan of the 20 plans found 40 explicit `file:line` references over 32 distinct paths and 16 written "line N" references; each was opened.
- `rg -n` for every cited function, route, column, table, hook and test name across `fork/holyarrs/app/backend` and `fork/holyarrs/app/frontend`.
- `rg -n` on `allow.go`, `modules_test.go`, `scopes.go`, `table.go`, `route-table.txt` and migration files for the tables, routes, permissions and part owners named in the plans.
- `wc -l` and `cat` on the cited source files and `fork/repin.sh`.
- `python3 -m json.tool specs/review/code-3.json` exited 0.
- `rg -n "\x{2014}" specs/review/code-3.json` printed nothing.

## Findings written

`specs/review/code-3.json` has 16 findings ordered worst first: 7 blockers, 3 majors and 6 minors.

The blockers are:

- Store plans in topic 007 put SQL on `titles`, `items`, `parts`, `slots`, `files`, `lookup_cache`, `users`, `user_profiles` and `user_avatars` into `requests/store_lists.go`, which fails `TestTableOwnership` and contradicts phases 002 and 003.
- `ListRow.svelte` is the title row in phases 006 and 007 but the list summary row in phases 008 and 010.
- Topic 008 phase 002 registers `OutsideListHandlers.MyImportRoutes`, while phases 005 and 007 use a missing `ImportHandlers.Routes` type and method.
- The Sofa Time upload route has conflicting 200 answer shapes between phases 007 and 008.
- The preview answer shape in phase 002 does not have the `allowed` field or per-part entries expected by phases 006 and 008.
- Topic 007 calls an exported feature 1 batch merge helper that feature 1 phase 005 does not export; the phase 009 readiness grep cannot match it.
- Topic 008 phase 005 requests owner functions from features 1 and 4 that their plans do not define and uses a different feature 7 ratings signature.

The majors are the missing `plays.svelte.ts` re-exports in the `lib/mediafiles/index.ts` barrel, the missing `POST /api/v1/shows` route and wrong `AddShowDialog` endpoint in topic 007 phase 010, and the missing `SendMissing` backend helper that topic 008 phase 010 expects from topic 007 phase 010.

The minors are the wrong metadata route pattern, the second Watchlist status contradiction, the lowercase `historyimport.` versus `historyImport.` message prefix mismatch, the `MissingTitle` versus `MissingItem` prop type, the wrong `TestEveryRouteHasAPart` name for the screen-owner check, and the `TestRouteTableUnchanged` test run in the wrong package.

No spec and no source file was changed. Only the two review files were written.
