# Iteration 2: Missing tables, columns, migrations, API routes, permissions and frontend parts

## Focus

Round 2 of 5: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

Selected interpretation: lock the feature 7 contract before later cross-feature and phase work. That means the `user_ratings` DDL and fork migration, the exact `/api/v1/my/ratings` route set and payloads, the permission, scope, part owner and plugin close-list entries, the Kid visibility rule at the API boundary, the own title-id to TMDB mapping and season totals for Still to rate, and the new frontend parts and files. Cross-feature risks, release-move detail and final phase polish remain for iterations 3 to 5.

## Actions Taken

1. Read state first: `deep-research-config.json`, the reducer summary in `deep-research-strategy.md`, `findings-registry.json`, the last 50 rows of `deep-research-state.jsonl`, and `specs/context/decisions/shared-decisions.md`. Verified this is iteration 2 of 5, `progressiveSynthesis` is true, and lineage session id is `hl-010-20261229T183135`.
2. Checked feature 7 and sibling feature contracts: `feature-07.md`, `feature-01.md`, `feature-05.md`, `feature-08.md`, and the feature 1 and feature 5 research syntheses for fork migration naming and the ratings requests from other features.
3. Checked the backend route, permission, scope, part and plugin registries: `accounts/routes.go`, `requests/routes_follows.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `accounts/plugin_scopes.go`, `accounts/plugin_scopes.json`, `accounts/plugin_scopes_test.go`, `core/parts/table.go`, `core/parts/table_my.go`, `cmd/holyarrs/router.go`, `tools/structurecheck/allow.go`, and `tools/structurecheck/modules_test.go`.
4. Checked the Kid, title and watched building blocks: `accounts/kid_max.go`, `accounts/saved_views.go`, `mediafiles/kid.go`, `mediafiles/store_title_by_tmdb.go`, `mediafiles/store_title_ids.go`, `mediafiles/types.go`, `mediaservers/watched_mine.go`, `metadata/details.go`, `discover/title_pages.go`, and `metadata/view.go`.
5. Checked the frontend parts and rules: `frontend/research.md` lineage, `structure-graph.ts`, `TitleScores.svelte`, `RatingsStrip.svelte`, `core/rating.ts`, `routes/account/+page.ts`, and the `messages/en` file list.
6. Reused the code-skill and design-system lineage rules for module layers, i18n, parts, tokens, test commands and snapshot regeneration instead of deriving them again.

## Findings

1. **`user_ratings` is defined once and owned by feature 7; the migration belongs in feature 1's fork series, not `migrations/main`.** The final table shape is below. `tmdb_id` is TEXT like existing TMDB follows; `season` is `0` for a movie or whole show and `>= 1` for one season; `score` is an integer 1 to 10; `note` is optional and stored as empty string up to 280 characters; `kind` is only `movie` or `show`. There is no share or visibility column because scores are private by default, notes stay private, and later opt-in averages are owned by features 8 and 10. `import_id` is requested by feature 5 for import undo, but it must be a plain nullable `INTEGER` with no foreign key here: feature 7's migration has to run and be tested alone, and feature 5's `import_runs` table may not exist yet. Feature 5 must clear or null `import_id` through a rating store function on undo. [SOURCE: specs/context/decisions/shared-decisions.md:7-14] [SOURCE: specs/context/decisions/shared-decisions.md:16-28] [SOURCE: specs/context/holyarrs/concept/feature-07.md:37-63] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78] [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:61-63] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:4-9] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:4-9]

```sql
-- File: app/backend/internal/core/database/migrations/fork/<next-free-fork-number>_user_ratings.sql
-- The number is assigned from feature 1's fork series, never a main-series number.
CREATE TABLE user_ratings (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind       TEXT    NOT NULL CHECK (kind IN ('movie', 'show')),
    tmdb_id    TEXT    NOT NULL CHECK (tmdb_id <> ''),
    season     INTEGER NOT NULL DEFAULT 0 CHECK (season >= 0),
    score      INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
    note       TEXT    NOT NULL DEFAULT '' CHECK (length(note) <= 280),
    import_id  INTEGER,
    created_at TEXT    NOT NULL,
    updated_at TEXT    NOT NULL,
    PRIMARY KEY (user_id, kind, tmdb_id, season),
    CHECK (kind = 'show' OR season = 0)
);
CREATE INDEX user_ratings_title ON user_ratings(kind, tmdb_id);
CREATE INDEX user_ratings_user_history ON user_ratings(user_id, created_at);
CREATE INDEX user_ratings_import ON user_ratings(import_id) WHERE import_id IS NOT NULL;
```

   Migration and cleanup tasks: add `"user_ratings": "requests"` to `tableOwner` in `tools/structurecheck/allow.go`; add `DELETE FROM user_ratings WHERE user_id = ?` to the statement loop in `accounts/store_delete_person.go` and seed it in `accounts/delete_person_test.go`. SQL for the table lives in `requests/store_ratings.go`, because SQL may live only in a `store*.go` of the table owner, and a module may name only tables it owns in SQL. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-79] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:181-197] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:218-243] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-70] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:49]

2. **The binding has five routes in the `requests` module: the four concept routes plus one new read route for Still to rate.** `requests` is layer 10, so it can import `accounts` (2), `mediafiles` (3), `mediaservers` (8) and `metadata` (1); `accounts` cannot import `mediafiles` or `mediaservers`, so `accounts` is ruled out as the route owner. The existing `FollowHandlers` in `requests` is the closest pattern: sign-in only, `/api/v1/my/follows`, TMDB keys and `mediafiles.LocalNames`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:16-29] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:18-38] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:141-158] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/router.go:151-153]

| Method and route | Purpose and input | Output |
|---|---|---|
| `GET /api/v1/my/ratings` | Rating history for the signed-in person, newest first | `{"ratings":[Rating, ...]}` |
| `GET /api/v1/my/ratings/{kind}/{tmdb_id}` | All own season rows for one title, including season 0 | `{"ratings":[Rating, ...]}` (empty array when unrated) |
| `PUT /api/v1/my/ratings/{kind}/{tmdb_id}` | Upsert one own row. JSON `{season?: int, score: int, note?: string}`. `season` defaults to 0. Movie with season other than 0 is 400. Score must be 1 to 10; note at most 280 characters. | `{"rating":Rating}` |
| `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}?season={season}` | Delete one own row. `season` query defaults to 0. Idempotent. | `{"deleted":true}` |
| `GET /api/v1/my/ratings/still` | Watched movies and finished show seasons with no own rating. New route because `/my/watched` lacks TMDB ids and episode totals. | `{"enabled":bool,"linked":bool,"items":[StillItem, ...]}` |

   `Rating` JSON fields: `kind` string, `tmdb_id` string, `season` int, `score` int, `note` string, `created_at` RFC 3339 UTC string, `updated_at` RFC 3339 UTC string. `StillItem` JSON fields: `kind` string, `tmdb_id` string, `season` int, `name` string, `watched` int (episodes watched in that season; 0 for a movie), `episodes` int (episode total; 0 for a movie). `GET /api/v1/my/ratings` returns only the caller's rows and filters rows the caller may not currently see under Kid rules. All handlers read the user from sign-in only, never from a path or query parameter. The route path keeps the concept's no-season path for writes and reads; `season` travels in the body for PUT and query for DELETE, and GET returns all seasons for the title so the title page can show a whole-show score and season scores without a second shape. [SOURCE: specs/context/holyarrs/concept/feature-07.md:40-48]

3. **Every new route needs exact entries in four central registries, plus generated route artifacts.** All five routes get `webserver.NeedSignedIn` in `accounts.RoutePerms`; the three GET routes are added to `accounts.ReadRoutes`; PUT and DELETE naturally resolve to `write` scope; all five get a part owner and all five are added to the `closed` array of `accounts/plugin_scopes.json`. The `/api/v1/my/` area is a closed plugin prefix, so these routes must be in the closed list and never mapped to a plugin scope. Part owner is `Media` for all five, matching `GET /api/v1/my/watched` and `GET /api/v1/my/follows`, and placed in a new `core/parts/table_ratings.go` using the `table_my.go` init pattern so `table.go` needs no edit. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:320-322] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:234-259] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes.go:43-56] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go:13-28] [SOURCE: fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json:438] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:23-46] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:5-13]

   New backend files: `requests/store_ratings.go`, `requests/ratings.go` (types, validation, still list logic), `requests/routes_ratings.go`, `requests/store_ratings_test.go`, `requests/routes_ratings_test.go`, `cmd/holyarrs/ratings_wiring.go` (injects `KidMax`, metadata rating lookup, details and watched callbacks), and `core/parts/table_ratings.go`. Upstream edits required: `accounts/scopes.go`, `accounts/scope_routes.go`, `accounts/plugin_scopes.json`, `accounts/store_delete_person.go`, `accounts/delete_person_test.go`, `accounts/saved_views.go` (Skip view name), `tools/structurecheck/allow.go`, `cmd/holyarrs/router.go` (register `RatingHandlers`), plus regenerated `openapi.json`, `route-table.txt`, `docs/dev/api-routes.md` and the fork migration snapshot owned by feature 1. `requests` is already listed in `routePackages`, so `openapi_test.go` needs no package-list edit. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:22] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21-55]

4. **Kid visibility is enforced in the rating handlers, not by `KidGate`, and it must filter reads as well as refuse writes.** `KidGate` only applies its title check to route patterns containing `/api/v1/titles/{id}` or album routes, plus hidden-part route owners; `/api/v1/my/ratings/...` is not covered. Each rating handler must read `accounts.KidMax(r)` and, for any limited view, resolve the title rating from the Library (`mediafiles.Handlers.LibraryRating` or `mediafiles.TitleByTMDB`) or from the cached metadata rating path (`mediafiles.Handlers.KnownRating`), then test `metadata.View.Allows(kind, rating)`. Unknown rating or disallowed title returns 404 on the four title routes. `GET /my/ratings` drops rows for titles not currently allowed, and `GET /my/ratings/still` drops watched titles not allowed, so tightening a Kid limit later cannot leak titles or scores. Owners, admins and unlimited members pay no extra lookup cost. Notes from Kids are left open: no schema rule is added now; the narrow choice is to keep the same note validation for every account until a decision is recorded. [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:34-45] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:365-421] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:124-160] [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:11-24] [SOURCE: fork/holyarrs/app/backend/internal/metadata/view.go:19-30] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_title_by_tmdb.go:11-24]

5. **Still to rate comes from `mediaservers.WatchedBy`, mapped through `mediafiles.LiveTitleIDs`, with season totals from metadata details via a wired callback.** `WatchedBy(ctx, q, userID)` is exported and returns `MyWatched{Enabled, Linked, Movies []int64, Shows map[int64]map[int]int}`: Library title ids and watched episode counts by season, with no TMDB ids and no episode totals. Map title ids to `(kind, tmdb_id)` with `mediafiles.LiveTitleIDs` (`TitleIDs{ID, Kind, TMDB}` from `titles.source_ids.$.tmdb`); skip titles whose TMDB id is empty, which is the shows-without-TMDB gap owned by feature 1. `DetailSeason{Number, EpisodeCount}` is the only season total source found; `requests` cannot import `discover` (layer 13, higher), so `cmd/holyarrs/ratings_wiring.go` passes a `Details` callback backed by `discover.TitleDetails(ctx, &a.discover, a.s.Metadata, "show", tmdbID)`. A show season counts as finished only when `EpisodeCount > 0` and watched count is at least `EpisodeCount`; a failed or missing details lookup skips that season rather than inventing a prompt. Movies come from `MyWatched.Movies`. Exclude any item that already has a `user_ratings` row for the same `(userID, kind, tmdbID, season)`. When `Enabled` or `Linked` is false, return those flags with an empty `items` array. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:12-34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:175-193] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go:10-37] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:31-37] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_pages.go:10-28] [SOURCE: specs/context/holyarrs/concept/feature-07.md:46-55]

6. **Frontend parts go in `lib/requests`, not `lib/ui` and not a new layer above `discover`.** `lib/ui` is test-enforced for parts with two or more module users, and `discover` is layer 9 while `requests` is layer 8, so `discover` may import `requests` but not a new module above it. The TitleScores edit should stay small and generic: add an optional `first` snippet prop (or equivalent slot) rendered before TMDB, and change the `{#if count}` guard at `TitleScores.svelte:37` to render when `count` or the slot exists; this fixes the case where a title with only a user score has no ratings card. New files: `lib/requests/ratings.ts` (types, API calls, helpers, exports through `lib/requests/index.ts`), `lib/requests/ratings.svelte.ts` (person state with sign-out cleanup), `lib/requests/YourScore.svelte` (score tile and open action), `lib/requests/RatingSheet.svelte` (uses existing `Sheet` with auto placement, 1 to 10 score control, note, Save, Skip/Delete), `lib/requests/StillToRateList.svelte`, `lib/requests/RatingPrompt.svelte`, and route `routes/profile/ratings/+page.svelte`. Add message keys to `messages/en/requests.json` for the sheet, still page and prompt, and `messages/en/discover.json` for the score-slot label. Add `routes/profile/ratings` to `structure-graph.ts` `ROUTES` mapped to `requests`, add the URL to `app/tests/whole-app/phone-audit.spec.ts`, register a Playwright project, and add Vitest plus Playwright tests. Two existing files named by earlier frontend notes do not supply a personal control: `RatingsStrip.svelte` takes only `OutsideScore[]` and has a fixed source mark map, and `lib/core/rating.ts` is an outside-score trust helper with `MIN_VOTES = 25`, not a 1 to 10 input. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:11-20] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:38-42] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:16-21] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:37-49] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/RatingsStrip.svelte:1-22] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/rating.ts:1-13] [SOURCE: fork/holyarrs/app/frontend/src/routes/account/+page.ts:4-8]

7. **Each of the three concept screens maps to one missing frontend part set and one build phase.** The six images under `specs/context/holyarrs/concept/shots/` are two images per screen (desktop and phone). Press Save score (`r-after-d.jpg`, `r-after-p.jpg`) needs the `YourScore` slot in `TitleScores`, `RatingSheet`, the `TitlePage` wiring, and a fix to the ratings-card condition in phase 4. Open Still to rate (`r-todo-d.jpg`, `r-todo-p.jpg`) needs `routes/profile/ratings/+page.svelte`, `StillToRateList`, and the `/my/ratings/still` endpoint in phase 3; the concept puts this on the profile, but `/profile` does not exist in 1.4.22 (only `/account` redirecting to `/settings/account`), so feature 7 adds `/profile/ratings` and links it from the sheet until feature 8 adds the profile page. Finish season 1 (`r-ask-d.jpg`, `r-ask-p.jpg`) needs `RatingPrompt` plus the Skip entry and watched details in phase 5; Skip is saved in `user_views` under a new allowed name `ratings.skipped`, storing a compact JSON array of `kind:tmdb_id:season` strings. The 256-byte value cap means roughly 15 to 20 compact keys before the server silently drops the value, so this is acceptable only for the small build and should be revisited if skip history grows. [SOURCE: specs/context/holyarrs/concept/feature-07.md:4-24] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:691-696] [SOURCE: fork/holyarrs/app/frontend/src/routes/account/+page.ts:4-8] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:13-41]

8. **Feature 5's requested `import_id` and table name conflict with the standalone schema, and feature 8/9/10 read contracts need no extra column.** Feature 5's research asks for nullable `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL` on "ratings" and calls that table `ratings` in one place, while feature 5's concept uses `user_ratings`. This spec selects `user_ratings` and includes plain nullable `import_id INTEGER` without a foreign key. Request to feature 5: use `user_ratings`, write through exported rating store functions, and null `import_id` (or delete imported rows) on undo rather than relying on an FK. Feature 8 can read `user_ratings` for favourites/profile without a new column; feature 9 can read `created_at` and `score`; feature 10 can read scores only for people who opt in through feature 10's own visibility storage, and `note` stays private always. No `shared` column is needed in `user_ratings`. [SOURCE: specs/008-f05-import-history/001-research-import-history/research/research.md:61-63] [SOURCE: specs/context/holyarrs/concept/feature-05.md:78] [SOURCE: specs/context/holyarrs/concept/feature-08.md:44-48] [SOURCE: specs/context/holyarrs/concept/feature-10.md:58-62] [SOURCE: specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md:29-34]

## Questions Answered

- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Questions Remaining

- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out

- `accounts` as the route and store owner for `user_ratings`: layer 2 cannot import `mediafiles` (3) or `mediaservers` (8), which the Kid check and Still to rate need. `requests` (10) can import all of them and already owns the TMDB-keyed follows pattern.
- A new frontend module above `discover` for ratings: `discover` (9) could not import it. `lib/requests` (8) is already imported by `discover`-layer consumers when wired through the module index, and parts with only one or two users do not belong in `lib/ui`.
- Reusing `lib/core/rating.ts` or `RatingsStrip.svelte` as a personal rating input: `rating.ts` is an outside-score vote threshold and `RatingsStrip.svelte` only renders `OutsideScore` sources.
- A hard foreign key from `user_ratings.import_id` to `import_runs(id)`: it would make feature 7's migration and writes fail if built before feature 5's table exists.

## Dead Ends

- Assuming the `Rating history` endpoint is sufficient for Still to rate: it only lists rows that already exist, not watched titles without rows. The new `GET /api/v1/my/ratings/still` route is required.
- Assuming `TitleScores` can show a user score without a condition change: its root block is gated on `count = scores.length + tmdb`, so a personal score on a title with no outside or TMDB score stays hidden.
- Assuming `user_views` can hold an unbounded Skip list: `viewValueMax = 256` bytes and unknown names are dropped silently.

## Edge Cases

- Ambiguous input: `season` is not in the concept route path; selected body field for PUT, query for DELETE, and GET returns all seasons for the title. Whole-show ratings are allowed as `season = 0` for shows and `season = 0` only for movies, matching concept line 40. Notes from Kids remain undecided and keep normal validation for now.
- Contradictory evidence: feature 5 research puts `REFERENCES import_runs(id)` on ratings and uses both `ratings` and `user_ratings`; feature 7 owns the table and selects `user_ratings` with a plain `import_id` for standalone builds. Resolved by recording the conflict and request to feature 5. Earlier frontend notes pointed at `lib/core/rating.ts` and `RatingsStrip.svelte` as reusable personal-rating pieces; source lines show both are outside-score helpers only, so new parts are named instead.
- Missing dependencies: feature 1's fork migration series and bookkeeping do not exist yet; feature 5's `import_runs` may not exist when feature 7 builds; feature 8's `/profile` page does not exist, so feature 7 uses `/profile/ratings`; shows without a TMDB id cannot use the table until feature 1 answers shared decision line 32.
- Partial success: none. All read and write actions succeeded. Status is `complete` because the second key question is answered with cited names, types, keys and file paths.

## Sources Consulted

- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-07.md, feature-01.md, feature-05.md, feature-08.md, feature-10.md
- specs/008-f05-import-history/001-research-import-history/research/research.md
- specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md
- fork/holyarrs/app/backend/internal/accounts/{routes.go,scopes.go,scope_routes.go,plugin_scopes.go,plugin_scopes.json,plugin_scopes_test.go,saved_views.go,kid_max.go,store_delete_person.go,delete_person_test.go}
- fork/holyarrs/app/backend/internal/core/database/migrations/main/{0054_tmdb_follows.sql,0115_user_views.sql}
- fork/holyarrs/app/backend/internal/core/parts/{table.go,table_my.go}
- fork/holyarrs/app/backend/internal/requests/routes_follows.go
- fork/holyarrs/app/backend/internal/mediafiles/{kid.go,store_title_by_tmdb.go,store_title_ids.go,types.go,routes.go}
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/metadata/{details.go,view.go}
- fork/holyarrs/app/backend/internal/discover/title_pages.go
- fork/holyarrs/app/backend/cmd/holyarrs/{router.go,openapi_test.go}
- fork/holyarrs/app/backend/tools/structurecheck/{allow.go,modules_test.go,snapshot_test.go}
- fork/holyarrs/app/frontend/src/structure-graph.ts
- fork/holyarrs/app/frontend/src/lib/discover/{TitleScores.svelte,TitlePage.svelte}
- fork/holyarrs/app/frontend/src/lib/ui/RatingsStrip.svelte
- fork/holyarrs/app/frontend/src/lib/core/rating.ts
- fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/ (file list)
- fork/holyarrs/app/frontend/src/routes/account/+page.ts

## Assessment

- New information ratio: 0.69 (3 fully new findings, 5 partially new findings: 3.0 + 2.5 = 5.5 / 8)
- Questions addressed: question 2, tables/columns/migrations/API routes/permissions/frontend parts
- Questions answered: 1 (question 2)

## Reflection

- What worked and why: walking the central registries and the layer map first forced the owner choice. `accounts` looked natural for per-person rows, but its layer cannot reach `mediafiles` or `mediaservers`; `requests` can and already has the TMDB-keyed follows precedent. Reading the actual `TitleScores` guard and `RatingsStrip`/`rating.ts` files corrected earlier frontend assumptions before they hardened into phases.
- What did not work and why: the sibling feature 5 research already fixed an FK to `import_runs` and a `ratings` name that do not fit a standalone feature 7 migration. That is recorded as a contradiction and a request, not silently followed. The `user_views` Skip design also collides with the 256-byte cap, so it is kept only for the small build with the limit stated.
- What I would do differently: next time check the table-owner SQL rule before proposing a store location, because `requests/store_follows_tmdb.go` already names `titles` and `follows` in ways only the shrinking legacy allowlist permits; new store SQL must touch only tables the module owns. In the next iteration, check every cited file again for stale claims before finalizing phases.

## Recommended Next Focus

Round 3 of 5: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? Confirm the exact reader contracts for features 5, 8, 9 and 10, the feature 5 undo path with `import_id`, the feature 8 `/profile` link, and the smallest shipped slice for each of the three screens.

## SCOPE VIOLATIONS

None.
