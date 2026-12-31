---
title: "Feature Specification: Phase 6: Mark watched menu, sheet and episode ticks"
description: "Give a signed-in person a labelled Mark watched button in the title hero, a menu on desktop and sheet on phone for the next episode, a season, the whole show or a movie with a date, feature 1's shared episode ticks and mark sheet with the earlier-episode question and Undo, and the season list of feature 1's TargetPlays part on titles outside the Library, through feature 1's plays routes and store."
trigger_phrases:
  - "mark watched sheet"
  - "title page mark watched button"
  - "mark watched episode ticks"
  - "phase 6 title page buttons"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: mark-watched-sheet

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 6 of 11 |
| **Predecessor** | 005-watched-progress-episode-ticks |
| **Successor** | 007-change-watched-date |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the `titlebuttons` and `kid` browser projects pass, and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Add the Mark watched button, its popover and sheet, the toasts with Undo, the watched state of the button, and the title page wording of the episode tick. All writes call feature 1's play routes. This phase defines no table, route, permission or part owner entry, adds no list or heart button, and builds no second play client, per-title store, tick or date picker.

**Dependencies**:
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the movie download slot, the facts card and release date facts.
- `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` for season cards, dots menu, episode rows and the feature 1 ticks.
- `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` for the progress panel and `nextEpisode`.
- `specs/006-f01-watched-history/004-personal-plays-api/` for `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}` and `GET /api/v1/my/watched/{kind}/{key}`.
- `specs/006-f01-watched-history/007-dates-and-month-api/` for the `episodes` list of `POST /api/v1/my/plays`.
- `specs/006-f01-watched-history/006-episode-tick/` for `plays.ts`, `plays.svelte.ts` and `PlayTick.svelte`.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for `DateSheet.svelte`, the question about earlier episodes and the optional `episodes` and `inlineQuestion` of `PlayTick.svelte`.
- `specs/006-f01-watched-history/010-marks-outside-library/` for `TargetPlays.svelte`, its form with only the list of seasons and its test `title-page.test.ts`.
- `specs/002-holyarrs-design-system/` for the title page README, screenshots, `pictures.json`, `guides/controls.md` and its check command.
- `specs/001-holyarrs-code-skill/` for the general UI part recipe.

**Deliverables**:
- `TitleWatchedButton.svelte` and `TitleWatchedSheet.svelte` with Vitest tests.
- The `ontick` and `inlineQuestion` wiring of the title page ticks, the season mark entries and the placement of `TargetPlays.svelte`.
- Message keys, Playwright coverage, design system page and code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The title page shows no Mark watched button. A signed-in person cannot mark the next episode, a season, the whole show or a movie watched from it, and cannot mark a title before it enters the Library. The only existing write route on titles is owner-only and stores shared marks, not personal plays.

### Purpose
Give a signed-in person one labelled Mark watched flow on every title page, with the choices, dates, messages and Undo of the concept page, on top of feature 1's routes and shared parts.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the repository root.

```text
$ rg -n "my/plays|TitleWatchedButton|TitleWatchedSheet|TargetPlays" app/frontend/src app/backend/internal app/backend/tools/structurecheck/testdata/route-table.txt || rg -n "GET /api/v1/my/watched|PUT /api/v1/titles/\{id\}/watched" app/backend/tools/structurecheck/testdata/route-table.txt
243:GET /api/v1/my/watched auth=signed_in scope=read assurance=false part=media
891:PUT /api/v1/titles/{id}/watched auth=owner scope=admin assurance=false part=media
```

The first search prints nothing, so no play route call or title mark component exists today. Only the signed-in watched read and the owner-only title watched write route exist.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- A labelled `Mark watched` button stands in the part of the action row after Trailer, for every title, in the Library or not. It is hidden when signed out, for a Kid on a title outside the Library, and when the play route answers 404 or 405.
- It opens a popover on desktop and a sheet on phone (poster, `Mark as watched`, the title name, close X). A show asks `What did you watch?` with `S2 E4` marked `Next up` and preselected, `Season 2` with its episode count and `Whole show` with its episode count. Then `When?` has the rows `Just now` with today's date, `On release date` with the date, and `Pick a date`. A movie asks `When did you watch it?` with the same three rows. Pressing a row saves. `Pick a date` opens feature 1's `DateSheet.svelte`. `On release date` is disabled when unknown and no future date is sent.
- Season and whole show marks take the aired episodes that are not watched yet, so no play is doubled and nothing is removed. Specials are not part of the whole show. A choice with nothing left is not offered. The next episode comes from `nextEpisode` of phase 005.
- Writes go through feature 1's `plays.ts` and `plays.svelte.ts`. One episode sends `season` and `episode`, a movie neither, several episodes send `episodes` in requests of at most 200. With `On release date` each episode gets its own air day, one request per day. All returned `ids` of one mark feed one Undo.
- After a mark a toast with `Undo` reads `S2 E4 marked watched. Next is S2 E5.` (phone `S2 E4 marked watched`), `Season 2 marked watched`, `Whole show marked watched` or `Marked watched`.
- A movie with a play, or a show with every aired episode watched, turns the button into a green `Watched` button with `Watched 22 Dec 2026` beside it, and fills the `Watched` row of the movie facts card. A partly watched show keeps `Mark watched`. Phase 007 adds the menu on the green button. Marking a movie outside the Library does not add it, and `Download when released` stays.
- Episode ticks are feature 1's `PlayTick`, already active. On an unwatched row of a show in the Library the title page passes `ontick` and `inlineQuestion`, and the season's `episodes` it has loaded (`PlayEpisode[]` with `air_day`). `006/mark-controls-and-sheets` owns all three and the question itself (shared decisions section 7.79). The question shows under the ticked row as `Mark Episodes 4 and 5 as watched too?` with `Only this one` and `Mark 4, 5 and 6`. `ontick` gets the chosen episodes, and the title page saves them, shows the toast above and offers Undo. A watched row gets no `ontick`, so feature 1's tick unticks it with its own Undo. This phase does not edit `PlayTick.svelte` and builds no second question. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79).
- The season dots menu gets `Mark season watched` and the opened season gets the button `Mark season watched` (phone `Mark watched`). Both open the sheet at the `When?` rows for that season. The dots menu now shows for every signed-in person who may mark.
- For a show outside the Library, `TitlePage.svelte` also mounts feature 1's `TargetPlays.svelte` under the hero with `seasonsOnly`, so it draws only the list of seasons, with `kind`, ids, `name`, `seasons` and `releaseDate` (shared decisions sections 6.26 and 7.80). The Mark watched button above stays the only Mark watched control for the whole title. `006/marks-outside-library` defines `seasonsOnly`. The page draws only one Mark watched control. A movie outside the Library uses the button above and no second control. A Kid sees neither.
- After each mark and Undo, feature 1's store and `refreshWatched()` refresh progress, ticks and Library cards.
- Add English message keys, unit tests, browser coverage, design system docs and the code skill recipe.

### Out of Scope
- Changing the watched date, removing a mark and Watched again - owned by `007-change-watched-date`.
- Lists button, favourite heart and the Watchlist words - owned by `008-lists-and-favourite-buttons`.
- The phone Download bar - owned by `009-phone-bar-and-polish`.
- New tables, migrations, routes, permission keys, scope rows, part owner rows or Kid rules - feature 1 owns them.
- Editing `TargetPlays.svelte` or `PlayTick.svelte` - feature 1 creates them.
- The owner-only `PUT /api/v1/titles/{id}/watched` route - kept and not called here.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | Create | Mark watched button, green watched state and date |
| `app/frontend/src/lib/discover/TitleWatchedButton.test.ts` | Create | Unit tests for visibility and states |
| `app/frontend/src/lib/discover/TitleWatchedSheet.svelte` | Create | Popover or sheet with scope and date choices, writes and Undo |
| `app/frontend/src/lib/discover/TitleWatchedSheet.test.ts` | Create | Unit tests for choices, route bodies, batches and Undo |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Mount the button after Trailer |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Pass title facts and mount the season list of `TargetPlays` for a show outside the Library |
| `app/frontend/src/lib/discover/TitleMovieFacts.svelte` | Modify | Fill the `Watched` row |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export the new components |
| `app/frontend/src/lib/shows/SeasonCard.svelte` | Modify | `Mark season watched` in the dots menu |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Modify | Opened season button, `ontick` and `inlineQuestion` on the ticks |
| `app/frontend/src/lib/discover/title-page.test.ts` | Modify | Phase 10 of feature 1 asserts that `TitlePage.svelte` does not import `TargetPlays`. It now asserts the mount |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | English keys under `discover.titleWatched.*` |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Add mark, tick, earlier-episode question, Undo, TargetPlays and Kid browser checks |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record Mark watched menu, sheet, marked state, earlier-episode question and outside-Library marking |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Capture the Mark watched and marked title page states |
| `design-system/pictures.json` | Modify | Record the new pictures and hashes |
| `design-system/guides/controls.md` | Modify | Record the Mark watched button, sheet and tick control rules |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the mark flow, shared part reuse and Undo rules to the UI part recipe |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A labelled `Mark watched` button stands in the part of the action row after Trailer, for every title, in the Library or not. It is hidden when signed out, for a Kid on a title outside the Library, and when the play route answers 404 or 405. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedButton.test.ts)` exits 0, with a movie outside the Library and a Kid. |
| REQ-002 | It opens a popover on desktop and a sheet on phone (poster, `Mark as watched`, the title name, close X). A show asks `What did you watch?` with `S2 E4` marked `Next up` and preselected, `Season 2` with its episode count and `Whole show` with its episode count. Then `When?` has the rows `Just now` with today's date, `On release date` with the date, and `Pick a date`. A movie asks `When did you watch it?` with the same three rows. Pressing a row saves. `Pick a date` opens feature 1's `DateSheet.svelte`. `On release date` is disabled when unknown and no future date is sent. Season and whole show marks take the aired episodes that are not watched yet, so no play is doubled and nothing is removed. Specials are not part of the whole show. A choice with nothing left is not offered. The next episode comes from `nextEpisode` of phase 005. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 and covers each choice, unaired episodes, a finished season and a disabled release date. |
| REQ-003 | Writes go through feature 1's `plays.ts` and `plays.svelte.ts`. One episode sends `season` and `episode`, a movie neither, several episodes send `episodes` in requests of at most 200. With `On release date` each episode gets its own air day, one request per day. All returned `ids` of one mark feed one Undo. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 with a show of more than 200 episodes. `test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && echo shared` prints `shared`. |
| REQ-004 | Episode ticks are feature 1's `PlayTick`, already active. On an unwatched row of a show in the Library the title page passes `ontick` and `inlineQuestion`, and the season's `episodes` it has loaded (`PlayEpisode[]` with `air_day`). `006/mark-controls-and-sheets` owns all three and the question itself (shared decisions section 7.79). The question shows under the ticked row as `Mark Episodes 4 and 5 as watched too?` with `Only this one` and `Mark 4, 5 and 6`. `ontick` gets the chosen episodes, and the title page saves them, shows the toast above and offers Undo. A watched row gets no `ontick`, so feature 1's tick unticks it with its own Undo. This phase does not edit `PlayTick.svelte` and builds no second question. | The `titlebuttons` project ticks episode 6, sees the question under the row and covers both buttons and Undo, and unticks a watched row. `--project=plays` still passes. |
| REQ-005 | After a mark a toast with `Undo` reads `S2 E4 marked watched. Next is S2 E5.` (phone `S2 E4 marked watched`), `Season 2 marked watched`, `Whole show marked watched` or `Marked watched`. Undo deletes each created play through `DELETE /api/v1/my/plays/{id}` (204) and the page refreshes. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 with the toast words and Undo calls. |
| REQ-006 | The season dots menu gets `Mark season watched` and the opened season gets the button `Mark season watched` (phone `Mark watched`). Both open the sheet at the `When?` rows for that season. The dots menu now shows for every signed-in person who may mark. | The `titlebuttons` project marks a season from the dots menu and from the opened season. |
| REQ-010 | For a show outside the Library, `TitlePage.svelte` also mounts feature 1's `TargetPlays.svelte` under the hero with `seasonsOnly`, so it draws only the list of seasons, with `kind`, ids, `name`, `seasons` and `releaseDate` (shared decisions sections 6.26 and 7.80). The Mark watched button above stays the only Mark watched control for the whole title. `006/marks-outside-library` defines `seasonsOnly`. The page draws only one Mark watched control. A movie outside the Library uses the button above and no second control. A Kid sees neither. | The `titlebuttons` project sees the control on a show outside the Library, and the `kid` project sees none. `(rg -q 'seasonsOnly' app/frontend/src/lib/discover/TitlePage.svelte && echo ok)` prints `ok`, and the page holds one `Mark watched` button. |
| REQ-011 | A movie with a play, or a show with every aired episode watched, turns the button into a green `Watched` button with `Watched 22 Dec 2026` beside it, and fills the `Watched` row of the movie facts card. A partly watched show keeps `Mark watched`. Phase 007 adds the menu on the green button. Marking a movie outside the Library does not add it, and `Download when released` stays. | The `titlebuttons` project marks a movie outside the Library and sees the green button, the date and the facts row. |
| REQ-014 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-012 | Opening the popover or sheet reads the title's plays again (`loadPlays`), so a mark made in another tab is not made twice. The server also answers a tick without a date, made again within two minutes, with the play that exists (`006/personal-plays-api`, shared decision 89). While a save runs, the pressed row is busy and every choice and row ignores presses. A failed save keeps the sheet open with a toast. When a later request of one mark fails, a toast reads `Marked {n} of {total} episodes` with Undo for what was saved, and the sheet closes. Escape or X closes, writes nothing when no row was pressed, and focus returns to the control that opened it. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 with a double press, a first request that fails and a second batch that fails. |
| REQ-007 | New English keys live under `discover.titleWatched.*` in `discover.json`, with no banned words. | `(npm --prefix app/frontend run build)` exits 0. |
| REQ-008 | The browser spec covers the marks, the question, Undo and the Kid rule in light and dark, desktop and phone, and right to left. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons && npm --prefix app/frontend run e2e -- --project=kid)` exits 0. |
| REQ-009 | The design system title page README, screenshots and `pictures.json`, the controls guide and the code skill recipe change in the same commit. | `rg -q 'Mark watched' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'Mark watched' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`. `(node design-system/scripts/check.mjs)` exits 0. |
| REQ-013 | The `ontick` of the title page answers `true` after a save. A movie marked in the sheet, or the last aired episode of a season that is then complete, calls `reportFinished` of `lib/mediafiles/index.ts` with the `FinishedPlay` of `006/episode-tick`. A season or whole show mark and an episode that fills an older gap call nothing (shared decisions 110, 124 and 125). | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 with the movie, last episode, gap and season cases. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A signed-in person marks the next episode, a season, the whole show or a movie, in the Library or not.
- **SC-002**: Ticking a later episode asks about the earlier ones under the row.
- **SC-003**: Undo removes exactly the created plays, and progress, ticks and cards refresh.
- **SC-004**: `titlebuttons`, `plays` and `kid` browser projects pass, and the design system check exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 1 routes, `plays.svelte.ts`, `PlayTick` with `inlineQuestion`, `DateSheet` and `TargetPlays` with `seasonsOnly` | High | Wait for feature 1. Keep field mapping in feature 1's client. |
| Risk | A tick with `ontick` saves nothing when the page does not save it | Med | Test the tick, the question and Undo in `titlebuttons`, and run the `plays` project. |
| Risk | A whole show by release date sends many requests | Med | Group by air day, disable the button while saving and keep every returned id for Undo. A failed request removes the ids already created and shows a failure toast. |
| Risk | A Kid marks a title outside the Library | High | Hide the controls and rely on the route refusal. |
| Risk | Clicking twice sends duplicate plays | Med | Disable while busy. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Where does the earlier-episode question live? Decision: feature 1 owns it in `006/mark-controls-and-sheets`. The title page asks for the inline form with `inlineQuestion`, as the concept page shows it.
- Which control marks a title outside the Library? Decision: the same button as inside the Library. `TargetPlays` is added only with `seasonsOnly` for a show outside the Library, so the page draws one Mark watched control.
- Do Kids write own plays? Decision: follow feature 1's rule, Kids manage their own Library plays and cannot mark a title outside the Library.
<!-- /ANCHOR:questions -->

---
