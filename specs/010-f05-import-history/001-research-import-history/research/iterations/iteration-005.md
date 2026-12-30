# Iteration 5: Re-open audit of earlier claims and final ordered build phases

## Focus

Final key question: which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with exact files, tests, commands, dependencies and acceptance checks, plus every concept screen mapped to a phase and the list of upstream files that can conflict on a move to a newer HolyArrs release. I re-opened the files behind the load-bearing claims from iterations 1 to 4, resolved the one citation integrity warning on iteration 4, and finalized the six phases in `research.md`.

## Actions Taken

1. Read the state files (`deep-research-config.json`, the last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, the dashboard and the findings-registry integrity block), `research.md`, the prior iteration narratives and the feature 5 concept plus `shared-decisions.md`.
2. Re-opened the earlier-cited backend files: `routes_my_simkl.go`, `routes_my_trakt.go`, `scope_routes.go`, `scopes.go`, `store_watch.go`, `routes_watch.go`, `watch_history.go`, `watched_mine.go`, `store_delete_person.go`, `store_catalog_reads.go`, `library/delete.go`, `simkl_auth.go`, `trakt_auth.go`, `reviews.go`, `trakt_watch.go`, `simkl_watch.go`, `outside_lists_simkl.go`, `outside_lists_sync.go`, `both_copies.go`, `allow.go`, `store.go`, `migrate.go`, the parts tables, `main.go`, `router.go` and the relevant migrations.
3. Re-opened the frontend and test files: `structure-graph.ts`, `structure.test.ts`, `settings.ts`, `playwright.config.ts`, `package.json`, `Account.svelte`, the phone-audit spec and the test functions for routes, parts, OpenAPI and snapshots.
4. Re-opened concept `feature-01.md`, `feature-04.md`, `feature-07.md` and the screen list in `feature-05.md` plus the `shots/` folder, and checked `fork/README.md` and `fork/repin.sh` against the shared decisions.
5. Finalized the ordered phases and screen map in `research.md`, recorded the corrections, released the gateway event, wrote the delta file and checked the outputs.

## Findings

1. **Earlier claim fails: the frontend module cannot sit at `LAYER` 10 as iteration 2 wrote; the 1.4.22 layer map ends at 9 and has no `historyimport` entry or route regex.** `structure-graph.ts` defines `LAYER` from `metadata: 1` to `plugins: 9`; a module imports only lower-numbered modules and only through `lib/<module>/index.ts`. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:35] The `ROUTES` table maps page files to modules and falls back to `other-route` for an unmapped page. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79-108] Correction for the phases: add a new `LAYER` entry for `historyimport` (a value above every module it imports, for example 10 if it imports `requests` at 8 or `accounts` at 2; there is no existing value 10 to extend) and add a `ROUTES` regex for `routes/settings/import-history` before the page is countable. The page entry in `settings.ts` must use `need: 'self'` like the other personal profile pages, [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89] and the new route must be added to the phone-audit page or not-audited lists. [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:14-22] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:73-75]

2. **Earlier claim fails: `user_plays` does not allow several rows per episode for rewatches; it is keyed by kind, TMDB id, season and episode, so re-importing a play collides with an existing own row.** Iteration 2 recorded as an open choice that `user_plays` allows several rows per episode for rewatches. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/iterations/iteration-002.md:98] Feature 1's table description keys it by kind, TMDB id, season and episode and says a rewatch keeps the first date. [SOURCE: specs/context/holyarrs/concept/feature-01.md:40] Correction: the Phase 2 request to feature 1 and the Phase 3 job must define an insert-or-skip rule for an episode the person already has (count it as skipped; do not overwrite the existing play) or record the previous date if an update is allowed; Undo may delete only rows whose `import_id` matches the import run and must never delete a player's pre-existing own play.

3. **Earlier wording correction: `import_matches` has no person column; the person delete needs only `DELETE FROM import_runs WHERE user_id = ?`, with child tables removed by the enforced foreign-key cascade.** Iteration 2 said "All three new tables contain a person". [SOURCE: specs/008-f05-import-history/001-research-import-history/research/iterations/iteration-002.md:56] In the proposed schema only `import_runs` has `user_id`; `import_run_parts` and `import_matches` point at `import_runs(id)` and cascade. The database enforces foreign keys (`foreign_keys(1)` in the connection options), so no separate person column or explicit child delete is needed. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:451] `removePersonRow` still needs the `import_runs` delete beside the Trakt and Simkl deletes because people are soft-deleted and cascades from `users` never fire. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72]

4. **The iteration 4 citation warning was a quote-formatting failure, not a wrong claim: `mayUseTrakt` is at `routes_my_trakt.go:34-41` and the quoted rule is present.** The delta quote for `f-iter004-001` flattened the function's newlines into one line, so the integrity check reported `quote_not_found`. Re-opened, the cited lines state the signed-in person check, `PermAsk`, Kid and plugin refusals exactly as claimed. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:34-41] The Simkl handlers reuse the same rule through `mayUseTrakt` and its gate. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:66-88] New citations in this iteration use verbatim single-line quotes from the cited range.

5. **Contradiction recorded: `fork/README.md` still tells feature authors to take the next free main migration number, while shared decisions require our own `migrations/fork/` series.** The README says a database change takes the next free migration number and may collide after a repin. [SOURCE: fork/README.md:23] Shared decisions forbid `migrations/main` for our files and assign `migrations/fork/` plus its bookkeeping table to feature 1's first phase. [SOURCE: specs/context/decisions/shared-decisions.md:5-14] The 1.4.22 loader confirms only `migrations/main` and `migrations/events` exist today and that duplicate numbers are refused. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:45-46] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:151-190] Resolution: follow the shared decision; the README line is stale and should not drive feature 5's migration plan. The same soft-delete conflict noted in iteration 4 remains: feature 1's concept expects `ON DELETE SET NULL` for `title_id`, [SOURCE: specs/context/holyarrs/concept/feature-01.md:48] but Library removal sets `state = 'removed'` instead of deleting the row. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276]

6. **Final order: six build phases, each buildable, testable and committable alone, with the full file, API, test and acceptance detail now at the end of `research.md`.** Phase 1 ships live Simkl/Trakt preview and the guided shell over the existing personal sign-in with no new table. Phase 2 creates the import ledger and the owner provenance contracts in the fork migration series. Phase 3 adds the confirmed background import job with progress and Undo. Phase 4 builds the full seven-screen page over those APIs. Phase 5 adds the Sofa Time upload reader, which stays blocked until a real export sample exists. Phase 6 adds match resolution, the optional Download path and hardening. The order follows the table ownership split (`import_runs` is feature 5's; plays, lists and ratings belong to features 1, 4 and 7), [SOURCE: specs/context/decisions/shared-decisions.md:18-28] the fork migration dependency, [SOURCE: specs/context/decisions/shared-decisions.md:14] and the concept's own split between a Medium smallest version and the later features. [SOURCE: specs/context/holyarrs/concept/feature-05.md:65-82] Every re-opened earlier claim not named above held: the personal routes, the member versus owner history switch, the soft-deleted title rule, the single-GET Trakt/Simkl readers with 4 MiB and 32 MiB caps, the handler-level `mayUseTrakt` gate, the permission and part registries, the test function names and the repin conflict behavior. [SOURCE: fork/holyarrs/app/backend/internal/metadata/trakt_auth.go:585-601] [SOURCE: fork/holyarrs/app/backend/internal/metadata/reviews.go:230-233] [SOURCE: fork/holyarrs/app/backend/internal/metadata/simkl_auth.go:376-404] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:25-27] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:336-371] [SOURCE: fork/repin.sh:41-45]

**Screen artifact note:** all seven desktop/phone screen pairs exist in `specs/context/holyarrs/concept/shots/` (14 files: `import-d1/p1`, `i-code-d/p`, `i-file-d/p`, `import-d2/p2`, `i-run-d/p`, `i-done-d/p`, `i-match-d/p`), while `feature-05.md` references them as `screen shots/...`. The screen-to-phase table in `research.md` names each pair and its phase.

## Ruled Out

- Treating a frontend `LAYER` value of 10 as already existing and simply adding `lib/historyimport/` without editing `structure-graph.ts`: the map ends at 9 and unmapped pages fall back to `other-route`. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79-108]
- Letting an import overwrite or duplicate a person's existing `user_plays` row for the same episode and expect Undo to restore it: the table is keyed by kind, TMDB id, season and episode, one row per episode. [SOURCE: specs/context/holyarrs/concept/feature-01.md:40]
- Using the stale `fork/README.md` migration rule for feature 5's tables instead of `migrations/fork/` from shared decisions. [SOURCE: fork/README.md:23] [SOURCE: specs/context/decisions/shared-decisions.md:5-14]
- Adding a new person column to `import_matches` for cleanup: the table is reachable through `import_runs` and foreign keys are enforced. [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:451]

## Dead Ends

- No further code blockers were found in the re-open pass; the remaining blockers are missing external inputs (a real Sofa Time export) and the feature 1 fork migration series and owner tables from features 1, 4 and 7.

## Edge Cases

- Ambiguous input: the frontend `LAYER` correction leaves the numeric value for `historyimport` to the implementation; the concrete rule is to pick a value above every module it imports and add the `ROUTES` regex, not to assume a pre-existing 10.
- Contradictory evidence: `fork/README.md:23` says use the next free main migration number, while `shared-decisions.md:5-14` requires `migrations/fork/`. Shared decisions and the task instruction prevail; the README is recorded as stale. Feature 1's `ON DELETE SET NULL` wording also conflicts with the soft-delete behavior at `library/delete.go:276`; the Phase 2 request to feature 1 must carry the explicit clear rule.
- Missing dependencies: the Sofa Time export sample is still absent, so Phase 5 cannot be built yet; the fork migration series and features 1/4/7 tables do not exist in 1.4.22.
- Partial success: none; all re-opened claims were checked against source and the phases have acceptance checks. The quote warning on iteration 4 is explained and corrected by this iteration's record.

## Sources Consulted

- `specs/context/decisions/shared-decisions.md`, `concept/feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md`
- `specs/context/holyarrs/concept/shots/` (14 feature-5 screen files)
- `specs/008-f05-import-history/001-research-import-history/research/{deep-research-config.json,deep-research-state.jsonl,deep-research-strategy.md,deep-research-dashboard.md,findings-registry.json,research.md}` and `iterations/iteration-001.md` to `iteration-004.md`, `deltas/iter-004.jsonl`
- `fork/holyarrs/app/backend/internal/requests/{routes_my_simkl.go,routes_my_trakt.go,outside_lists_simkl.go,outside_lists_sync.go,outside_lists.go,both_copies.go}`
- `fork/holyarrs/app/backend/internal/accounts/{scope_routes.go,scopes.go,store_delete_person.go,scope_closed_test.go}`
- `fork/holyarrs/app/backend/internal/mediaservers/{store_watch.go,routes_watch.go,watch_history.go,watched_mine.go,trakt_watch.go,simkl_watch.go}`
- `fork/holyarrs/app/backend/internal/metadata/{simkl_auth.go,trakt_auth.go,reviews.go}`
- `fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go`, `internal/library/delete.go`
- `fork/holyarrs/app/backend/internal/core/database/{store.go,migrate.go}` and `migrations/main/{0002_domain,0107_episode_group,0112_watch_state,0151_trakt,0195_simkl,0220_watched_local}.sql`
- `fork/holyarrs/app/backend/internal/core/parts/{table_my.go,table_screens.go}`
- `fork/holyarrs/app/backend/tools/structurecheck/{allow.go,snapshot_test.go}`
- `fork/holyarrs/app/backend/cmd/holyarrs/{main.go,router.go,openapi_test.go,controls_test.go}`
- `fork/holyarrs/app/frontend/{src/structure-graph.ts,src/lib/core/settings.ts,src/lib/core/structure.test.ts,src/lib/accounts/Account.svelte,playwright.config.ts,package.json}`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `fork/README.md`, `fork/repin.sh`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{frontend,build-test-repin}/research.md`

## Assessment

- New information ratio: 0.77
- Fully new findings: 2 (frontend layer/route registration correction; `user_plays` key and re-import collision rule).
- Partially new findings: 4 (cascade cleanup wording; quote warning resolution; README/shared-decision conflict; final ordered phase synthesis).
- Questions addressed: the fifth key question.
- Questions answered: the fifth key question.

## Reflection

- What worked and why: opening the actual line ranges instead of trusting earlier summaries found two real errors (LAYER 10; rewatch rows) and one formatting-only citation failure, and confirmed the earlier security, soft-delete, pagination and permission findings still hold.
- What did not work and why: there is no executable way to validate the Sofa Time parser or external Trakt/Simkl pagination behavior locally; those stay explicit dependencies and acceptance gaps in Phases 5 and 6.
- What I would do differently: in earlier iterations, quote a single verbatim line from the cited range to avoid quote-not-found warnings, and read the owning infrastructure files (`structure-graph.ts` full maps, feature 1 table keys) before writing implementation details.

## Recommended Next Focus

No further iteration is planned at the 5-iteration stop condition. If the run is extended, the next useful check is after feature 1's fork migration phase lands: re-confirm the next free fork number, the exact `user_plays` DDL and its collision policy, and whether a real Sofa Time export sample is available for Phase 5.

## Questions Answered

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining

- None in the five-question set. Blocked build inputs remain: a real Sofa Time export, feature 1's fork migration series and `user_plays`, and feature 4/7 tables.

## SCOPE VIOLATIONS

None.
