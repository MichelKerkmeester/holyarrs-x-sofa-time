---
title: "Implementation Plan: Phase 6: Mark watched menu, sheet and episode ticks"
description: "Add the Mark watched button and sheet on every title page, with toasts, Undo and the inline earlier-episode question, on feature 1 routes."
trigger_phrases:
  - "mark watched sheet plan"
  - "title page mark watched plan"
  - "episode tick catch up plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: mark-watched-sheet

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, JSON message files |
| **Framework** | SvelteKit web app under `app/frontend` |
| **Storage** | No new table. Reads and writes through feature 1's `user_plays` and `user_unwatched` routes and feature 1's `plays.svelte.ts` cache |
| **Testing** | Vitest beside each new part and Playwright projects `titlebuttons` and `kid` |

### Overview
Add `TitleWatchedButton.svelte` and `TitleWatchedSheet.svelte`, write through feature 1's client and add the season entries, with feature 1's inline earlier-episode question on the title page ticks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `rg -q 'inlineQuestion' app/frontend/src/lib/mediafiles/PlayTick.svelte && echo ready` prints `ready`.
- [ ] `test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && test -f app/frontend/src/lib/mediafiles/PlayTick.svelte && test -f app/frontend/src/lib/mediafiles/DateSheet.svelte && test -f app/frontend/src/lib/discover/TargetPlays.svelte && test -f app/frontend/src/lib/shows/SeasonCard.svelte && echo ready` prints `ready`.
- [ ] `rg -n 'POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|PUT /api/v1/my/unwatched' app/backend/tools/structurecheck/testdata/route-table.txt | wc -l` prints `3`.
- [ ] `test -d specs/006-f01-watched-history/006-episode-tick && test -d specs/006-f01-watched-history/008-mark-controls-and-sheets && test -d specs/006-f01-watched-history/010-marks-outside-library && test -d specs/007-f02-title-page-buttons/003-movie-download-add-sheet && echo ready` prints `ready`.
- [ ] `test ! -e app/frontend/src/lib/discover/TitleWatchedButton.svelte && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/discover/CatchUpPrompt.svelte && echo absent` prints `absent`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=titlebuttons && npm --prefix app/frontend run e2e -- --project=kid && go test -tags structure ./app/backend/tools/structurecheck && node design-system/scripts/check.mjs) && echo done` prints `done`.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 from the root of the repository.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Two title page components over feature 1's shared store and parts.

### Key Components
- **`TitleWatchedButton.svelte`**: A labelled `Mark watched` button stands in the part of the action row after Trailer, for every title, in the Library or not. It is hidden when signed out, for a Kid on a title outside the Library, and when the play route answers 404 or 405. A movie with a play, or a show with every aired episode watched, turns the button into a green `Watched` button with `Watched 22 Dec 2026` beside it, and fills the `Watched` row of the movie facts card. A partly watched show keeps `Mark watched`. Phase 007 adds the menu on the green button. Marking a movie outside the Library does not add it, and `Download when released` stays.
- **`TitleWatchedSheet.svelte`**: It opens a popover on desktop and a sheet on phone (poster, `Mark as watched`, the title name, close X). A show asks `What did you watch?` with `S2 E4` marked `Next up` and preselected, `Season 2` with its episode count and `Whole show` with its episode count. Then `When?` has the rows `Just now` with today's date, `On release date` with the date, and `Pick a date`. A movie asks `When did you watch it?` with the same three rows. Pressing a row saves. `Pick a date` opens feature 1's `DateSheet.svelte`. `On release date` is disabled when unknown and no future date is sent. Season and whole show marks take the aired episodes that are not watched yet, so no play is doubled and nothing is removed. Specials are not part of the whole show. A choice with nothing left is not offered. The next episode comes from `nextEpisode` of phase 005. Writes go through feature 1's `plays.ts` and `plays.svelte.ts`. One episode sends `season` and `episode`, a movie neither, several episodes send `episodes` in requests of at most 200. With `On release date` each episode gets its own air day, one request per day. All returned `ids` of one mark feed one Undo. After a mark a toast with `Undo` reads `S2 E4 marked watched. Next is S2 E5.` (phone `S2 E4 marked watched`), `Season 2 marked watched`, `Whole show marked watched` or `Marked watched`.
- **Sheet details**: the season choice is the season of the next episode. The counts are all aired episodes of that season and of the show, as `t-mark-p` shows, while only the unwatched ones are written. With one season in the show, `Season 1` and `Whole show` would be the same, so `Whole show` is left out. A show with nothing watched starts at `S1 E1`. The choices are a radio group (arrow keys move, the selected one is announced) and the three `When?` rows are buttons, because a press saves. Focus starts on the selected choice, or on `Just now` when there are no choices. The popover and the sheet are one dialog with the title `Mark as watched`, with focus kept inside.
- **Unowned shows**: the sheet needs every regular season. It loads the missing ones as phase 005 does, at most 4 at a time, with skeleton choices while it waits and a retry line when one fails. The movie sheet needs no load.
- **Score question signal**: `ontick` answers `true` after a save. After a movie mark, or a mark of one episode for which `finishesSeason` is true, the sheet calls `reportFinished({ kind, tmdb_id, ref, season, name })` once, as `006/episode-tick` defines both. A season or whole show mark calls nothing (shared decision 125).
- **Saving**: requests run one after another. `On release date` for many episodes sends one request per air day, so from the second request the sheet reads `Saving {done} of {total}` (`role="status"`). Closing the sheet during a save does not stop it, and the toast still comes. A failed request stops the run. Offline, the first request fails and nothing is saved. A failed Undo says so and leaves the marks.
- **Green button**: its visible word is `Watched`, its accessible name `Watched {date}. Watched options` from phase 007 and `Watched {date}` before that, where it only shows the state and a press does nothing until phase 007 adds the menu (`aria-disabled="true"`).
- **What shaped this**: `t-mark-d`, `t-mark-p`, `t-after-d`, `t-after-p`, `t-ask-d`, `t-ask-p`, `t-mmark-d`, `t-mmark-p`, `t-mafter-d` and `t-mafter-p`. From inspiration: a bulk mark that says what it covers (Apple Podcasts, marking all episodes as played), and a button that turns into Watched with a toast under it (IMDb, marking a movie as watched).
- **`PlayTick.svelte`** (feature 1, not edited): Episode ticks are feature 1's `PlayTick`, already active. On an unwatched row of a show in the Library the title page passes `ontick` and `inlineQuestion`, and the season's `episodes` it has loaded (`PlayEpisode[]` with `air_day`). `006/mark-controls-and-sheets` owns all three and the question itself (shared decisions section 7.79). The question shows under the ticked row as `Mark Episodes 4 and 5 as watched too?` with `Only this one` and `Mark 4, 5 and 6`. `ontick` gets the chosen episodes, and the title page saves them, shows the toast above and offers Undo. A watched row gets no `ontick`, so feature 1's tick unticks it with its own Undo. This phase does not edit `PlayTick.svelte` and builds no second question. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79).
- **`SeasonCard.svelte` and `SeasonFolds.svelte`**: The season dots menu gets `Mark season watched` and the opened season gets the button `Mark season watched` (phone `Mark watched`). Both open the sheet at the `When?` rows for that season. The dots menu now shows for every signed-in person who may mark.
- **`TargetPlays.svelte`** (feature 1, not edited): For a show outside the Library, `TitlePage.svelte` also mounts feature 1's `TargetPlays.svelte` under the hero with `seasonsOnly`, so it draws only the list of seasons, with `kind`, ids, `name`, `seasons` and `releaseDate` (shared decisions sections 6.26 and 7.80). The Mark watched button stays the only Mark watched control for the whole title. `006/marks-outside-library` defines `seasonsOnly`. The page draws only one Mark watched control, and its `title-page.test.ts` changes with the mount. A movie outside the Library uses the button above and no second control. A Kid sees neither.
- **`TitleMovieFacts.svelte`**: Shows the watched date in its `Watched` row.
- **Both title addresses** pass the same facts.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Feature 1 owns `user_plays` and `user_unwatched`. |
| Routes | None added. `GET /api/v1/my/watched/{kind}/{key}`, `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}`. |
| `POST` body | `kind`, `tmdb_id` or `ref`, `season` and `episode` for one episode, `episodes: [{season, episode}]` (1 to 200) for several, neither for a movie, optional `watched_at` (RFC 3339 UTC, omitted means now). |
| `POST` answer | 201 `{ids, title_id, watched_at}`. |
| Kid rule | Feature 1's route filter and refusal. |
| New keys | `discover.titleWatched.saving` `Saving {done} of {total}`, `discover.titleWatched.failed` `Could not save. Try again.`, `discover.titleWatched.partial` `Marked {n} of {total} episodes`, `discover.titleWatched.undoFailed` `Could not undo`. |
| Days | Dates shown and picked follow the viewer's clock. |

### Data Flow
The button reads feature 1's per-title answer. The sheet builds the episode list from the data of phases 004 and 005, posts through `plays.svelte.ts` and keeps the returned ids for Undo. The store refresh updates the button, progress, ticks and cards.

### Upstream Files and Release Moves
Upstream files edited: `TitlePage.svelte`, `discover/index.ts`, `SeasonFolds.svelte` and `discover.json`. On a release move with `fork/repin.sh`, keep the new upstream code and re-apply the small mounts.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms phase 5 files, feature 1 routes and shared parts, and TargetPlays. Implementation adds the button, sheet host, `TargetPlays` mount with `seasonsOnly` and its test, `ontick` and `inlineQuestion` on the ticks, season controls, message keys and browser tests. Verification updates the design system folder and code skill in one task, then runs the checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The Mark watched button and its popover (desktop) or sheet (phone): movie, and show with next episode, season and whole show, then the When rows.
- The message with Undo, the green Watched button with its date, and the question about earlier episodes under the ticked row. Phone and desktop.
- A show outside the Library with its season list. Kid and signed out (no button), saving and failed.

Examples to learn from, in this folder:

- `context/inspiration/phone/IMDb - Marking a movie as watched - 01.webp`: the button stands full width near the other title actions
- `context/inspiration/phone/IMDb - Marking a movie as watched - 02.webp`: the message confirms and links to the history
- `context/inspiration/phone/Letterboxd - Marking a film as watched - 02.webp`: one sheet with watched, favourite and list actions
- `context/inspiration/phone/Google TV - Movie detail - 04.webp`: a watched control among labelled round actions
- `context/inspiration/phone/Apple Podcasts - Marking all episodes as played - 02.webp`: asking before a whole show is marked
- `context/inspiration/phone/Spotify - Marking as played - 05.webp`: a confirmation that offers to mark more
- `context/inspiration/phone/Fable - Editing streaks log - 04.webp`: marking against a chosen past day
- `context/inspiration/phone/Letterboxd - Adding a film to diary - 04.webp`: a log sheet with the date on its own row
- `context/inspiration/desktop/YouTube - Scheduling for later - 02.webp`: desktop date and time fields filled in already
- `context/inspiration/phone/Google TV - Movie detail - 02.webp`: the same control before marking, as a question
- `context/inspiration/desktop/Disney+ - Series detail - 04.webp`: a desktop series page with actions above the seasons
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 05.webp`: a desktop message with Undo after an action
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run every command from the root of the repository. Build and test from a clone path without spaces because the web build rejects spaces in the path per `specs/context/decisions/review-notes.md`.

| Command | Expected result |
|---|---|
| `(npm --prefix app/frontend run build)` | Exits 0 and runs `check-words.mjs`. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run test)` | Exits 0 with the new button and sheet tests and feature 1's plays tests. |
| `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` | Exits 0 with mark, episode 6 question with both buttons, Undo and outside-Library checks. |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=kid)` | Exits 0 with the Kid title mark rule. |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | Exits 0. It checks file size and the route table. No Go file changes here. |
| `(node design-system/scripts/check.mjs)` | Exits 0 after the title page README, screenshots, pictures and controls guide update. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

No full Go suite is needed for this frontend-only phase. The full Go suite is `make test` with its 25-minute limit because Go stops at 10 minutes by itself, per `specs/context/decisions/review-notes.md`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the movie slot and release date facts.
- `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` for season cards, dots menu, episode rows and hero actions.
- `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` for the progress panel and `nextEpisode`.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables/` for feature 1's `user_plays` and `user_unwatched` tables.
- `specs/006-f01-watched-history/004-personal-plays-api/` for the play routes, permission, scope, part owner and Kid rule.
- `specs/006-f01-watched-history/007-dates-and-month-api/` for the `episodes` list.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's `plays.ts`, `plays.svelte.ts` and `PlayTick.svelte`.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for feature 1's `DateSheet.svelte` the question about earlier episodes, and `episodes` and `inlineQuestion` of `PlayTick.svelte`.
- `specs/006-f01-watched-history/010-marks-outside-library/` for feature 1's `TargetPlays.svelte`.
- `specs/002-holyarrs-design-system/` for page docs, screenshots, `pictures.json`, `guides/controls.md` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for the general UI part recipe.
- Node, npm, `rg`, Vitest, Playwright and `bash` as the tools that run the Verify lines. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a mark calls the wrong route, writes for another person, marks an over-limit title for a Kid, loses the Undo state, causes duplicate plays, or fails the `titlebuttons` or `kid` browser project or the file size cap. Revert the phase commit or commits in `sofa-time` with `git revert <commit>` and rebuild the web app. No table, route, permission or stored row is created by this phase. Feature 1 rows already written stay in feature 1's tables and follow its normal delete and history tools. A reload drops any stale client state.
<!-- /ANCHOR:rollback -->

---
