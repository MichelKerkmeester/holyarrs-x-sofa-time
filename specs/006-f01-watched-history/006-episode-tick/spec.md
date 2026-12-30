---
title: "Feature Specification: Episode tick on show cards"
description: "Add one tick to each episode card of a show in the Library so a signed-in person can mark an episode watched with today's date, undo it, and see the mark after reload."
trigger_phrases:
  - "episode tick"
  - "play tick show card"
  - "mark episode watched"
  - "phase 6 watched history"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Episode tick on show cards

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
| **Phase** | 6 of 10 |
| **Predecessor** | 005-synced-join-and-dedupe |
| **Successor** | 007-dates-and-month-api |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `npm --prefix app/frontend run check`, `lint`, `test` and `e2e -- --project=plays` exit 0, `node design-system/scripts/check.mjs` exits 0, and the citation check of the code skill exits 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Watched history specification.

**Scope Boundary**: Add the mediafiles plays module, the rune state cache, the `PlayTick` part, its mount on `SeasonFolds.svelte` and `ShowPage.svelte`, message keys, Vitest and Playwright tests, the `plays` Playwright project, the design-system planned entry and page notes, and the code skill references. No backend route or table changes and no edit to `TitlePage.svelte`.

**Dependencies**:
- `../003-plays-and-hidden-tables/` for the `user_plays` and `user_unwatched` tables.
- `../004-personal-plays-api/` for the play, delete, title state and hidden routes.
- `../005-synced-join-and-dedupe/` for the merged title state answer with `in_library`, `source`, `synced` and `play_id`.
- `specs/002-holyarrs-design-system/` for `design-system/planned.json`, `planned.md` and the two page READMEs.
- `specs/001-holyarrs-code-skill/` for the three frontend reference files under `fork/sk-code--holyarrs/references/frontend/`.
- `specs/context/decisions/shared-decisions.md` for the rule that feature 2 owns `TitlePage.svelte` and feature 1 builds the marking parts.

**Deliverables**:
- New `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, `plays.test.ts` under `app/frontend/src/lib/mediafiles`.
- Mounts in `SeasonFolds.svelte` and `ShowPage.svelte`, explicit exports in `mediafiles/index.ts` for the part, the `plays.ts` helpers and the `plays.svelte.ts` state and actions.
- New message keys in `messages/en/mediafiles.json`.
- New Playwright spec `app/tests/mediafiles/plays.spec.ts` and `plays` project in `playwright.config.ts`.
- Updated design-system planned list, two page READMEs and three code skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A show in the Library draws its episode cards in `SeasonFolds.svelte` on the title page (`app/frontend/src/lib/shows/SeasonFolds.svelte:96-106`) and in `EpisodeList.svelte` through `ShowPage.svelte` for a show without a TMDB id (`ShowPage.svelte:583`). Neither card has a watched tick. Today only `PUT /api/v1/titles/{id}/watched` exists for the owner (`routes_watched_local.go:17`), and `GET /api/v1/my/watched` returns counts per season only (`watched_mine.go:15`). A signed-in person cannot mark one episode as their own.

### Purpose
Put one accessible tick on each episode card of a Library show, save today's date as an own play, show a toast with Undo, keep the mark after reload, and hide a synced-only play when it is unticked.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/mediafiles/PlayTick.svelte app/frontend/src/lib/mediafiles/plays.ts 2>&1
ls: app/frontend/src/lib/mediafiles/plays.ts: No such file or directory
ls: app/frontend/src/lib/mediafiles/PlayTick.svelte: No such file or directory

rg -n "onFinishedPlay|reportFinished" app/frontend/src || echo 'no finished-play signal'
no finished-play signal
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `plays.ts` with the API client, target key rule, episode number rule, payload builders and pure state updates.
- Add `plays.svelte.ts` with one rune state cache per signed-in person, shared by every tick on a show, and clear it on sign-out.
- Add `PlayTick.svelte` with an accessible tick button, light and dark colors, right-to-left placement, a 44px touch target on coarse pointers and a focus ring.
- Add optional `readonly` display mode to `PlayTick` that shows the pressed state from the title answer with no press action and no write.
- Mount `PlayTick` on each episode card in `SeasonFolds.svelte` and in the `EpisodeList` action snippet of `ShowPage.svelte`.
- Show the tick only when the title state answer says `in_library: true`. Outside-Library marking stays out until phase 10.
- Put a tick only on an aired episode: its air day is known and not after today in the viewer's local time (`shared-decisions.md` section 7 item 44). `plays.ts` defines this once as `isAired(airDay, today)`.
- Send the show's TMDB id or a `ref` and the episode's TMDB or source numbers in `season` and `episode` to `POST /api/v1/my/plays`. Undo calls `DELETE /api/v1/my/plays/{id}`.
- Untick an own play by deleting the latest own id. When no own play of the episode is left and a synced play counts, hide it with `PUT /api/v1/my/unwatched` and `hidden_before` now. Untick a synced-only play the same way. Read the title state again after each untick, show the tick from that answer, and say "one play removed" when the episode is still watched. Every untick toast has an Undo that brings the play back with its date and `import_run_id` and puts the old hidden time back.
- Match a card to the title answer on `tmdb_season ?? season` and `tmdb_episode ?? episode`, because `season` and `episode` in the answer are display numbers.
- Add message keys under `mediafiles.plays.*`, Vitest tests beside the module, Playwright tests in `app/tests/mediafiles/plays.spec.ts`, and the `plays` project.
- Update the design-system planned entry and two page READMEs, and the three code skill references in the same commit.
- Define the signal for a finished movie or season (shared decision 110): `FinishedPlay`, `onFinishedPlay` and `reportFinished`, raised by `PlayTick` after the server saved the tick. Topic 012 listens to it and asks for a score. This phase shows no question.
- Add the optional `episodes` prop of `PlayTick` (the whole season with air days) and the loader `loadSeasonEpisodes` for a caller that passes none. Pass the season list from `SeasonFolds.svelte` and `ShowPage.svelte`.

### Out of Scope
- Date sheet, season ticks, earlier-episode question, title page mark sheet and rewatch action - owned by `../008-mark-controls-and-sheets/`.
- Watched history page and entry menu - owned by `../009-watched-history-page/`.
- Marks outside the Library, `ref` hardening and owner copy checks - owned by `../010-marks-outside-library/`.
- Backend route or table changes - owned by `../004-personal-plays-api/`, `../005-synced-join-and-dedupe/` and `../007-dates-and-month-api/`.
- Any edit to `app/frontend/src/lib/discover/TitlePage.svelte` - feature 2 owns the title page per `specs/context/decisions/shared-decisions.md`.
- Writing marks back to Plex, Jellyfin, Emby, Trakt or Simkl - the tick writes only personal tables and does not claim a server write.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediafiles/plays.ts` | Create | Plays API client, key and episode helpers, payload and pure state updates |
| `app/frontend/src/lib/mediafiles/plays.svelte.ts` | Create | Shared rune cache, load, tick, untick and sign-out reset |
| `app/frontend/src/lib/mediafiles/PlayTick.svelte` | Create | Accessible tick button for one episode or movie with optional `pending`, `ontick`, `pressed` and `readonly` |
| `app/frontend/src/lib/mediafiles/plays.test.ts` | Create | Vitest tests for helpers, payloads, toggle and undo |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export `PlayTick`, all `plays.ts` helpers, API calls and types, and `playsNow`, `loadPlays`, `episodeStateOf`, `tickEpisode` and `untickEpisode` from `plays.svelte.ts` |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Modify | Mount `PlayTick` on each episode card |
| `app/frontend/src/lib/shows/ShowPage.svelte` | Modify | Mount `PlayTick` in the episode action snippet for the no-TMDB fallback |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | Add `mediafiles.plays.*` words |
| `app/tests/mediafiles/plays.spec.ts` | Create | Playwright tests for tick, reload, Undo, person scope, hidden and off switch |
| `app/frontend/playwright.config.ts` | Modify | Add the `plays` project |
| `design-system/planned.json` | Modify | Add the `play-tick` planned entry |
| `design-system/planned.md` | Modify | Regenerate the planned table |
| `design-system/pages/library/[id]/README.md` | Modify | Record the episode tick on the Library title page |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the episodes tick and non-Library rule |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record the plays rune cache and sign-out reset pattern |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify | Record the tick aria, tap target and logical placement rule |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the `plays` project command and test file |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Each aired episode card of a Library show has one `PlayTick` in `SeasonFolds.svelte` and in the `ShowPage.svelte` fallback. An unaired episode and an episode without an air day have none. The tick is hidden when `in_library` is false or the state read fails. | `Playwright` in `app/tests/mediafiles/plays.spec.ts` finds `data-testid="play-tick"` on episode cards and finds none on a non-Library title page. `plays.test.ts` covers an air day of yesterday, today, tomorrow and none. |
| REQ-002 | Ticking an unticked episode sends `POST /api/v1/my/plays` with `kind: "show"`, `tmdb_id` or `ref`, and single `season` and `episode` fields using TMDB or source numbers. No `watched_at` is sent, so the server stores now in UTC as today's date. It reads `ids` (the first id is the created play id), `title_id` and `watched_at` from the 201 answer. The `episodes` list belongs to phase 7 and is not sent by this phase. | `(npm --prefix app/frontend run test)` passes a Vitest payload test and the Playwright test reads the saved play and sees today's UTC date. |
| REQ-003 | A successful tick shows a toast with an Undo action. Undo calls `DELETE /api/v1/my/plays/{id}` with the created id and returns the card to its prior state. | The Playwright test presses Undo and sees the tick return to off after reload. |
| REQ-004 | Unticking an own play deletes its latest own play id. If no own play is left and the merged row counts a synced play, it hides the synced play with `PUT /api/v1/my/unwatched` and `hidden_before` now. The title state is read again, a still watched episode stays ticked with the words for one removed play, and Undo brings back the play with its date and `import_run_id`. Unticking a synced-only play hides it the same way and it stays hidden after a later watch history read. | The Playwright test intercepts the state answer for a synced-only episode, presses the tick and sees one `PUT /api/v1/my/unwatched` body with `hidden_before`, then sees the hidden state after reload. A second case unticks an episode with two own plays, sees it still ticked, presses Undo and sees two plays with their dates. `plays.test.ts` checks that the Undo of an imported play sends its `import_run_id`. |
| REQ-005 | Tick state comes from `GET /api/v1/my/watched/{kind}/{key}`. Another sign-in sees only its own marks, the cache clears with `onSignedOut`, and own marks still show with Read watch history off. | The Playwright test signs in a member in a second browser context, sees no owner tick, adds a member tick, and checks the owner state is unchanged. A second test turns watch history off and sees the own tick. |
| REQ-006 | Episode numbers use TMDB or source numbers. `episodeNumbers(ep)` takes a local `EpisodeNumberInput` type with optional `tmdb_season`, `tmdb_episode` and `outside_order` and returns `tmdb_season ?? season` and `tmdb_episode ?? episode`. An `outside_order` episode keeps its numbers. `SeasonFolds` uses its metadata season and episode numbers, and `EpisodeView` in `lib/core/types.ts` does not need to declare the optional fields. `episodeStateOf` matches an answer row on `tmdb_season ?? season` and `tmdb_episode ?? episode`. | `plays.test.ts` covers a remapped episode and an `outside_order` episode with the expected payload, and `episodeStateOf` for an answer whose display numbers differ from its TMDB numbers. |
| REQ-007 | The key is the TMDB id when `extrasIdOf` accepts it. Otherwise the key is a `ref` built from the first non-empty id in `tvmaze`, `tvdb`, `imdb` order as `source:id`. The key is URL encoded in the route path. | `plays.test.ts` checks TMDB, copied TMDB, `tvmaze:82`, `tvdb:100` and encoded path cases. |
| REQ-008 | `PlayTick` has an accessible name from messages that is the same pressed or not, `aria-pressed`, a visible focus ring, logical `inset-inline-end` placement, a 44px minimum touch target on coarse pointers, and works in light, dark, right-to-left and at 390px width. | `npm --prefix app/frontend run e2e -- --project=plays` passes a phone and right-to-left check and axe finds no violation on the show page tick. |
| REQ-009 | Add `mediafiles.plays.*` keys to `messages/en/mediafiles.json` with plain English, no banned word, no em dash and no semicolon. | `rg -n '"mediafiles\.plays\.' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` lists the keys and `(npm --prefix app/frontend run build)` passes the word check. |
| REQ-010 | `app/tests/mediafiles/plays.spec.ts` exists and `playwright.config.ts` has a `plays` project with `testMatch: '**/mediafiles/plays.spec.ts'` and dependency `setup`. | `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 and lists the new tests. |
| REQ-019 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-01 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | Update the design system planned list and both page READMEs in the same commit as the screen. The planned id stays out of `components.json` and `pages.json`. | `(node design-system/scripts/check.mjs)` exits 0 and `rg -n 'play-tick' design-system/planned.json design-system/planned.md` prints the two entries. |
| REQ-012 | Update the three frontend code skill references with the new state, accessibility and test rules. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -n 'plays' fork/sk-code--holyarrs/references/frontend/state-and-runes.md fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints three lines. |
| REQ-013 | The phase edits no backend file and no `TitlePage.svelte`. The new shared part, the `plays.ts` helpers and the `plays.svelte.ts` state and actions are explicitly exported from `lib/mediafiles/index.ts`. | `rg -n 'PlayTick|playTarget|episodeNumbers|playBody|loadTitle|addPlay|removePlay|hidePlay|playsNow|loadPlays|episodeStateOf|tickEpisode|untickEpisode' app/frontend/src/lib/mediafiles/index.ts` prints every name and `! rg -n 'PlayTick' app/frontend/src/lib/discover/TitlePage.svelte && echo clean` prints `clean`. |
| REQ-014 | `PlayTick.svelte` accepts optional `pending`, `ontick`, `pressed` and `readonly`. `pressed` sets the pressed state in place of the title state. `ontick` gets the list of chosen episodes, and the caller then does the saving, the message and the Undo (`shared-decisions.md` section 7 item 48). Without them it reads `episodeStateOf` and uses the feature 1 store tick. With `ontick` it calls that callback on press, disables the button and sets `aria-busy` while `pending`, and does not require a title state load. With `readonly` true it shows the pressed or unpressed state from `episodeStateOf` with no press action and no write, and ignores `ontick`. Feature 3 passes `pending` and `ontick` and the `plays.ts` calls without its own client. Feature 2 phase 5 mounts it with `readonly` and no write callback. | `rg -n 'pending|ontick|pressed|readonly' app/frontend/src/lib/mediafiles/PlayTick.svelte` prints at least four lines and `plays.test.ts` covers the external callback and read-only paths. |
| REQ-015 | One tick runs one write at a time. A press or Enter while its write runs does nothing. The button keeps focus, has `aria-busy="true"` and `aria-disabled="true"`, and changes its pressed state only when the server answered. A double press never makes a second play. The server also guards the same tick twice within two minutes and answers with the play that exists (`006/personal-plays-api`, shared decision 89), so the tick takes the answered id as it is. | `plays.test.ts` presses twice before the answer and sees one `POST`. |
| REQ-016 | A failed or offline write leaves the tick as it was, shows the failure toast and reads the title state again. A `404` on `DELETE` means another tab removed the play and is not a failure. A failed title read shows `mediafiles.plays.readFailed` once for that title and no ticks. A `404` read shows nothing. A mounted show reads its state again, so a mark made on another device appears on the next visit. After a successful write the Library card marks are refreshed with `refreshWatched()`. | `plays.test.ts` covers a failed `POST`, a `404` `DELETE`, a failed read and a `404` read. |
| REQ-017 | `PlayTick` raises the signal of `plan.md` after a saved tick of a movie, or of the last aired episode of a season that is then finished, and in no other case. With `ontick` it raises it only when `ontick` answers `true`. `onFinishedPlay`, `reportFinished`, `FinishedPlay`, `finishesSeason` and `loadSeasonEpisodes` are exported from `lib/mediafiles/index.ts`. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and covers each row of the signal table, a season with an episode still to come, a season without air days, specials and a removed listener. |
| REQ-018 | A play without a date keeps the episode ticked. The Undo of its untick sends `date_unknown: true` and the old `import_run_id`, never a new date. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and checks the Undo body of a play with `watched_at` `""`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check)` exits 0 with no warning.
- **SC-002**: `(npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0 and includes `plays.test.ts`.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 after a build from a clone path without spaces.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- **SC-005**: A person ticks one episode of a Library show, sees the tick after reload, sees Undo remove the own mark, and another sign-in sees no tick of that person.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../005-synced-join-and-dedupe/` title state fields | High | Keep the field names in `plays.ts` in one type and one mapper. If the backend answer differs, change only that mapper and its test. |
| Dependency | Design system folder from `specs/002-holyarrs-design-system/` and code skill folder from `specs/001-holyarrs-code-skill/` | Med | Run this phase after their page and reference phases exist. Name the exact file paths in `tasks.md`. |
| Risk | `TitlePage.svelte` is owned by feature 2 and must not be edited | High | Mount the tick inside `SeasonFolds.svelte` using its `tmdb` prop and the API `in_library` answer. No prop is needed from `TitlePage.svelte`. |
| Risk | Episode numbers differ between the show's chosen order and TMDB | High | Send `tmdb_season ?? season` and `tmdb_episode ?? episode`, keep `outside_order` source numbers, and cover both in `plays.test.ts`. |
| Risk | A stale cache shows one person's tick to the next person | High | Reset `playsNow` in `onSignedOut` and key the cache by kind and key. Test two browser contexts. |
| Risk | The web build fails on a folder path with a space | Med | Run `npm` checks and the e2e build from a clone on a path without spaces per review note 001. |
| Risk | A planned id leaks into a real design-system manifest | Low | Add `play-tick` only to `planned.json`, `planned.md` and the page notes. Run `node design-system/scripts/check.mjs`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Tick position on a shelf card: decision is overlay at the logical inline end of the still in `SeasonFolds`, and a trailing action in `EpisodeList` on `ShowPage`. Both use the same part and `data-testid="play-tick"`.
- Icon: decision is the existing `check` icon in `Icon.svelte`. No new icon path is added.
- Undo after unticking: decision is every untick toast has an Undo, so no history gets lost (`shared-decisions.md` section 7 item 42). A hidden synced play is shown again by writing the old `hidden_before`, or `1970-01-01T00:00:00Z` when there was none.
- Tick state before the title answer arrives: decision is the tick is hidden until the answer is loaded, so a card never flashes the wrong state.
- Non-Library show page: decision is the tick stays hidden in this phase. Phase 10 adds `TargetPlays`.
- Movie tick: decision is `PlayTick` accepts `kind: "movie"` with season and episode `0`, but this phase mounts it only on show episode cards. Movies arrive in phase 8.
- Which tick finishes a season? Decision: only a tick of its last episode, as shared decision 110 says. A gap filled later gives no signal, and the season stands in Still to rate.
<!-- /ANCHOR:questions -->

---
