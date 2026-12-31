# Code review 1: topics 004, 006 and 012

## Scope checked

I read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first. Then I opened every `plan.md` in the three topics:

- Topic 004 `004-f01-watched-history`: 10 plans, phases 001 to 010.
- Topic 006 `006-f03-up-next`: 9 plans, phases 001 to 009.
- Topic 012 `012-f09-activity-and-wrapped`: 6 plans, phases 001 to 006.

That is 25 plans and 4,398 lines. I checked every statement about an existing function, file, route, column, hook, test or line. I also opened both sides of contradictions with `phases.json`, `tasks.md` and `spec.md` where needed.

I opened the cited source in `fork/holyarrs` for these areas:

- Database migration loading and store options: `core/database/store.go`, `migrate.go`, `migrate_rules_test.go`, `rows.go`, `settings.go`, and migration files 0002, 0023, 0112, 0151, 0195 and 0220, plus schema searches for `titles`, `items`, `files`, `slots`, `versions`, `settings`, `watch_state`, `trakt_watch_state`, `simkl_watch_state` and `watched_local`.
- Accounts and route tables: `accounts/scopes.go`, `scope_routes.go`, `saved_views.go`, `store_saved_views.go`, `plugin_scopes.json`, `plugin_scopes.go`, `kid_max.go`, `store_delete_person.go`, `store_users.go`, `delete_person_test.go`, plus `plugin_scopes.json` `closed` rows.
- Parts and structure checks: `core/parts/table.go`, `table_screens.go`, `screens_test.go`, `tools/structurecheck/allow.go`, `structure_test.go`, `snapshot_test.go`, `cmd/holyarrs` tests and `openapi.go`.
- Mediaservers and watch code: `mediaservers/routes.go`, `routes_watch.go`, `routes_watched_local.go`, `watched_mine.go`, `watched_mine_test.go`, `store_watch.go`, `store_watched_local.go`, `store_watched_when.go`, `watch_history.go`, `store_change_match.go`, `store_watched_local.go`.
- Library and mediafiles: `library/calendar.go`, `delete.go`, `artistpictures.go`, `mediafiles/types.go`, `store_cleanup.go`, `store_catalog_reads.go`, `store_title_search.go`, `kid.go`, `shows/routes_episodes.go`, `shows/routes_search.go`, `sources/routes_search_title.go`, `requests/routes_asks.go`.
- Metadata: `metadata/details.go`, `metadata/shows.go`, `discover/details.go`, `discover/routes.go`, `discover/calendar.go`.
- Command wiring: `cmd/holyarrs/routes.go`, `mediafiles_wiring.go`, `discover_wiring.go`.
- Frontend: `lib/core/views.svelte.ts`, `session.svelte.ts`, `format.ts`, `types.ts`, `settings.ts`, `i18n/i18n.svelte.ts`, `i18n/messages/en/frame.json`, `mediafiles.json`, `mediaservers.json`, `lib/ui/*` components (`Sheet`, `LoadError`, `PageHeader`, `PageLoader`, `EmptyState`, `Button`, `IconButton`, `SegmentedControl`, `Icon`), `lib/ui/library-art.ts`, `lib/shows/SeasonFolds.svelte`, `ShowPage.svelte`, `EpisodeList.svelte`, `lib/discover/calendar.ts`, `calendar-scroll.svelte.ts`, `structure-graph.ts`, `core/structure.test.ts`, `routes/(frame)/nav.ts`, `nav.test.ts`, `routes/+layout.svelte`, `tests/whole-app/phone-audit.spec.ts`, `playwright.config.ts`, `frontend/playwright.config.ts`.
- Test and build files: `go.mod`, `app/frontend/package.json`, `Makefile`, `docs/dev/testing.md`, `fork/repin.sh`, `fork/README.md`.

I checked the phase ordering in all three `phases.json` files and the shared decisions table and import column rule.

## Commands run

- `find specs/004-f01-watched-history specs/006-f03-up-next specs/012-f09-activity-and-wrapped -name plan.md | wc -l` returned 25.
- `find ... -name plan.md -print0 | xargs -0 wc -l` returned 4,398 total lines.
- `nl -ba` and `sed -n` on every plan file to read all phases.
- A Python scan of the 25 plans found 55 explicit `file:line` references across 42 distinct source paths; each was opened with `nl -ba`, `rg -n`, `cat` or `sed -n`. Additional line references written as "at line N" were opened by hand.
- `wc -l` on the capped source files confirmed `accounts/scopes.go` and `core/parts/table.go` are each 800 lines, and checked other edited files against the 800-line cap.
- `rg -n` for every cited function, route, column, table, test and hook name across `fork/holyarrs/app/backend` and `fork/holyarrs/app/frontend`.
- `wc -l` and `cat` on migrations and JSON manifests to confirm columns, allowed groups and view names.
- `python3 -m json.tool specs/review/code-1.json` exited 0 and confirmed valid JSON.

## Findings written

`specs/review/code-1.json` has 22 findings ordered worst first: 4 blockers, 9 major and 9 minor. The blockers are the phase 6 batch POST contract being used before phase 7 defines it, and three plans that add lines to the 800-line capped files `accounts/scopes.go` or `core/parts/table.go`, which makes the required structure check fail.

The main major findings are the missing backend saved-view allowlist for `watch.view` and `watch.sort`, missing `watch_ms` and a range month read in feature 1 for topic 012 phase 002, missing Up next fields requested by topic 006 phase 009 from phase 002, duplicate `monthEntry` and `monthOwnPlays` ownership between phases 005 and 007, the unexported `shows.EpisodeView.byOrder` method that `mediaservers` cannot call, the wrong `import_id` column name in two plans, the stored-summary card hidden by `wrappedHasData`, the undefined `view` variable in phase 005, and the metadata season answer having `air_day` only rather than `air_date`.

No spec or source file was changed. Only the two review files were written.
