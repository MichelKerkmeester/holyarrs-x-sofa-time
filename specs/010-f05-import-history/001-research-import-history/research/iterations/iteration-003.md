# Iteration 3: Other features needed or served, smallest useful version, and screen needs

## Focus

Third key question: which other features this one needs or serves, what the smallest useful version is, and what each concept screen needs. I also checked the strategy's next-focus question: whether the `requests` module can call features 1, 4 and 7 without import cycles, and whether a first phase can ship Simkl preview and counts over the existing personal sign-in without new tables.

## Actions Taken

1. Read the state files, strategy, registry, `shared-decisions.md`, `feature-05.md`, and the iteration 2 narrative and synthesis.
2. Checked module layer order, table ownership, and existing cross-module calls between `requests`, `mediaservers`, `mediafiles`, `metadata`, and `library`.
3. Read the existing Simkl and Trakt personal sign-in routes, token readers, watch-history pass, and Library title lookup to test whether preview counts can be read without new tables.
4. Read the Watched history, Lists and Personal ratings concepts for the integration points and cross-feature effects.
5. Mapped all seven concept screens to phases and to the feature data each screen needs.

## Findings

1. **A `requests` import service can call features 1, 4 and 7 without an import cycle, because the existing layer order puts all of them at or below `requests`.** `metadata` is layer 1, `mediafiles` 3, `library` 5, `mediaservers` 8, `shows`/`movies` 9, and `requests` 10, and a module imports only lower layers. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:10-29] Feature 1's `user_plays` and routes belong in `mediaservers`, [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:102] and feature 4's `user_lists` and routes belong in `requests`. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:105] Feature 7's owner module is not fixed in the research packets; its `/api/v1/my/ratings` routes and the `requests/store_follows_tmdb.go` pattern point to `requests`, and if it is placed lower it is still below `requests`. [INFERENCE: routes at `feature-07.md:42` and store pattern at `feature-07.md:78` match the `requests` module] `requests` already imports `mediaservers` [SOURCE: fork/holyarrs/app/backend/internal/requests/both_copies.go:9] and calls `mediaservers.OwnedOn`. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:420] So the import service can call exported owner functions directly or use same-package functions; no upward import is needed.

2. **The reverse direction is forbidden: feature 1 in `mediaservers` (layer 8) cannot import `requests` (layer 10) to read `import_runs`.** The rule is that a module imports only a lower layer, and the documented fix for a same-or-higher import is to pass plain data down or add a small interface wired in `wiring.go`. [SOURCE: fork/holyarrs/docs/dev/modules.md:47] [SOURCE: fork/holyarrs/docs/dev/modules.md:80-81] Shared decisions say `import_runs` is read by features 1, 4 and 7 for undo. [SOURCE: specs/context/decisions/shared-decisions.md:23] Feature 4 (and feature 7 if owned by `requests`) can read the table directly as same-module SQL, but feature 1 cannot. The boundary must be either (a) feature 5 passes `import_id` and source as plain arguments to feature 1's exported insert/delete functions, or (b) wiring injects a callback into `mediaservers` for any provenance read, or (c) feature 1 interprets the `import_id` integer without joining `import_runs`. [INFERENCE: from `modules.md:47,80-81` and `allow.go:23,28`]

3. **A first phase can ship read-only Simkl/Trakt preview and status over the existing personal sign-in with no new table and no fork migration.** The personal routes already exist (`GET`/`PUT`/`POST /api/v1/my/simkl`, `/check`, `DELETE`) [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:20-27] and `PUT /api/v1/my/simkl` turns on the history switch through `SimklAuth.SetOn`. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go:90-103] The token reader is exported for use by any lower or same module (`SimklAuth.Read`, `TraktAuth.Read`), [SOURCE: fork/holyarrs/app/backend/internal/metadata/simkl_auth.go:376] [SOURCE: fork/holyarrs/app/backend/internal/metadata/trakt_auth.go:585] Library matching already has an exported helper (`mediafiles.TitlesBySourceID`), [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go:556] and the watch-history switch state is exported (`mediaservers.WatchHistoryOn`). [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:26] All called packages are at layer 8 or lower plus same-package `requests`, so a new preview route in `requests` has no cycle. It still needs the route permission, scope, part owner, OpenAPI and route-table updates and screen registration from iteration 2, but those are existing mechanisms, not new tables.

4. **Preview counts must come from live Simkl/Trakt reads, not from the existing `simkl_watch_state`/`trakt_watch_state` tables.** The current history pass keeps only titles found in the Library: Simkl only adds a movie when its Library title id is non-zero [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:96-98] and uses `/sync/all-items/{shows,anime}?extended=full&episode_watched_at=yes` only for Library shows; [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:102] Trakt skips shows with no Library title id. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:126-128] `ReadWatchHistory` returns early while the owner switch is off. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:83-85] For preview, the same exported auth reader can call paths already present in the code: Simkl completed movies and shows, [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:89] Simkl status lists such as `plantowatch` through `/sync/all-items/{kind}/{status}?extended=ids_only`, [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_simkl.go:174] Trakt watched movies/shows, [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/trakt_watch.go:101-103] and Trakt watchlists. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go:624-627] No 1.4.22 code reads Simkl ratings, Trakt ratings or Simkl custom lists; those counts need new API work or can wait.

5. **The smallest useful version is a Simkl-first guided page plus a read-only count, and it cannot claim any saved history outside the Library yet.** The concept defines it as Simkl sign-in, the history switch and a count of matched Library titles, without watchlist, ratings or lists. [SOURCE: specs/context/holyarrs/concept/feature-05.md:65] It can reuse the existing device sign-in routes [SOURCE: specs/context/holyarrs/concept/feature-05.md:68] and count matched Library titles from live reads and `TitlesBySourceID`. It cannot save titles outside the Library until feature 1's `user_plays` exists, [SOURCE: specs/context/holyarrs/concept/feature-05.md:72] cannot feed feature 4's list watched counts until `user_plays` exists, [SOURCE: specs/context/holyarrs/concept/feature-04.md:100] cannot import ratings until feature 7's `ratings` exists, and has no undo ledger. It must say when watch history is off instead of looking broken [SOURCE: specs/context/holyarrs/concept/feature-05.md:85] and must hide itself for Kids, restricted accounts and plugins through the existing `mayUseTrakt` gate. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:34-41]

6. **Feature 5 serves features 1, 4 and 7 through the `import_runs` ledger and through the rows it writes into their tables.** Shared decisions assign `import_runs` to feature 5 with features 1, 4 and 7 as readers for undo, [SOURCE: specs/context/decisions/shared-decisions.md:23] and assign `user_plays` to feature 1 with readers 2, 3, 4, 5, 8, 9 and 10. [SOURCE: specs/context/decisions/shared-decisions.md:21] Feature 1 wants the source of each mark in `WatchedBy` ("own mark, Plex, Trakt, Simkl"), [SOURCE: specs/context/holyarrs/concept/feature-01.md:46] feature 4 computes list watched state from own plays plus synced history, [SOURCE: specs/context/holyarrs/concept/feature-04.md:100] and feature 7 exposes a rating history. [SOURCE: specs/context/holyarrs/concept/feature-07.md:42] So those owning modules must expose insert, delete-by-import and source/provenance functions; feature 5 calls them and never writes their tables in SQL.

7. **Cross-feature rule to decide: imported plays may immediately remove imported Watchlist items under feature 4's Watchlist rule.** Feature 5 copies `plantowatch` titles into the person's Watchlist. [SOURCE: specs/context/holyarrs/concept/feature-05.md:76] Feature 4 says a movie leaves the Watchlist when it is watched and a show when its last aired episode is watched. [SOURCE: specs/context/holyarrs/concept/feature-04.md:110] If the same import writes both plays and watchlist items, titles the person already finished would vanish as soon as the run ends. The run needs a rule: either skip already-watched titles from the Watchlist part, import Watchlist before plays and make auto-removal skip imported provenance, or record the conflict in the done screen. Recorded as an open choice, not asked.

8. **Three owner answers are needed before the import job can write, plus migration ordering.** (a) Feature 1 must answer how a Library show without a TMDB id is keyed, because `user_plays` is keyed by kind and TMDB id and the shared rule defers such shows to feature 1; [SOURCE: specs/context/decisions/shared-decisions.md:32] [SOURCE: specs/context/holyarrs/concept/feature-01.md:69] import matching by TMDB id depends on that answer. (b) Feature 4 must add the requested `import_id` columns on `user_lists` and `user_list_items` and provide the normal add/search or Request path for "Download what is missing". [SOURCE: specs/context/decisions/shared-decisions.md:28] [SOURCE: specs/context/holyarrs/concept/feature-04.md:112] (c) Feature 7 must provide `import_id` on `ratings` and state how source scores map to its 1..10 score. [SOURCE: specs/context/holyarrs/concept/feature-07.md:40] Migration order also matters: feature 5's `import_runs` table and the `import_id` columns on features 1, 4 and 7 must either be created in the right fork-series order or use a plain nullable integer without a cross-feature foreign key, because each feature's migration file cannot reference a table a later fork migration has not created yet. [INFERENCE: fork series is shared by all features per `shared-decisions.md:14`]

9. **All seven concept screens mapped to phases and feature needs.** Seven desktop/phone pairs exist and none exists in 1.4.22. [SOURCE: specs/context/holyarrs/concept/feature-05.md:4-51]

   | Screen (concept lines) | Phase | What it needs |
   |---|---|---|
   | Choose Sofa Time, Simkl or Trakt (`feature-05.md:4-9`) | Phase 1 shell; file option shown only after Phase 5 | Existing Simkl/Trakt sign-in status routes, `mayUseTrakt`, `WatchHistoryOn`; no feature 1/4/7 |
   | Sign in to Simkl (`feature-05.md:11-16`) | Phase 1 | Existing `POST /api/v1/my/simkl` and `/check`; owner client id saved; no feature tables |
   | Or choose a Sofa Time file (`feature-05.md:18-23`) | Phase 5, blocked | Needs a real Sofa Time export sample to define the parser [SOURCE: specs/context/holyarrs/concept/feature-05.md:95]; after parsing feeds the shared preview; no feature 1/4/7 until confirm |
   | Check what was found (`feature-05.md:25-30`) | Phase 1 read-only counts; Phase 4 switches once feature tables exist | Live Simkl/Trakt reads plus `TitlesBySourceID` for Library matches; switches for plays need feature 1, Watchlist/lists need feature 4, ratings need feature 7 |
   | The import runs (`feature-05.md:32-37`) | Phase 3 | `import_runs`/`import_run_parts` job and progress endpoints; owner insert functions from features 1, 4 and 7; not in Phase 1 |
   | Your history is in (`feature-05.md:39-44`) | Phase 3 backend, Phase 4 UI | Per-part counts and Undo through owner delete-by-import functions; optional Download missing reuses feature 4's add/search or Request path [SOURCE: specs/context/holyarrs/concept/feature-04.md:112] |
   | Choose matches (`feature-05.md:46-51`) | Phase 6 | `import_matches` rows and TMDB search; writes to features 1/4/7 only after a TMDB id is resolved because those tables are keyed by TMDB id [SOURCE: specs/context/holyarrs/concept/feature-01.md:40] |

## Ruled Out

- Deriving Phase 1 preview counts entirely from the stored `simkl_watch_state` and `trakt_watch_state` tables. Those rows hold only Library-matched titles and are emptied when watch history is turned off, so they cannot show unmatched counts or work before the switch is on. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/simkl_watch.go:96-102] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watch_history.go:83-85]
- Letting feature 1's `mediaservers` code import `requests` directly to read `import_runs`. That is an upward import from layer 8 to layer 10 and breaks the module boundary; use an exported owner API plus an optional wired callback instead. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:23-28] [SOURCE: fork/holyarrs/docs/dev/modules.md:47]
- Treating the Phase 1 preview endpoint as enough to save imported plays. It has no table for imported rows and no feature 1 `user_plays` target, so it can only count and turn on the existing matched-only history switch. [SOURCE: specs/context/holyarrs/concept/feature-05.md:65] [SOURCE: specs/context/holyarrs/concept/feature-05.md:72]

## Dead Ends

- No existing code reads Simkl ratings, Trakt ratings or Simkl custom lists, so those preview rows cannot reuse a local function; they need new API calls or stay out of the smallest version. [SOURCE: fork/holyarrs/app/backend/internal/requests/outside_lists_simkl.go:14-20]
- No existing route or table can serve as the import ledger or per-person plays store; this repeats iterations 1 and 2 and was not re-derived.

## Edge Cases

- Ambiguous input: `feature-05.md` uses "for example" route names; the preview route name and phases follow the iteration 2 proposal. The smallest useful version's "count of matched Library titles" does not say whether counts are fetched live or from stored state; I chose live reads because stored state omits unmatched titles and is empty when watch history is off.
- Contradictory evidence: none new. The `ratings` versus `user_ratings` conflict from iteration 2 remains recorded; I use feature 7's `ratings`.
- Missing dependencies: the Sofa Time export format is still unknown and blocks the file screen and reader phase; the fork migration series still comes from feature 1's first phase; feature 1's answer for shows without TMDB id is still missing. [SOURCE: specs/context/holyarrs/concept/feature-05.md:95]
- Partial success: none. The service boundary, smallest version and all seven screens are answered.

## Sources Consulted

- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-05.md`, `feature-01.md`, `feature-04.md`, `feature-07.md`, `feature-02.md`
- `specs/008-f05-import-history/001-research-import-history/research/iterations/iteration-002.md`, `research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`
- `fork/holyarrs/docs/dev/modules.md`, `architecture.md`, `AGENTS.md`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`
- `fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go`, `routes_my_trakt.go`, `outside_lists_simkl.go`, `outside_lists_sync.go`, `both_copies.go`
- `fork/holyarrs/app/backend/internal/metadata/simkl_auth.go`, `trakt_auth.go`
- `fork/holyarrs/app/backend/internal/mediaservers/service.go`, `simkl_watch.go`, `trakt_watch.go`, `watch_history.go`, `watched_mine.go`, `store_watch.go`, `routes.go`
- `fork/holyarrs/app/backend/internal/mediafiles/store_catalog_reads.go`
- `fork/holyarrs/app/backend/internal/library/*` (imports via `outside_lists_sync.go` only)
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql`, `0151_trakt.sql`

## Assessment

- New information ratio: 0.83
- Questions addressed: third key question.
- Questions answered: third key question.

## Reflection

- What worked and why: reading the module layer map and the actual Simkl/Trakt auth and watch-history functions turned "can this work without new tables" from a guess into a checked answer; the existing preview paths and matching helper already live at lower layers, so the smallest version is feasible. Checking the write direction exposed the one real boundary problem: feature 1 cannot read `import_runs` upward from `mediaservers`.
- What did not work and why: no existing code covers Simkl ratings or custom lists, so their preview counts cannot be verified from 1.4.22 source and must stay out of the smallest version or be checked against the external APIs later.
- What I would do differently: in the next iteration, trace each breakage case (Kid, watch history off, deleted person/title, episode order, large libraries, newer release) against these exact boundary and screen plans, and turn the draft build phases into ordered phases with acceptance checks.

## Recommended Next Focus

Move to the fourth key question: test the proposed design against breakage cases, using the concrete boundary facts from this iteration (feature 1 in `mediaservers` cannot import `requests`, preview reads live SIMKL/Trakt data while `WatchHistoryOn` is off, and the Watchlist auto-remove rule). Check Kid accounts, permissions, watch-history off, deleted people and titles, episode order, large libraries, and the files that would conflict on a move to a newer HolyArrs release.

## Questions Answered

- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Questions Remaining

- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## SCOPE VIOLATIONS

None.
