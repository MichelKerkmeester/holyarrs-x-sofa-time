# Iteration 1: What exists today for 'Up next' in 1.4.22 and which concept claims still hold

## Focus
Round 1 of 5. Re-check every file and claim in `specs/context/holyarrs/concept/feature-03.md` against the HolyArrs 1.4.22 source in `fork/holyarrs`, and record what already exists for Up next. Selected interpretation: "exists today" means routes, functions, tables, migrations, and frontend pieces named by the concept file plus any other next-episode or watch-history code found by ripgrep. Interpretation deferred to later rounds: exact table/API design and build phases.

## Actions Taken
1. Read state files (`deep-research-config.json`, last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, `findings-registry.json`) and `specs/context/decisions/shared-decisions.md`.
2. Read `fork/holyarrs/AGENTS.md`, `docs/dev/architecture.md` (part), `docs/dev/modules.md`.
3. Opened all 9 files named in `feature-03.md` ("Existing code to reuse"), plus `feature-01.md`, migrations `0112`, `0151`, `0195`, `0220`, `0002_domain.sql` (tables), route registration, permission/scope/part tables, nav, and calendar handler.
4. Searched the code tree with `rg -n -i "next[_ ]episode|upnext|up_next|up-next"` and scanned prior research files `specs/001-holyarrs-code-skill/.../lineages/backend/research.md`, `.../frontend/research.md`, and `specs/002-holyarrs-design-system/.../lineages/holyarrs-inventory/research.md` for existing groundwork rules.
5. Confirmed migration maximum and absence of `migrations/fork/`.

## Findings
1. No Up next feature exists in 1.4.22. No `/api/v1/my/up-next` route, no Watch route directory (`app/frontend/src/routes/` has `calendar`, `library`, etc., but no `watch`), and no nav entry. The only personal watch endpoint is `GET /api/v1/my/watched`, which returns `MyWatched{enabled, linked, movies, shows map[showID]map[season]count}` with no episode numbers, dates, or next episode. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15-25]
2. The concept claim that `GET /api/v1/my/watched` returns counts only is correct. Ripgrep also finds `NextEpisode` in metadata details (a show's next episode to air from TMDB, `fork/holyarrs/app/backend/internal/metadata/details.go:86-87,120,222`) and next-air-date text in posters; none computes the next unwatched episode for a person. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:22-24] [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:86-87]
3. `watch_state` matches the concept: primary key `(media_server_id, account_key, title_id, season, episode)`, with `kind`, `plays`, `last_watched_at`, `read_at`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6-18] `trakt_watch_state` matches "same shape per person": primary key `(user_id, title_id, season, episode)`, with `plays` and `last_watched_at`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-19] `simkl_watch_state` is per person but has no `plays` column: `(user_id, title_id, season, episode, last_watched_at, read_at)`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-32]
4. A fourth watch table exists that the concept's reuse list omits: `watched_local` (one owner mark per movie/episode with `watched`, `last_watched_at`, `pushed_at`), written by `PUT /api/v1/titles/{id}/watched`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3-13] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:17-59]
5. Watch-history switch claim is correct: key `links/watch_history` is "on" when history is on. Turning it off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` in one transaction and clears read/mark settings. It does not delete `watched_local`, but `WatchedBy` returns early with empty lists when the switch is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-28] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-72] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-34]
6. `WatchedBy` joins the person's linked server accounts (`accountsOf`), Trakt, Simkl; the owner additionally gets Kodi plays and all `watched_local` marks. `Linked` is true only when at least one account, Trakt row, Simkl row, Kodi play, or owner mark exists. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:35-86]
7. `RecentShows` exists as claimed and takes `(ctx, q, userID, since)`; it reads `last_watched_at` from Trakt, Simkl and linked server accounts, counts a NULL `last_watched_at` as recent, and explicitly leaves out the owner's Kodi and local marks. It is used only by the personal Calendar view. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:340-373] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:101-102]
8. `PUT /api/v1/titles/{id}/watched` is owner only and admin scope, as the concept says. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:66] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:73] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:891] `GET /api/v1/my/watched` is signed-in, read scope, part `media`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:243] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525]
9. `POST /api/v1/titles/{id}/search` needs Manage library and write scope, as claimed; the concept's `searchBody` helper is real and sends `{ item_id }` for a single episode. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:749] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:300-302]
10. Slot state and per-season counts exist in `app/backend/internal/library/calendar.go` (concept path correct): `CalendarEntry.State` is the main Version's Slot state, `calendarState` treats a missing File as `wanted`, and `addSeasonCounts` fills `SeasonTotal`, `SeasonHave`, `SeasonLast`. Episodes are returned in the show's chosen order by swapping to `Numbers.AltSeason/AltEpisode` when the title has an `EpisodeGroupID`. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:42-49] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:148-150] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:482-486] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:594-647]
11. Episode-order gap: all three watch-history tables store raw `season` and `episode` with no order or alt-number columns, while `items.numbers` is read as `Season`/`Episode` or swapped to `AltSeason`/`AltEpisode` for episode-group shows. Any next-episode lookup that compares watched `(season, episode)` to item numbers must decide how to reconcile these; the concept's "Not checked how watch history maps those" is still a real open risk. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:12-13] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:27-28] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:484-485]
12. Kid filtering claim is correct and reusable: `discover/calendar.go` applies `h.KidMax(r)` and `h.AllowedTitleIDs(ctx, max, ids)` to filter calendar entries by title id. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:113-129]
13. Frontend store claim is correct: `lib/mediafiles/watched.svelte.ts` holds `watchedNow` and refreshes from `GET /my/watched`; `lib/mediafiles/watched.ts` holds `MyWatched`, `watchedIndex`, `titleWatched`, and `seasonWatched`. [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:8-20] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:4-52] The "Your stuff" sidebar group exists as section id `yours` (`frame.nav.yours`) and currently holds non-manager Downloads, Calendar, and Requests; no Watch item. [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-105]
14. Shared-decisions dependency is real and unbuilt in 1.4.22: the last main migration is `0291_iptorrents_cookie_site.sql`, and `app/backend/internal/core/database/migrations/` contains only `main` and `events`, no `fork` series yet. Feature 1's first phase creates `migrations/fork/`; feature 1 also defines the own-plays and hidden-plays tables feature 3 must read for per-person ticks. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1] (directory listing; no `migrations/fork`) [SOURCE: specs/context/decisions/shared-decisions.md:14-22]
15. Concept claim "history is used only for Watched marks, clean-up and the personal calendar view" is confirmed in the code opened here: Library Watched marks read `WatchedBy`; personal Calendar reads `RecentShows`; clean-up route `GET /api/v1/library/watched-cleanup` is registered and handled in `watched_cleanup.go` (handler body not opened this round). [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/movie_grid_facts.go:388-397] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:101-102] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:69] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:221-223]

## Concept screen checklist (feature-03.md, 4 sections, 8 images)
- "Watch as posters" — `screen shots/watch-d.jpg`, `watch-p2.jpg`
- "Watch as a list" — `screen shots/watch-list-d.jpg`, `watch-p1.jpg`
- "Tick Severance S2 E3" — `screen shots/watch-after-d.jpg`, `watch-after-p.jpg`
- "Open all of Up next" — `screen shots/upnext-d.jpg`, `watch-p3.jpg`

All 8 files exist under `specs/context/holyarrs/concept/shots/`. Phase mapping is not settled this round; draft mapping is recorded in `research/research.md` and will be finalised after the table/API round.

## Ruled Out
- Looking for an existing Up next endpoint or page under another name: ripgrep over backend and frontend found only unrelated "next episode" strings (metadata next-air details, download pack wording, poster next-air caption) and no personal next-unwatched logic. [SOURCE: fork/holyarrs/app/backend/internal/metadata/details.go:86-87] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/poster.ts:102]

## Dead Ends
- None definitive yet.

## Edge Cases
- Ambiguous input: none; focus was explicit.
- Contradictory evidence: none found. One concept omission: the reuse list omits `watched_local` and the Simkl table's missing `plays` column; recorded as findings 3 and 4.
- Missing dependencies: `migrations/fork/` and feature 1's own-plays/hidden-plays tables do not exist in 1.4.22; fallback is to cite shared-decisions for their planned shape and note dependency.
- Partial success: two concept claims were not re-verified this round (Trakt/Simkl sign-in lives under My account and is not offered to Kid accounts; exact count of upstream migrations between 1.4.12 and 1.4.22). Recorded as remaining questions; status is `complete` because the round's main question was answered with cited evidence.

## Sources Consulted
- specs/context/holyarrs/concept/feature-03.md
- specs/context/holyarrs/concept/feature-01.md
- specs/context/decisions/shared-decisions.md
- fork/holyarrs/AGENTS.md
- fork/holyarrs/docs/dev/architecture.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go
- fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql
- fork/holyarrs/app/backend/internal/library/calendar.go
- fork/holyarrs/app/backend/internal/discover/calendar.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt
- fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts
- fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts
- fork/holyarrs/app/frontend/src/lib/discover/calendar.ts
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md
- specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md

## Assessment
- New information ratio: 0.65 (4 fully new: no Up next feature anywhere; watch tables store raw numbering with no order mapping; `watched_local` omitted from reuse list; `migrations/fork` and feature 1 tables not yet built. 5 partially new: verified paths/lines and nuances for the other reuse files. 1 redundant restatement.)
- Questions addressed: What exists today for 'Up next' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?
- Questions answered: none fully ticked; the focus question is answered for 7 of 9 reused files and most claims, with two claims left to re-verify (see Questions Remaining).

## Reflection
- What worked and why: opening the nine named files directly and grepping the route/permission tables gave exact line anchors for every claim; the shared-decisions file immediately exposed the unbuilt fork migration dependency.
- What did not work and why: not a failure, but the first pass focused on the named files and left two prose claims (Trakt/Simkl account placement and Kid restriction) unchecked.
- What I would do differently: in the next round, settle the missing table/API design and join logic (including episode order and NULL `last_watched_at`) before drafting final build phases.

## Questions Remaining
- (new, from this round) How should a next-episode lookup reconcile raw `watch_state`/`trakt_watch_state`/`simkl_watch_state` season/episode numbers with `items.numbers` and `AltSeason`/`AltEpisode` for shows using a non-aired episode order, and how are specials (season 0) treated?
- (new, from this round) Where are Trakt/Simkl sign-in routes restricted from Kid accounts, and which routes write them (concept claim not yet re-verified)?
- (new, from this round) What is the exact `watched_cleanup.go` use of watch history, and does it change with feature 1's own plays?
- (strategy) Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- (strategy) Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- (strategy) What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- (strategy) Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus
Round 2: Identify exact missing pieces with names, types and keys: the new read-only `GET /api/v1/my/up-next` route (permission, scope, part owner, Kid filter), its response fields, the watch-source union over `watch_state`/`trakt_watch_state`/`simkl_watch_state` plus feature 1's own plays/hidden plays and `watched_local` for the owner, the next aired episode selection over `items` and `slots`, the split-days setting key and its owner module, and the new frontend Watch route, `UpNextRow`/`PosterCell` parts and nav entry.
