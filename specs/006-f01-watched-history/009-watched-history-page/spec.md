---
title: "Feature Specification: Watched history page"
description: "A person can mark plays from show cards and title pages, but there is no page to see a dated record. The Watched history page at /settings/watched-history must group own and synced plays by day with source labels, filters, counts, entry actions, the date sheet and the show progress panel."
trigger_phrases:
  - "watched history page"
  - "settings watched history"
  - "edit watched entry"
  - "phase 9 watched history page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Watched history page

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
| **Phase** | 9 of 10 |
| **Predecessor** | 008-mark-controls-and-sheets |
| **Successor** | 010-marks-outside-library |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the frontend checks and `plays` browser project pass, the phone audit includes the new page, and the design system check and citation check pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Watched history specification.

**Scope Boundary**: Builds the `/settings/watched-history` route, day and entry components, entry menu, show progress panel, settings section, screen owner, route map, phone audit entry, browser tests, design system page docs and skill references. It adds no backend route or table and does not change marking controls on show or title pages.

**Dependencies**:
- `specs/006-f01-watched-history/007-dates-and-month-api` supplies `GET /api/v1/my/plays?month=YYYY-MM&kind=`, `PUT /api/v1/my/plays/{id}` and the season batch `POST /api/v1/my/plays`.
- `specs/006-f01-watched-history/004-personal-plays-api` supplies `DELETE /api/v1/my/plays/{id}` and `PUT /api/v1/my/unwatched`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` supplies the merged source, hidden and `enabled` and `linked` fields through `GET /api/v1/my/watched`.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets` supplies `DateSheet.svelte` and the plays state helpers.
- `specs/context/decisions/shared-decisions.md` sets the route rule, the profile settings group and the no-banned-words rule.
- `specs/007-f02-title-page-buttons` owns the title page and the profile link placement of later profile work.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` own the design system and skill files updated here.

**Deliverables**:
- New route `app/frontend/src/routes/settings/watched-history/+page.svelte` and new `HistoryDay.svelte`, `HistoryEntry.svelte`, `EntryMenu.svelte`, `HistoryShowPanel.svelte` and the pure helpers `history.ts` with `history.test.ts` in `lib/mediafiles`.
- Month read and watched flag helpers in `plays.ts`, history month state and loader in `plays.svelte.ts`, and their exports from `index.ts`.
- Profile settings row in `lib/core/settings.ts`, screen owner in `backend/internal/core/parts/table_screens.go`, route map in `structure-graph.ts`, phone-audit entry and `plays` Playwright project coverage.
- English keys in `messages/en/mediafiles.json`, browser spec `app/tests/mediafiles/watched-history.spec.ts` and design system page docs with the four PNG screenshots.
- Updated code skill route, message and test references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Personal plays exist in `user_plays` and synced plays merge into title state, but there is no screen that lists them by day. A person cannot see where an entry came from, switch months, change a date, add a rewatch or remove an entry. The three concept screens for Watched history have no route, settings row, screen owner or page docs.

### Purpose
Add the Watched history page under Settings profile at `/settings/watched-history` with day-grouped entries, source labels, month switch, the three entry actions and the date sheet.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/settings/watched-history 2>&1; rg -n "watched-history|watchedHistory" app/frontend/src/lib/core/settings.ts app/backend/internal/core/parts/table_screens.go app/frontend/src/structure-graph.ts app/tests/whole-app/phone-audit.spec.ts || true
ls: app/frontend/src/routes/settings/watched-history: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the static route page `routes/settings/watched-history/+page.svelte` under the Settings profile group, with a profile section row in `settings.ts` using keys from `messages/en/mediafiles.json`. The head shows Profile as the parent of Watched history.
- Add the head of pictures `k-hist`: the title, the line "{n} episodes and {m} movies in {month} so far" (without "so far" for a past month), the All, Shows and Movies switch with a count each, and the month switch. On wide screens the month switch is previous, month and year, next, with next off in the current month. On a phone the month and year stand under the title and open a list of months, and the switch is a row of three pills.
- Group entries by the local day of the viewer and send the viewer's time zone as `tz`. Each day head shows "Today, 22 Dec" or "Sunday, 20 Dec" and its counts, such as "2 episodes, 1 movie".
- Each row shows the poster (also for a title outside the Library), the title, "S2 E3" or "Movie", "watched again" when the entry is a rewatch, the source as "Marked by you" or "From Plex" (on a phone after the code, on a wide screen in its own column), "Not on server" for a title outside the Library, and the dots button.
- Show the newest whole days first, at least 10 entries, then the button "Show earlier in {month}" for the rest of the month.
- Implement the dots menu of pictures `k-fix` in `EntryMenu.svelte` with `#lib/ui/Menu.svelte` and a plain dots trigger, a menu at the dots on phone and desktop: "Change date", "Watched again" and "Remove from my history" in the danger colour, with the line "The play stays in {source}" under it for a synced or merged entry. The row stays highlighted while the menu is open. Call only the `plays.ts` helpers and `plays.svelte.ts` actions exported from `lib/mediafiles/index.ts`, with no second client and no direct `api` call for a play route.
- Change date on an own entry calls `updatePlayDate`. On a synced entry it adds an own play at the chosen time and hides the synced play with `hidden_before` set to now, so an earlier date also works. On a merged entry it updates the own row and hides the synced row up to now.
- "Watched again" only adds a play through `addRewatch`, for all three entry kinds. It hides nothing.
- Remove takes the entry out and offers Undo, which brings back the own play with its date and `import_run_id` and the old hidden time.
- Add the show progress panel of pictures `k-hist-d` and `k-fix-d` on wide screens, for the show of the newest show entry of the month: backdrop and title art, "{watched} of {total} watched" counting aired episodes outside the specials (it says "aired" where that differs from all episodes), "Next S2 E4", a progress bar, one row per season with "3 of 6" and a `SeasonTick`, "Downloading {percent}%" or "Not on server" on a season, the season of the next episode opened with "Episode {n}" rows, each with its watched date ("9 Dec", "Today"), the "Next up" chip and a `PlayTick`, the button "Mark S2 E4 watched", and "Download seasons 4 to 6" as a link to the title page.
- Register the screen as `Core` in `table_screens.go`, map the route to `mediafiles` in `structure-graph.ts`, add the path to `phone-audit.spec.ts` and include `watched-history.spec.ts` in the `plays` Playwright project.
- Show empty states for watch history off, unlinked history and a month with no entries.
- Add English keys in `mediafiles.json`, the browser spec `app/tests/mediafiles/watched-history.spec.ts`, design system page docs and screenshots, and the code skill route, message and test references.
- Show the plays without a date at the end of the page: a button `Date unknown ({n})` when `undated` of the month answer is above 0, also under the empty month state. It opens the rows of `month=none`.

### Out of Scope
- New backend routes, tables or migrations - phases `004-personal-plays-api`, `005-synced-join-and-dedupe` and `007-dates-and-month-api` own them.
- Marking controls on show cards or the title page - phases `006-episode-tick`, `008-mark-controls-and-sheets`, `010-marks-outside-library` and feature 2 own them.
- Starting a download from the panel. "Download seasons 4 to 6" opens the title page, where HolyArrs adds and searches today. The one-press download button belongs to feature 2 (`007/download-labels-check-releases`), and tracking never starts a download.
- The side menu entries, the phone tab bar, the search box and the back and forward buttons in the pictures. The app frame and features 3, 4 and 8 own them, and this phase adds no menu entry.
- "Downloading" for a download that `GET /api/v1/downloads/view` does not give this person. HolyArrs shows a member only the downloads of their own asks (`accounts/scopes.go:525`), so such a season shows no label.
- A fuller Profile page or profile settings beyond the single watched history row - feature 8 owns those in `specs/013-f08-personal-profile`.
- Viewing activity, year summaries or wrapped screens - feature 9 owns those in `specs/014-f09-activity-and-wrapped`.
- Playback history of downloads - the existing `/downloads/history` page is unchanged and keeps its own name.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/settings/watched-history/+page.svelte` | Create | Watched history page, month list and empty states |
| `app/frontend/src/lib/mediafiles/HistoryDay.svelte` | Create | One day group with date heading and entries |
| `app/frontend/src/lib/mediafiles/HistoryEntry.svelte` | Create | One entry row with art, title, episode, source label and dots button |
| `app/frontend/src/lib/mediafiles/EntryMenu.svelte` | Create | Dots menu with Change date, Watched again and Remove from my history |
| `app/frontend/src/lib/mediafiles/HistoryShowPanel.svelte` | Create | Progress panel of one show with seasons, episodes and the next button |
| `app/frontend/src/lib/mediafiles/history.ts` | Create | Day groups, counts, first days shown, next episode and season totals |
| `app/frontend/src/lib/mediafiles/history.test.ts` | Create | Tests for those helpers |
| `app/frontend/src/lib/mediafiles/plays.ts` | Modify | Add `loadMonthPlays` and `loadWatchedFlags` API helpers, using existing play route helpers for writes |
| `app/frontend/src/lib/mediafiles/plays.svelte.ts` | Modify | Add `historyNow` state and `loadHistoryMonth` with sign-out reset |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export the history components, history helpers, `historyNow`, `loadHistoryMonth`, `loadMonthPlays` and `loadWatchedFlags` |
| `app/frontend/src/lib/core/settings.ts` | Modify | Add the profile section row for `/settings/watched-history` |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | Add the `mediafiles.history.*` keys |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/settings/watched-history": Core` screen owner |
| `app/frontend/src/structure-graph.ts` | Modify | Map the route to the `mediafiles` module |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/settings/watched-history` to the audited pages |
| `app/tests/mediafiles/watched-history.spec.ts` | Create | Browser tests for day list, source labels, month switch, menu and empty states |
| `app/frontend/playwright.config.ts` | Modify | Add `watched-history.spec.ts` to the `plays` project |
| `design-system/pages/pages.json` | Modify | Add the watched history page entry |
| `design-system/pages/settings/watched-history/README.md` | Create | Page doc with shape, states and rules |
| `design-system/pages/settings/watched-history/screenshots/` | Create | The four named PNG files `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` |
| `design-system/planned.json` | Modify | Update the planned history parts and state |
| `design-system/planned.md` | Modify | Regenerate the planned rows |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the settings profile route and screen owner rule |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Add the module message file rule for a settings page |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the watched history browser case and phone audit step |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `/settings/watched-history` exists as a static route under Settings and is listed in the profile group of `settings.ts` with `need: 'self'`. The row label and about text come from `mediafiles.history.settingsLabel` and `mediafiles.history.settingsAbout`. | `rg -n "href: '/settings/watched-history'|group: 'profile'|need: 'self'" app/frontend/src/lib/core/settings.ts` prints one line and `rg -n 'mediafiles\.history\.settings' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` prints two lines. |
| REQ-002 | The backend screen owner lists `"/settings/watched-history": Core`, `structure-graph.ts` maps the route to `mediafiles`, and `phone-audit.spec.ts` lists the path. | `rg -n '"/settings/watched-history"' app/backend/internal/core/parts/table_screens.go app/frontend/src/structure-graph.ts app/tests/whole-app/phone-audit.spec.ts` prints matches in all three files and `(go test ./app/backend/internal/core/parts/...)` exits 0. |
| REQ-003 | The page reads `GET /api/v1/my/plays?month=YYYY-MM&tz=` through `loadMonthPlays` and `loadHistoryMonth`, groups entries by the local day of the viewer, and lets the person move between months on phone and desktop. The page and `EntryMenu.svelte` make no direct `api` call for a play route. | `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 and checks day headings, Today, two sources and a month switch in a time zone west of UTC. `rg -n '/my/plays|/my/unwatched' app/frontend/src/routes/settings/watched-history/+page.svelte app/frontend/src/lib/mediafiles/EntryMenu.svelte` prints no line. |
| REQ-004 | The dots menu is a menu at the dots on phone and desktop with Change date, Watched again and Remove from my history, and the line "The play stays in {source}" for a synced or merged entry. Change date opens `DateSheet.svelte` with the entry date, release date, poster and episode code. | The browser spec opens the menu on a synced entry, sees the three items and the line, opens Change date and sees every control of picture `k-date`. |
| REQ-005 | Own Change date calls `PUT /api/v1/my/plays/{id}`. Synced Change date adds an own play at the chosen time and calls `PUT /api/v1/my/unwatched` with `hidden_before` now. A merged entry updates the own row and hides the synced row with `hidden_before` now. | The browser spec checks method, path and body for the three kinds, and moves a synced entry to an earlier day and sees one entry. `rg -n '/my/plays|/my/unwatched' app/frontend/src/lib/mediafiles/EntryMenu.svelte` prints no line. |
| REQ-006 | "Watched again" calls `addRewatch`, which only adds plays. It keeps every earlier entry and date, calls no hide route and offers Undo that deletes only what it added. | The browser spec uses a synced-only entry, a merged entry and an own entry, sees two entries after each and one after Undo, and sees no `PUT /api/v1/my/unwatched`. |
| REQ-007 | Own Remove calls `removePlay` and offers Undo that adds the play again with its old date and `import_run_id`. Synced Remove calls `hidePlay` with `hidden_before` now and the toast names the source and says the play stays there. A merged Remove does both, and Undo brings back the play and the old hidden time. | The browser spec covers own, synced and merged remove, each with Undo, and checks that the Undo of an imported entry sends its `import_run_id`. |
| REQ-008 | The page shows an empty state when watch history is off, when no media server, Trakt or Simkl account is linked and when the chosen month has no entries. Own plays stay listed when watch history is off and the empty copy explains that only synced history is off. The flags come from `loadWatchedFlags` through `loadHistoryMonth`. | The browser spec checks all three empty states by routing the month answer and `GET /api/v1/my/watched` fields `enabled` and `linked`. |
| REQ-009 | Every visible word and aria label comes from `messages/en/mediafiles.json`, with source labels, menu actions, empty states, settings words and toast words. No banned word, em dash or semicolon is added. | `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found` and `(npm --prefix app/frontend run build)` exits 0. |
| REQ-010 | The design system includes the page entry in `pages/pages.json`, a page README in the page shape and the four named PNG files `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` under `design-system/pages/settings/watched-history/screenshots/`. Planned rows stay out of `components.json` and `pages.json`. | `(node design-system/scripts/check.mjs)` exits 0 and `ls design-system/pages/settings/watched-history/screenshots/*.png | wc -l | tr -d ' '` prints `4`. |
| REQ-011 | The code skill route, message and test references record the new page rule and the browser case. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -n 'watched-history' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints three lines. |
| REQ-014 | The head shows the month line with episode and movie counts and the All, Shows and Movies switch with a count each. Each day head shows its counts. A rewatch says "watched again" and a title outside the Library says "Not on server" and still has a poster and a name. | `history.test.ts` covers counts, the filter, Today and a past month, and the browser spec reads the texts. |
| REQ-015 | The page shows the newest whole days with at least 10 entries and the button "Show earlier in {month}" shows the rest. | `history.test.ts` covers the cut at a day edge and the browser spec presses the button. |
| REQ-016 | On wide screens the show panel has every part, text and state of picture `k-hist-d`, and it is not drawn on a phone. Counts use aired episodes outside the specials. | `history.test.ts` covers totals, the next episode and the season labels, and the browser spec presses "Mark S2 E4 watched" and sees the counts and the next label move, then Undo. |
| REQ-017 | The page has a loading, a failed and an offline state, and a late answer for a month the person has left is dropped. | The browser spec delays one month answer, switches month and sees only the new month, then fails the read and presses "Try again". |
| REQ-018 | Every Change date toast has an Undo that restores the old time of an own play, deletes a play it added and writes back the old `hidden_before`. A change that fails after its first call shows `mediafiles.history.failed` and reads the month again, so the page shows what is saved. | The browser spec undoes a date change on the three kinds and fails the hide call of a synced change. |
| REQ-019 | After a row leaves, focus goes to the dots button of the next row, else the previous row, else the page heading. A filter with no entries in a month that has others says so. | The browser spec removes a row by keyboard and checks the focused element, and picks Movies in a month with shows only. |
| REQ-021 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-01 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-012 | The page works on desktop and phone, light and dark, and right to left. The phone audit opens `/settings/watched-history` at 360 and 390 wide with no sideways scroll and no small tap target. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and the watched history spec passes a 390 wide check and a right-to-left check. |
| REQ-013 | The frontend check, lint, unit tests and `plays` browser project pass together with the watched history spec. | `(npm --prefix app/frontend run check)` exits 0, `(npm --prefix app/frontend run lint)` exits 0, `(npm --prefix app/frontend run test)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0. |
| REQ-020 | The page shows the plays without a date only behind `Date unknown ({n})`, never under a day. Change date moves a row to its month, and Undo takes the date away again. | `watched-history.spec.ts` opens the button, changes one date, presses Undo, and sees the count before and after. `history.test.ts` checks that no undated entry enters a day group or a month count. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `/settings/watched-history` opens from the profile Settings group and shows day-grouped entries with source labels.
- **SC-002**: The dots menu offers Change date, Watched again and Remove from my history, and the browser spec checks the route calls for own, synced-only and merged entries.
- **SC-003**: The page shows all three empty states, keeps own plays visible when watch history is off, and works with the month switch of each width.
- **SC-004**: The screen owner, route map and phone audit entries exist, the frontend checks and `plays` project pass, and the phone audit passes.
- **SC-005**: `node design-system/scripts/check.mjs` and the citation check exit 0 after the page doc, screenshots and skill references update.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/007-dates-and-month-api` month read and batch POST | High | Use only the fields in `plan.md`, keep the API shape in one type in `plays.ts`, and run phase 7 tests first. |
| Dependency | `specs/006-f01-watched-history/008-mark-controls-and-sheets` `DateSheet.svelte` | Medium | Reuse the exported part with its props and do not build a second date sheet. |
| Dependency | `specs/007-f02-title-page-buttons` owns the title page and profile link layout | Medium | Keep the page under `/settings/watched-history` and the single profile row only. Feature 8 can move or link it later. |
| Risk | The month or day differs from the viewer's local day | Medium | Send `tz` with the month read and group by local day. Test a zone west and east of UTC. |
| Risk | A synced entry appears twice after an own edit | Medium | Hide the synced row up to now with `PUT /api/v1/my/unwatched` and keep Undo restoring visibility. Test merged and synced-only cases. |
| Risk | A Kid sees another person's or an over-limit title in the month list | High | The month route filters entries with `metadata.View.Allows` and applies the phase 4 access rule to entries outside the Library. The page renders only the answer and tests a Kid account with a routed answer. |
| Risk | The web build fails on a folder path with a space | Medium | Build and run the browser tests from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. |
| Risk | Upstream settings, phone audit or route map edits conflict on a newer release | Medium | Keep each upstream edit to one row or one array entry, resolve the rebase by hand and rerun the frontend, phone audit and Go parts tests. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which day does a group heading use? Decision: the local day of the viewer (`shared-decisions.md` section 7 item 46).
- Which show does the panel follow? Decision: the show of the newest show entry of the chosen month. With no show entry there is no panel.
- Which episode is next? Decision: the first aired unwatched episode after the furthest watched one, outside the specials, else the first aired unwatched one.
- How does the page learn about the watch history switch and linked accounts if the month answer does not carry them? Decision: `loadWatchedFlags` reads `GET /api/v1/my/watched` for `enabled` and `linked` beside the month read through `loadHistoryMonth`. Own entries still show when `enabled` is false.
- What does Undo do for a synced or merged remove? Decision: `restoreWatched` adds the own play again when one existed and writes the old `hidden_before`, or `1970-01-01T00:00:00Z`.
- Where do name and poster come from? Decision: a Library title uses `titleArtOf` for the poster. A title outside the Library uses `GET /api/v1/metadata/{kind}/{tmdb_id}` once per key for name and poster, and falls back to the `ref` text and a placeholder.
- Does the screen work for a user with no media server linked? Decision: yes. The page lists own plays and shows the unlinked note for synced history.
- Where do plays without a date show? Decision: in one folded list at the end of the history page, not in a month.
<!-- /ANCHOR:questions -->

---
