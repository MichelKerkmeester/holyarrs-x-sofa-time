# Iteration 1: 1.4.22 title-page baseline and concept-note recheck

## Focus
What exists today for "Mark watched, lists and Download on every title page" in the HolyArrs 1.4.22 code, and which claims and files of `specs/context/holyarrs/concept/feature-02.md` (written against 1.4.12) are still right, changed or gone.

Selected interpretation: inspect the title page for movies and shows, the existing watched routes and storage, season/episode actions, and every one of the 21 existing-code files named by the concept. The lists and heart tables are treated as external dependencies only, per `specs/context/decisions/shared-decisions.md:20-25`.

## Actions Taken
- Read `fork/holyarrs/AGENTS.md`, `fork/holyarrs/docs/dev/architecture.md`, `fork/holyarrs/docs/dev/modules.md`, `fork/holyarrs/docs/dev/testing.md`, `specs/context/decisions/shared-decisions.md`, and `specs/context/holyarrs/concept/feature-02.md`.
- Checked all 21 concept-named existing files exist at the named paths in 1.4.22 (all present; line counts captured).
- Opened targeted ranges of TitlePage, ActionButton, TitleInfoMenu, title-owned state, FollowButton, SeasonFolds, EpisodeList, mediaservers watched routes/store/API, shows season/search routes, sources title search, title-status, title-defaults, AddMovieDialog, offer-undo, file-save route, and migrations 0112, 0191, 0220.
- Reused groundwork rules from the prior code-skill and design-system research lineages instead of re-deriving them; verified the rules against the cited 1.4.22 files.
- Verified all 26 concept screenshots (`t-*.jpg`) exist under `specs/context/holyarrs/concept/shots/`.

## Findings
1. **Title page still exists and still leads with a file-state action, but its hero row is richer than the 1.4.12 note.** `TitlePage.svelte` is present (794 lines). For an owned title it renders one round state `ActionButton` whose label comes from `ownState` and whose caption becomes `Get missing` when the show has aired missing episodes; the same action runs a search or opens the Library tab. The hero also renders `WatchLinks`, held-better, More, optional 4K/request, allow-again and the Follow bell. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:565-591]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:100-140]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:24-35]`

2. **The "unlabelled plus" claim is partly right, and applies to shows too.** An unowned movie or show gets a round `ActionButton` with `icon="plus"`; `ActionButton` renders `caption` only as a hover tip when round (`round = !primary && !pill`), not as visible text. Its accessible name is `Add to the Library: <name>` via `aria-label` when caption differs from label. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:578-583]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:26-35]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:44-49]`

3. **Check releases is still inside More for titles not owned, but its wording moved for owned titles.** For an unowned movie or show with `manage_library`, `checkItem` adds "Check releases" to the More menu; the movie opens `CheckReleasesSheet` and the show opens the add-show sheet in choose mode. For an owned title, More offers Search now and Choose a release (not the same "Check releases" wording), from `title-owned.svelte.ts`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:300-310]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:727]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:151-168]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:214-216]`

4. **Watched marks still appear only on Library cards, not on the title page.** `watchedNow` is consumed by `LibraryList` and `my-stuff`; `TitlePage.svelte` does not import or render it. The title page has no Mark watched, lists or favourite controls in the 1.4.22 hero action snippet. `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:5-17]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/LibraryList.svelte:378]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/LibraryList.svelte:447]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/my-stuff.svelte.ts:38]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:565-591]`

5. **`GET /api/v1/my/watched` returns counts only and is signed-in scoped; watch history off or no linked account yields an empty index.** The response is `{enabled, linked, movies, shows: {titleId: {season: count}}}`. The backend actually reads episode rows and collapses them into per-season counts in `WatchedBy`. Owner-only Kodi and local marks are added only for the owner; other people get their linked media-server/Trakt/Simkl marks. The frontend returns an empty index unless `enabled && linked`. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:12-25]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-87]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:66-68]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:1-23]`

6. **The per-episode watched change is feasible without a new table because existing watch tables already store season and episode, but the API hides them.** `watch_state`, `trakt_watch_state`, and `simkl_watch_state` store `season` and `episode`; `eachWatchedBy`, `eachTraktWatchedBy`, and `eachSimklWatchedBy` pass episode numbers to a callback. The response type keeps only counts. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:1-18]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:161-163]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:321-333]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_trakt_watch.go:114-119]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_simkl_watch.go:109-121]`

7. **`PUT /api/v1/titles/{id}/watched` is owner-only, one movie or one episode per call, and writes a shared owner mark, not a per-person mark.** It accepts `watched`, optional `season`/`episode`, and optional RFC 3339 `last_played` (future rejected); it rejects season/show batch writes. It upserts `watched_local` keyed by `(title_id, season, episode)`, with `updated_by` JSON and a single `last_watched_at`; a re-mark overwrites the row, so rewatch counts are not modeled. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:17-58]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:13-42]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-13]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128]`

8. **Read watch history is a real owner switch; turning it off deletes read history rows.** `WatchHistoryOn` reads the `links.watch_history` setting; off deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` rows in the same write. `GET/PUT /api/v1/settings/watch-history` are owner-only. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-27]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:30-51]` `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:9-43]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:124-128]`

9. **Season download and season keep already have the needed backend routes, but no single multi-season download endpoint.** `PUT /titles/{id}/seasons/{number}` changes `keep_up_to_date`; `POST /titles/{id}/search` accepts `season` and `item_id` for shows and queues `search_season` or `search_slot` jobs. Both routes need `manage_library`. `GET /titles/{id}/seasons` already returns `SeasonSummary` facts (`keep_up_to_date`, `episodes`, `aired`, `in_library`, `file_missing`, `missing`, `not_out_yet`, `downloading`, `failed`). A "Download seasons 4 to 6" button must therefore loop over seasons in the client or add a small server helper; the current route set does not do one multi-season call. `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes.go:124-162]` `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes.go:191-234]` `[SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:15-27]` `[SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:68-91]` `[SOURCE: fork/holyarrs/app/backend/internal/shows/routes_search.go:37-145]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:386]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442]` `[SOURCE: fork/holyarrs/app/backend/internal/shows/show_info.go:122-148]`

10. **The title page show shelf is metadata-only today; `EpisodeList`'s row slots exist but are used by show/library screens, not the title page.** `TitlePage` passes metadata seasons to `SeasonFolds`, which shows season pills and a shelf of episode cards with stills/names/overviews; it has no server facts, dots menu or tick. `EpisodeList` supports `status`, `action`, and `after` snippets and is used by `ShowPage`/`ShowSeasons`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:666]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:37-130]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:1-58]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/ShowSeasons.svelte:4]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte:583-603]`

11. **The movie add box, gates, presets and status words named by the concept exist, but the title page still shows "Add to the Library", not Download or Download when released.** `AddMovieDialog` already uses saved defaults, gate choices, keep, search-on-add and folder/rules choice. Gates are `announced`, `in_cinemas`, `released`; presets are `Standard`, `Lite`, `Best`, `4K`; status words include "Coming soon", "Requested", and "Requested · looking for a copy". `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:8]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:20]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:100-113]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:199-200]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/title-defaults.ts:43-47]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go:162]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go:199]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go:220]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go:235]` `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go:372]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/title-status.ts:20-44]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/ui.json:222-230]`

12. **Reusable pieces named by the concept exist, with three mismatches.** `TitleTrailers`, `TitleScores`, `PersonCircle`, `Sheet`, `CheckReleasesSheet`, `FollowButton`, and the file-save route exist. But `FollowButton` renders a round icon-only `ActionButton` with no caption/pill (`FollowButton.svelte:39`), `offer-undo.ts` is specifically the Requests page Undo toast with timer cleanup rather than a generic title action undo, and the save-file route is permission-gated by `save_files` and explicitly refused for Kids. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleTrailers.svelte:1-10]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte:1-10]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/PersonCircle.svelte:1-10]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte:1-20]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CheckReleasesSheet.svelte:1-20]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/FollowButton.svelte:1-46]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/offer-undo.ts:1-29]` `[SOURCE: fork/holyarrs/app/backend/internal/library/routes_file_save.go:26-34]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:96]` `[SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:83-84]`

13. **The lists and favourite buttons have no personal tables in 1.4.22; the only favourites table is Jellyfin/Emby sync state.** `media_favourites` and `media_favourite_people` store server favourite sync by `user_id`, `server_id`, `title_id`, `ask_id`, `account_id`, `item_id`; they are not a personal favourites feature and must not be used as one. Per `shared-decisions.md`, feature 1 defines fork migration series and own/hidden plays, feature 4 defines watchlist/lists/list items/sharing, feature 8 defines favourites and profile settings. Feature 2 must request these, not define them. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:1-24]` `[SOURCE: fork/holyarrs/app/backend/internal/requests/store_favourites.go:1-40]` `[SOURCE: specs/context/decisions/shared-decisions.md:5-25]`

14. **Kid and member rules already exist as route gates, but feature 2's new buttons and routes must respect them.** A Kid account may hold only ask-type permissions, and `save_files` is always refused for a Kid even if stored; manager routes (`PUT seasons`, `POST search`, `GET pick-rules`, release check) all need `manage_library`. A route missing from `RoutePerms` is owner-only; every route also needs a scope, a part owner, and a Kid rule. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:91-118]` `[SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:83-84]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:386]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:756-800]` `[SOURCE: specs/context/decisions/shared-decisions.md:34-37]`

## Questions Answered
- What exists today for 'Mark watched, lists and Download on every title page' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?

## Questions Remaining
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys? (partly framed here; exact schema and requests remain)
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? (dependencies and screen list framed; per-screen acceptance still open)
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks? (recheck started here; ordered phases need validation)

## Ruled Out
- Reusing `media_favourites` as the personal favourite table: it is Jellyfin/Emby sync provenance keyed by server/account/item, not a personal favourite feature. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:1-24]`
- Reusing `plex_watchlist_*` or Wetrakr tables as personal lists: they are external watchlist sync bookkeeping, not user-created lists. `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0088_plex_watchlist.sql:1-38]` `[SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0217_wetrakr.sql:1-25]`
- Assuming `PUT /titles/{id}/watched` can mark a season or show in one call: handler accepts only one movie or one episode. `[SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:47-57]`
- Assuming `follow` on the title page is a labelled button: `FollowButton` uses a round icon-only `ActionButton`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/FollowButton.svelte:1-46]`

## Dead Ends
- None yet. Queue rate limiting for many simultaneous season searches was not verified in this iteration; leave as open check for a later iteration. `[SOURCE: specs/context/holyarrs/concept/feature-02.md:151]`

## Edge Cases
- Ambiguous input: none for this iteration's focus; the concept's 1.4.12 statements were checked against 1.4.22 and classified right/partly right/changed.
- Contradictory evidence: none blocking. Concept claim "the title page has no watched button, no personal list and no favourite" remains right; concept claim "one state button ... unlabelled plus ... Check releases inside More" is partly right because the hero also has Follow/4K/allow-again and owned More uses "Choose a release".
- Missing dependencies: none required for this iteration. Feature 1 own plays, feature 4 lists, feature 8 favourites are not present and are recorded as named dependencies, not defined here.
- Partial success: none; all 21 concept-named existing files were present at the named paths, and all 26 screenshots exist. One unverified point is queue rate limiting for bulk season searches.

## Sources Consulted
- `fork/holyarrs/AGENTS.md:1-55`
- `fork/holyarrs/docs/dev/architecture.md:1-131`
- `fork/holyarrs/docs/dev/modules.md:1-140`
- `fork/holyarrs/docs/dev/testing.md`
- `specs/context/decisions/shared-decisions.md:1-37`
- `specs/context/holyarrs/concept/feature-02.md:1-204`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:100-160,250-380,520-620,666,727`
- `fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:1-230,337-338`
- `fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:1-55`
- `fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:1-138`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:1-95`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go:50-70`
- `fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:1-60`
- `fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:1-190`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:1-90`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:15-51,321-333`
- `fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:1-43`
- `fork/holyarrs/app/backend/internal/shows/routes.go:120-240`
- `fork/holyarrs/app/backend/internal/shows/routes_search.go:37-145`
- `fork/holyarrs/app/backend/internal/shows/show_info.go:122-148`
- `fork/holyarrs/app/backend/internal/sources/routes_search_title.go:1-191`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:96,112,124-128,386,442,452-454,495`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:1-90`
- `fork/holyarrs/app/frontend/playwright.config.ts:1-120`

## Assessment
- New information ratio: 1.0 (14 fully new findings, 0 partially new, 0 redundant; first iteration, no prior packet state)
- Questions addressed: Q1 (1.4.22 baseline and concept-note recheck)
- Questions answered: Q1

## Reflection
- What worked and why: Opening the exact 21 named files plus the central permission/part tables quickly separated still-true claims from stale ones; reading `watched_mine.go` and the migration schemas proved episode data is stored but collapsed at the API.
- What did not work and why: A shell grep for screenshot paths mis-parsed the bracket spans; a direct count showed all 26 `t-*.jpg` files exist. No code was changed or built, per research scope.
- What I would do differently: Next iteration should inspect the actual Playwright title-page specs and queue job details (rate limiting, delete route behaviour) before locking build phases.

## Recommended Next Focus
Move to Q2/Q3/Q5: verify the exact missing API surface and data requests to features 1, 4 and 8; inspect the delete-title path and job queue limits; then finalize the ordered build phases and per-screen acceptance map.
