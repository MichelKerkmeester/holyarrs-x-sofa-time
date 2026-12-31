---
title: "Feature Specification: Phase 9: tick-moves-row"
description: "The Watch page shows the next episode but has no tick that records it as watched. A person who ticks an episode has to leave the page or reload, counts do not move and the row stays in place. This phase adds the tick to the list row, the desktop poster card and the header, advances the row to the following episode, raises the watched count, moves the row to the top and offers Undo, and restores the previous state when a mark fails."
trigger_phrases:
  - "tick moves row"
  - "phase 9 tick moves row"
  - "watch page tick"
  - "up next tick undo"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: tick-moves-row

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
| **Phase** | 9 of 11 |
| **Predecessor** | 008-up-next-own-marks |
| **Successor** | 010-watch-tab-and-movies |
| **Handoff Criteria** | Ticking the next episode on `/watch` calls the feature 1 mark route, advances the row to S2 E4 style next values, raises the watched count, moves the row to the top under Last watched and offers Undo, a failed mark restores the previous state, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Up next specification.

**Scope Boundary**: Add the tick control to `UpNextRow.svelte`, `PosterCell.svelte` and `UpNextHero.svelte`, add `watch-tick.ts` for optimistic state, Undo and rollback using feature 1 `addPlay` and `removePlay`, wire state and toasts in `routes/watch/+page.svelte` and `routes/watch/up-next/+page.svelte`, add messages in `watch.json`, add unit and e2e tests, and update the Watch design system page and two code skill files. No backend route, table, migration or Up next answer change.

**Dependencies**:
- `../002-up-next-backend/` for `GET /api/v1/my/up-next` and its show, next and count fields
- `../003-watch-page-list-view/` for `routes/watch/+page.svelte`, `watch-view.ts`, `UpNextRow.svelte`, `watch.json`, the `watch` Playwright project and the watch design system page
- `../004-poster-grid-view/` for `PosterCell.svelte`
- `../006-watch-page-groups/` for the group split, hero and last watched sort
- `../007-download-ask-and-panel/` for the row and card download controls that sit beside the tick
- `../008-up-next-own-marks/` for own marks in the Up next answer
- `../../006-f01-watched-history/004-personal-plays-api/` for `POST /api/v1/my/plays` and `DELETE /api/v1/my/plays/{id}`
- `../../006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/` for the shared tick part and Undo toast rules

**Deliverables**:
- `app/frontend/src/lib/mediafiles/watch-tick.ts` with snapshot, optimistic tick, server refresh adapter, Undo restore and failure rollback. It is given feature 1 `addPlay` and `removePlay` from `plays.ts` and builds no second client
- Tick controls on `UpNextRow.svelte`, `PosterCell.svelte` and `UpNextHero.svelte`, wired in both Watch routes
- `watch.json` keys for the watched toast with the next episode, the no-next toast, the shorter phone toast, Undo and failure messages
- `watch-tick.test.ts`, extended `watch-view.test.ts` and `app/tests/upnext/watch-tick.spec.ts`
- Updated `design-system/pages/watch/README.md`, after-tick pictures under `design-system/pages/watch/screenshots/`, and updated code skill state files
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Watch page from phases 003 to 007 lists each show with its next episode, watched and left counts, server state and Download action, but it has no tick beside the next episode. Feature 1 adds the signed-in mark route `POST /api/v1/my/plays` and Undo `DELETE /api/v1/my/plays/{id}`, and the shared tick part, yet nothing calls them from Up next. A person who finishes S2 E3 cannot mark it from the row, the row keeps showing S2 E3 with the old aired episode count and stays in its old place, and the person must open the title page or reload.

### Purpose
Ticking the next episode from a list row or poster cell marks it watched, advances the row to the following episode, raises the watched count, moves the row to the top under Last watched, offers Undo and restores the previous state if the mark fails.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls app/frontend/src/routes/watch app/frontend/src/lib/mediafiles/UpNextRow.svelte app/frontend/src/lib/mediafiles/watch-tick.ts 2>&1
ls app/frontend/src/lib/core/i18n/messages/en/watch.json 2>&1
rg -n "my/plays" app/frontend/src | wc -l
ls: app/frontend/src/lib/mediafiles/UpNextRow.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/watch-tick.ts: No such file or directory
ls: app/frontend/src/routes/watch: No such file or directory
ls: app/frontend/src/lib/core/i18n/messages/en/watch.json: No such file or directory
       0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the feature 1 `PlayTick` to the next episode in `UpNextRow.svelte`, `PosterCell.svelte` and `UpNextHero.svelte` with props `kind`, `target`, `season`, `episode`, `displaySeason`, `displayEpisode`, `name`, `pressed={false}`, `pending` and `ontick`. A poster card shows the tick from 768 px up only, as the pictures do. The label comes from `PlayTick` itself. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase passes no `episodes`.
- `PlayTick` asks the earlier-episode question itself and calls `ontick` with the chosen episodes (shared decision 48). The page saves them, shows the message and offers Undo, and `ontick` answers `true` after the save (shared decision 124). No second question is added.
- The Up next answer holds no episode list, so this phase passes no `episodes` prop. `PlayTick` then reads the episodes and their air days itself, as `006/mark-controls-and-sheets` defines it (shared decision 79).
- Add `watch-tick.ts` with pure functions for optimistic state, sorting to the top, snapshot restore, server answer replace, row drop on last episode and rollback on failure. It is given `addPlay` and `removePlay` and builds no second play client.
- Wire both Watch routes so a tick calls `addPlay` once for each chosen episode, refreshes `GET /api/v1/my/up-next`, moves the row to the top under Last watched, shows the watched toast with Undo and restores the previous state when a mark fails. Plays already created by the failed press are removed. Undo removes every created play. The header show does not change after a tick.
- Add `watch.json` keys for the watched toast with next episode, without next, the phone form "{name} S{season} E{episode} watched", Undo and the two failure messages.
- Add `watch-tick.test.ts`, extend `watch-view.test.ts` and add `app/tests/upnext/watch-tick.spec.ts` through the existing `watch` Playwright project.
- Update `design-system/pages/watch/README.md` and after-tick pictures, and update `references/recipes/frontend/add-state.md` and `references/frontend/state-and-runes.md` in the code skill.

### Out of Scope
- Backend mark routes, hidden route and `user_plays` and `user_unwatched` tables - owned by `../../006-f01-watched-history/003-plays-and-hidden-tables/` and `004-personal-plays-api/`
- Up next endpoint fields, merge rules and history-off behavior - owned by `../002-up-next-backend/` and `../008-up-next-own-marks/`
- The shared tick part, date sheet, season tick and earlier-episode question - owned by `../../006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/`. This phase reuses them, including the `PlayTick` optional `pending`, `pressed` and `ontick` props and `addPlay` and `removePlay`.
- Watch page layout, view switch, groups, hero, split days and Download actions - owned by `../003-watch-page-list-view/` to `../007-download-ask-and-panel/`
- New backend routes, tables, migrations or answer fields - none are added here
- New design system scripts or a new page folder - created in topic 002 and earlier phases of this topic

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Own tick state, call mark and Undo, refresh the answer, pass ticking rows and callbacks to rows, cards and the header |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Modify | The same tick wiring for the cards of the Up next page |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | Modify | Place the tick between the `actions` and `more` snippets |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | Modify | Place the shared tick part for the next episode beside the existing Download control with the feature 1 props and `ontick` callback |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Modify | Place the same tick part on the poster card with the same props and callback |
| `app/frontend/src/lib/mediafiles/watch-tick.ts` | Create | Optimistic tick, snapshot, refresh replace, Undo restore and rollback helpers. Uses the `addPlay` and `removePlay` it is given |
| `app/frontend/src/lib/mediafiles/watch-tick.test.ts` | Create | Vitest tests for optimistic state, raw episode mapping, refresh replace, drop, Undo and rollback |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | Add the raw episode and move-to-top helpers for move-to-top and tick wording |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Cover type adapters, move-to-top order and no-next wording |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export `watch-tick.ts` helpers and types for the page |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | Add watched, Undo and failure messages |
| `app/tests/upnext/watch-tick.spec.ts` | Create | Playwright test for list row tick, poster cell tick, top move, Undo, failed mark restore and phone layout |
| `design-system/pages/watch/README.md` | Modify | Document the tick, the watched toast, Undo, rollback and the after-tick state |
| `design-system/pages/watch/screenshots/` | Modify | After-tick desktop and phone pictures in light and dark, and refreshed page hashes |
| `sk-code--holyarrs/references/recipes/frontend/add-state.md` | Modify | Record the optimistic tick state, snapshot and rollback recipe |
| `sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record the pending row key, restore order and refresh sequence rules |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `UpNextRow`, `PosterCell` from 768 px up and `UpNextHero` show the shared feature 1 `PlayTick` for the next episode with props `kind`, `target`, `season`, `episode`, `displaySeason`, `displayEpisode`, `name`, `pressed={false}`, `pending` and `ontick`, and no `episodes` prop, disabled while that show is pending. | `npm --prefix app/frontend run e2e -- --project=watch --grep "tick control"` exits 0 and the test finds the tick on a list row, a desktop poster card and the header, and none on a phone poster card. |
| REQ-002 | Ticking marks the chosen episodes watched optimistically: pending state on the row, `watched` raised and `left` lowered by their number, `last_watched_at` set to now and the row moved to the top under Last watched. | `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts` exits 0 and covers `tickShow` for count changes, date and top move. |
| REQ-003 | After every `addPlay` call succeeds, the page calls `GET /api/v1/my/up-next` and replaces the row with the server answer. The row shows the following episode, such as S2 E4 after S2 E3, with new counts and last date, drops out when no next aired episode remains, and shows the watched toast with Undo. | `npm --prefix app/frontend run e2e -- --project=watch --grep "tick moves row"` exits 0 and the toast matches `watch.tick.markedNext` on desktop and `watch.tick.markedPhone` on a phone. |
| REQ-004 | Undo in the watched toast calls `removePlay(id)` for every id the press created, restores the previous row, order, next episode, counts and last date from the snapshot and refreshes the answer. A failed delete keeps the server mark and shows `watch.tick.undoFailed`. | `npm --prefix app/frontend run e2e -- --project=watch --grep "tick undo"` exits 0 and the test covers both success and failed delete. |
| REQ-005 | When the mark request fails, the page restores the exact previous state from the snapshot: same episode, same watched and left counts, same last date and same row position, removes the pending state and shows `watch.tick.failed`. When removing an already created play also fails, the page reads the answer again and shows what the server holds. | `npm --prefix app/frontend run e2e -- --project=watch --grep "tick failure"` exits 0 and `watch-tick.test.ts` covers `restoreTick`. |
| REQ-013 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The tick keeps the keyboard and screen reader in place. After the row moves, focus is on that row's tick without the page scrolling. When the row drops out, focus goes to the next row's name link, or the heading when none is left. A refresh that lands during a mark does not undo the pending row. A tick is never usable on an episode whose mark from this row is saved and not yet read back. A rewatch row of phase `../011-dropped-and-rewatched-shows/` offers an episode that has an earlier play, and its tick adds one more play. | `npm --prefix app/frontend run e2e -- --project=watch --grep "tick focus"` exits 0 and covers a moved row, a dropped row and a failed read after a saved mark. |
| REQ-006 | Each chosen episode goes to `addPlay(target, season, episode)` with the raw TMDB numbers, falling back to the display `season` and `episode` when raw fields are absent. The person comes from the session and no user id or `title_id` is sent. A Kid can tick a show that is in their answer. | `watch-tick.test.ts` checks that the tick passes raw numbers when `tmdb_season` or `tmdb_episode` is present and passes every chosen episode, and the e2e spec ticks as a member with a Kid limit. The test "tick asks about earlier episodes" ticks an episode after an unwatched one, sees one question and checks the calls of both answers. |
| REQ-007 | Every visible word in the tick control, toast and failure state comes from `en/watch.json`. No user-facing English is typed in the changed Svelte files. | `npm --prefix app/frontend run test -- src/lib/core/i18n/page-words.test.ts` exits 0 and `rg -n '"watch\\.tick\\.' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints eight lines. |
| REQ-008 | The Watch design system page describes the tick, its pending state, the watched toast, Undo and rollback, and holds after-tick pictures for desktop and phone in light and dark. | `node design-system/scripts/check.mjs` exits 0 and `rg -n 'tick|Undo|rollback' design-system/pages/watch/README.md` prints at least three lines. |
| REQ-009 | This phase adds no backend route, table, migration or Up next answer field. It saves only through feature 1 `addPlay` and `removePlay` and reads `GET /api/v1/my/up-next`. It builds no second play client. | `rg -n 'addPlay|removePlay' app/frontend/src/routes/watch/+page.svelte` prints at least two lines, `! rg -q '/my/plays' app/frontend/src/lib/mediafiles/watch-tick.ts` exits 0, and `git diff --name-only -- app` lists no Go or SQL file in this phase. |
| REQ-010 | The code skill state recipe and state reference record the optimistic tick, snapshot, restore order and refresh sequence rules. | `rg -n 'tick|snapshot|rollback' sk-code--holyarrs/references/recipes/frontend/add-state.md` prints at least one line and `rg -n 'pending|snapshot|refresh' sk-code--holyarrs/references/frontend/state-and-runes.md` prints at least two lines. |
| REQ-012 | The `ontick` of rows, poster cards and the header answers `true` after every chosen episode is saved, and `false` when the save failed, so the score question can follow (shared decisions 124 and 125). | `(npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts)` exits 0 with both answers. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts src/lib/mediafiles/watch-view.test.ts` exits 0 and all tests pass.
- **SC-002**: `npm --prefix app/frontend run e2e -- --project=watch` exits 0 and `watch-tick.spec.ts` proves the tick moves the row to the top with counts and Undo, and restores on failure.
- **SC-003**: `npm --prefix app/frontend run check`, `lint`, `test`, `build` and `test:e2e:phone-audit` all exit 0, run from a path without spaces.
- **SC-004**: `node design-system/scripts/check.mjs` exits 0, the skill contract check exits 0 and the citation checker exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../../006-f01-watched-history/004-personal-plays-api/` mark and delete routes | No tick without a mark route | Call feature 1 `addPlay` and `removePlay` exported from `lib/mediafiles/index.ts`. Do not define a second request or client in `watch-tick.ts`. |
| Dependency | `../002-up-next-backend/` show key fields and raw episode numbers | The mark route has no TMDB key or lands on the wrong episode | Read `tmdb_id` and `ref` on each show and `tmdb_season` and `tmdb_episode` on `next` from the 002 answer. Fall back to `season` and `episode` and hide the tick for a show with no usable key. |
| Dependency | `../../006-f01-watched-history/006-episode-tick/` shared tick part and Undo toast rule | A second tick or toast copy would drift | Use the shared `PlayTick` part with `pressed`, `pending` and `ontick(episodes)` as shared decisions section 6 item 25 and section 7 item 48 say. Do not build a second tick or second client. |
| Risk | Double tick on a pending row | Two plays created for one episode | Disable the tick while that show is in the pending set and ignore a second call for the same `title_id`. Across tabs the server answers the same tick within two minutes with the play that exists (`006/personal-plays-api`, shared decision 89). Test it in `watch-tick.test.ts`. |
| Risk | A refresh lands after another tick or Undo | Old server answer overwrites newer state | Keep a request counter per show and apply only the newest refresh. Test out-of-order answers with fake promises. |
| Risk | Failed mark leaves the optimistic row on screen | Person sees a false count and episode | Catch the error, call `restoreTick` with the snapshot and show `watch.tick.failed`. Test the row, counts and order after failure. |
| Risk | A second play client or tick drifts from feature 1 | Two tick parts or two request contracts | Use feature 1 `PlayTick`, `addPlay` and `removePlay` through `lib/mediafiles/index.ts`. Test that `watch-tick.ts` has no `/my/plays` path. |
| Risk | Undo after the row dropped on the last episode | Deleted mark cannot find the row to restore | The snapshot keeps the previous row and its index. Restore that row first, then refresh the answer. |
| Risk | Episode order mismatch on a show with `episode_group_id` | Tick marks a different episode than the one shown | Send raw TMDB numbers from `next` and test with an episode-group fixture. |
| Risk | Build fails on a folder path with a space | Verification commands cannot pass | Build and run the frontend and Playwright from a clone path without spaces, per review note 001. |
| Risk | A new test file in `routes/watch/` breaks the structure test | Structure test fails on route-local tests | Keep unit tests beside `watch-tick.ts` and `watch-view.ts`, and the browser test under `app/tests/upnext/`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does the row show between the tick and the refreshed answer? Decision: the row shows a pending tick and the optimistic counts, then replaces `next`, `watched`, `left` and `last_watched_at` from `GET /api/v1/my/up-next`. The client never guesses the following episode number.
- What happens when a person ticks the last aired episode? Decision: the row stays with the raised watched count while pending, then drops out when the refreshed answer has no row for that show. Undo restores the row from the snapshot.
- Does a finished show stay gone after the last tick? Decision: until the person watches it again or drops it. Phase `../011-dropped-and-rewatched-shows/` owns that rule.
- Does the row still move to the top under another sort? Decision: it moves to the top under Last watched, the default. Under any other sort it keeps that sort order and only the counts, next episode and pending state change.
- Is the phone toast shorter than the desktop toast? Decision: yes, as the pictures show. Below 768 px use `watch.tick.markedPhone`. Above it use `watch.tick.markedNext`, or `watch.tick.marked` when no next episode exists.
- Does the header show change after a tick? Decision: no. The show is chosen on the first read of the visit, as phase 006 says. Its own data updates after a tick.
- What if the Up next answer lacks `tmdb_id` and `ref` for a show? Decision: `../002-up-next-backend/` sends both fields and this phase keeps them optional in `watch-view.ts`. A show with no usable key hides its tick rather than sending a mark that feature 1 would refuse.
<!-- /ANCHOR:questions -->

---
