# Iteration 5: Reopened-claim audit and final ordered build phases

## Focus

Round 5 of 5: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

Selected interpretation: reopen every locked table, route, permission, part, frontend and cross-feature contract claim in `research.md` against the 1.4.22 source, fix claims and line citations that fail, then finalize the phase order with the Your score tile and sheet before Still to rate and the prompt last, each phase carrying acceptance checks and the failure guards found here. No new broad search was done.

## Actions Taken

1. Read state first: `deep-research-config.json`, reducer summary in `deep-research-strategy.md`, `findings-registry.json`, last 50 rows of `deep-research-state.jsonl`, and confirmed iteration 5 has no iteration row yet, `progressiveSynthesis` is true, and lineage session id is `hl-010-20261229T183135`.
2. Reopened the locked route and permission evidence: `accounts/scopes.go`, `accounts/scope_routes.go`, `accounts/plugin_scopes.json`, `accounts/plugin_scopes.go`, `accounts/plugin_scopes_test.go`, `accounts/scope_closed_test.go`, `accounts/scope_test.go`, `core/parts/table.go`, `core/parts/table_my.go`, `core/parts/table_screens.go`, `core/parts/screens_test.go`.
3. Reopened the edit-target files and their tests: `structurecheck/structure_test.go` (size cap), `structurecheck/snapshot_test.go`, `cmd/holyarrs/openapi_test.go`, `cmd/holyarrs/perms_test.go`, `cmd/holyarrs/controls_test.go`, `cmd/holyarrs/router.go`, `cmd/holyarrs/mediafiles_wiring.go`, `cmd/holyarrs/title_pages.go`, and the line counts of every upstream file the phases edit.
4. Reopened the frontend files: `TitleScores.svelte`, `TitlePage.svelte`, `outside-ratings.ts`, `structure-graph.ts`, `playwright.config.ts`, `phone-audit.spec.ts`, and listed `lib/requests`, `routes/` and UI `Sheet.svelte`.
5. Reopened the table, Kid, watch and person-delete sources: `mediafiles/kid.go`, `accounts/kid_max.go`, `metadata/view.go`, `metadata/age_ratings.go`, `mediaservers/watched_mine.go`, `mediaservers/store_watch.go`, `mediafiles/store_title_ids.go`, `metadata/details.go`, `metadata/shows.go`, `discover/title_pages.go`, `accounts/saved_views.go`, `accounts/store_delete_person.go`, `requests/routes.go`, `requests/routes_follows.go`, `requests/routes_asked_by.go`, `requests/routes_reports.go`, the main migrations 0054/0056/0104/0115/0150/0220/0291 and `migrate.go`.
6. Reopened the sibling research files and the concept to update cross-feature claims: feature 1, 5, 8, 9 and 10 research; `shared-decisions.md`; `concept/feature-07.md` and `concept/feature-05.md`.

## Findings

1. **FAILED claim: the five route permissions cannot be added to `accounts/scopes.go`.** `scopes.go` is exactly 800 lines and `TestFileSizeCap` fails any `.go`/`.svelte`/`.ts` over 800 lines (`oversized` is empty). `scope_routes.go` explicitly says `RoutePerms` is at its size cap and adds route permissions in an `init()` map. The correction is a new `accounts/scope_ratings.go` with `func init()` adding the five `RoutePerms` rows and three `ReadRoutes` rows (or the existing `init()` map in `scope_routes.go`), never growing `scopes.go`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:12] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:317-330] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:3-4] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:334-339] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:336-371]

2. **FAILED risk: `TitlePage.svelte` has only 6 lines of headroom to the 800-line cap.** It is 794 lines today and the cap covers `.svelte` files; the tile/sheet phase and the prompt phase both planned to edit it. The correction is to put all new markup and logic in `lib/requests` (`YourScore.svelte`, `RatingSheet.svelte`, `RatingPrompt.svelte`) and add only a compact import and snippet/prop line to TitlePage; extract an existing block first if needed. `TitleScores.svelte` is 94 lines and safe. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:455-463] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:634] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:691-696] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:317-330] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:17-21] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:37-50]

3. **FAILED gap: the new `/profile/ratings` page needs a screen owner and a phone-audit entry.** `TestEveryScreenHasAPart` walks every `+page.svelte` and fails when a page is missing from `Screens()` or when a row is stale; `phone-audit.spec.ts` has the same coverage test over `src/routes`, failing on missing or stale addresses. The phase must add `screenOwners["/profile/ratings"] = Media` in `core/parts/table_ratings.go` in the same change as the page and add `/profile/ratings` to `pages` in `phone-audit.spec.ts`. The `ROUTES` rule for `routes/profile/ratings` must map to `requests` before feature 8's later `^routes/profile\b` rule. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/screens_test.go:17-69] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:70-80] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79-108]

4. **FAILED (sibling update): feature 9's research now matches the locked `user_ratings` contract; only feature 5 still conflicts.** Feature 9 now uses `user_ratings`, owner `requests`, SQL in `requests/store_ratings.go`, the exact DDL and the delete line. Feature 5's final research still names the table `ratings`, asks for `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL`, and reverses the naming conflict; its own concept says `user_ratings`. The correction request stands against feature 5 only. [SOURCE: specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md:20] [SOURCE: specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md:98-99] [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:77] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78]

5. **Held contradiction: feature 10's reader contract still omits `imported`.** Its PR-03 rule excludes imported history and its table lists `import_id` on `user_ratings`, but its feature 7 row returns only `kind, tmdb_id, season, score`. Feature 7 keeps `imported` in `RatingsForProfile` and requests feature 10 use it; notes stay private always. [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:74] [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:333-334]

6. **Held: wiring callbacks exist and `requests` cannot import `discover`.** `requests` (layer 10) may import accounts (2), mediafiles (3), mediaservers (8) and metadata (1), but not discover (13). Package main already has `a.knownRating` and `a.kidAllowed` wrappers over `mediafiles.Handlers.KnownRating`/`KidAllowed`, and `titleExplore.Details` calls `discover.TitleDetails(ctx, &a.discover, a.s.Metadata, kind, id)` for a callback. The `KidMax func(*http.Request) metadata.View` handler-field pattern already exists in requests handlers. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:16-30] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/mediafiles_wiring.go:53-63] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/title_pages.go:71] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asked_by.go:16-22] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes.go:11-22]

7. **Held and sharpened: the repository guard tests and their exact behavior.** `TestOpenAPIGenerated` is `openapi_test.go:124` (`generateSpec` line 43; `routePackages` includes `requests` at line 22; a new operation needs a summary and responses). `TestMigrationsUnchanged` is `snapshot_test.go:71` and only walks `main` and `events`, so fork migrations are ignored until feature 1 extends it; `TestRouteTableUnchanged` is line 152 with compare at 183. `TestEveryGETHasAnExplicitScope` is `scope_closed_test.go:43`, `TestEveryRouteMappedOrClosedForPlugins` is `plugin_scopes_test.go:15`, `TestEveryRouteChecksItsScope` is `scope_test.go:48`, `TestEveryRouteHasAPart` is `controls_test.go:561`, `TestEveryRouteHasAPermission` is `perms_test.go:28`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:22] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:43] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:124] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71-101] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:152] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go:43] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go:15] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_test.go:48] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go:561] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/perms_test.go:28]

8. **Citation drifts corrected.** `cleanExtras` is `outside-ratings.ts:27-33` (filter line 31); `TitleScores.svelte` props line 17, count guard line 21, render block 37-50; `store_delete_person.go` function 25-71; `watched_mine.go` struct 15-25, `WatchedBy` 30-34, season-0 branch line 104; `RatingAllows` is `metadata/age_ratings.go:48`; `saved_views.go` cap line 20, `viewNames` 26-40, `putViews` 82-113; `routes_follows.go` `FollowHandlers` 16-30 and `myFollows` 141-158; `router.go` FollowHandlers registration line 153; feature 1's `routes.go:68` should be 67; feature 5's request line moved from 71 to 77. `go.mod` is at `fork/holyarrs/go.mod`. [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts:10] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts:27-33] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:104] [SOURCE: fork/holyarrs/app/backend/internal/metadata/age_ratings.go:48] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:20] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:82-113] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:16-30] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:153]

9. **Final phase order and screen mapping settled.** The final order is Phase 0 (feature 1 fork series), Phase 1 `user_ratings` table and store, Phase 2 rating API (four routes), Phase 3 Your score tile and sheet (the smallest useful slice; screen `r-after-d.jpg`/`r-after-p.jpg`), Phase 4 Still to rate endpoint and page (`r-todo-d.jpg`/`r-todo-p.jpg`), Phase 5 prompt with Skip (`r-ask-d.jpg`/`r-ask-p.jpg`), Phase 6 later optional opt-in averages left out of this build. Each phase in `research.md` now lists exact files, data and API changes, test commands with verified test names, acceptance checks (including the failure guards from this iteration), dependencies and newer-release breakage. [SOURCE: specs/context/holyarrs/concept/feature-07.md:4-23] [SOURCE: specs/context/holyarrs/concept/feature-07.md:37] [SOURCE: specs/context/holyarrs/concept/feature-07.md:40-48]

10. **Decisions recorded for the phases.** Kid DELETE requires the title to resolve to an allowed rating (404 otherwise; hidden orphan remains); v1 allows notes for every signed-in account under the same 280-character rule and never exposes them to others; the Still page shows items whenever non-empty even if `enabled` is false while the automatic prompt requires `enabled && linked`; the tile saves to a selected season when in view and to season 0 otherwise; `user_views` Skip stays a bounded ring under the 256-byte cap. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:20] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:26-40] [SOURCE: specs/context/holyarrs/concept/feature-07.md:53]

## Questions Answered

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining

- None. All five key questions are answered; the remaining items are open product choices recorded in the phases (Kid notes, whole-show tile behavior, later averages).

## Ruled Out

- Editing `accounts/scopes.go` to add route permissions: the file is at the 800-line cap enforced by `TestFileSizeCap`.
- Putting rating tile/sheet or prompt markup inline in `TitlePage.svelte`: the file is 794 lines with a 6-line headroom to the 800-line cap.
- Shipping `/profile/ratings` without a `screenOwners` entry and a `phone-audit.spec.ts` page entry: `TestEveryScreenHasAPart` and the phone-audit coverage test fail.
- Relying on the earlier claim that feature 9 uses a draft `accounts/store_ratings.go` schema: feature 9 now matches the locked `user_ratings` contract.
- Adding the still route to `scopes.go` or assuming `TestMigrationsUnchanged` covers fork migrations: the test walks only `main` and `events` today.

## Dead Ends

- `scopes.go` as an edit target for new route permissions.
- Inline `TitlePage.svelte` growth beyond 6 lines without extraction.
- A `/profile/ratings` page without a part owner or phone-audit entry.
- Continuing to cite feature 5's old line 71 and feature 9's old draft schema; both moved or changed in sibling final syntheses.

## Edge Cases

- Ambiguous input: whole-show versus season rating on the title page. Selected rule: save to the selected season when one is in view, else season 0; API stores both keys.
- Contradictory evidence: feature 5 still asks for a `ratings` table with an `import_id` FK while its concept says `user_ratings`; resolved by keeping the locked standalone `user_ratings` table and recording a request to feature 5. Feature 10's reader contract omits `imported` while its PR-03 rule needs it; resolved by keeping `imported` in `RatingsForProfile` and requesting feature 10 use it.
- Missing dependencies: feature 1's `migrations/fork/` and `forkmigrate.go` do not exist in 1.4.22; fallback: Phase 0 is an explicit prerequisite, and the phase list marks it as owned by feature 1. Feature 1 Phase 3 `/my/watched` own plays and feature 5 import tables do not exist yet; Phase 4 works standalone with `WatchedBy` returning empty when watch history is off, and Phase 5 defers imported-play suppression.
- Partial success: none. All reads succeeded; no write failure.

## Sources Consulted

- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-config.json`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-strategy.md`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-state.jsonl`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/findings-registry.json`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-07.md`
- `specs/context/holyarrs/concept/feature-05.md`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go`
- `fork/holyarrs/app/backend/internal/accounts/plugin_scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json`
- `fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_test.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/delete_person_test.go`
- `fork/holyarrs/app/backend/internal/accounts/kid_max.go`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_my.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go`
- `fork/holyarrs/app/backend/internal/core/parts/screens_test.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go`
- `fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go`
- `fork/holyarrs/app/backend/internal/mediafiles/store_title_by_tmdb.go`
- `fork/holyarrs/app/backend/internal/metadata/view.go`
- `fork/holyarrs/app/backend/internal/metadata/age_ratings.go`
- `fork/holyarrs/app/backend/internal/metadata/details.go`
- `fork/holyarrs/app/backend/internal/metadata/shows.go`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go`
- `fork/holyarrs/app/backend/internal/discover/title_pages.go`
- `fork/holyarrs/app/backend/internal/requests/routes.go`
- `fork/holyarrs/app/backend/internal/requests/routes_follows.go`
- `fork/holyarrs/app/backend/internal/requests/routes_asked_by.go`
- `fork/holyarrs/app/backend/internal/requests/routes_reports.go`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`
- `fork/holyarrs/app/backend/tools/structurecheck/structure_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/router.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/mediafiles_wiring.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/title_pages.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/perms_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/{0054,0056,0104,0115,0150,0220,0291}*.sql`
- `fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`
- `fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts`
- `fork/holyarrs/app/frontend/src/structure-graph.ts`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/frontend/package.json`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md`
- `specs/008-f05-import-history/001-research-import-history/research/research.md`
- `specs/011-f08-personal-profile/001-research-personal-profile/research/research.md`
- `specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md`

## Assessment

- New information ratio: 0.65
- Questions addressed: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?
- Questions answered: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Reflection

- What worked and why: checking the actual test files (`TestFileSizeCap`, `TestEveryScreenHasAPart`, phone-audit coverage, `TestEveryRouteHasAPermission`) turned three latent failures into concrete file changes and acceptance checks: `scopes.go` at 800 lines, `TitlePage.svelte` at 794, and the missing screen owner. Reopening sibling syntheses also prevented a stale correction request to feature 9.
- What did not work and why: earlier iterations quoted line numbers without re-checking them after files were read in slices, so several citations had drifted (`openapi_test.go:34`, `snapshot_test.go:21-55`, feature 5's line 71); the earlier phase list also did not account for the 800-line caps. The claims were substantively right but the build steps would have failed a structure check.
- What I would do differently: in a future run, run the actual structure and snapshot test names during early phases, because the test file cap and route/screen owner tables change what files a phase may touch before any UI or migration work starts.

## Recommended Next Focus

All five rounds are complete. The next action is implementation of Phase 0 (feature 1 fork migration series) and then Phase 1 (`user_ratings` table and store), following the final `Proposed build phases` section of `research.md`; keep feature 5's naming/FK correction request and feature 10's `imported` flag request open for their specs.
