# Iteration 1: What exists today for Personal ratings in HolyArrs 1.4.22

## Focus

Round 1 of 5: What exists today for 'Personal ratings' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

Selected interpretation: check every file and factual claim in `specs/context/holyarrs/concept/feature-07.md` against the read-only 1.4.22 tree in `fork/holyarrs`, plus the rules in `specs/context/decisions/shared-decisions.md` and the groundwork lineage research named in the topic. Later iterations cover the missing schema/API/frontend design, cross-feature edges, risks and build phases; a draft synthesis is started in `research/research.md` because progressive synthesis is on.

## Actions Taken

1. Read state files (`deep-research-config.json`, `deep-research-strategy.md`, last 50 rows of `deep-research-state.jsonl`, `findings-registry.json`), config shows lineage session `hl-010-20261229T183135`, progressive synthesis true, max 60 tool calls per iteration, 5 iterations.
2. Read `specs/context/decisions/shared-decisions.md` and `specs/context/holyarrs/concept/feature-07.md` (also feature-05/08/09/10 mentions of ratings).
3. Read `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md`, `docs/dev/modules.md` with targeted ranges.
4. Searched the groundwork research in `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend,build-test-repin}/research.md` and `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md` instead of re-deriving module, route, permission, test, part and token rules.
5. Opened all seven "existing code to reuse" files named by the concept, the migration list and loader, the watched and watched_local code, account saved-views and delete-person code, route permission/scope/part tables, KidGate, route/openapi snapshot tests, TitleScores/TitlePage and the English message file for title scores.
6. Wrote `research/iterations/iteration-001.md`, `research/research.md`, recorded one iteration through the append gateway, and wrote `research/deltas/iter-001.jsonl`.

## Findings

1. **No personal ratings feature exists in HolyArrs 1.4.22.** The main migration folder ends at `0291_iptorrents_cookie_site.sql` and has no ratings/personal-score table; the only "local ratings" code is age certification text for languages (`metadata/local_ratings.go`), and ratings in `metadata` are outside source scores. No `/api/v1/my/ratings` route or personal score UI was found. The concept's "HolyArrs has no place to keep what I thought of something" is correct. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1] [SOURCE: fork/holyarrs/app/backend/internal/metadata/local_ratings.go:3-6]

2. **All seven files named under "Existing code to reuse" still exist at the stated paths, but their shape differs from what a simple "Your score slot" assumes.**
   - `TitleScores.svelte` (94 lines) takes `scores: OutsideScore[]` and `tmdb`, renders TMDB then outside scores, and has no user-score prop or slot. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:17] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:37-49]
   - `OutsideScore` keeps only the six known sources and sorts them by `ORDER`; `cleanExtras` drops any source not in that list. Adding a "yours" source through that type would be dropped unless the whitelist or the component contract changes. [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts:6-10] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts:30-32]
   - `TitlePage.svelte` places `TitleScores` in the facts line (`variant="mono"`) and in the About band (`variant="list"`), and filters top scores through Settings > Appearance `ratingPicks`; the About ratings card only renders when `allScores.length` is non-zero, where `allScores` contains only outside scores and TMDB. A title with no outside/TMDB score currently shows no ratings card at all, so a user score alone would stay invisible unless that condition changes. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:26] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:432-433] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:455-463] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:634] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:691-696]

3. **The two score migrations and the claimed sources are right but incomplete.** `0104_title_score.sql` adds `titles.score REAL` and `votes INTEGER NOT NULL DEFAULT 0`; `0150_title_outside_scores.sql` adds `imdb_rating`, `imdb_votes`, `rotten_tomatoes`, `metacritic`, `omdb_checked_at`. The UI also handles Letterboxd and Trakt sources and order, so the concept rationale's list ("TMDB, IMDb, Rotten Tomatoes and Metacritic ... and Trakt") omits Letterboxd. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0104_title_score.sql:4-5] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0150_title_outside_scores.sql:5-9] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts:10] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:19]

4. **`GET /api/v1/my/watched` exists, but its answer is keyed by Library title id and has no TMDB id or season episode totals.** `MyWatched` returns `enabled`, `linked`, `movies []int64` (title ids) and `shows map[int64]map[int]int` (show title id -> season -> number of episodes watched). It is filled from linked media-server accounts, Trakt and Simkl; only the owner also gets Kodi and local marks. When watch history is off, or the user has no linked account, it returns empty arrays/maps with `enabled:false` or `linked:false`. The route is signed-in only (`NeedSignedIn`), part Media, and is in the read scope list. To drive rating prompts or "Still to rate" against `ratings` keyed by `(kind, tmdb_id, season)`, the client or a new endpoint needs the title-id to TMDB-id mapping and the total episode count per season (the metadata details type carries `DetailSeason{EpisodeCount}`). [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:47-59] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:62-81] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:103-112] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:32-37]

5. **The owner-only watched fact is still right in 1.4.22.** `PUT /api/v1/titles/{id}/watched` is `NeedOwner`; `watched_local` has `title_id, season, episode, watched, last_watched_at, pushed_at, updated_at, updated_by` and no `user_id`, with PK `(title_id, season, episode)`. Watch history on/off is the owner setting `links/watch_history`, and turning it off deletes `watch_state` rows. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-13] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:17] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:26-28] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-45]

6. **Saving a Skip in `user_views` is possible but bounded and allowlisted by name.** `user_views` is `(user_id, name, value JSON, PK(user_id, name))`; the HTTP API is `GET` and `PUT /api/v1/my/views` (`NeedSignedIn`, Core part, GET in ReadRoutes). The server silently drops unknown names and values over 256 bytes because `saved_views.go` checks a fixed `viewNames` map (`library.view.all`, `calendar.date`, `welcome.seen`, etc.) and `viewValueMax = 256`. A prompt-skip memory therefore needs a new allowed name (or a different storage if skips accumulate beyond 256 bytes, e.g. many seasons). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:4-9] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:15-20] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:26-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:320-321] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:309-310] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315]

7. **The Kid claim in the concept fails at the API boundary.** `KidGate` only enforces limits for route patterns containing `/api/v1/titles/{id}` (reading `kind, rating` from `titles` and answering 404) and `/api/v1/albums/{id}`, plus hidden-part routes; `/api/v1/my/...` routes are not wrapped by that title check. So "Titles above their limit are hidden, so no extra rule is needed" holds for hiding UI links, not for new `/my/ratings/{kind}/{tmdb_id}` endpoints, which must check Kid visibility themselves. The open question "notes from Kids are probably best left off" has no code or decision yet. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-421] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:196]

8. **Removal still requires adding the new table to the delete list, and the list currently has no ratings entry.** `removePersonRow` loops over `DELETE FROM ... WHERE user_id = ?` statements (including `user_views` at line 49) and then marks the user disabled with `removed_at` (soft delete). The existing delete test inserts `user_views` and asserts zero rows remain. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:49] [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person_test.go:90-144]

9. **The one-migration plan must move to feature 1's fork migration series.** 1.4.22 has only `migrations/main` and `migrations/events` (no `migrations/fork`); main ends at 0291. The loader `plan` reads `schema_migrations`, refuses a database whose max version is newer than the build, and only applies versions higher than the current max. The shared decision fixes our tables in `migrations/fork/` with a separate bookkeeping table, built by feature 1 as its first phase; feature 7 must depend on it rather than adding a `migrations/main` file. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:219-241] [SOURCE: specs/context/decisions/shared-decisions.md:7-14]

10. **Table naming conflicts across concept files, and feature 7 owns the definition.** `feature-07.md` calls the new table `ratings`; `feature-05.md` calls it a new per-person `user_ratings` table; shared decisions assign Personal ratings to feature 7 and its readers to features 5, 8, 9 and 10, and say a feature that needs another feature's table asks that owner. Selected name for our spec: `user_ratings`, consistent with `user_views`/`user_profiles`/`user_avatars` and with feature 5's wording, with feature 5 expected to follow feature 7. The concept also says a score is after a season or movie while the table description says `season 0 for the whole show or a movie`; both season > 0 and season 0 rows can fit the schema, but whether a whole-show rating is allowed and shown needs one explicit answer in the next iteration. [SOURCE: specs/context/holyarrs/concept/feature-07.md:40] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78] [SOURCE: specs/context/decisions/shared-decisions.md:24-28]

11. **Shared decisions list feature 7 as a reader of feature 5's Import runs, but the feature 7 concept never mentions imports.** That coupling is real input for later iterations (for example, avoiding prompts for imported history or tagging/undo behaviour); it is recorded as an open question rather than guessed. [SOURCE: specs/context/decisions/shared-decisions.md:23]

## Questions Answered

- What exists today for 'Personal ratings' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Questions Remaining

- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out

- Searching for an existing personal ratings table, route or user-facing score in 1.4.22: none exist; `metadata/local_ratings.go` is age-certification localization, not a personal score. No further broad search for a pre-existing feature is needed.
- Reusing `GET /api/v1/my/watched` directly as a TMDB-keyed rating prompt source without a mapping/enrichment: its response carries Library title ids and watched counts only, with no TMDB ids and no episode totals.

## Dead Ends

- None confirmed as exhausted categories for later iterations; the only dead end is the assumption that the existing `/my/watched` payload already has the keys needed by `user_ratings`.

## Edge Cases

- Ambiguous input: table name (`ratings` in feature 7 vs `user_ratings` in feature 5) and season semantics (season 0 = whole show vs rating after a season). Selected `user_ratings` and a PK that allows season 0 or season >= 1; flagged for confirmation in iteration 2. The "profile" destination for Still to rate has no profile page in 1.4.22; only `/settings/account` exists.
- Contradictory evidence: concept line 57 says Kids need no extra rule; KidGate code only wraps `/api/v1/titles/{id}` and album routes, so new `/api/v1/my/ratings/...` routes do need their own Kid check. Concept line 34 omits Letterboxd from the outside score sources, while the UI's `ORDER` includes it. Concept line 46 says prompts can be worked out from `/my/watched`; the payload lacks TMDB ids and total episode counts.
- Missing dependencies: feature 1's fork migration series and per-person plays do not exist yet; feature 8's personal profile page does not exist in 1.4.22 (only `/settings/account` and `lib/accounts/Account.svelte`); no `user_ratings` table, store, route or UI exists.
- Partial success: none; all read actions succeeded. Status is `complete` because the first key question is answered with cited evidence.

## Sources Consulted

- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-07.md, feature-05.md, feature-08.md, feature-09.md, feature-10.md
- specs/context/holyarrs/concept/shots/r-ask-d.jpg, r-ask-p.jpg, r-after-d.jpg, r-after-p.jpg, r-todo-d.jpg, r-todo-p.jpg (listed; six screen images)
- fork/holyarrs/AGENTS.md, docs/dev/architecture.md, docs/dev/modules.md
- fork/holyarrs/app/backend/internal/core/database/migrate.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0104_title_score.sql, 0115_user_views.sql, 0150_title_outside_scores.sql, 0220_watched_local.sql, 0291_iptorrents_cookie_site.sql
- fork/holyarrs/app/backend/internal/accounts/{routes.go,routes_profile.go,saved_views.go,scopes.go,scope_routes.go,store_delete_person.go,delete_person_test.go,plugin_scopes.json,plugin_scopes_test.go}
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/webserver/perms.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/mediaservers/{routes.go,watched_mine.go,store_watch.go,routes_watched_local.go}
- fork/holyarrs/app/backend/internal/metadata/{local_ratings.go,details.go}
- fork/holyarrs/app/backend/tools/structurecheck/{allow.go,snapshot_test.go,testdata/route-table.txt}
- fork/holyarrs/app/backend/cmd/holyarrs/{openapi_test.go,router.go}
- fork/holyarrs/app/frontend/src/lib/discover/{TitleScores.svelte,TitlePage.svelte}
- fork/holyarrs/app/frontend/src/lib/ui/{outside-ratings.ts,rating-picks.svelte.ts}
- fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend,build-test-repin}/research.md
- specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md

## Assessment

- New information ratio: 1.0 (all 11 findings are new; no prior iteration in this lineage)
- Questions addressed: 1 of 5 (code/concept inventory)
- Questions answered: 1 of 5

## Reflection

- What worked and why: opening the seven named files first turned "still right / changed / gone" into concrete line evidence; checking the route/permission/part tables next exposed the KidGate gap and the watched-id mapping gap, which a UI-only read would have missed.
- What did not work and why: `rg -rn` initially replaced matches instead of printing line numbers; corrected immediately to `rg -n`. No lasting effect.
- What I would do differently: confirm the exact age-rating lookup available to `accounts` for the Kid check before fixing the route-owner choice in iteration 2, and confirm whether feature 8 owns the profile route used by Still to rate.

## Recommended Next Focus

Answer key question 2: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys? In that pass, lock the `user_ratings` DDL, the route patterns/permissions/scopes/part owner (including plugin close list), the Kid visibility rule, the title-id-to-TMDB mapping source for Still to rate, and the upstream files each phase must edit.
