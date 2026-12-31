# Iteration 4: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release

## Focus

Round 4 of 5: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

Selected interpretation: test the locked `user_ratings` table, five routes and phase plan from iterations 2 and 3 against the actual failure paths in 1.4.22 and against feature 1 Phase 3, feature 5 undo and feature 10's reader contract. The final ordered phase list and reopened-claim audit stay for iteration 5. Whole-show rating display and Kid notes remain open from iterations 1 and 2.

## Actions Taken

1. Read state first: config, reducer strategy summary (Section 10B sources, 10C claims, Section 11 next focus), last 50 rows of the state log, and confirmed iteration 4 has no recorded iteration row yet, `progressiveSynthesis` is true, and lineage session id is `hl-010-20261229T183135`.
2. Opened the Kid path in `mediafiles/kid.go` (TitleAllowed, LibraryRating, KnownRating, KidAllowed, KidGate), `accounts/kid_max.go` and `metadata/view.go`; checked age-rating `RatingAllows`.
3. Opened the person-delete loop and test, the saved-view allowlist and 256-byte cap and its silent-drop write path, and the watched-history switch.
4. Opened `mediaservers/watched_mine.go` and `store_watch.go`, `metadata/details.go`, `metadata/shows.go` and `discover/title_pages.go` for watch-history-off, episode order and still-to-rate data shape.
5. Opened `mediafiles/store_title_ids.go` for deleted/removed titles, and the feature 1, 5 and 10 research sections for the Phase 3 `/my/watched` change, undo contract and imported-rating flag contract.
6. Read `fork/repin.sh` and `fork/README.md` and measured commit churn of the upstream files the phase list edits.

## Findings

1. **Kid protection is handler-only for the new rating routes, and the Kid's metadata lookup has a budget.** `KidGate` only inspects `/api/v1/titles/{id}` and album patterns, plus hidden parts by route owner; `/api/v1/my/ratings/...` is not a title route, so the Kid check must live in each handler. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:388-421] `KidMax` returns the zero View for owner and plugin, and the age limit plus hidden parts for members. [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:11-24] `View.Allows` rejects a hidden kind and delegates to `RatingAllows`, which refuses an empty or off-ladder rating when a limit is set. [SOURCE: fork/holyarrs/app/backend/internal/metadata/view.go:28-30] [SOURCE: fork/holyarrs/app/backend/internal/metadata/age_ratings.go:46-70] `KnownRating` never asks TMDB: it checks the Library, a supplied rating, the in-memory rating cache, the SQLite lookup cache, then `DetailsRating`; unknown means hidden. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:128-151] `KidAllowed` batches lookups at most 24 per answer and within a per-person minute budget, and leaves later items hidden once the budget is out. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:191-238] `LibraryRating` and `AllowedTitleIDs` only see non-removed Library rows. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:40-45] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:366-384] Consequence: GET list and GET still must use `KnownRating`/`KidAllowed`, never `AllowedTitleIDs`, so ratings for titles outside the Library still resolve through the metadata cache; a Kid with many unknown ratings will see only the first lookups resolved per request. A Kid's rating row for a title later removed from the Library and absent from the caches is hidden by both GET and the title route, so DELETE returns 404 and leaves an orphan row; resolve this before Phase 2 freezes the rule (allow a Kid to delete an own row when the title cannot be resolved, or accept and document the orphan). [INFERENCE: based on kid.go:128-151, kid.go:191-238 and store_title_ids.go:21-23]

2. **Permissions must cover five routes, and the plugin test fails until each route is closed.** Every new route needs `NeedSignedIn` in `accounts.RoutePerms` (unlisted routes are owner-only); GET routes also join `ReadRoutes`; PUT and DELETE resolve to write scope; and every route must be added to the `closed` array of `accounts/plugin_scopes.json` because `/api/v1/my/` is a closed prefix and the test refuses a mapped `/my/` route. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:305-330] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json:438-440] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go:15-36] The new `core/parts/table_ratings.go` owns all five routes as `Media`, matching `/my/watched`; hidden Media parts then make `KidGate` answer 404 before the handler. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:398-410] Do not add them to `table_my.go`, which maps the personal Trakt and Simkl routes to `Core`. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:4-13]

3. **Switched-off watch history: the Still endpoint follows the Go `WatchedBy` function, not the HTTP route, and it must keep items when `Enabled` is false after feature 1 Phase 3.** `WatchedBy` returns early with `Enabled=false` and empty data when watch history is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] Feature 1 Phase 3 explicitly edits `watched_mine.go` to read own plays before its early returns while keeping the `/my/watched` fields, and counts own plays for Library titles even when watch history is off. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:180-187] `SetWatchHistory(false)` deletes only `watch_state`, `trakt_watch_state` and `simkl_watch_state`, never `user_ratings`, so ratings survive the toggle. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-58] Consequence: call `mediaservers.WatchedBy` directly and show Still items whenever `items` is non-empty, not only when `enabled` is true; before feature 1 Phase 3, an off switch means empty Still with `enabled=false`, and the UI needs separate copy for "watch history off", "no linked account" and "nothing to rate". [INFERENCE: based on watched_mine.go:32-34 and feature 1 research line 184]

4. **Season 0 collision: show specials use season 0 in the watched answer, while our table uses season 0 for a whole-show rating.** `WatchedBy` treats `season == 0 && episode == 0` as a movie, and everything else as an episode counted under its season; specials with `season=0, episode>0` therefore land in `Shows[title][0]`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:103-112] HolyArrs metadata states that season 0 holds the specials, and TMDB details copies every TMDB season into `DetailSeason` including season 0. [SOURCE: fork/holyarrs/app/backend/internal/metadata/shows.go:67] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:347-349] Our DDL reserves season 0 for movies and whole shows (`CHECK (kind = 'show' OR season = 0)`). [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:46-58] Correction to the iteration 2 Still rule: skip `season == 0` for shows when building Still and prompt items, so a finished specials season can never create a Still item that looks like a whole-show rating; test a show with watched specials.

5. **Episode order and completion: the watched answer is a count per season with no order check, so completion is a heuristic.** `WatchedBy` dedupes episode keys across servers/Trakt/Simkl and increments a count per `(title, season)`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:40-56] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:103-112] TMDB details supplies `DetailSeason.EpisodeCount` per season. [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:31-37] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:347-349] There is no check that watched episodes are the first N or contiguous; a season is "finished" when `EpisodeCount > 0` and watched count is at least that total. This over-counts if a source uses different season/episode numbering than TMDB (feature 1 Phase 3 maps display order only for the per-episode read, not the counts) and mislabels a show whose season has zero or unknown episode count, which must be skipped. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:184] Keep the rule explicit, skip unknown totals, skip season 0 specials, and test a partially watched season, a remapped numbering and an unknown count.

6. **Deleted titles: ratings survive by TMDB key, but Still must exclude removed Library rows and history needs a name fallback.** Titles are soft-deleted by setting `state = 'removed'`. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:82] `LiveTitleIDs` selects only `state != 'removed'` rows and extracts the TMDB id from `source_ids`; `TitleByTMDB` also looks only at kept Library rows. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go:21-49] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_title_by_tmdb.go:11-24] Consequence: Still drops removed titles (correct), a rating row for a removed or never-owned title stays in `user_ratings` and in `GET /api/v1/my/ratings` (correct for outside-Library titles), the title page cannot open it, and history or prompt surfaces must not depend on a Library row for the name. Deduplicate Still items by `(kind, tmdb_id, season)` because two live Library rows can share one TMDB id. [INFERENCE: based on store_title_ids.go:21-49 and store_title_by_tmdb.go:11-24]

7. **Deleted people: add the rating delete to `removePersonRow` and close the late-insert race.** `removePersonRow` runs per-person `DELETE` statements (including `user_views`) and then disables the name and sets `removed_at`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] The delete test seeds only three tables (`user_ask_settings`, `hidden`, `user_views`) and checks only the last two. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person_test.go:89-144] Add `DELETE FROM user_ratings WHERE user_id = ?` to the loop and seed/check it in the test. Because the `users` row is only disabled, a foreign key to `users(id)` still accepts a late insert from an in-flight feature 5 import job after deletion; feature 5 re-checks the person before each write, and feature 7's `ImportRatings` and `RatingsForProfile` should also reject or filter users whose `state` is not active or whose `removed_at` is set. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:86]

8. **The 256-byte Skip limit silently drops the whole value after roughly a dozen skipped titles.** `viewValueMax` is 256 bytes of compact JSON, and `putViews` silently `continue`s when the value is over the cap. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:20] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:82-112] A skip key such as `"show:12345:1"` is about 15 bytes before quotes and commas, so a large library overflows the array quickly; once over the cap, nothing is saved and skipped prompts return. Recommendation for Phase 5: cap the kept skip list and drop the oldest keys deterministically (ring) so writes always fit, and add an over-cap test; if unbounded Skip is wanted, add a fork `user_rating_skips` table instead of relying on `user_views`. [INFERENCE: based on saved_views.go:20 and saved_views.go:90-97]

9. **Large libraries hit one details lookup per watched title and unbounded lists.** Still calls `discover.TitleDetails`, which checks the details cache and fetches from the metadata provider when missing or stale, once per `(kind, id)`. [SOURCE: fork/holyarrs/app/backend/internal/discover/title_pages.go:10-28] `LiveTitleIDs` loads every live Library title on each call, and `WatchedBy` walks the person's watched rows from all linked accounts. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go:29-49] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-81] Neither the Still response nor `GET /api/v1/my/ratings` has a cap in the locked design. Consequence: on a cold cache a large watched library can make the Still request slow or time out, and rating history can be huge. Add a limit/cursor (or a hard cap with a count) to Still and history, reuse the metadata cache, fetch details only for candidate finished seasons, and test with a large seeded library and a zero-episode-count show. [INFERENCE: based on title_pages.go:12-28 and title_pages.go cache check]

10. **Feature 10's own reader contract omits the `imported` flag that its imported-history rule needs.** Feature 10 requires PR-03: imported history never appears as new public activity, with a test. [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:74] Its feature 7 dependency line says "Exported score reader returning `kind, tmdb_id, season, score` only; never `note`", with no `imported` field. [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:334] Its Phase 5 payload must exclude imported rows and requires feature 7's score reader. [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:404-407] Our iteration 3 contract exports `imported` from `import_id`. Resolution: keep `imported` in `RatingsForProfile`; feature 10 must consume it to filter imported scores for PR-03 and update its contract. `note` stays out of every public payload. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:138]

11. **Feature 5 undo: a plain nullable `import_id` works only if feature 5 deletes ratings through our functions before deleting `import_runs`.** Feature 5 asks for `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL`. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:71] Our locked table uses a plain nullable `import_id` with no foreign key so feature 7 builds alone. Without a foreign key, deleting an `import_runs` row or a person's import data directly leaves dangling `import_id` values; feature 5 must call `DeleteRatingsByImport` in the same transaction before deleting the run. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:102-112] The undo contract remains: idempotent delete by import id, manual PUT clears `import_id` and survives undo, imports never overwrite manual scores, and imported rows count as rated for Still and prompts. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:133]

12. **Release moves: rebase aborts cleanly, generated files should be regenerated, and the highest-churn upstream edit is `TitlePage.svelte`.** `fork/repin.sh` requires a clean `sofa-time` branch, runs `git rebase --onto`, aborts and prints conflicted files on conflict, and never pushes; after a move, run the HolyArrs checks. [SOURCE: fork/repin.sh:20-46] The fork README says migrations take the next free number and can collide with a new release. [SOURCE: fork/README.md:23] Generated snapshots (`openapi.json`, `route-table.txt`, `api-routes.md`, migration baselines) should be regenerated, not hand-merged; `apidoc` reads the route snapshot. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:100-106] Commit counts in the current 1,755-commit checkout: `TitlePage.svelte` 40, `router.go` 23, `allow.go` 17, `store_delete_person.go` 6, `saved_views.go` 6, `structure-graph.ts` 4, `TitleScores.svelte` 3 (measured with read-only `git log --oneline -- <file> | wc -l`). [INFERENCE: based on git log counts at HEAD c9bdd50a2] Mitigation: keep each upstream edit to a minimal append or a thin snippet, keep rating UI code in `lib/requests`, and regenerate route/openapi/migration snapshots after every repin; check that upstream has not added a `user_ratings` table, a conflicting `/my/ratings` route or a different `viewNames` allowlist. Feature 7's SQL lives in the fork migration series, so main migration renumbering does not collide with it.

## Questions Answered

- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Questions Remaining

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out

- Using `AllowedTitleIDs` for rating list/Still Kid filtering: it queries only Library title ids and cannot resolve a TMDB-keyed rating for a title outside the Library or removed from it.
- Treating `enabled:false` from `/my/watched` as "no Still items" after feature 1 Phase 3: own plays can be present with watch history off.
- Letting show season 0 specials become a Still item: they collide with the whole-show rating key.
- Relying on an `import_id` foreign key to clean up feature 5 undo: the locked standalone table has no FK; explicit delete-by-import is required.
- Expecting the 256-byte `user_views` skip value to hold an unbounded skipped list.

## Dead Ends

- `user_views` as an unbounded Skip store. Confirmed again: 256-byte cap and silent drop in `putViews`.
- `AllowedTitleIDs` for TMDB-keyed Kid checks. It only reads Library rows by title id.
- A foreign-key cleanup path between `user_ratings.import_id` and `import_runs.id`. Plain integer by design.

## Edge Cases

- Ambiguous input: "episode order" and whole-show ratings. Selected interpretation: completion is count-based on the watched season map, season 0 specials are excluded from Still, and whole-show ratings remain an API-level season 0 choice from iteration 1. Deferred: exact UI for shows with both whole-show and season rows.
- Contradictory evidence: feature 10's reader contract omits `imported` while its PR-03 rule requires excluding imported history; resolved by keeping `imported` in our exported reader and requesting feature 10 use it. Feature 5's FK request conflicts with the standalone plain `import_id`; resolved by explicit delete-by-import and a sequencing request.
- Missing dependencies: feature 1 Phase 3 `/my/watched` change and feature 5 import tables do not exist yet. Fallback: feature 7 still builds alone over `WatchedBy` and its locked table; Still shows empty when watch history is off before Phase 3, and import functions are exported for later use.
- Partial success: none. All reads succeeded.

## Sources Consulted

- specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-config.json
- specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-strategy.md
- specs/010-f07-personal-ratings/001-research-personal-ratings/research/deep-research-state.jsonl
- specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md
- specs/010-f07-personal-ratings/001-research-personal-ratings/research/iterations/iteration-003.md
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/mediafiles/store_title_by_tmdb.go
- fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go
- fork/holyarrs/app/backend/internal/accounts/kid_max.go
- fork/holyarrs/app/backend/internal/accounts/saved_views.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/delete_person_test.go
- fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json
- fork/holyarrs/app/backend/internal/accounts/plugin_scopes.go
- fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/parts/table_my.go
- fork/holyarrs/app/backend/internal/metadata/view.go
- fork/holyarrs/app/backend/internal/metadata/age_ratings.go
- fork/holyarrs/app/backend/internal/metadata/details.go
- fork/holyarrs/app/backend/internal/metadata/shows.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/discover/title_pages.go
- fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go
- fork/repin.sh
- fork/README.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md
- specs/008-f05-import-history/001-research-import-history/research/research.md
- specs/013-f10-public-profiles/001-research-public-profiles/research/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md
- git log commit counts for seven upstream files at HEAD c9bdd50a2

## Assessment

- New information ratio: 0.71
- Questions addressed: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Questions answered: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## Reflection

- What worked and why: opening the Kid lookup budget, the watched season-0 branch and the saved-view silent-drop path turned vague "what can break" prompts into exact rules and required corrections (skip show season 0, ring-cap Skip, handler Kid checks, delete-by-import sequencing).
- What did not work and why: relying on the iteration 2 plan's "map ids and finish seasons" wording missed the specials collision and the metadata lookup budget until the concrete code paths were opened. Sibling contracts still disagree in small fields (`imported` in feature 10, `ratings` name in feature 5); they need explicit requests, not silent adoption.
- What I would do differently: in iteration 5, reopen each cited contract line one more time and rebuild the phase list in the recommended order (tile and sheet before Still to rate), putting these failure requirements into each phase's tests.

## Recommended Next Focus

Round 5 of 5: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks? Recheck the locked table and route claims against the files, then finalize the phase order with the tile and sheet before Still to rate and put each failure test from this iteration into its phase.
