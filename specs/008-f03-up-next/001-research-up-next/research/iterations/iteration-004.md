# Iteration 4: Verifying earlier claims, test and migration anchors, and finalising build phases

## Focus
Strategy Next Focus (round 4/5): open the cited files again, verify the final ordered build phases with exact files, tests and acceptance checks, including the `watch` Playwright project name and the migration-series assertions, and reject any earlier claim that no longer matches the opened line.

Ambiguous input: the dispatch STATE SUMMARY Focus Area repeated key question Q4 (break scenarios), which the reducer already marked answered at iteration 3, while `deep-research-strategy.md` "NEXT FOCUS" and the only remaining actionable key question (Q5) ask for this verification and phase finalisation. Selected interpretation: follow the strategy "NEXT FOCUS" and Q5 (narrowest useful reading), and re-check the break-scenario citations that were flagged with WARN in the dashboard. Deferred: no new round on Q4 beyond the reopened citations.

## Actions Taken
1. Re-read state files: `deep-research-config.json`, last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, `deep-research-dashboard.md`, current `research.md`, and `specs/context/holyarrs/concept/feature-03.md` plus `shared-decisions.md`.
2. Read `fork/holyarrs/docs/dev/testing.md` (lines 1-130) and `fork/holyarrs/AGENTS.md` (lines 1-75) for the exact test and update commands.
3. Read `fork/holyarrs/app/frontend/playwright.config.ts` project list, `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`, and `fork/holyarrs/app/frontend/package.json` scripts to verify the e2e/phone-audit claims.
4. Read the migration series code: `app/backend/internal/core/database/store.go` (lines 165-275, 340-375), `migrate.go` (lines 195-262), `migrate_rules_test.go`, `upgrade_path_test.go` (lines 1-60, 150-205), and `tools/structurecheck/snapshot_test.go` (lines 1-190).
5. Re-checked the three dashboard citation WARNs on reopened lines: `watched_mine.go`, `kid_max.go`, `discover/calendar.ts`; plus `nav.ts`, `frame.json`, `words_test.go`, `store_watched_cleanup.go`.

## Findings
1. Earlier claim rejected: iteration 3's e2e command `npm --prefix app/frontend run e2e -- --project=calendar` names a project that does not exist in 1.4.22. The projects in `playwright.config.ts` include `calendartoday` (line 61) but no `calendar`; `docs/dev/testing.md` "Which projects to run" (lines 67-76) lists only movies, shows, requests/lists/reports, sources/downloaders/downloads, accounts/kid, schedules/controls, desktop/phone/a11y. A `watch` project must be added to the `projects` array in `fork/holyarrs/app/frontend/playwright.config.ts` (for example `{ name: 'watch', testMatch: '**/upnext/watch.spec.ts', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] }`), and the run command becomes `npm --prefix app/frontend run e2e -- --project=watch`. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:38-61] [SOURCE: fork/holyarrs/docs/dev/testing.md:57-76] [SOURCE: fork/holyarrs/docs/dev/testing.md:59]
2. End-to-end spec location and phone audit requirement: e2e tests belong in `app/tests/<module>/` (`docs/dev/testing.md:94`), so the new spec goes at `fork/holyarrs/app/tests/upnext/` (matching the `app/tests/<module>/` layout, e.g. `app/tests/discover/`). A new `/watch` page must be listed in `pages` in `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts` (lines 15-22, which already has `/calendar` at line 17) or in its `notAudited` map (line 31) with a reason, or the coverage test fails; run `npm --prefix app/frontend run test:e2e:phone-audit` (testing.md:83), which runs `npm run build` first (package.json:16). [SOURCE: fork/holyarrs/docs/dev/testing.md:78-95] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:15-31] [SOURCE: fork/holyarrs/app/frontend/package.json:16]
3. Migration-series loading is hardcoded to two series in more places than a new folder: `database/store.go` loads only `fs.Sub(embedded, "migrations/main")` (line 180) and `"migrations/events"` (line 183); `Open` calls `plan` for main and events (lines 227, 231) and `migrate` in a two-entry loop (lines 233-243); `SchemaVersions` loops only `"migrations/main", "migrations/events"` (line 355). `migrate.go` hardcodes the bookkeeping table `schema_migrations` in `version` (line 197), `plan` (lines 217-225) and the insert in `migrate` (line 345). Phase 1 must therefore edit both `store.go` and `migrate.go` (add a third `migrations/fork` source with its own `fork_schema_migrations` table and its own label, sharing the backup and checks), not only add `migrations/fork/*.sql`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:179-184] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:227-243] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:353-370] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:195-197] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:219-225] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:345]
4. Migration assertion scope: `TestMigrationsUnchanged` walks only folders named `main` or `events` directly under a `migrations` parent (`snapshot_test.go:80-86`), so a new `migrations/fork/` folder is invisible to `baseline-migrations.txt` and does not change that upstream snapshot. `TestLoaderRejectsSessionStatements` loops only `{"migrations/main", "migrations/events"}` (`migrate_rules_test.go:26`); add `"migrations/fork"` there to apply the same session-statement rule. `TestUpgradeFromOlderSchemas` asserts `schema_migrations` has one row per main migration (`upgrade_path_test.go:171-174`) and expects exactly one `main-pre-update-` backup on first update (`upgrade_path_test.go:180-183`); a fork bookkeeping table keeps that assertion true, but Phase 1 must confirm a fork migration does not add a second pre-update backup on an upgrade from an old build. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71-104] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go:23-31] [SOURCE: fork/holyarrs/app/backend/internal/core/database/upgrade_path_test.go:171-183]
5. Exact route-change commands for Phase 2: regenerate `openapi.json` with `go test -run TestOpenAPIGenerated -update .` from `app/backend/cmd/holyarrs` (or `go generate ./app/backend/cmd/holyarrs`), checked by `TestOpenAPIGenerated` (`openapi.go:15`, `openapi_test.go:120-124`); update the route snapshot with `go test -tags structure ./app/backend/tools/structurecheck -update` (flag defined at `snapshot_test.go:21`, compared at lines 183); then rewrite `docs/dev/api-routes.md` with `go run ./app/backend/tools/apidoc`, which `TestAPIDocUpToDate` enforces (`tools/apidoc/main_test.go:11-30`). [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:12-16] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:120-124] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:152-183] [SOURCE: fork/holyarrs/app/backend/tools/apidoc/main_test.go:11-30] [SOURCE: fork/holyarrs/AGENTS.md:25]
6. The three dashboard WARNs are quote-formatting, not wrong claims on reopen: `MyWatched` with `Enabled`, `Linked`, `Movies`, `Shows` is at `watched_mine.go:15-24`; `KidMax` returns a member's `MaxRating` and `v.Max = who.MaxRating` is at `kid_max.go:14-24` (line 21, not 23); `searchBody` at `discover/calendar.ts:301-303` returns `{ item_id: e.item_id }` for an episode. No earlier substantive claim failed on those lines. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25] [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-24] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:301-303]
7. Concept reuse list still matches 1.4.22: all nine named files exist (`watched_mine.go`, `store_watch.go`, `migrations/main/0112_watch_state.sql`, `migrations/main/0151_trakt.sql`, `mediaservers/simkl_watch.go`, `library/calendar.go`, `mediaservers/routes_watched_local.go`, `frontend/src/lib/mediafiles/watched.svelte.ts`, `frontend/src/lib/discover/calendar.ts`), and the sidebar label `frame.nav.yours` is "Your stuff" (`frame.json:10`) for the `yours` nav section (`nav.ts:96-105`), matching the concept's "Watch under Your stuff". `words_test.go` bans "Activity", "Discover", "Collections", "Series" and others, but not "Watch" or "Up next". [SOURCE: specs/context/holyarrs/concept/feature-03.md:72-89] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/frame.json:10] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-105] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14-15]
8. `watched_cleanup.go` uses only `watch_state`: `cleanupPeople` lists accounts from `watch_state` joined to `media_servers` (`store_watched_cleanup.go:15-19`) and `cleanupSeen` reads per-account watch rows; Trakt, Simkl and `watched_local` are not read there. Feature 1's own plays do not change the clean-up unless explicitly added in a later phase. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go:15-35] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:157-172]

## Questions Answered
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?
- What exists today for 'Up next' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Questions Remaining
- none of the five strategy key questions remains open; carried-forward notes below are source-verified.

## Recommended Next Focus
Round 5/5 (final): reconcile `research.md` into the final synthesis, keeping the verified phase list with exact files, update commands, tests and acceptance checks, and confirm no open key question remains.

## Ruled Out
- Reusing a `calendar` Playwright project for the Watch e2e run: no such project exists in `playwright.config.ts` or the testing.md project table; a new `watch` project is required.
- Relying on `TestMigrationsUnchanged` to guard the fork migration folder: its walk skips folders other than `main` and `events`; add the fork folder explicitly to `TestLoaderRejectsSessionStatements` and add a fork-model assertion test in Phase 1.
- Re-reading `watched_cleanup.go` as covered by feature 1's own plays: it reads only `watch_state`.

## Dead Ends
- None new; earlier dead ends stand (no existing Up next route/component/table, `PosterCell`/`UpNextRow` greenfield, no new settings group, no SQL join of `items`/`slots` inside `mediaservers`).

## Edge Cases
- Ambiguous input: dispatch Focus Area repeated answered Q4 while strategy Next Focus and open Q5 asked for claim re-verification and phase finalisation. Selected strategy Next Focus; recorded here.
- Contradictory evidence: iteration 3 claimed `--project=calendar`; reopened `playwright.config.ts` and `testing.md` show no such project. Resolved in favour of the opened files; earlier claim rejected.
- Missing dependencies: none.
- Partial success: none; all planned file checks opened.

## Sources Consulted
- fork/holyarrs/AGENTS.md
- fork/holyarrs/docs/dev/testing.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/app/frontend/playwright.config.ts
- fork/holyarrs/app/frontend/package.json
- fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts
- fork/holyarrs/app/backend/internal/core/database/store.go
- fork/holyarrs/app/backend/internal/core/database/migrate.go
- fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go
- fork/holyarrs/app/backend/internal/core/database/upgrade_path_test.go
- fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go
- fork/holyarrs/app/backend/tools/apidoc/main_test.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/accounts/kid_max.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go
- fork/holyarrs/app/frontend/src/lib/discover/calendar.ts
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/frame.json
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go
- specs/context/holyarrs/concept/feature-03.md
- specs/context/decisions/shared-decisions.md

## Assessment
- New information ratio: 0.71
- Questions addressed: Q5 (claims re-verify and ordered build phases), Q1 (existing code and concept claims)
- Questions answered: Q5, Q1

## Reflection
- What worked and why: opening the test harness itself (`snapshot_test.go`, `playwright.config.ts`, `upgrade_path_test.go`) turned vague "needs tests" lines into exact commands and revealed a wrong command from iteration 3.
- What did not work and why: the first pass trusted the "nearest project calendar" guess without opening the config; the reopen caught that no `calendar` project exists.
- What I would do differently: check the project and test-runner files in the same pass as the feature reads.

## SCOPE VIOLATIONS
- None. All writes stayed inside the research packet; no out-of-scope mutation was attempted.
