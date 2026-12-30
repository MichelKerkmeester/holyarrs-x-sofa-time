---
title: "Feature Specification: Season tick and date sheets"
description: "Library show cards offer only one episode tick with today's date, so a person cannot mark a whole season in one step, pick another date, answer the question about earlier episodes or add a rewatch. Feature 2 also needs the same marking parts on the title page instead of a second copy."
trigger_phrases:
  - "mark controls and date sheets"
  - "season tick and date sheets"
  - "phase 8 mark controls and sheets"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Season tick and date sheets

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
| **Phase** | 8 of 10 |
| **Predecessor** | 007-dates-and-month-api |
| **Successor** | 009-watched-history-page |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes. The new marking parts are exported from `lib/mediafiles`, mounted on Library show cards without editing `TitlePage.svelte`, and the design system and code skill checks pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Watched history specification.

**Scope Boundary**: Adds reusable season tick, date sheet and mark sheet parts in `lib/mediafiles`, updates `PlayTick.svelte` to open the mark sheet for a later episode tick, extends the plays client and state helpers for season batches, date updates, the earlier-episode question and rewatches, and mounts the controls on `SeasonFolds.svelte` and `ShowPage.svelte`. It adds no backend route, table or history page and does not edit `TitlePage.svelte`.

**Dependencies**:
- `specs/006-f01-watched-history/007-dates-and-month-api` supplies the batch season request, the play date edit and the month read used by the date sheet.
- `specs/006-f01-watched-history/006-episode-tick` supplies `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, the base `mediafiles.json` keys and the `plays` Playwright project.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` supplies the merged title state used by season ticks and the earlier-episode question.
- `specs/context/decisions/shared-decisions.md` sections 3 and 4 set the marking parts, the rewatch row rule and the rule that feature 1 does not edit the title page.
- `specs/007-f02-title-page-buttons` consumes these parts on the title page in its mark watched phase.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` own the skill and design system files this phase updates.

**Deliverables**:
- `SeasonTick.svelte`, `DateSheet.svelte` and `MarkPlayedSheet.svelte` exported from `lib/mediafiles/index.ts`, which also explicitly exports all `plays.ts` helpers and the `plays.svelte.ts` state and actions, including `updatePlay` and `updatePlayDate`.
- `PlayTick.svelte` updated to open `MarkPlayedSheet.svelte` in episode mode when a tick has earlier unwatched aired episodes, with its optional `readonly` mode unchanged.
- Season batch, date update, date choice, earlier-episode question and rewatch helpers in `plays.ts` and `plays.svelte.ts` with tests in `plays.test.ts`.
- Library show controls mounted in `SeasonFolds.svelte` and `ShowPage.svelte`, with English keys in `messages/en/mediafiles.json` and browser checks in `app/tests/mediafiles/plays.spec.ts`.
- Updated design system planned list and page docs and updated code skill references and recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The single episode tick from phase 6 marks one episode with today's date and Undo. A Library show has no season tick, no way to pick just now, the release date or an earlier day, no question about earlier unwatched episodes and no way to add a rewatch. Feature 2 needs those controls on the title page too, so building them inside a show card would duplicate them.

### Purpose
Build the season tick, date sheet and mark sheet once as reusable parts, mount them on Library show cards, and let feature 2 use the same parts on the title page.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/mediafiles/MonthPicker.svelte app/frontend/src/lib/mediafiles/month-picker.ts 2>&1; rg -n 'type="(date|month)"' app/frontend/src/lib -g '*.svelte' | head
ls: app/frontend/src/lib/mediafiles/month-picker.ts: No such file or directory
ls: app/frontend/src/lib/mediafiles/MonthPicker.svelte: No such file or directory
app/frontend/src/lib/mediaservers/PlexPlayback.svelte:324:				<input id={uid + '-from'} class="input" type="date" bind:value={fields.from} max={fields.through || undefined} />
app/frontend/src/lib/mediaservers/PlexPlayback.svelte:327:				<input id={uid + '-through'} class="input" type="date" bind:value={fields.through} min={fields.from || undefined} />

ls app/frontend/src/lib/mediafiles/SeasonTick.svelte app/frontend/src/lib/mediafiles/DateSheet.svelte app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte app/frontend/src/lib/mediafiles/PlayTick.svelte 2>&1; rg -n "SeasonTick|DateSheet|MarkPlayedSheet|PlayTick" app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/ShowPage.svelte app/frontend/src/lib/mediafiles/index.ts || true
ls: app/frontend/src/lib/mediafiles/DateSheet.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/PlayTick.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/SeasonTick.svelte: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `SeasonTick.svelte`, `DateSheet.svelte`, `DayGrid.svelte` and `MarkPlayedSheet.svelte` under `lib/mediafiles`, with `SeasonTick` showing none, some or all state for the aired episodes of one season.
- Build `DateSheet` as the concept picture `k-date` shows it: the poster, the title "When did you watch it?", the line "{name}, S{season} E{episode}", a close button, three choices "Just now", "On release date" and "Pick a date" each with its date at the row end, a month grid from Monday to Sunday under Pick a date with previous and next month, the chosen day filled, today ringed and future days off, a "Watched again" button with the line "Adds a second play and keeps {date}", and "Save date".
- Use only aired episodes (`isAired` of phase 6) for season ticks, batches and the earlier-episode question.
- Ask before unticking a whole season, and give one Undo that brings back every play with its date.
- Update `PlayTick.svelte` so an episode tick with earlier unwatched aired episodes of the same season opens `MarkPlayedSheet.svelte` in episode mode. `Mark {list}` marks the earlier episodes and the ticked episode in one action. `Only this one` marks only the ticked episode. Closing the question (close button, Escape, Back or backdrop) marks nothing. `PlayTick` uses its `episodes` prop of phase 6 and reads the season with `loadSeasonEpisodes` when it is absent. With the optional `inlineQuestion` it asks under the ticked row, as picture `t-ask` shows, for the title page. Read-only mode sends no write.
- Extend `plays.ts` and `plays.svelte.ts` to build a season batch, add `updatePlay(id, watchedAt)` for `PUT /api/v1/my/plays/{id}` and its cache updating action `updatePlayDate(id, watchedAt)`, while keeping the phase 6 `PlayEpisode` and `PlayTarget` types, map episode numbers through `tmdb_season` and `tmdb_episode`, find earlier unwatched episodes of the same season, add a rewatch row and run Undo for every created row. An Undo of an untick puts each play back with its `import_run_id` (`shared-decisions.md` section 7 items 74 and 77).
- Mount `SeasonTick` and `PlayTick` from phase 6 on the season header and episode cards in `SeasonFolds.svelte` and on the no-TMDB fallback rows in `ShowPage.svelte`, using the show key passed by the caller without editing `TitlePage.svelte`.
- Add the English message keys in `messages/en/mediafiles.json`, extend `app/tests/mediafiles/plays.spec.ts` with season tick, date sheet, earlier-episode question and rewatch cases, and keep the `plays` project in `playwright.config.ts` updated.
- Update the design system planned list, the Library and title page docs and the code skill frontend references and UI part recipe.
- Add `MonthPicker.svelte` and `month-picker.ts` (shared decision 109): press the month heading of the grid, then a year, then a month. It stands inside `DateSheet.svelte`, so every place that uses the sheet has it. The floor is 1 January 1900 and no day after today can be reached.
- Show a play without a date in the sheets: Pick a date is chosen, no day is filled and Save date waits for a day.
- Raise the signal of phase 6 from `MarkPlayedSheet.svelte` for one movie, or for the last aired episode of a finished season. A season tick, a rewatch and a date change raise none.

### Out of Scope
- Any change to `TitlePage.svelte` or title page buttons - feature 2 owns the title page in `specs/007-f02-title-page-buttons` and mounts these parts.
- Backend route, table or migration changes - phases `004-personal-plays-api` and `007-dates-and-month-api` own the routes and tables.
- The Watched history page and entry menu - phase `009-watched-history-page`.
- The title page behind the date sheet in picture `k-date` (progress card, season rows with "Watched 9 Dec", scores and buttons) and opening the date sheet from a watched episode there - feature 2 builds them in `007/change-watched-date` with these parts.
- Titles outside the Library and `ref` keys for shows without a TMDB id - phase `010-marks-outside-library`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediafiles/SeasonTick.svelte` | Create | Season tick control with date, earlier-question and rewatch flow |
| `app/frontend/src/lib/mediafiles/DateSheet.svelte` | Create | Date choice sheet with Just now, Release date and Earlier day |
| `app/frontend/src/lib/mediafiles/DayGrid.svelte` | Create | Month grid of days for Pick a date |
| `app/frontend/src/lib/mediafiles/MonthPicker.svelte` | Create | Year and month choice behind the month heading |
| `app/frontend/src/lib/mediafiles/month-picker.ts` | Create | Floor, ceiling and day clamp helpers |
| `app/frontend/src/lib/mediafiles/month-picker.test.ts` | Create | Unit tests of those helpers |
| `app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte` | Create | Reusable mark sheet with earlier-episode question and rewatch |
| `app/frontend/src/lib/mediafiles/PlayTick.svelte` | Modify | Open the mark sheet in episode mode for a tick with earlier unwatched aired episodes |
| `app/frontend/src/lib/mediafiles/plays.ts` | Modify | Season batch, date update API helper, date and earlier-episode helpers plus key mapping |
| `app/frontend/src/lib/mediafiles/plays.svelte.ts` | Modify | Season state, date update cache action, mark actions and Undo actions |
| `app/frontend/src/lib/mediafiles/plays.test.ts` | Modify | Unit tests for season batch, dates, earlier question and rewatch |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Explicitly re-export all `plays.ts` helpers, the `plays.svelte.ts` state and actions, and the new components |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Modify | Mount season tick and keep episode ticks on show cards |
| `app/frontend/src/lib/shows/ShowPage.svelte` | Modify | Mount season tick and episode control on fallback rows |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | English keys for season tick, date sheet, earlier question and rewatch |
| `app/tests/mediafiles/plays.spec.ts` | Modify | Browser tests for the new marking controls |
| `design-system/planned.json` | Modify | Record the marking parts and their state |
| `design-system/planned.md` | Modify | Describe the marking parts in the planned list |
| `design-system/pages/library/[id]/README.md` | Modify | Note the season and episode marking controls |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Note the marking parts feature 2 mounts |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Add the plays state and optimistic update rule |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify | Add the sheet, tick and RTL rule for marking controls |
| `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md` | Modify | Add the marking part example and its checks |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `SeasonTick.svelte` shows none, some or all state for the aired episodes of one season and opens `MarkPlayedSheet.svelte`. Confirming sends the aired unwatched episodes through `plays.svelte.ts`, in batches of at most 200, and one Undo deletes every returned play id. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and covers a season batch of multiple episodes and its full Undo, a season with an unaired episode, and a season of 450 episodes sent in three requests. |
| REQ-002 | `DateSheet.svelte` offers Just now, On release date and Pick a date with every control and text of picture `k-date`. On release date is disabled when no release date is known and future days are off. A picked day or release date is saved as the earlier of 12:00 local time of that day and now, sent in UTC. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and checks the three choices, the disabled release date, the future day, and today picked before noon. |
| REQ-003 | `MarkPlayedSheet.svelte` asks once about earlier unwatched episodes of the same season when an episode is marked further on, marks them only when the answer is yes, and never asks again for the same action. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and checks one question and both answers. |
| REQ-004 | "Watched again" only adds plays through `POST /api/v1/my/plays`, keeps every earlier play and date, and Undo deletes only what it added. It hides nothing. The control appears for a watched title or episode, own or synced. When the only play is a synced one under 24 hours old, it first saves that time as an own play, so both viewings stay listed. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and checks that two rows remain and Undo removes the second only, for an own play, an old synced play and a synced play under 24 hours old. |
| REQ-005 | `SeasonFolds.svelte` and `ShowPage.svelte` mount the controls for a Library show, send TMDB or source numbers when the view remapped them, and `TitlePage.svelte` is unchanged. | `rg -n 'SeasonTick|PlayTick|MarkPlayedSheet' app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/ShowPage.svelte` prints matches in both files and `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing. |
| REQ-006 | Every new visible word sits in `messages/en/mediafiles.json`, and `season`, `date`, `earlier` and `rewatch` keys are used by the components. | `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found` and `rg -n 'mediafiles\.(mark|date|rewatch)\.' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` prints the new keys. |
| REQ-007 | The design system planned list and page docs describe the new marking parts, and the code skill state, accessibility and recipe pages carry the new rule. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-021 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-01 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The `plays` Playwright project covers one season mark with Undo, the earlier-episode question, the date sheet with release date and earlier day, a rewatch on an existing own play, and phone, light, dark and RTL rendering. | `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 and the new cases pass. |
| REQ-009 | Type check, lint and the whole frontend unit suite pass with no warning. | `(npm --prefix app/frontend run check)` exits 0, `(npm --prefix app/frontend run lint)` exits 0 and `(npm --prefix app/frontend run test)` exits 0. |
| REQ-010 | `plays.ts` exports `updatePlay(id, watchedAt)` for `PUT /api/v1/my/plays/{id}` with body `{ watched_at }` and reads the `{ id, watched_at }` answer. `plays.svelte.ts` exports `updatePlayDate(id, watchedAt)`, which calls `updatePlay`, updates the matching cached play date and refreshes the title state. `lib/mediafiles/index.ts` explicitly exports `playsNow`, `loadPlays`, `episodeStateOf`, `tickEpisode`, `untickEpisode`, `markMovie`, `markSeason`, `markEpisode`, `addRewatch`, `undoCreated`, `removeWatched`, `restoreWatched` and `updatePlayDate` from `./plays.svelte.ts`, all `plays.ts` helpers and types including `updatePlay`, and the three new components. Later phases import these names only through `#lib/mediafiles/index.ts`. | `rg -n 'playsNow|loadPlays|episodeStateOf|tickEpisode|untickEpisode|markMovie|markSeason|markEpisode|addRewatch|undoCreated|updatePlayDate|updatePlay|SeasonTick|DateSheet|MarkPlayedSheet' app/frontend/src/lib/mediafiles/index.ts` prints every name. |
| REQ-011 | `PlayTick.svelte` asks at every tick of a later episode, also with `ontick` (`shared-decisions.md` section 6 item 36). It opens `MarkPlayedSheet.svelte` in episode mode when the person ticks an episode with earlier unwatched aired episodes of the same season. With `ontick` it reads the title state first, asks, writes nothing, and calls `ontick` with the chosen episodes. Without `ontick`, `Mark {list}` marks the earlier episodes and the ticked episode in one action, and `Only this one` marks only the ticked episode. Closing the question writes nothing and calls no `ontick`. With no earlier unwatched aired episode, the tick keeps its phase 6 direct mark. `readonly` sends no write. The rule applies on a Library show card and on the title page through `SeasonFolds.svelte`. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and checks the earlier-unwatched trigger, the body of both answers and no request on close. `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 and ticks episode 6 on a Library show card and on the title page, sees one question, and checks both answers, plus the `ontick` answers. |
| REQ-012 | Unticking a watched season asks first. Yes removes the own plays of its episodes and hides the synced ones, and one Undo brings back every play with its date, its `import_run_id` and every old hidden time. | `plays.test.ts` covers a season with a rewatch, an imported play and a synced play, the question, the removal and the Undo, and `plays.spec.ts` covers no and yes. |
| REQ-013 | `PlayTick.svelte` finds the earlier episodes itself. It uses its `episodes` prop of phase 6, and without it `loadSeasonEpisodes`. It takes an optional `inlineQuestion`: the question then stands under the ticked row with `Mark Episodes 4 and 5 as watched too?`, `Only this one` and `Mark 4, 5 and 6`, and no sheet opens (`shared-decisions.md` section 7 item 79). | `plays.test.ts` covers the passed list, the read list, a show with no episode source, and both answers of the inline form. `rg -n 'inlineQuestion|episodes' app/frontend/src/lib/mediafiles/PlayTick.svelte` prints at least two lines. |
| REQ-014 | A season marked On release date gives each episode its own air day, one request per day, as `007/mark-watched-sheet` does on the title page. Pick a date and Just now give every episode the same time. | `plays.test.ts` marks a season with three air days and sees three requests with their days, under one Undo. |
| REQ-015 | A mark that fails part way keeps what was saved, stops, and says so: `mediafiles.mark.partial` with an Undo for the saved ids. A failed first request shows `mediafiles.plays.failed`, keeps the sheet open with the choice and writes nothing. Save date cannot be pressed twice. An Undo or restore that fails part way shows `mediafiles.plays.failed` and reads the state again. | `plays.test.ts` fails the second of three requests and the first of one, and presses Save twice. |
| REQ-016 | Every control of the sheets works by keyboard and screen reader as `plan.md` says. Focus goes to the chosen date row on open and back to the pressed tick on close. | `plays.spec.ts` opens the date sheet, picks a day with arrow keys and Enter, saves, and checks the focused element. |
| REQ-017 | The month heading of the date sheet opens a year list and then a month list, as `plan.md` says under "Month and Year Picker". A day in March 1994 is reached from today with four presses. No year before 1900 and no month or day after today can be chosen. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/month-picker.test.ts)` exits 0, and `plays.spec.ts` picks a day in March 1994 by clicks, by touch on a phone view and by keyboard alone. |
| REQ-018 | Escape in the picker goes one step back and leaves the sheet open. Focus lands as `plan.md` says in each step. The picker works in light, dark, right to left and at 390px. | `plays.spec.ts` presses Escape in Months and in Years, checks the focused element, and runs axe on both steps. |
| REQ-019 | A sheet opened on a play without a date fills no day and keeps Save date off until a choice is made. Remove marks and its Undo keep a missing date. | `plays.test.ts` checks the restore body with `date_unknown`, and `plays.spec.ts` opens such a play. |
| REQ-020 | `MarkPlayedSheet.svelte` raises the signal of phase 6 once for a movie and for the last aired episode of a finished season. A season tick, a rewatch and a date change raise none. | `plays.test.ts` counts the listener calls in each case. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The three new components are exported from `lib/mediafiles/index.ts` and `rg` finds them in `SeasonFolds.svelte` and `ShowPage.svelte`.
- **SC-002**: A season tick sends one batch request and Undo removes the whole group, while a second person sees none of it.
- **SC-003**: The date sheet matches picture `k-date`, refuses future dates and disables Release date when no date is known. The earlier-episode question appears once from an episode tick on a Library show card and on the title page, and from a later mark in the sheet.
- **SC-004**: The frontend check, lint, unit tests and `plays` browser tests exit 0, and the design system check and the citation check exit 0.
- **SC-005**: `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/007-dates-and-month-api` batch season request and date edit | Medium | Build the batch shape only from the request fields and answer fields named in phase 007 plan and run its tests first. |
| Dependency | `specs/006-f01-watched-history/006-episode-tick` plays state and `PlayTick` | Medium | Extend the existing plays store and part, and never create a second watched state file. |
| Dependency | `specs/007-f02-title-page-buttons` mounts the parts on the title page | Medium | Keep the parts self-contained with props and export them from `lib/mediafiles/index.ts`, and do not edit `TitlePage.svelte`. |
| Risk | Episode numbers move when a show uses another episode order | High | Send TMDB or source numbers using `tmdb_season` and `tmdb_episode` when present, keep `outside_order` on TMDB numbers, and test the mapping in `plays.test.ts`. |
| Risk | A season tick sends many episodes and Undo leaves some behind | Medium | Send one batch request, capture every returned id, delete all ids on Undo, and test a multi-episode season. |
| Risk | Edits to `SeasonFolds.svelte`, `ShowPage.svelte` and `mediafiles.json` conflict on a newer HolyArrs release | Medium | Keep each upstream edit to a small mount and append message keys at the end, then rebase by hand and rerun the frontend checks after `fork/repin.sh`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- May a dismissed question write? Decision: no. A person who opens it by mistake must be able to leave without a mark.
- Which time does a picked day or the release date store? Decision: the earlier of 12:00 local time on that day and now, sent in UTC. Just now stores the current time. So today can be picked in the morning.
- Where does the earlier-episode question live? Decision: this phase owns it. It stands in `MarkPlayedSheet.svelte` in episode mode, and with `inlineQuestion` under the row in `PlayTick.svelte`. Both forms use the same rule and answers. Without `inlineQuestion`, `PlayTick.svelte` opens the sheet when an episode tick has earlier unwatched aired episodes of the same season. It asks once per mark action about those episodes, and it is not asked for a season tick.
- Does pressing an already watched season tick remove the season or add a rewatch? Decision: it opens `MarkPlayedSheet.svelte` in rewatch mode, which offers a new rewatch row and keeps the first row. It also offers Remove marks, which asks first (REQ-012). Removing a single own play stays on the episode tick and the history page.
- What is the floor of the date? Decision: 1 January 1900, for every title. The release date is no floor, because an export can hold plays before release (`010-f05-import-history/context/sofa-time-format.md`).
- Which step comes first, year or month? Decision: year, so that an old date takes few presses.
- Does a season tick raise the score signal? Decision: no. It marks many episodes at once.
<!-- /ANCHOR:questions -->

---
