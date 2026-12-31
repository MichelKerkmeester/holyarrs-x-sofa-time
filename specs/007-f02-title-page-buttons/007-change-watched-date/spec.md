---
title: "Feature Specification: Phase 7: Change date, remove mark and rewatch"
description: "A menu on the green Watched button changes the watched date, marks the title watched again or removes it from watched, without losing history."
trigger_phrases:
  - "change watched date"
  - "remove watched mark"
  - "title page add rewatch"
  - "phase 7 title page buttons"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: change-watched-date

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
| **Phase** | 7 of 11 |
| **Predecessor** | 006-mark-watched-sheet |
| **Successor** | 008-lists-and-favourite-buttons |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the `titlebuttons` browser project passes, and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Add the menu behind the green `Watched` button with `Change date`, `Watched again` and `Remove from watched`. All writes call feature 1's routes through feature 1's `plays.ts` and `plays.svelte.ts`. This phase defines no table, route, permission or part owner entry, adds no list, heart or Watchlist change, and adds no second play client, per-title state store or date sheet.

**Dependencies**:
- `specs/007-f02-title-page-buttons/006-mark-watched-sheet/` for `TitleWatchedButton.svelte` and `TitleWatchedSheet.svelte`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `episodes[].plays`, each with its `id`, `watched_at` and `import_run_id`.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's shared `plays.ts` and `plays.svelte.ts` exported from `lib/mediafiles/index.ts`.
- `specs/006-f01-watched-history/007-dates-and-month-api/` for `PUT /api/v1/my/plays/{id}`, its `{id, watched_at}` answer and date validation from feature 1.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for feature 1's shared `DateSheet.svelte`, rewatch rules, and the `updatePlay(id, watchedAt)` helper in `plays.ts` with its cache updating store action in `plays.svelte.ts`, per shared decisions section 6.36.
- `specs/006-f01-watched-history/004-personal-plays-api/` for delete, add and hidden play routes and the Kid rule.
- `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` for `refreshWatched()`.
- `specs/002-holyarrs-design-system/` for the title page README, screenshots, `pictures.json` and its check command.
- `specs/001-holyarrs-code-skill/` for the general UI part recipe.
- `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md`.

**Deliverables**:
- The menu trigger on the green `Watched` button of phase 006.
- The menu and phone sheet in `TitleWatchedSheet.svelte` with `Change date`, `Watched again` and `Remove from watched`.
- Use of feature 1's `updatePlayDate`, `addRewatch`, `removeWatched` and `restoreWatched`. No `my-plays.ts` or `title-watched.svelte.ts` file is added.
- English keys in `messages/en/discover.json`.
- Playwright coverage in `app/tests/discover/title-page-buttons.spec.ts` for the green state, date change, removal, rewatch and desktop, phone, light, dark and right to left.
- Design system title page README, pictures and `pictures.json` and code skill recipe updated in the same change.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Once a title is watched, the title page offers no way to change the date, mark it watched again or remove it from watched.

### Purpose
Let a person press the green `Watched` button to change the date, add a watch or remove the mark, without losing history.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the repository root.

```text
$ rg -n "my/plays|plays\.svelte|TitleWatchedButton|TitleWatchedSheet|titles/\{id\}/watched" app/backend/tools/structurecheck/testdata/route-table.txt app/backend/internal/accounts/scopes.go app/frontend/src/lib/mediafiles app/frontend/src/lib/discover | head -15
app/backend/internal/accounts/scopes.go:128:	"PUT /api/v1/titles/{id}/watched":                   webserver.NeedOwner,
app/backend/tools/structurecheck/testdata/route-table.txt:892:PUT /api/v1/titles/{id}/watched auth=owner scope=admin assurance=false part=media
```

The search finds no play edit route call, no `plays.svelte.ts` and no `TitleWatchedButton` or `TitleWatchedSheet`, and only the owner-only title watched route.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- The green `Watched` button of phase 006, with `Watched {date}` beside it, stands only on a movie with a watched play and on a show with every aired episode watched. A partly watched show keeps `Mark watched`. The date is the latest watched date on the viewer's clock.
- Pressing it opens a menu on desktop and a sheet on phone (header `Watched {date}`, the title name, close X) with `Change date` and the current date, `Watched again` and `Remove from watched` in red.
- For a movie the actions take that movie. For a show they take every aired episode outside specials, and the menu says so with `{n} aired episodes`.
- `Change date` opens feature 1's `DateSheet.svelte` (just now, release date when known, an earlier day, no future date). It moves the latest own play of each episode or movie with `updatePlayDate`. Where the latest watch is a synced one, it adds an own play at the chosen date and hides the synced one with `hidden_before` set to now, so an earlier date takes effect too. With release date each episode gets its own air day.
- `Watched again` asks for the date with `DateSheet.svelte` and only adds plays through `addRewatch`. Earlier plays stay.
- `Remove from watched` calls `removeWatched`, which deletes all own plays of the movie or episodes and hides synced ones up to now. A show asks first. A toast with `Undo` calls `restoreWatched`, which brings back every play with its date, its `import_run_id` and every old hidden time.
- `Change date` and `Watched again` also offer `Undo`, because for a show they write every aired episode at once. Undo of a date change puts each old time back, deletes each play the change added and writes the old hidden time. Undo of a second watch deletes the plays it added.
- Refresh feature 1's plays store and `watched.svelte.ts`, add English keys, unit tests, browser checks, design system docs and the code skill recipe.

### Out of Scope
- Lists button, favourite heart and the Watchlist words - owned by `008-lists-and-favourite-buttons`.
- The phone Download bar and app shell changes - owned by `009-phone-bar-and-polish`.
- New tables, migrations, routes, permission keys, scope rows, part owner rows or Kid rules - feature 1 owns them in `specs/006-f01-watched-history/`.
- Rewatch rows in the Watched history page - owned by feature 1.
- A second date sheet, tick, earlier-episode question, Undo toast, play client or per-title state store - feature 1 builds the shared marking parts and this phase reuses them.
- The owner-only `PUT /api/v1/titles/{id}/watched` route - kept for compatibility and not called here.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | Modify | Menu trigger on the green Watched state |
| `app/frontend/src/lib/discover/TitleWatchedButton.test.ts` | Modify | Unit tests for the green state, date label and edit trigger |
| `app/frontend/src/lib/discover/TitleWatchedSheet.svelte` | Modify | Menu and sheet with the three actions through feature 1 parts |
| `app/frontend/src/lib/discover/TitleWatchedSheet.test.ts` | Modify | Unit tests for edit actions, watched rows, rewatch and refresh |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add English keys for watched date, edit actions, confirm and errors |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Add green state, date change, removal and rewatch browser checks |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the green Watched state and edit sheet |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Capture the green Watched button and edit sheet |
| `design-system/pictures.json` | Modify | Record the new pictures and hashes |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add green Watched, edit date, remove and rewatch rules to the UI part recipe |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The green `Watched` button of phase 006, with `Watched {date}` beside it, stands only on a movie with a watched play and on a show with every aired episode watched. A partly watched show keeps `Mark watched`. The date is the latest watched date on the viewer's clock. Pressing it opens a menu on desktop and a sheet on phone (header `Watched {date}`, the title name, close X) with `Change date` and the current date, `Watched again` and `Remove from watched` in red. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedButton.test.ts)` exits 0 and covers a movie, a partly watched show and a fully watched show. |
| REQ-002 | For a movie the actions take that movie. For a show they take every aired episode outside specials, and the menu says so with `{n} aired episodes`. `Watched again` asks for the date with `DateSheet.svelte` and only adds plays through `addRewatch`. Earlier plays stay. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 and sees only adds, no delete and no hide. |
| REQ-003 | `Change date` opens feature 1's `DateSheet.svelte` (just now, release date when known, an earlier day, no future date). It moves the latest own play of each episode or movie with `updatePlayDate`. Where the latest watch is a synced one, it adds an own play at the chosen date and hides the synced one with `hidden_before` set to now, so an earlier date takes effect too. With release date each episode gets its own air day. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 and covers an own play, a synced play moved to an earlier date with `hidden_before` now, a future date and a show. |
| REQ-004 | `Remove from watched` calls `removeWatched`, which deletes all own plays of the movie or episodes and hides synced ones up to now. A show asks first. A toast with `Undo` calls `restoreWatched`, which brings back every play with its date, its `import_run_id` and every old hidden time. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 and covers a rewatch, a synced play, the question for a show and an Undo that restores every date and the `import_run_id` of an imported play. |
| REQ-005 | After each write the button, progress, ticks and Library cards refresh. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0. |
| REQ-006 | All writes call only feature 1 routes, for the signed-in person, through feature 1's `plays.ts` and `plays.svelte.ts`. No table, route, permission, scope or part owner entry is added. | `test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && ! rg -q '/my/plays|/my/unwatched|/titles/.*/watched' app/frontend/src/lib/discover/TitleWatchedButton.svelte app/frontend/src/lib/discover/TitleWatchedSheet.svelte && echo ok` prints `ok`. |
| REQ-011 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | After `Change date` a toast reads `Watched date changed` with `Undo`, and after `Watched again` `Marked watched again` with `Undo`. Undo restores every old date and hidden time, or deletes every added play. While a write runs, the menu and the green button ignore presses. A show reads `Saving {done} of {total}`. When a request fails, the run stops and a toast reads `Saved {n} of {total}` with `Undo` for what was written. A `404` for a play another tab removed is skipped without an error. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0 with Undo of a show date change, Undo of a second watch, a failure on the third of five writes and a 404. |
| REQ-007 | English keys cover the three actions, the question, the toasts and errors under `discover.titleWatched.*`, with no banned words. | `(npm --prefix app/frontend run build)` exits 0. |
| REQ-008 | The browser spec covers the menu, the date change, a second watch, removal and Undo on desktop and phone, light and dark, and right to left. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0. |
| REQ-009 | The design system title page README, screenshots and `pictures.json` and the code skill recipe change in the same commit. | `rg -q 'Watched again' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'Watched again' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`. `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A watched movie or fully watched show has a green `Watched` button whose menu holds the three actions.
- **SC-002**: `Change date` works for own and synced plays, also to an earlier date.
- **SC-003**: `Watched again` only adds, and `Undo` after `Remove from watched` brings every play back with its date.
- **SC-004**: `titlebuttons` passes with the unit tests, and `node design-system/scripts/check.mjs` exits 0 with the docs updated.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/` for feature 1's `plays.ts` and `plays.svelte.ts` | High | Reuse the exported store and call feature 1's `updatePlay(id, watchedAt)` defined in `006/008-mark-controls-and-sheets` per shared decisions section 6.36. Add no second client or state store. |
| Dependency | `specs/006-f01-watched-history/007-dates-and-month-api/` for `PUT /api/v1/my/plays/{id}` | High | Wait for feature 1's date route, answer `{id, watched_at}` and validation. Keep the date request in feature 1's `plays.ts`. |
| Dependency | `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for the shared date sheet and rewatch rules | High | Reuse `DateSheet.svelte`. Do not build a second date picker. |
| Risk | A show has many plays to move or remove | Med | Use feature 1's `removeWatched` and `restoreWatched`, which read `episodes[].plays` of `006/synced-join-and-dedupe` and send each `import_run_id` back (shared decisions sections 7.74 and 7.77). Disable the control while busy. |
| Risk | Changing the date of a synced-only mark appears to edit a server play | Med | Save an own play with the chosen date and hide the synced row with `hidden_before` set to now. Tell the person the server play stays on the server. |
| Risk | Future dates or duplicate rewatch rows | Med | Reuse feature 1's date validation and refusal. Disable the control while busy and refresh after each write. |
| Risk | A newer release conflicts in `discover.json` or `TitleWatchedSheet.svelte` | Med | Add only new message keys with our namespace. If feature 1 changes route fields, its `plays.ts` and `plays.svelte.ts` own the mapping. Rerun the title page browser project. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which plays does a show edit change? Decision: every aired episode outside specials. The menu says how many.
- Does a movie removal ask first? Decision: no. The concept page shows none, and Undo brings every play back. A show asks first.
- What happens when feature 1's date route is delayed? Decision: this phase waits on `specs/006-f01-watched-history/007-dates-and-month-api/`.
<!-- /ANCHOR:questions -->

---
