# Play definitions against their users review

## Scope checked

- Read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first.
- Checked topics `004`, `005`, `006` and `012` as the defining topics, and all topics `004` to `013` as users.
- Counted 79 build phases in the ten `phases.json` files for topics `004` to `013` and searched all 79 phase folders' `spec.md`, `plan.md` and `tasks.md` files, 267 files and about 41,557 lines.
- Collected every table, route, exported Go function, exported frontend function and screen part defined by topics `004`, `005`, `006` and `012`:
  - Tables: `fork_schema_migrations`, `user_plays`, `user_unwatched`, `user_month_summaries`.
  - Routes: personal play routes, watched state route, month route, and the Up next and Up next settings routes.
  - Go exports and types: `MergeListPlays`, `ProfilePlays`, `MonthPlays`, `StoredMonth`, `MonthSummaryRow`, `UpNextBy`, `UpNextSplitDays`, `SaveUpNextSplitDays`, `ForkSchemaVersion`, `Store.ForkVersion`, the Up next answer types and the table types.
  - Frontend exports and types: `plays.ts` and `plays.svelte.ts` helpers and types, `watch-view.ts` and `watch-tick.ts` helpers and types, `month.svelte.ts`, `wrapped-image.ts`, and the exported Svelte parts `PlayTick`, `SeasonTick`, `DateSheet`, `MarkPlayedSheet`, `TargetPlays`, `HistoryDay`, `HistoryEntry`, `EntryMenu`, `UpNextRow`, `PosterCell`, `UpNextHero`, `SplitDaysControl`, `DownloadingPanel`, `MonthGrid`, `WrappedCard`, `WrappedActions`, plus the Title page snippet places and feature 2 and feature 3 parts.
- Compared exact field names, paths, props, type names, phase order and `depends_on` lists against every use, including later phases in the same topic and topics `007` to `013`.
- Opened source files to confirm current behavior and names, including `app/frontend/src/lib/mediafiles/watched.ts`, `watched.svelte.ts`, `index.ts`, `app/frontend/src/lib/discover/calendar.ts`, `app/frontend/src/routes/(frame)/nav.ts`, and backend scope, part and route files.

## Findings in `again-play.json`

Twelve findings: three blockers and nine majors.

1. `play-01`: Feature 2 needs a `readonly` prop on `PlayTick` that feature 1 does not define.
2. `play-02`: Feature 2 needs `updatePlay(id, watchedAt)` in feature 1 `plays.ts` that feature 1 does not define.
3. `play-03`: Up next phases 6 and 7 use `WatchAnswer` and `WatchShow` types that phase 3 names `UpNextAnswer` and `UpNextShow`.
4. `play-04`: Phase 10 passes a `PlayTarget` object to `SeasonTick`, whose props take `tmdbId` and `ref`.
5. `play-05`: Feature 2's `firstScore`, `titleActions` and `titleExtras` places have no snippet signature or render contract for feature 7's `variant` use.
6. `play-06`: Feature 4's movie tick allows a `ref` key, but feature 1 rejects a movie without `tmdb_id`.
7. `play-07`: Up next Ask and list title key helpers use tvdb before tvmaze and skip feature 1's copied-id guard.
8. `play-08`: Feature 4 phase 002 fixes `0002_user_plays.sql` despite shared decision 6.2 and lacks the dependency on `004/plays-and-hidden-tables`.
9. `play-09`: Feature 9 phase 002 edits `accounts/scope_routes.go` instead of putting `ReadRoutes` in the new `scopes_month.go` init.
10. `play-10`: `006/phases.json` omits the `004/synced-join-and-dedupe` dependency for `up-next-own-marks`.
11. `play-11`: `006/phases.json` omits the feature 1 episode tick and mark controls dependencies for `tick-moves-row`.
12. `play-12`: `007/phases.json` omits feature 1 episode tick, dates month, mark controls and synced join dependencies for `add-titles-and-ticks`.

## Commands used

- `ls`, `find`, `wc -l`, `sed -n`, `nl -ba`, `grep -rn`, `grep -rhoE` on the specification, plan, task, `phases.json` and source files.
- Python scripts over the phase folders to count 79 build phases and list `depends_on` values from the ten `phases.json` files.
- Targeted cross-checks with `grep -rn` for route names, identifiers, table columns, prop names and type names across topics `004` to `013`.
- JSON validation: `python3 -m json.tool specs/review/again-play.json` passed.
- Em dash check: `grep -n "—\|–" specs/review/again-play.json` found none.
