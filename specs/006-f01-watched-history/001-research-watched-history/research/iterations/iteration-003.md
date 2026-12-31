# Iteration 3: Cross-feature contract, smallest useful version and concept screens

## Focus
Round 3 of 5: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

I read the shared decisions, the other nine feature notes for every mention of own plays, hidden plays, history and import, and the 1.4.22 code that decides where show episode rows are rendered. I also checked the page registration points and test commands before revising the build phases. I resolved ambiguity as follows: the feature idea's "title page, in Watch and in lists" are marking actions on screens owned by features 2, 3 and 4, not screens of feature 1; the three named screens in `feature-01.md` are the screens this feature builds.

## Actions Taken
- Read `specs/context/decisions/shared-decisions.md`, `feature-01.md` and the relevant parts of `feature-02.md` through `feature-10.md`.
- Opened the 1.4.22 paths that render Library shows and episode rows: `routes/library/[id]/+page.svelte`, `TitlePage.svelte`, `SeasonFolds.svelte`, `ShowPage.svelte`, `EpisodeList.svelte`, `shows/index.ts`.
- Checked the settings, screen-owner, route-graph and phone-audit registration points.
- Checked the test commands and Playwright project names in `docs/dev/testing.md`, `playwright.config.ts` and `package.json`.
- Revised `research.md` with the cross-feature contract, the smallest useful version cut, per-screen needs and an updated build-phase list.

## Findings
1. Feature 1 defines the fork migration series and both personal tables. The fork series is read by features 4, 5, 7, 8 and 10; own plays and hidden plays are read by 2, 3, 4, 5, 8, 9 and 10; import runs are defined by feature 5 and read by 1, 4 and 7. A feature needing a column in another feature's table asks for it. [SOURCE: specs/context/decisions/shared-decisions.md:14,20-23,28] Concrete decision: `user_plays` gets nullable `import_id` in Phase 1, because feature 5 tags every imported row with an import id so Undo removes exactly those rows. [SOURCE: specs/context/holyarrs/concept/feature-05.md:72,82] Feature 1 only reads import runs; it does not define them.

2. Features 2, 3 and 4 consume feature 1's record. Feature 2's Mark watched button follows later, once per-person marks exist, because the current `PUT /titles/{id}/watched` is owner only. [SOURCE: specs/context/holyarrs/concept/feature-02.md:113,143] Feature 3's Up next tick needs per-person marks for the same reason and reads watched episodes per person. [SOURCE: specs/context/holyarrs/concept/feature-03.md:55,73] Feature 4 matches `user_plays` on `kind, tmdb_id, season, episode`, counts own and synced sources together once, and keeps the un-ticked rule. [SOURCE: specs/context/holyarrs/concept/feature-04.md:97,100,119,125] Therefore feature 1 owes all three a per-episode read with date and source, a write/remove path keyed by kind and TMDB id, the hidden rule, and the dedupe rule. The host screens and their mark buttons stay in features 2, 3 and 4.

3. Features 5, 8, 9 and 10 read the record with different limits. Feature 5 saves imported plays into `user_plays`, including titles outside the Library. [SOURCE: specs/context/holyarrs/concept/feature-05.md:72,82] Feature 9's smallest version uses `plex_playbacks` only and notes that `watch_state` keeps one latest date per episode; dated own plays fill that gap later. [SOURCE: specs/context/holyarrs/concept/feature-09.md:30,46] Feature 10 compares public lists with history on the server and requires that imported history never appears as new activity. [SOURCE: specs/context/holyarrs/concept/feature-10.md:95,167] Feature 8's first version reads `GET /api/v1/my/watched` for totals, [SOURCE: specs/context/holyarrs/concept/feature-08.md:65] yet says totals have nothing to count when watch history is off. [SOURCE: specs/context/holyarrs/concept/feature-08.md:80] That conflicts with own plays staying readable when watch history is off and with shared-decisions making feature 8 a reader of own plays. [SOURCE: specs/context/decisions/shared-decisions.md:21] Resolution: own plays count when watch history is off; feature 8's empty state applies only when there are no own plays and no synced history.

4. Feature 6 has no dependency on feature 1: it is absent from the reader row for own plays and hidden plays. [SOURCE: specs/context/decisions/shared-decisions.md:18-26] Feature 7 is not a direct reader of `user_plays` in that table, but its finished-season prompt needs per-person watched state and says members cannot fix a wrong watched state until per-person marks exist. [SOURCE: specs/context/holyarrs/concept/feature-07.md:55,74] Extending `GET /api/v1/my/watched` in Phase 3 serves feature 7 indirectly.

5. Correction: the primary Library show surface is `TitlePage` with `SeasonFolds` episode cards, not `EpisodeList` rows. `/library/[id]` sends movies and shows with a TMDB id to `TitlePage`; [SOURCE: fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:66-67,318] `TitlePage` mounts `SeasonFolds` for shows; [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:666] `SeasonFolds` draws each episode in a `Shelf` card. [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:96-106] `EpisodeList`'s optional `status`, `action` and `after` snippets [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:25-37] only serve `ShowPage`, [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte:583] which renders only shows that fail the `shared` test. [SOURCE: fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:319-320] `ShowSeasons.svelte` is exported from `shows/index.ts` but has no caller in the app. [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/index.ts:8] The iteration 2 phase plan that assumed `ShowPage`/`ShowSeasons` slots were the main path is therefore wrong; Phase 4 now edits `SeasonFolds.svelte` and `TitlePage.svelte` for the main path and `ShowPage.svelte` for the no-TMDB fallback.

6. The smallest useful version is Phases 0 to 4: fork series, both tables with stores and owner copy, minimal personal routes, synced join/dedupe/watch-history-off, and a tick on Library show episode cards with today's date and Undo. The concept explicitly puts the date sheet, season ticks, history page and titles outside the Library after this cut. [SOURCE: specs/context/holyarrs/concept/feature-01.md:37] Acceptance: tick survives reload; Undo removes the own mark; unticking a synced-only play hides it and it does not return on the next sync; another person sees only their own state; watch history off still shows own ticks; none of the later surface exists yet.

7. Each concept screen has three desktop/phone pairs, and all three are built in Phase 6. "Watched history" needs a day-grouped day list with source labels from the merged month read, title links by kind and TMDB id (or ref), month switching, empty states, and the settings row at `/settings/watched-history`; the current profile group rows end at `my-alerts` and do not include it. [SOURCE: specs/context/holyarrs/concept/feature-01.md:4-9] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-93] "Press the dots on an entry" needs a per-entry sheet with Change date, Add a rewatch and Remove; own rows delete through `DELETE /api/v1/my/plays/{id}`, rewatch adds a row through `POST /api/v1/my/plays`, and synced rows write `user_unwatched` while the copy says the play stays on the server. [SOURCE: specs/context/holyarrs/concept/feature-01.md:11-16,52] "Change the date" needs a date sheet with just now, release date and any earlier day; own rows update `watched_at`, synced rows save an own play and hide the synced one, and the release date comes from `air_date` or metadata `air_day` (present on the episode type). [SOURCE: specs/context/holyarrs/concept/feature-01.md:18-23,52] [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:16] The date sheet component is built in Phase 5 for marking surfaces and the screen is completed in Phase 6.

8. The registration gap for the history page is confirmed again: `settings.ts` has five profile rows and no watched-history entry; [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-93] `screenOwners` has `/settings/account` and `/settings/[group]` but no watched-history path; [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13,55] and `structure-graph.ts` maps routes to modules. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79] This repeats iteration 2 evidence and adds no new finding.

9. Test commands are confirmed in `docs/dev/testing.md`: Go build/vet/test, frontend check/lint/test, and the structure tag test. [SOURCE: fork/holyarrs/docs/dev/testing.md:23-46] The e2e command is `npm --prefix app/frontend run e2e` with `--project=<name>`. [SOURCE: fork/holyarrs/app/frontend/package.json:14] Existing mediafiles e2e files are separate projects (`librarysort`, `watchedanyone`, `organise` and others), so there is no reusable `mediafiles` project; a new `plays` project entry is needed in `playwright.config.ts`. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:80-94]

10. The earlier six-phase list needed splitting: Phase 4 bundled the smallest version tick with season ticks, earlier-episode prompt, title page sheet and date sheet, and Phase 5 held all three concept screens while the old wording still called for an unused `ShowSeasons.svelte` target. The revised list has Phase 4 for the smallest version tick, Phase 5 for the remaining marking controls and date sheet, Phase 6 for the history page and all three screens, and Phase 7 for outside-Library titles, `ref` keys and owner-copy hardening.

## Questions Answered
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Questions Remaining
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out
- Treating the feature idea's title page, Watch and lists marks as screens of feature 1: they are actions on feature 2, 3 and 4 screens.
- Making `ShowSeasons.svelte` the main tick surface: it has no caller in the app.
- Treating feature 8's "nothing to count with watch history off" as true after own plays exist: recorded as a contradiction with resolution.

## Dead Ends
- Using `ShowSeasons.svelte` slots as the smallest-version tick path. It is an unused export; the live Library show path is `TitlePage` to `SeasonFolds`.
- Treating feature 1 as the owner of `import_runs`. Shared-decisions assigns it to feature 5; feature 1 only reads it and carries the `import_id` column request.
- Using a `--project=mediafiles` e2e command. No such project exists; a new `plays` project must be added.

## Edge Cases
- Ambiguous input: feature-01 "marking happens on the title page, in Watch and in lists" names actions, not screen sections; interpreted as feature 2, 3 and 4 surfaces calling feature 1's routes.
- Contradictory evidence: feature 8 says watch history off leaves nothing to count [SOURCE: specs/context/holyarrs/concept/feature-08.md:80], while own plays stay readable and feature 8 reads them [SOURCE: specs/context/decisions/shared-decisions.md:21]; resolution recorded as own plays still count. The iteration 2 phase plan also contradicted the 1.4.22 show render path; corrected in Finding 5.
- Missing dependencies: no concept note explains why feature 1 reads feature 5's import runs; resolved from feature 5's row tag rule by adding nullable `import_id` to `user_plays` and leaving `import_runs` to feature 5.
- Partial success: none; all planned checks succeeded.

## Sources Consulted
- `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-01.md` through `feature-10.md`
- `fork/holyarrs/docs/dev/testing.md`, `fork/holyarrs/app/frontend/package.json`, `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte`, `src/routes/title/[kind]/[tmdb]/+page.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`, `src/lib/shows/SeasonFolds.svelte`, `ShowPage.svelte`, `EpisodeList.svelte`, `ShowSeasons.svelte`, `src/lib/shows/index.ts`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts`, `watched.svelte.ts`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts`, `src/structure-graph.ts`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go`, `table.go`, `accounts/scope_routes.go`, `mediaservers/routes.go`, `mediaservers/watched_mine.go`, `mediaservers/store_watch.go`, `mediaservers/store_watched_when.go`
- `specs/004-f01-watched-history/001-research-watched-history/research/deep-research-config.json`, `deep-research-state.jsonl`, `deep-research-strategy.md`, `findings-registry.json`, `research.md`

## Assessment
- New information ratio: 0.75
- Questions addressed: 3 of 5
- Questions answered: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Reflection
- What worked and why: reading the cross-feature notes next to the shared-decisions table gave the exact reader list and the `import_id` request; opening the live Library show route found that `SeasonFolds` is the real episode surface, a correction a concept-only reading would have missed.
- What did not work and why: the concept notes do not define a route or component for hiding a synced row; the exact path name is left as a Phase 2 decision rather than guessed.
- What I would do differently: earlier rounds should have traced the rendered Library show route before proposing `EpisodeList`/`ShowSeasons` as the mount point.

## Recommended Next Focus
What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?

## SCOPE VIOLATIONS
None.
