---
title: "Implementation Plan: Season tick and date sheets"
description: "Build reusable season tick, date sheet and mark sheet parts in lib/mediafiles on top of the phase 6 plays store, mount them on Library show cards, and extend the plays tests and design docs. Prove it with the frontend checks, the plays browser project, the design system check and the citation check."
trigger_phrases:
  - "mark controls and date sheets plan"
  - "season tick and date sheets plan"
  - "phase 8 mark controls and sheets plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Season tick and date sheets

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 with runes |
| **Framework** | SvelteKit static web app in `app/frontend` |
| **Storage** | None added. Uses the `user_plays` and `user_unwatched` tables owned by `specs/006-f01-watched-history/003-plays-and-hidden-tables` through the phase 4 and 7 HTTP routes |
| **Testing** | Vitest unit tests, Playwright `plays` project, Svelte check, ESLint, `node design-system/scripts/check.mjs`, citation check of the code skill |

### Overview
Add `SeasonTick.svelte`, `DateSheet.svelte`, `DayGrid.svelte` and `MarkPlayedSheet.svelte` to `lib/mediafiles`, and update `PlayTick.svelte` to open `MarkPlayedSheet.svelte` in episode mode when a later episode tick has earlier unwatched aired episodes. Extend `plays.ts` and `plays.svelte.ts` with season batches, the date update helper and cache action, date choices, the earlier-episode question and rewatch rows. Mount the controls in `SeasonFolds.svelte` and `ShowPage.svelte`, add English keys, extend the `plays` browser spec and update the design system and code skill. Prove it with the frontend check, lint, unit tests, the `plays` browser project and both checks.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/frontend/src/lib/shows/SeasonFolds.svelte`: mount `SeasonTick` beside the season heading and keep `PlayTick` on each episode card.
- `app/frontend/src/lib/shows/ShowPage.svelte`: mount `SeasonTick` beside the season line and `PlayTick` in the `EpisodeList` action snippet.
- `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`: append the new English keys.
- `app/tests/mediafiles/plays.spec.ts` and `app/frontend/playwright.config.ts`: these are fork files created in phase 6, so upstream does not carry them. The design system and code skill files are fork files owned by topics `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill`.

New files are `SeasonTick.svelte`, `DateSheet.svelte`, `DayGrid.svelte`, `MonthPicker.svelte`, `month-picker.ts`, `month-picker.test.ts` and `MarkPlayedSheet.svelte`. `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, `plays.test.ts` and `index.ts` are fork files from phase 6. On a move to a newer release, `fork/repin.sh` stops on a conflict in `SeasonFolds.svelte`, `ShowPage.svelte` or `mediafiles.json` (`fork/repin.sh:42-46`). Keep the upstream card and row code around the small mounts, reapply the import and one mount in each file, append the message keys again, then rerun `npm --prefix app/frontend run check`, `lint`, `test` and `e2e -- --project=plays`. `TitlePage.svelte` is not edited, so it cannot conflict.

### Components and Message Files

Components in `app/frontend/src/lib/mediafiles`:
- `SeasonTick.svelte`: props `kind` (`'show'`), `tmdbId` (string), `ref` (optional string), `titleId` (optional number or null), `season` (number), `episodes` (`PlayEpisode[]`), `watched` (`'none' | 'some' | 'all'`), `releaseDate` (optional string or null) and `onchanged` (optional callback). It shows a tick button with `aria-pressed`, opens `MarkPlayedSheet.svelte`, and uses the same key helper as `PlayTick`. `episodes` carry `air_day`, and state and batches use only those where `isAired` is true. In the `all` state the sheet offers Watched again and Remove marks. Remove marks shows a confirm with the number of plays, then calls `removeWatched`, and `undoCreated`'s counterpart toast calls `restoreWatched`.
- `DateSheet.svelte`: props `open` (bound boolean), `name` (string), `episodeCode` (optional string such as `S2 E1`), `poster` (optional string), `releaseDate` (optional string or null), `value` (optional string or null), `keptDate` (optional string), `confirmLabel` (optional, default `mediafiles.date.save`), `allowNow` (optional boolean, default true), `onpick` (callback with ISO time and one of `now`, `release`, `earlier`), `onrewatch` (optional callback with the chosen ISO time) and `onclose` (optional callback). It wraps `#lib/ui/Sheet.svelte` in `sm` size: a bottom sheet on phone, a dialog on wide screens. Head: poster, `mediafiles.date.title` ("When did you watch it?"), `{name}, {episodeCode}` and a close button. Rows: three radios, `mediafiles.date.now` ("Just now", end text the date, on phone "Today, 22 Dec"), `mediafiles.date.release` ("On release date", end text the release date or `mediafiles.date.unknown`), `mediafiles.date.pick` ("Pick a date", end text the chosen day in the accent colour) with `DayGrid` under it when chosen. Foot: the `onrewatch` button `mediafiles.rewatch.button` ("Watched again", with `mediafiles.rewatch.keeps` "Adds a second play and keeps {date}" when `keptDate` is set) and the Save date button.
- `DayGrid.svelte`: props `value`, `min` (`EARLIEST_PLAY_DAY`), `max` (today) and `onpick`. A heading button with the month and year that opens `MonthPicker.svelte`, previous and next month buttons (previous off in January 1900, next off in the current month), weekday names from Monday to Sunday through `Intl.DateTimeFormat(appLocale(), { calendar: 'gregory' })`, and one button per day. The chosen day is filled, today has a ring, days after today are disabled. Arrow keys move by day and week, and follow right-to-left.
- `MonthPicker.svelte`: props `month` (`YYYY-MM`, the month the grid shows), `min` and `max` (days), `onpick(month: string)` and `onclose()`. It replaces the grid in the same place. It is described under "Month and Year Picker".
- `month-picker.ts`: `EARLIEST_PLAY_DAY = '1900-01-01'`, `yearChoices(min, max)` (newest first), `monthAllowed(month, min, max)`, `nearestMonth(year, month, min, max)` and `clampDay(month, day, min, max)`. All dates are local `YYYY-MM-DD` or `YYYY-MM` strings, with the Gregorian calendar.
- `MarkPlayedSheet.svelte`: props `open` (bound boolean), `kind` (`'movie' | 'show'`), `mode` (`'movie' | 'episode' | 'season'`), `tmdbId` (string), `ref` (optional string), `season` and `episode` (optional numbers), `episodes` (`PlayEpisode[]`, optional), `alreadyWatched` (optional boolean), `releaseDate` (optional string or null) and `ondone` (optional callback). It asks once about earlier unwatched aired episodes in `episode` mode, embeds `DateSheet.svelte`, passes it `onrewatch` when `alreadyWatched` is true, takes an optional `report` callback that receives the chosen episodes and writes nothing, submits through `plays.svelte.ts` and pushes an Undo toast.
- `PlayTick.svelte`: keeps the phase 6 props `pending`, `ontick`, `pressed` and `readonly`, the `episodes` prop of phase 6 (`PlayEpisode[]` of the season with `air_day`), and adds `inlineQuestion` (boolean). Without `episodes` it reads them on the press with `loadSeasonEpisodes` of phase 6. A `ref` show outside the Library has no episode source and gets no question, and a failed read asks nothing and marks the ticked episode. With `inlineQuestion`, the question is drawn right after the button as a row of its own under the episode row (picture `t-ask`): `mediafiles.mark.earlierTitle`, the buttons `mediafiles.mark.onlyThis` and `mediafiles.mark.markList`, and the tick shows pressed while it asks. No sheet opens then, and the two answers do what the two sheet answers below do. The host row must be able to wrap. On a press of an unticked episode, it reads the cached title state and `earlierUnwatched` for the same season and earlier aired episodes. When earlier unwatched episodes exist, it opens `MarkPlayedSheet.svelte` in episode mode instead of writing directly. `Mark {list}` marks the earlier episodes and the ticked episode in one batch through `plays.svelte.ts`. `Only this one` marks only the ticked episode. Closing the sheet, or Escape on the inline form, writes nothing, takes the pressed look back and returns focus to the tick. When no earlier unwatched aired episode exists, it keeps the phase 6 direct store tick. With `ontick`, it first calls `loadPlays`, asks the same question in the sheet with `report`, writes nothing, and calls `ontick` with the earlier episodes plus the ticked one, or the ticked one alone. The caller saves, shows the message and offers Undo. Untick and `readonly` keep their phase 6 behavior with no new write. The same part is used on a Library show card and on the title page through `SeasonFolds.svelte`.
- `plays.ts` keeps the phase 6 `playTarget`, `targetPath`, `episodeNumbers`, `playBody` and the types `PlayEpisode` and `PlayTarget` without declaring them again. It adds `updatePlay(id, watchedAt)` for `PUT /api/v1/my/plays/{id}` with body `{ watched_at }` reading `{ id, watched_at }`, and adds `SeasonTickState`, `seasonEpisodes`, `earlierUnwatched`, `dateChoiceToIso`, `defaultDateChoice`, `rewatchAllowed` and `datedBody`. `datedBody` builds the single `season` and `episode` body for one episode or movie, or the `episodes` list body for a season batch, with optional `watched_at` and `import_run_id`. `RemovedPlays` keeps `watched_at` and `import_run_id` of every removed play. `earlierUnwatched` and `seasonEpisodes` return aired episodes only. `dateChoiceToIso(choice, day, now)` returns the earlier of 12:00 local time on `day` and `now`, as a UTC time.
- `plays.svelte.ts` keeps the phase 6 `playsNow` state, `loadPlays`, `episodeStateOf`, `tickEpisode` and `untickEpisode` exports and adds these. The mark functions show no toast and return the created ids, so a caller can gather several calls under one Undo:
  - `markSeason(target: PlayTarget, episodes: PlayEpisode[], watchedAt?: string): Promise<number[]>`, sending at most 200 episodes per request.
  - `markEpisode(target: PlayTarget, episodes: PlayEpisode[], watchedAt?: string): Promise<number[]>`.
  - `markMovie(target: PlayTarget, watchedAt?: string): Promise<number[]>`.
  - `addRewatch(target: PlayTarget, season: number, episode: number, watchedAt?: string): Promise<number[]>`. It hides nothing. When the key has only a synced play under 24 hours old, it first adds an own play at that time and returns both ids.
  - `undoCreated(ids: number[], message: string): void`, one toast with Undo that deletes every id.
  - `removeWatched(target: PlayTarget, episodes: PlayEpisode[]): Promise<RemovedPlays>`, which deletes all own plays of those episodes from `episodes[].plays` and hides synced ones up to now.
  - `restoreWatched(removed: RemovedPlays): Promise<void>`, which adds the plays again with their dates and `import_run_id`, one request per pair of date and run, and writes the old `hidden_before` or `1970-01-01T00:00:00Z`.
  - `updatePlayDate(id: number, watchedAt: string): Promise<void>`.
   `updatePlayDate` calls `updatePlay`, updates the matching cached play date and refreshes the title state. It refreshes the title state after each write and clears on sign-out.
- `index.ts` explicitly exports all `plays.ts` helpers and types including `updatePlay`, explicitly re-exports `playsNow`, `loadPlays`, `episodeStateOf`, `tickEpisode`, `untickEpisode`, `markMovie`, `markSeason`, `markEpisode`, `addRewatch`, `undoCreated`, `removeWatched`, `restoreWatched` and `updatePlayDate` from `./plays.svelte.ts`, and exports `SeasonTick`, `DateSheet` and `MarkPlayedSheet`. Later phases import these names only through `lib/mediafiles/index.ts`.

Message file: `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`. No other message file changes.

| Key | English text |
|---|---|
| `mediafiles.date.title` | `When did you watch it?` |
| `mediafiles.date.now` | `Just now` |
| `mediafiles.date.nowToday` | `Today, {date}` |
| `mediafiles.date.release` | `On release date` |
| `mediafiles.date.pick` | `Pick a date` |
| `mediafiles.date.unknown` | `Date unknown` |
| `mediafiles.date.save` | `Save date` |
| `mediafiles.date.previousMonth` | `Previous month` |
| `mediafiles.date.nextMonth` | `Next month` |
| `mediafiles.date.chooseMonth` | `{month}, choose month and year` |
| `mediafiles.date.years` | `Choose a year` |
| `mediafiles.date.months` | `Choose a month in {year}` |
| `mediafiles.date.backToDays` | `Back to days` |
| `mediafiles.date.backToYears` | `Back to years` |
| `mediafiles.rewatch.adds` | `Adds a second play` |
| `mediafiles.date.seasonLine` | `{name}, {count} episodes` |
| `mediafiles.rewatch.button` | `Watched again` |
| `mediafiles.rewatch.keeps` | `Adds a second play and keeps {date}` |
| `mediafiles.rewatch.done` | `{name} added as watched again` |
| `mediafiles.mark.earlierTitle` | `Mark Episodes {list} as watched too?` |
| `mediafiles.mark.earlierTitleOne` | `Mark Episode {n} as watched too?` |
| `mediafiles.mark.onlyThis` | `Only this one` |
| `mediafiles.mark.markList` | `Mark {list}` |
| `mediafiles.mark.season` | `{season} watched` |
| `mediafiles.mark.seasonDone` | `{season} marked watched` |
| `mediafiles.mark.partial` | `{done} of {total} episodes marked` |
| `mediafiles.mark.removeSeason` | `Remove marks` |
| `mediafiles.mark.removeTitle` | `Remove {season} from your watched?` |
| `mediafiles.mark.removeText` | `This removes {count} plays. Plays on a server stay there. You can undo it.` |
| `mediafiles.mark.removeKeep` | `Keep marks` |
| `mediafiles.mark.removed` | `{season} removed from your watched` |

The `Mark {list}` list is `4, 5 and 6`. From five numbers on it is a range, `1 to 12`, so the button fits a phone. `Intl.ListFormat` with the app language builds it. `{season}` is `seasonName(n)` from `shows/labels.ts`, passed in by the caller, so `mediafiles` does not import `shows`. Toasts use `mediafiles.plays.undo` for their action.

**Month and Year Picker**

| Step | What is on screen | What a press does |
|---|---|---|
| Days | The grid. The heading "December 2026" is a button with a small down arrow | The heading opens Years |
| Years | `Choose a year`, a `Back to days` button, and every year from the current one down to 1900, four in a row, in a box as high as the grid that scrolls | A year opens Months |
| Months | `Choose a month in {year}`, a `Back to years` button, twelve month names, three in a row | A month shows its days |

- From today to any day since 1900 takes four presses and Save date: heading, year, month, day.
- Years opens scrolled so that the shown year is visible and marked. Months marks the shown month.
- Months after the current month of the current year are disabled. No later year is listed, so no future day can be reached.
- Picking a year or a month changes only what is shown. The chosen day and its row text change when a day is pressed.
- Touch: the year box scrolls inside the sheet with `overscroll-behavior: contain`, and a drag in it does not close the sheet. Each cell is at least 44px high.
- Keyboard: one tab stop per step. Left and Right move by one (mirrored right to left), Up and Down by one row. Page Up and Page Down move 12 years in Years. Home and End go to the first and last allowed cell. Enter and Space pick. Escape goes one step back and does not close the sheet (`preventDefault`). In the day grid, Shift with Page Up or Page Down moves one year.
- Focus: Years focuses the shown year, Months the shown month or the nearest allowed one, and the grid the chosen day, else the day `clampDay` gives.
- Each cell is a `button` named by the year, or by the month with its year. The shown one has `aria-current="true"`. The step title is `aria-live="polite"`.
- Light, dark and right to left use the tokens of the day grid. The same on phone and desktop. A Kid has the same picker.

**Plays without a date in the sheets**

| Case | What the sheet does |
|---|---|
| `value` is `""` | Pick a date is chosen with the end text `mediafiles.date.unknown`, the grid shows the current month, no day is filled, Save date is off until a day is pressed or another choice is taken |
| The only play has no date | `Watched again` reads `mediafiles.rewatch.adds` in place of `mediafiles.rewatch.keeps` |
| Remove marks and Undo | `restoreWatched` sends `date_unknown: true` for a play without a date |

**Sheet and control rules**

| Part | Rule |
|---|---|
| `DateSheet` open | Default choice is Just now (`defaultDateChoice`), or Pick a date on `value` when the sheet edits a date. Focus goes to the chosen radio. |
| Radios | One `radiogroup` named by the sheet title. Arrow keys move and choose. Each row's end text is part of its name. |
| `DayGrid` | `role="grid"`. One tab stop. Arrows move by day and week, Page Up and Page Down by month, never past today and never before 1 January 1900. Each day's name is the full date. The chosen day has `aria-pressed`, today `aria-current="date"`. The month heading is `aria-live="polite"`. |
| Save | Busy and not pressable twice while saving. The sheet closes only after success. |
| Season mode | The sheet shows the line `seasonLine` with the count of episodes it will mark. `some` marks only the aired unwatched ones. `releaseDate` is the air day of the first aired episode and only labels the row: the save gives each episode its own air day, and an episode without one is not aired and is not in the list. |
| Season rewatch | `Watched again` in the `all` state adds one play for every aired episode through `markSeason`. |
| Remove marks | A `Sheet` of size `sm` with `removeText`, `Keep marks` focused first and `Remove marks` in the destructive style. |
| Season tick place | In `SeasonFolds` at the end of the line with the episode count and year of the chosen season, in `ShowPage` on the season line. Visible only when `in_library` and the season has an aired episode. Its name is `mediafiles.mark.season`, with `aria-pressed="mixed"` for `some`. |
| Phone | The sheets are bottom sheets. Save date is full width below the Watched again card, as picture `k-date-p` shows. On wide screens both buttons sit side by side (`k-date-d`). |

Screens that shaped this: picture `k-date` sets the layout. The Letterboxd flow Adding a film to diary keeps poster and title above the date, and the Hypelist flow Adding a date greys the days ahead. The Apple Podcasts flow Marking all episodes as played names the effect before a bulk action, so a season removal says how many plays go.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `(test -e app/frontend/src/lib/mediafiles/plays.ts && test -e app/backend/internal/mediaservers/routes_plays.go && echo present)` prints `present`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check)` exits 0
- [ ] `(npm --prefix app/frontend run lint)` exits 0
- [ ] `(npm --prefix app/frontend run test)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Tables Read and Written

No table is created or changed in this phase. Routes read and write these columns owned by `003-plays-and-hidden-tables`:

| Table | Column | Type and rule |
|---|---|---|
| `user_plays` | `id` | INTEGER PRIMARY KEY |
| `user_plays` | `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `user_plays` | `kind` | TEXT NOT NULL CHECK IN (`movie`, `show`) |
| `user_plays` | `tmdb_id` | TEXT NOT NULL DEFAULT `''` |
| `user_plays` | `ref` | TEXT NOT NULL DEFAULT `''` |
| `user_plays` | `season` | INTEGER NOT NULL DEFAULT 0 |
| `user_plays` | `episode` | INTEGER NOT NULL DEFAULT 0 |
| `user_plays` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL |
| `user_plays` | `watched_at` | TEXT NOT NULL, UTC in `database.TimeLayout` |
| `user_plays` | `import_run_id` | INTEGER NULL, no default, no foreign key |
| `user_plays` | audit columns | `created_at`, `created_by`, `updated_at`, `updated_by` TEXT NOT NULL |
| `user_unwatched` | `id`, `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode` | same types and checks as `user_plays` |
| `user_unwatched` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL |
| `user_unwatched` | `hidden_before` | TEXT NOT NULL, UTC in `database.TimeLayout` |
| `user_unwatched` | audit columns | `created_at`, `created_by`, `updated_at`, `updated_by` TEXT NOT NULL |

### Routes, Permissions and Fields

This phase adds no route. It calls routes from `specs/006-f01-watched-history/004-personal-plays-api` and `specs/006-f01-watched-history/007-dates-and-month-api`.

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/my/watched/{kind}/{key}` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Own rows only. Library title outside the caller's `View.Allows` or a Kid non-Library key answers 404 |
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own rows only. Own play never hidden. Kid non-Library key or over-limit Library title answers 404 |
| `PUT /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own row only. Disallowed Library title or Kid non-Library row answers 404 |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own row only. Another person or missing id answers 404 |

Fields used by this phase:

`GET /api/v1/my/watched/{kind}/{key}` answer from phase 5:
- `kind` string, `key` string, `in_library` boolean, `title_id` integer or `0`.
- `episodes` array. Each row has `season` integer, `episode` integer, optional `tmdb_season` integer, optional `tmdb_episode` integer, `watched` boolean, `hidden` boolean, optional `last_watched_at` string, `source` string (`own`, `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt` or `simkl`), `synced` boolean, optional `play_id` integer and optional `plays` of `{id, watched_at, import_run_id}`.

`POST /api/v1/my/plays` request, as extended by phase 7:
- `kind` string, `movie` or `show`, required.
- `tmdb_id` string and `ref` string, at least one non-empty. `ref` is `source:id` such as `tvmaze:82`.
- `season` and `episode` single play from phase 4. Send them for one episode or a movie (movie `0` and `0`) and without `episodes`.
- `episodes` array of objects `{season: integer, episode: integer}` for a season batch or several episodes. For a show it is non-empty, each `season >= 0`, `episode > 0`, no duplicate key and at most 200 items. Send it alone, not with `season` and `episode`. For a movie it is omitted or empty.
- `import_run_id` integer, optional. Only `restoreWatched` sends it, to put an imported play back.
- `watched_at` string, optional RFC 3339 UTC. The client sends it for Release date and Pick a date. Empty or omitted means now UTC. A time more than 5 minutes ahead answers 400.
- One episode sends `season` and `episode`. A season tick or several episodes send `episodes`.

`POST /api/v1/my/plays` answer 201:
- `ids` int64 array with one created play id per row in request order, one id for a single play or movie.
- `title_id` int64 or null, the linked non-removed Library title id.
- `watched_at` string in UTC `database.TimeLayout`.
- A second POST for the same key inserts a new row and keeps the first row unchanged.

`DELETE /api/v1/my/plays/{id}` request: path `id` integer. Answer 204 with no body.

`PUT /api/v1/my/plays/{id}` from phase 7 is used by feature 2 and the history page through `updatePlay` in `plays.ts` and `updatePlayDate` in `plays.svelte.ts`, not by this phase's marking calls. Request body `watched_at` string RFC 3339. Answer `{id: int64, watched_at: string}`.

`GET /api/v1/my/plays?month=YYYY-MM&kind=movie|show` from phase 7 is read by the history page in phase 9, not by this phase.

### Data Flow
`SeasonFolds.svelte` or `ShowPage.svelte` renders `SeasonTick` for the chosen season with the episode list from the existing metadata or title episodes answer. `plays.svelte.ts` reads per-key state through `GET /api/v1/my/watched/{kind}/{key}`, maps episode numbers to TMDB or source numbers when the view supplies `tmdb_season` and `tmdb_episode`, and opens `MarkPlayedSheet`. On an episode tick with earlier unwatched aired episodes of the same season, `PlayTick` opens `MarkPlayedSheet` in episode mode. `Mark {list}` sends one `POST` with the `episodes` list for earlier and ticked episodes, `Only this one` sends one `POST` with single `season` and `episode`, and closing sends nothing. `DateSheet` resolves Just now to the current time and a day choice to the earlier of local noon on that day and now. `MarkPlayedSheet` asks about earlier unwatched episodes once in episode mode. It sends one `POST` with single `season` and `episode` for one episode or movie, or with `episodes` for a season or selected episodes, stores the returned ids and pushes an Undo toast whose action calls `DELETE /api/v1/my/plays/{id}` for each id. A rewatch sends another `POST` for the same key, keeps the first row and calls no hide route. `updatePlayDate` calls `updatePlay` for an own play date change and refreshes the title state and cache. Own plays stay visible when watch history is off because the route reads own rows before the off switch.
### Finished Movie or Season

`MarkPlayedSheet.svelte` calls `reportFinished` of phase 6 after its own save, once:
- in `movie` mode, for the first play of the movie,
- in `episode` mode, when the ticked episode is in the saved list and `finishesSeason` is true.

It reports nothing in `season` mode, for `Watched again`, for a date change and when it only hands the episodes to `report` (then `PlayTick` reports, after `ontick` answers `true`). `SeasonTick.svelte` never reports.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 6 plays store, phase 7 batch route and existing `SeasonFolds` and `ShowPage` mounts. Implementation adds the date and mark helpers, the three new components, the `SeasonFolds` and `ShowPage` mounts, the message keys, the tests and the design system and skill updates. Verification runs the frontend checks, unit tests, browser tests and both checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Season header tick: none, some, all. Phone and desktop.
- The date sheet: Just now, On release date, Pick a date, the day grid and the month and year picker, also with no release date and for a play without a date. Phone sheet and desktop.
- The question about earlier episodes and the question before unticking a whole season. Phone and desktop.
- The rewatch choice, and the message with Undo after a season mark, with saving and failed states.

Examples to learn from, in this folder:

- `context/inspiration/phone/Apple Podcasts - Marking all episodes as played - 02.webp`: asking before every episode is marked, with the consequence in one line
- `context/inspiration/phone/Apple Podcasts - Marking all episodes as played - 03.webp`: small ticks on marked rows and a replay action
- `context/inspiration/phone/Spotify - Marking as played - 04.webp`: many episodes ticked in one pass, with one Done button
- `context/inspiration/desktop/Deezer - Marking as played - 02.webp`: a row menu that starts with Mark as played
- `context/inspiration/phone/Hypelist - Adding a date - 02.webp`: a small calendar in a sheet with future days greyed
- `context/inspiration/phone/Fable - Editing reading dates - 03.webp`: a date choice with a plain way out when the day is unknown
- `context/inspiration/phone/Apple Books - Editing finished date - 02.webp`: a date sheet laid over the title, with a second button below Done
- `context/inspiration/phone/Spotify - Filtering dates - 02.webp`: quick choices above a scrolling month
- `context/inspiration/desktop/YouTube - Scheduling for later - 03.webp`: a calendar that opens inside a desktop dialog
- `context/inspiration/desktop/YouTube - Scheduling a post - 04.webp`: a compact desktop calendar that marks today and the chosen day
- `context/inspiration/desktop/Spotify - Filtering event dates - 02.webp`: a centred desktop date dialog with quick choices
- `context/inspiration/phone/Google TV - Adding to watchlist - 02.webp`: a message with Undo above the bottom of a title page
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository:

| Command | Expected output |
|---|---|
| `(npm --prefix app/frontend run check)` | exit 0, no svelte-check error |
| `(npm --prefix app/frontend run lint)` | exit 0, no ESLint error |
| `(npm --prefix app/frontend run test)` | exit 0, all Vitest files pass including `plays.test.ts` |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | exit 0, all cases in `plays.spec.ts` pass |
| `(node design-system/scripts/check.mjs)` | exit 0, design system checks pass |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | exit 0 |
| `(node app/frontend/scripts/page-words.mjs)` | `page words: 0 found` |

Build and run the browser tests from a clone on a path without spaces until `app/frontend/scripts/precompress.mjs` and the server words check are repaired, as `specs/context/decisions/review-notes.md` lines 9 to 10 say. The unit tests cover the season batch payload, the full Undo set, `episodeNumbers` with and without `tmdb_season` and `tmdb_episode`, `dateChoiceToIso` with unknown release date, future day and today before noon, unaired episodes, batches over 200, season removal and restore, the `ontick` report path, `earlierUnwatched` ordering and the one-question flag, `PlayTick` opening the sheet when earlier unwatched aired episodes exist with the bodies of both answers and no request on close, `updatePlay` and `updatePlayDate` cache refresh, and rewatch adding one row while keeping the first. The browser test covers desktop and phone, light and dark, and right to left layout, and ticks episode 6 on a Library show card and on the title page to see the one earlier-episode question.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/006-episode-tick` for `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, `mediafiles.json` keys and the `plays` Playwright project.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` for merged title state fields.
- `specs/006-f01-watched-history/007-dates-and-month-api` for the batch `episodes` request and date validation.
- `specs/007-f02-title-page-buttons` consumes these parts on the title page. `TitlePage.svelte` belongs to that topic, not this phase.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` for the design system and skill files updated here.
- Existing `Sheet.svelte`, `Shelf.svelte`, `Button.svelte`, `Checkbox` style controls, `toasts.svelte.ts` and `format.ts`. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a season tick marks the wrong episodes, Undo leaves rows behind, the date sheet accepts a future day or a missing release date, or the frontend or browser tests fail. Revert the phase commit with `git revert <commit>`. No table or migration belongs to this phase, so no data restore is needed. Rows already written through the plays API stay valid and can be removed through `DELETE /api/v1/my/plays/{id}`. If only the `plays` project or a design doc stays stale, revert that file and rerun the commands in Testing Strategy.
<!-- /ANCHOR:rollback -->

---
