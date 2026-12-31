---
title: "Feature Specification: Finished season and movie prompt"
description: "Ask once for a score right after the tick of a movie or of the last aired episode of a finished season, and at the next title page visit after playback on a linked server: a dialog on desktop and a bottom sheet on phone with Skip beside Save score."
trigger_phrases:
  - "rating prompt"
  - "phase 6 rating prompt"
  - "finished season prompt"
  - "score question after a tick"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: rating-prompt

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
| **Phase** | 6 of 6 |
| **Predecessor** | 005-still-to-rate |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(node design-system/scripts/check.mjs)` exits 0 and the code skill contract check passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Personal ratings specification.

**Scope Boundary**: Ask for a score in the question form of `RatingSheet.svelte` at two moments (shared decision 110). Right after a tick, from any page, through the signal of `006/episode-tick`. At the next title page visit, only for a finish that came from playback elsewhere. Remember that it was asked in the existing `user_views` table under the new allowed name `ratings.skipped`, and update the title page docs and code skill in the same commit. A switch in the person's settings turns both moments off (shared decision 137), kept in `user_views` under `ratings.ask`. Add no table, route, permission or profile navigation.

**Dependencies**:
- `specs/006-f01-watched-history/006-episode-tick/` for the signal: `FinishedPlay`, `onFinishedPlay`, `reportFinished`, `loadTitle`, `targetPath` and `episodeStateOf`, all exported from `lib/mediafiles/index.ts`.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for the signal raised by `MarkPlayedSheet.svelte`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `Own` and `Imported` on `ProfilePlay`, which reach this phase as `from_server` and `imported` on `StillItem`.
- `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` for `RatingSheet.svelte`, the score tile, the `ratings` client and its message prefix.
- `specs/012-f07-personal-ratings/005-still-to-rate/` for `GET /api/v1/my/ratings/still`, `StillItem` with `from_server`, and `name` and `poster` on `GET /api/v1/my/ratings/{kind}/{tmdb_id}`.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the plain `Snippet` `titleExtras` place on `TitlePage.svelte` (shared decisions section 6 items 24 and 40).
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the `add-state.md` recipe.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README, pictures and checks.

**Deliverables**:
- The allowed `ratings.skipped` view name with its own size cap and a Go test for save, read, clear, per-person and over-cap drop.
- `RatingQuestionHost.svelte` in the app frame, which asks right after a tick, and `rating-question.ts` with its line of waiting questions.
- `RatingPrompt.svelte` passed through the `titleExtras` place, which asks at the next visit after playback elsewhere.
- The question form of `RatingSheet.svelte` and a bounded key ring in `ratings.ts` that stays within 8192 bytes.
- Updated title page design system docs, pictures, controls guide and code skill files.
- The `Score question` switch in Settings, Home & Explore, stored under the new allowed view name `ratings.ask`, on by default.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After `004-score-tile-and-sheet` a person can score a title from the title page, but nothing asks about a finished movie or show season. `006/episode-tick` raises a signal when a tick finishes a movie or season, and nothing listens to it yet. The account views allowlist has no name for a question that was asked (`app/backend/internal/accounts/saved_views.go:26-40`), and every view value is limited to 256 bytes (line 20), which holds only about 17 keys.

### Purpose
Ask once for a score at the moment a person finishes something, with Skip beside Save score, also for a person without a linked account, and never ask that question again.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the root of the repository.

```text
$ rg -n "onFinishedPlay|reportFinished|RatingQuestionHost|ratings\.skipped" app/frontend/src app/backend/internal
no signal listener and no question
$ wc -l
     768 app/frontend/src/routes/+layout.svelte
721:<AskHost />
77:	// A modal <dialog> makes everything outside it inert, a top-layer popover included, so while one is open the toasts move inside it (Undo stays clickable, ...
20:const viewValueMax = 256
```

Line 77 is in `app/frontend/src/routes/(frame)/ToastList.svelte`. So the Undo of a tick stays pressable while the question is open.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope

**The question**
- It is the question form of `RatingSheet`, as in the pictures: a centred dialog on desktop and a bottom sheet with a drag handle on phone, with the poster, a green check line, the question, a close button, `Your score out of 10` with the chosen word, ten score buttons, the note with `Only you see it`, `Skip` and `Save score`.
- For a season the lines are `You finished season {n}` and `How is {name} so far?`. For a movie they are `You watched this movie` and `How was {name}?`. For a whole ended show (next visit only) they are `You finished the show` and `How was {name}?`.

**Right after a tick (shared decision 110)**
- `RatingQuestionHost.svelte` stands in the app frame and listens with `onFinishedPlay`. So the question comes from any page where a tick stands.
- The signal decides when: a ticked movie, or a tick of the last aired episode of a season that is then finished. A mark of many titles at once, a season tick, a rewatch, a date change, an import and playback on a server raise no signal, so they never bring this question.
- It comes also when the person has no linked account and when watch history is off, because the tick is the person's own.
- It asks nothing for a show without a TMDB id (`tmdb_id` is empty), for a season or movie that already has a score, for a key that was asked before, when the title cannot be read (hidden from a Kid, offline, error) or when the asked keys cannot be read.
- Several ticks in a row: one question is open at a time. A signal that comes while a question is open or being prepared waits, and the questions follow each other in the order of the ticks. The same key waits only once.
- The question waits while another dialog or sheet is open. After 60 seconds of waiting it is dropped, its key is not stored, and the title stands in Still to rate.
- Undo of the tick while the question is open: the question closes, nothing is saved and the key is taken out of the list again, so a later real finish asks. A typed note is lost then. Save score reads the watched state once more first, so an Undo that did not reach the screen also saves nothing and says `Not saved. The watched mark was removed.`
- Undo of the tick after the score was saved keeps the score. A score does not depend on a play, and its own toast has Undo.

**The switch (shared decision 137)**
- `Account.svelte` gets one row `Score question` with a switch in the Preferences card (`#preferences-me`), which shows under Settings, Home & Explore (`/settings/home-explore`). Every signed-in person has it, also a Kid and a person without a linked account.
- It is on by default. Off stores `"off"` under `ratings.ask` through `views.set`. On stores `"on"`. A missing value means on.
- Off means no question, neither after a tick nor at the next visit, and no key is stored as asked. Still to rate, the score tile and the sheet opened from the tile stay as they are.
- Both moments read the switch from the same `GET /api/v1/my/views` answer as the asked keys, so a change on another device counts at the next question.

**At the next visit (playback elsewhere)**
- `RatingPrompt.svelte`, passed through `titleExtras` from both route pages, asks about the newest finished item of that title from the still list, only when its `from_server` is true: the play that finished it came from a linked media server, Trakt or Simkl, not from a tick and not from an import.
- The item must be finished in the last 30 days, not scored and never asked, with `enabled` and `linked` true. It never falls back to an older item.
- Ask only when no other dialog or sheet is open. Then the key is not stored and the next visit asks.

**Both moments**
- The key `kind:tmdb_id:season` is stored in `user_views` under `ratings.skipped` when the question opens, so it is asked once, however it closes, on every device. The value is a compact JSON array with its own cap of 8192 bytes. The oldest keys drop first.
- Skip, the close button, Escape and a press outside close the question without saving. The item stays in Still to rate and on the score tile. With a typed note, all but Skip ask first, as the sheet of `004-score-tile-and-sheet` does.
- Another device: the question that follows a tick shows only on the device that made the tick. A second device reads the stored keys and the scores before it asks, so it does not ask again. A tab closed with the question open counts as asked.
- A Kid gets the same question, for titles the Kid may see. The note rule is the same and the note stays private.
- Scores switched off: the Scores switch of Edit profile (`show_scores`, `013/profile-tables-cleanup`) is about what others see. It changes nothing here. The `Score question` switch turns off only the question, never the own score.
- Save score saves, shows the toast with Undo, closes and refreshes the still list. Undo is the one of `004-score-tile-and-sheet`.
- Update the title page design system README, pictures, `pictures.json`, `guides/controls.md` and the code skill in the same commit.

### Out of Scope
- Raising the signal - `PlayTick` (`006/episode-tick`) and `MarkPlayedSheet` (`006/mark-controls-and-sheets`) own it. A later screen that ticks in its own way calls `reportFinished` itself or answers `true` from `ontick`.
- A table of asked questions - the 8192-byte value holds about 500 keys.
- A new route, permission, scope or part owner.
- A switch per library, per kind or for one moment only - shared decision 137 asks for one switch per person.
- The title page behind the question in the pictures - features 2, 3, 4 and 8 own its parts.
- `/profile` page and profile navigation - owned by `specs/013-f08-personal-profile/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/RatingQuestionHost.svelte` | Create | Listens for the signal and opens the question, one at a time. |
| `app/frontend/src/lib/requests/rating-question.ts` | Create | Question from a signal, the waiting line and the watched-again check. |
| `app/frontend/src/lib/requests/rating-question.test.ts` | Create | Vitest tests for the line, the dropped cases and the Undo check. |
| `app/frontend/src/routes/+layout.svelte` | Modify | Mount the host beside `AskHost` for a signed-in person. |
| `app/frontend/src/lib/requests/RatingPrompt.svelte` | Create | Next visit: finds the item to ask about and opens the question form. |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | Modify | Question form, Skip, `onclose` and `beforeSave`. |
| `app/frontend/src/lib/requests/ratings.ts` | Modify | Skip keys, bounded ring, title card read and the candidate picker. |
| `app/frontend/src/lib/requests/ratings.svelte.ts` | Modify | Skip state, prompt candidate selection and refresh after score. |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export `RatingPrompt` and `RatingQuestionHost`. |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass the `titleExtras` snippet with `RatingPrompt`. |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | Pass the `titleExtras` snippet for the library route. |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | English question texts under `requests.ratings.*`. |
| `app/backend/internal/accounts/saved_views.go` | Modify | Add `"ratings.skipped": true` and `"ratings.ask": true` to `viewNames`, and a cap of 8192 bytes for `ratings.skipped`. |
| `app/backend/internal/accounts/saved_views_ratings_test.go` | Create | Go tests for `ratings.skipped`. |
| `app/frontend/src/lib/accounts/Account.svelte` | Modify | The `Score question` switch row in the Preferences card. |
| `app/frontend/src/lib/core/views.svelte.ts` | Modify | Add `ratings.ask` to `ViewName`. |
| `app/frontend/src/lib/core/i18n/messages/en/accounts.json` | Modify | Switch label and hint. |
| `design-system/pages/settings/home-explore/README.md` | Modify | Record the switch, with its four pictures. |
| `app/frontend/src/lib/requests/rating-prompt.test.ts` | Create | Vitest tests for the skip ring cap and the candidate picker. |
| `app/tests/requests/rating-prompt.spec.ts` | Create | Playwright tests for both moments. |
| `app/frontend/playwright.config.ts` | Modify | Add the spec to the `ratings` project `testMatch`. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the question, Skip and the non-blocking rule. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture the title page pictures with the question open. |
| `design-system/pictures.json` | Modify | Update the picture hashes and sources. |
| `design-system/guides/controls.md` | Modify | Record the question and Skip control rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-state.md` | Modify | Add the bounded key list and the frame-level listener as general examples. |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the new unit and e2e specs. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `ratings.skipped` is an allowed view name with its own cap of 8192 bytes. Every other name keeps 256. The view route saves, reads and clears it per person and drops a longer value quietly. | `(go test ./app/backend/internal/accounts -run 'View|Rating')` exits 0. `saved_views_ratings_test.go` covers save, read, clear with null, a second person, a 4000-byte value kept, a value over 8192 dropped and another name still capped at 256. |
| REQ-002 | Keys use the form `kind:tmdb_id:season` in a compact JSON array, and the client ring drops the oldest keys until the value is at most 8192 bytes. | `(npm --prefix app/frontend run test)` exits 0. `rating-prompt.test.ts` proves an over-cap array drops its oldest keys. |
| REQ-003 | At the next visit the question opens on the title page only for the newest finished item from `/api/v1/my/ratings/still` with `from_server` true, finished in the last 30 days, when `enabled` and `linked` are true, the key was never asked and the title is not rated. It matches the pictures: dialog on desktop, bottom sheet on phone, poster, finished line, question, ten scores, note, Skip, Save score and close button. | `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 for a movie and a season finished by a seeded server play, on desktop and phone. A season finished by a season tick opens no question on the next visit. |
| REQ-004 | The key is stored when the question opens. Skip, close, Escape and a press outside save no score, and the question does not come back. Save score saves, refreshes the still list, and the score tile shows that score. | The Playwright spec checks Skip then tick again gives no question, close then reload gives no question, and save for season 1 then tile shows it, reload, edit and delete. |
| REQ-005 | No next-visit question shows when watch history is off, the person has no linked account, or the finish came from an own mark or an import. Show specials never ask. | The unit test proves an item with `from_server` false, an imported-only item, an item of 31 days ago and an undated item are never picked and signed-out code makes no call. |
| REQ-006 | `TitlePage.svelte` is not edited in this phase. The title route page and `LibraryTitlePage.svelte` of `004-score-tile-and-sheet` pass the prompt through the plain `Snippet` `titleExtras` place from `007/download-labels-check-releases` (shared decisions section 6 items 24 and 40), and the prompt holds its own state and markup. | `(! rg -q 'RatingPrompt' app/frontend/src/lib/discover/TitlePage.svelte && rg -q 'titleExtras' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q 'titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte' && echo ok)` prints `ok`. |
| REQ-010 | Right after a saved tick of a movie, or of the last aired episode of a finished season, the question opens on the page where the tick was made, also for a person without a linked account and with watch history off. | The Playwright spec ticks a movie and a last episode as an unlinked person with watch history off, and sees one question each, on desktop and phone. |
| REQ-011 | No question follows a season tick, a mark of many titles, a rewatch, a date change, a gap filled below the last episode, an import or playback on a server. | The Playwright spec marks a whole season and ticks episode 2 of 4 and sees no question. `rating-question.test.ts` proves that only a `FinishedPlay` adds to the line, and the host has no other source (`rg -c 'onFinishedPlay' app/frontend/src/lib/requests/RatingQuestionHost.svelte` prints a count). |
| REQ-012 | Several signals give one question at a time, in tick order, each key once. No signal opens a second dialog on top. | `rating-question.test.ts` adds three signals and one repeat and takes three questions in order. The Playwright spec ticks two movies and sees the second question only after the first closed. |
| REQ-013 | Undo of the tick while the question is open closes it, saves no score and takes the key out again. Save score after the watched mark is gone saves nothing. Undo of the tick after a save keeps the score. | The Playwright spec presses the Undo toast while the question is open, then ticks again and sees the question, and removes the play through the API before Save score and sees `Not saved. The watched mark was removed.` and no rating. |
| REQ-007 | The title page design system README, pictures, `pictures.json`, `guides/controls.md` and code skill describe the prompt and Skip in the same commit. | `(node design-system/scripts/check.mjs)` exits 0. The skill contract keeps `name: sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link. |
| REQ-017 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0. |
| REQ-018 | Each person can turn the score question off (shared decision 137). The `Score question` switch in Settings, Home & Explore is on by default and is stored per person under `ratings.ask`. While it is off no question comes after a tick or at the next visit and no key is stored as asked. Still to rate and the score tile stay. | `saved_views_ratings_test.go` saves, reads and clears `ratings.ask` per person. The Vitest files prove that `off` gives no question and writes no key. `(npm --prefix app/frontend run e2e -- --project=ratings requests/rating-prompt.spec.ts -g 'Score question off')` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The question never traps the person. One press on Skip, the close button, Escape or outside it closes it, and the page works as before. | The Playwright spec closes it each way and then presses a page control. |
| REQ-009 | The question works in light and dark, on desktop and phone, and in a right-to-left language without sideways scroll. | The Playwright spec checks desktop and phone width and `dir="rtl"`, and the design system pictures include desktop and phone light and dark. |
| REQ-014 | A second device does not ask again after the question was shown, and does not ask about a title that got a score elsewhere. | The Playwright spec uses two contexts of one person: after the question on the first, a tick in the second (after an untick) shows none, and a score saved through the API before a tick shows none. |
| REQ-015 | A Kid gets the question for a title the Kid may see and none for a title the Kid may not see. `show_scores` off or on changes nothing. | The Playwright spec ticks an allowed movie as a Kid and sees the question. `rating-question.test.ts` answers the title read with 404 and gets no question, and `rg -n 'show_scores' app/frontend/src/lib/requests` prints nothing. |
| REQ-016 | Nothing is asked for a show without a TMDB id, when the title or the asked keys cannot be read, or after 60 seconds behind another dialog. No key is stored then. | `rating-question.test.ts` covers each case and checks that no key is written. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/accounts -run 'View|Rating')` exits 0 with `ratings.skipped` covered.
- **SC-002**: `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` exits 0 and `TitlePage.svelte` is not edited.
- **SC-003**: `(npm --prefix app/frontend run build)`, `check`, `lint` and `test` exit 0.
- **SC-004**: `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 with the tick question, Undo of the tick, the next-visit question, Skip, save, Kid and phone cases.
- **SC-005**: `(node design-system/scripts/check.mjs)` exits 0 and the skill keeps `name: sk-code-holyarrs` and its `./ROUTER.md` link.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/` raise the signal | High | Use `onFinishedPlay` only. Define no second signal. |
| Dependency | `specs/012-f07-personal-ratings/005-still-to-rate/` | High | Use its `StillItem` with `from_server` and the `name` and `poster` of the title read. Do not fork still logic. |
| Dependency | `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` | High | Extend `RatingSheet.svelte` with the question form only and keep the form it has from the tile. |
| Risk | A tick part that writes for itself raises no signal (title page Mark watched button, `ontick` callers that answer nothing) | High | Requests to `007/mark-watched-sheet`, `008/tick-moves-row` and `009/add-titles-and-ticks`, see Open Questions. The next visit does not cover an own mark, so Still to rate is the only fallback. |
| Risk | The frame file `routes/+layout.svelte` has 768 of 800 lines and other topics edit it | Med | Add one import and one line. All logic stays in `lib/requests`. |
| Risk | An Undo made through another part does not change the cached watched state | Low | Save score reads the state again first. |
| Risk | `user_views` drops a value over its cap quietly (`app/backend/internal/accounts/saved_views.go:57-64`) and the value travels with the session answer | Med | Keep the ring compact, cap it at 8192 bytes and test the client ring and the server drop. |
| Risk | A history sync from Trakt or Simkl counts as playback elsewhere | Low | Only the newest item of the opened title, only 30 days back, asked once. |
| Risk | A person who closes by accident is not asked again | Low | The title stays in Still to rate and the score tile. |
| Risk | A release move resets the `viewNames` allowlist or the cap | Med | Reapply the map entry and the cap and keep `saved_views_ratings_test.go`. |
| Risk | New message text trips the banned word check | Med | Use plain HolyArrs words in `requests.ratings.*`. Run the web build, which includes the word check. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- When does the question come? Decision of the owner: shared decision 110.
- How recent is "just finished" at the next visit? Decision: at most 30 days. A tick has no age limit, because it happens now.
- What does "once" mean? Decision: the key is stored when the question opens, however it closes. Only an Undo of the tick takes it out again.
- Does a tick ask when an older season is finished late, or the movie carries an old watched date? Decision: yes. The tick is the moment the person tells HolyArrs.
- Does a tick ask while an import runs? Decision: yes, the person's own tick asks (shared decision 135). The import itself raises no signal, and the next visit skips imported plays.
- Do several ticks in a row get one question or several? Decision: one for each, in order. Skip moves on.
- Does a score for the whole show stop season questions? Decision: no. A score counts for its own key, as Still to rate does.
- Where does the switch live? Decision: with the personal picks in `user_views`, one allowlist name and one row in the Preferences card. It needs no table, route or new session field.
- Does a finish made while the switch was off ask later? Decision: no tick question comes later. No key is stored, so after switching on, a next visit may still ask about playback elsewhere from the last 30 days.
- Request to `007/mark-watched-sheet`: its sheet writes through `plays.svelte.ts` itself, so it must call `reportFinished` after a movie mark and after a single episode mark when `finishesSeason` is true, and answer `true` from its `ontick` after a save.
- Request to `008/tick-moves-row` and `009/add-titles-and-ticks`: `ontick` answers `true` after a save, else no signal comes.
- Request to the feature that says "Only you can see it" after a save (`004-score-tile-and-sheet`, shared later by topic 015): change that toast when the person shows Scores to others.
<!-- /ANCHOR:questions -->

---
