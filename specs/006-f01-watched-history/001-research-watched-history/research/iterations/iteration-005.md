# Iteration 5: Citation recheck and final build phases

## Focus

Reopen the files cited by iterations 1 to 4 and check the line claims, then confirm the ordered build phases with exact files, tests and acceptance checks. This is the last of five rounds. It also confirms the four corrections from round 4 are carried into the phases.

## Actions Taken

- Read config, strategy, state log tail, `research.md` and iteration 4.
- Reopened the cited lines in the backend migrations, watched routes/stores, permission and Kid gates, delete paths, episode-order mapper, structure-check files, database open/migrate files, frontend watched stores, show episode components, settings route tree, test docs, Playwright config and repin files.
- Checked `titles.source_ids` key usage in upstream code and the settings page file convention.

## Findings

1. **All core line claims from rounds 1 to 4 hold on re-open.** Verified directly: `0220_watched_local.sql:3-12` (owner key, no user id), `0112_watch_state.sql:6-18` (no date index), `0222_plex_playback.sql:10` (playback table), `watched_mine.go:15-24,31-34` (ids and season counts, early return when off), `store_watch.go:44-52` (deletes three synced tables), `store_watched_local.go:71-77` (all-account `playedSince`), `store_change_match.go:14-23` (delete loop), `store_delete_person.go:25,69` (soft user update), `perms.go:77-79` (signed-in open to Kids), `kid.go:365-410` (KidGate title/album only), `routes.go:44-46,67` (vault guard before `/my/watched`), `delete.go:276` (soft removed state), `show_shared.go:138` (`ValidOrder`), `testing.md:23-46`, `package.json:14`, `playwright.config.ts:80-94`, `snapshot_test.go:21`, `repin.sh:42-46`, `README.md:22-23`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31-34] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:69] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:80]

2. **Two citations in `research.md` were one line off and are corrected this round.** The 5-minute future rule is at `routes_watched_local.go:34-35`, not line 23 (line 23 is the input struct declaration). The adaptive-sheet statement is the component comment at `Sheet.svelte:1`, while `Sheet.svelte:55` is only the `placement` prop type. Both are fixed in `research.md`; the underlying claims stand. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:34-35] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte:1]

3. **The owner-copy SQL pattern is already used upstream.** `titles.source_ids` is `TEXT NOT NULL DEFAULT '{}'` (`0002_domain.sql:54`), and upstream code reads `json_extract(source_ids, '$.tmdb')` in several places, for example `discover/details.go:95` and `requests/store_follows_tmdb.go:5`. Phase 1's copy can use the same pattern safely; a test for a title with no `$.tmdb` key is still needed (feature 1's `ref` fallback). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:54] [SOURCE: fork/holyarrs/app/backend/internal/discover/details.go:95] [SOURCE: fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go:5]

4. **The settings page convention supports `/settings/watched-history`.** Static pages live as `routes/settings/<name>/+page.svelte` (for example `settings/account/+page.svelte`), alongside the `[group]` catch-all. `screenOwners` maps `/settings/account` to `Core` (`table_screens.go:55`), and the phone-audit list already carries the settings pages (`phone-audit.spec.ts:18-19`). Phase 6's file list and registration points match the code. [SOURCE: fork/holyarrs/app/frontend/src/routes/settings/account/+page.svelte:1] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:55] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:18-19]

5. **`EpisodeView.byOrder` only fills `TMDBSeason`/`TMDBEpisode` when the order differs.** When `AltSeason`/`AltEpisode` match the item numbers, the TMDB fields stay empty and the display numbers are the TMDB numbers; when the alt numbers are missing the row is marked `OutsideOrder`. Phase 4's instruction to send `tmdb_season`/`tmdb_episode` "when the view remapped it" is exact. [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:103-114]

6. **The ordered phases and screen map are complete and consistent.** `research.md` ends with the `Proposed build phases` section, Phase 0 to Phase 7, each with Goal, Files, Data and API, Tests and commands, Depends on and Newer-release break. Phases 0 to 4 form the smallest useful version; Phases 5 to 7 follow. All three concept screens are assigned to Phase 6 (the date sheet part starts in Phase 5), and the title page, Watch and lists marks are assigned to features 2, 3 and 4. Nothing is left out. The four round 4 corrections appear in the phases: Kid filtering in Phases 2, 3, 4 and 6; soft title removal in Phases 1, 3 and 4; TMDB episode keys in Phases 3 and 4; missing date indexes and optional fork indexes in Phase 3. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:149-223] [SOURCE: specs/context/holyarrs/concept/feature-01.md:4-26]

## Questions Answered

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining

- None. All five key questions are answered.

## Ruled Out

- Replacing the phase plan with a new ordering: the existing Phases 0 to 7 satisfy independent build, test and commit, and match the code checks from this round.
- Changing the owner-copy SQL away from `json_extract(source_ids, '$.tmdb')`: upstream uses the same expression in several stores.

## Dead Ends

- Looking for a claim in the earlier iterations that fails materially: only two line-number citations were off and were corrected; no architectural claim failed.

## Edge Cases

- Ambiguous input: none. The focus asks for verification and the final phase list; both were resolved from opened files.
- Contradictory evidence: none new this round. The earlier feature 8 contradiction stays recorded in `research.md` with its resolution.
- Missing dependencies: none.
- Partial success: none. The cited lines were all opened. Query timing on a large database remains unmeasured, as recorded in iteration 4.

## Sources Consulted

- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go
- fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watched_when.go
- fork/holyarrs/app/backend/internal/mediaservers/watch_history.go
- fork/holyarrs/app/backend/internal/mediaservers/routes.go
- fork/holyarrs/app/backend/internal/mediaservers/watched_push.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/users.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/core/webserver/perms.go
- fork/holyarrs/app/backend/internal/core/database/store.go
- fork/holyarrs/app/backend/internal/core/database/migrate.go
- fork/holyarrs/app/backend/internal/core/database/rows.go
- fork/holyarrs/app/backend/internal/core/parts/table.go
- fork/holyarrs/app/backend/internal/core/parts/table_screens.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/internal/metadata/view.go
- fork/holyarrs/app/backend/internal/metadata/shows.go
- fork/holyarrs/app/backend/internal/library/delete.go
- fork/holyarrs/app/backend/internal/library/folders.go
- fork/holyarrs/app/backend/internal/library/show_shared.go
- fork/holyarrs/app/backend/internal/shows/routes_episodes.go
- fork/holyarrs/app/backend/internal/shows/service.go
- fork/holyarrs/app/backend/internal/discover/details.go
- fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go
- fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go
- fork/holyarrs/app/backend/tools/structurecheck/allow.go
- fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go
- fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt
- fork/holyarrs/app/frontend/src/lib/core/settings.ts
- fork/holyarrs/app/frontend/src/structure-graph.ts
- fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts
- fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts
- fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte
- fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte
- fork/holyarrs/app/frontend/src/lib/discover/HideSheet.svelte
- fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte
- fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte
- fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte
- fork/holyarrs/app/frontend/src/lib/shows/index.ts
- fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte
- fork/holyarrs/app/frontend/src/routes/settings/account/+page.svelte
- fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts
- fork/holyarrs/docs/dev/testing.md
- fork/holyarrs/app/frontend/package.json
- fork/holyarrs/app/frontend/playwright.config.ts
- fork/repin.sh
- fork/README.md
- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-01.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md

## Assessment

- New information ratio: 0.42
- Questions addressed: Q5 (verification and final phases)
- Questions answered: Q5

## Reflection

- What worked and why: reopening the exact cited lines in one pass confirmed the phase plan and found only two line-number drifts; checking upstream `json_extract(source_ids, '$.tmdb')` usage and the settings route tree removed the two remaining doubts in Phases 1 and 6.
- What did not work and why: nothing failed; query timing on a large plays table is still unmeasured because no data or implementation exists in this research run.
- What I would do differently: none for this run; the next step is implementation per phase.

## Recommended Next Focus

No further research round is needed. Build from `research.md` Phase 0 upward and add the missed hidden-play route name during Phase 2 as planned.
