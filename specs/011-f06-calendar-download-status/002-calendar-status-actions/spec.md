---
title: "Feature Specification: Visible calendar words and safe actions"
description: "Every List row and Cards tile says in words what will happen to each date, in the layout of the concept pictures. Managers get Download, and a quiet Keep up to date on List rows, while members and Kids see only words they can trust."
trigger_phrases:
  - "visible calendar words"
  - "calendar download and keep actions"
  - "phase 2 calendar status actions"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: calendar-status-actions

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
| **Phase** | 2 of 6 |
| **Predecessor** | 001-research-calendar-download-status |
| **Successor** | 003-waiting-shows-add-ask |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Calendar with download status specification.

**Scope Boundary**: Draw Calendar List rows, Cards and the page header as the concept pictures show them, with status words and safe Download and Keep up to date actions. Keep up to date uses the existing title, episode and album routes. Edit the shared details sheet only to use the same status words. Edit no backend file, add no table, route, permission, scope or part owner row, and add no migration.

**Dependencies**:
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the general part and message recipes. No recipe is written for this feature alone.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for the frontend testing rules.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for `design-system/pages/calendar/README.md` and its pictures.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for `design-system/guides/controls.md`.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `design-system/pictures.json` and the capture script.
- `specs/011-f06-calendar-download-status/001-research-calendar-download-status/` for the research facts, checked again on 1.4.26 where this phase cites them.
- The build starts after `001/citation-checker-and-final-pass` and `002/maintenance-release-gate`.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- `calendar-status.ts` with pure status wording, group status, action eligibility and permission helpers.
- `CalStatus.svelte` as a discover-local visible status and action part.
- List rows, Cards tiles and the details sheet showing the same visible status words.
- The List, Cards and header layout of `cal-list-d`, `calendar-p1`, `cal-cards-d` and `calendar-p2`, on desktop and phone.
- Download buttons for managers in List and Cards, and a quiet Keep up to date on desktop List rows.
- The download percentage on a date that is getting, from the downloads HolyArrs already lists.
- Unit tests, English message keys, a Playwright `calendarstatus` project and desktop and phone tests.
- Updates to the design system calendar docs and controls guide, and to the code skill, in the same change.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
List rows hide the date status in a dot tooltip and screen-reader text. Cards show only `· In the Library`, so a date that is missing or not kept up to date looks almost the same as one that downloads by itself. No row or tile offers Download, and members and Kids can be shown actions that fail on the server.

### Purpose
Show the status of every calendar date in visible words and give managers safe Download and quiet Keep up to date actions while everyone else sees only words or actions that work.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg --sort path -n -o 'type ItemDot = .*|title=\{dotWord\[c\.dot\]\}|class="sr-only">\{dotWord\[c\.dot\]\}|have && i === lines\.length - 1|canManage && wanted\.length|discover\.calWindow\.searchNow' app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/CalListRows.svelte app/frontend/src/lib/discover/CalTile.svelte app/frontend/src/lib/discover/CalWindow.svelte | tr -d '\073'
app/frontend/src/lib/discover/calendar.ts:22:type ItemDot = 'have' | 'getting' | 'problem' | 'missing' | 'upcoming' | 'notkept'
app/frontend/src/lib/discover/CalListRows.svelte:133:title={dotWord[c.dot]}
app/frontend/src/lib/discover/CalListRows.svelte:133:class="sr-only">{dotWord[c.dot]}
app/frontend/src/lib/discover/CalTile.svelte:83:have && i === lines.length - 1
app/frontend/src/lib/discover/CalWindow.svelte:90:canManage && wanted.length
app/frontend/src/lib/discover/CalWindow.svelte:90:discover.calWindow.searchNow
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `calendar-status.ts` with status word keys, group status, Download and Keep eligibility, permission helper, short episode code (`S3 E1`) and action labels.
- Add `CalStatus.svelte` to show the status icon, the words and the safe buttons in List rows and Cards tiles.
- **List rows, desktop (`cal-list-d`):** each day has a heading on the left with `Today`, `Tomorrow` or the weekday name and the full date under it (`22 Dec 2026`). Each row has a poster, the title, a second line, then on the right the status words, Keep up to date and Download, in that order. Today's row is tinted and outlined. There are no month dividers.
- **List rows, phone (`calendar-p1`):** the day heading is one line (`Today, 22 Dec 2026`). The card has the poster over its full height, the title, the second line, and at the bottom the status words with Download beside them. No Keep up to date.
- **Cards, desktop (`cal-cards-d`):** days stand side by side as columns, each with the heading word and the full date. A tile is a 2:3 poster, the title, the second line, the status words (two lines) and a Download button as wide as the tile. Cards have no Keep up to date. Today starts a new line of columns, so past days never stand left of it.
- **Cards, phone (`calendar-p2`):** the day heading is one line, tiles are one third of the width, and an upcoming date reads the short `Will download`.
- **Second line:** an episode reads `S3 E1`, then the episode name and air time when known. Several episodes of one day read `S3 E1–E3` (across seasons `S3 E8–S4 E1`). A home release (`digital` or `physical`) reads `Home release`, a cinema date `In cinemas`. An album reads the album name, then the kind and song count HolyArrs shows today. An unknown part is left out with its separator.
- **One row, one status:** a row or tile that holds several dates shows the state that most needs a person, in this order: Needs attention, Missing, Not kept up to date, Downloading or Searching, Downloads by itself, In the Library. So a row with one episode in the Library and one missing reads `Missing` beside its Download.
- **Searching:** a date whose only getting state is `searching` reads `Searching`, not `Downloading`, because nothing is coming down yet.
- **Status icons:** a circling arrow for downloads by itself and a hollow circle for not kept up to date. A phone tile that is not kept shows the words without the circle, as `calendar-p2` does.
- **Getting shows progress:** as the concept page says, a getting date reads `Downloading 42%` when a running download of that movie, episode or album is listed by `GET /api/v1/downloads/view`, else `Downloading`. A person without Manage library gets only the downloads of titles they asked for, so other dates read `Downloading`. A season pack shows the percentage of the whole pack. A show with a chosen episode order can number episodes differently from the download list, and then reads `Downloading` without a number.
- **Header, desktop:** a visible `Calendar` title, the view switch with an icon per choice (Cards and List here, Month comes first in phase 004), the follows menu with its words, and a `Today` button that always shows. It replaces the Today button that appeared beside the week arrows; the one in the scrolled bar stays as it is. The kinds picker, the week heading and arrows, the small month button and Search missing are not in the pictures. They are HolyArrs functions, so they stay in a second row under it.
- **Header, phone:** the title, a filter button that opens the existing sheet of follows, kinds and movie date, and one button that switches between Cards and List and shows the other view's icon. The second row is hidden on phones. The bar that appears on scrolling keeps the arrows, the dates and Today.
- **Breakpoints:** the header and the second row switch with the page's existing `.phone-only` and `.wide-only` rules (phone header up to 1023px). Row and tile shapes, the hidden Keep and `Will download` switch at the existing 640px container rule of `CalListRows` and `ComingSoon`.
- **Press behaviour:** the buttons sit above the full-row link, so a press never opens the details window. While a request runs, both buttons of that row are disabled and the pressed one shows the busy spinner. When the answer removes a button that holds focus, focus moves to the row link or the tile's caption button. A failure keeps the row as it was and shows a toast with the server's words, also when the server cannot be reached.
- **Download answer:** when the search answers with no job and no retried import, the toast reads `Nothing to search for`, as the details sheet does today. Two tabs or two people pressing the same Download queue one search per copy, because the server keys a hand search by copy.
- **Kept from HolyArrs:** the follow bell, follower pictures, season counts and the episode stack stay on rows and tiles.
- Replace the List dot tooltip and screen-reader text and the Cards `· In the Library` suffix with visible status words. Size the off-screen placeholders in `ComingSoon.svelte` and `CalListRows.svelte` to the new rows and tiles.
- Give managers Download on `missing` and `notkept` dates with a real `title_id`.
- Give managers Keep up to date on `notkept` dates on desktop List rows. An episode uses `PUT /api/v1/episodes/{item_id}`, an album `PUT /api/v1/albums/{part_id}` and a movie `PUT /api/v1/titles/{id}`, each with `{"keep_up_to_date": true}`. The page then reads its dates again and keeps the date in view. Keeping one episode of a show that was off keeps only the pressed episodes, as the show page does.
- When a show's own switch was used to turn it off, every version of it is off too, and the episode route does not turn them on. After the episode calls, read `GET /api/v1/titles/{id}`. When no entry in `versions` has `keep_up_to_date`, send `PUT /api/v1/titles/{id}` with `{"keep_up_to_date": true}`. Without this the row would promise a download that never comes (`sources/search_shows.go:152`).
- Hide every failing action from members without Manage library and from Kids, and add unit, Playwright, message, design system and code skill updates. Update the phone step of `history.spec.ts`, which clicks a List radio that phones no longer have.

### Out of Scope
- The Month choice of the view switch, the count bar that `cal-list-d` and `cal-cards-d` show above the dates, the Month button of the phone header and the agenda - built by `specs/011-f06-calendar-download-status/004-month-view-count/`.
- The `Sample dates` words beside the title in the pictures - they mark mock data. HolyArrs shows real dates.
- The sidebar entries of the pictures (Watch, Lists, Profile) - the features that add those pages add them. Calendar already stands in the menu.
- The phone tab bar of the pictures - it changes once, in `specs/013-f08-personal-profile/` phase `manage-into-profile`, to the tabs of shared decision 102. This phase does not touch the bar.
- The waiting show Add or Ask path and the `/titles/0/search` fix - owned by `specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/`.
- Movie release gate fields and gate words - built by `specs/011-f06-calendar-download-status/005-movie-release-gate/`.
- Calendar user docs and full acceptance - owned by `specs/011-f06-calendar-download-status/006-calendar-docs-acceptance/`.
- New backend routes, tables, permissions, scopes, part owners and migrations - none are needed.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/calendar-status.ts` | Create | Pure status wording, action eligibility, labels and permission helper. |
| `app/frontend/src/lib/discover/calendar-status.test.ts` | Create | Unit tests for status words, buckets and safe actions. |
| `app/frontend/src/lib/discover/calendar-progress.svelte.ts` | Create | Holds the download rows the percentage comes from and reads them again while a date is getting. |
| `app/frontend/src/lib/discover/CalStatus.svelte` | Create | Discover-local visible status and action part. |
| `app/frontend/src/lib/discover/calendar.ts` | Modify | Record the status contract on `ItemDot` and keep `itemDot`, `episodeCode` and `searchBody` as the single source. |
| `app/frontend/src/lib/discover/calendar-captions.ts` | Modify | Keep two data caption lines and record room for the status line and action. |
| `app/frontend/src/lib/discover/CalListRows.svelte` | Modify | Day headings, poster rows, status words and actions as `cal-list-d` and `calendar-p1`. |
| `app/frontend/src/lib/discover/CalThumb.svelte` | Modify | Add a 2:3 poster shape for List rows. |
| `app/frontend/src/lib/discover/ComingSoon.svelte` | Modify | Day columns, phone grid and placeholders of the new tile size. |
| `app/frontend/src/lib/discover/calendar-scroll.svelte.ts` | Modify | Name the first day of the top line when days stand side by side. |
| `app/frontend/src/lib/discover/CalTile.svelte` | Modify | Poster tile with title, second line, status words and Download, as `cal-cards-d`. |
| `app/frontend/src/lib/discover/CalWindow.svelte` | Modify | Use the shared status words in the details sheet. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `CalStatus` and the new helpers for the Calendar page and tests. |
| `app/frontend/src/routes/calendar/+page.svelte` | Modify | Desktop and phone header of the pictures, shared permission helper and reload after Keep. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add the `discover.calendarStatus.*` English lines. |
| `app/frontend/playwright.config.ts` | Modify | Add the `calendarstatus` project with an explicit `testMatch`. |
| `app/tests/discover/calendar-status.spec.ts` | Create | Desktop and phone tests for List, Cards, member, Kid and actions. |
| `app/tests/downloads/history.spec.ts` | Modify | Its phone step switches to List with the new view button. |
| `design-system/pages/calendar/README.md` | Modify | Document visible words, safe actions and the quiet Keep rule. |
| `design-system/pages/calendar/screenshots/` | Modify | Recapture the Calendar page pictures with status words and actions. |
| `design-system/pictures.json` | Modify | Record the refreshed picture metadata and hashes. |
| `design-system/guides/controls.md` | Modify | Record the quiet secondary Keep action beside the primary Download action. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Record the status helper, why `CalStatus` stays discover-local, how it joins List and Cards and its tests. |
| `sk-code--holyarrs/references/recipes/frontend/add-messages.md` | Modify | Record the `discover.calendarStatus.*` keys and their checks. |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the `calendarstatus` Playwright project and phone checks. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Every List row and Cards tile shows its status in visible words from the existing `itemDot` values, and a waiting show says `Not in the Library yet`. | `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 and covers all six dots plus a waiting row. `rg -n 'CalStatus' app/frontend/src/lib/discover/CalListRows.svelte app/frontend/src/lib/discover/CalTile.svelte` finds both files. |
| REQ-002 | Download appears only for a manager on `missing` or `notkept` entries with a real `title_id`. It is absent for members without Manage library, for Kids, for `have`, `getting`, `problem`, `upcoming` and waiting entries. | Unit cases in `calendar-status.test.ts` cover every case. `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 with a manager, a member and a Kid check. |
| REQ-003 | Keep up to date appears only on desktop List rows, as a quieter action, for a manager on a `notkept` entry. For an episode group it calls `PUT /api/v1/episodes/{item_id}` once for each not kept episode, one after the other. For an album it calls `PUT /api/v1/albums/{part_id}`. For a movie it calls `PUT /api/v1/titles/{id}`. The body is `{"keep_up_to_date": true}`. The row then shows what the server says, not a local guess. | Unit cases cover the three routes. The Playwright test holds a kept show with one not kept season, presses Keep and finds the episode request, no title request and the new words after the reload. No button shows for a member or Kid. |
| REQ-004 | Download calls `POST /api/v1/titles/{id}/search` with `searchBody(e)` for each eligible entry in a group. A List row names the episode (`Download S3 E1`), a tile and a phone card read `Download` and keep the episode in the accessible name. No hidden action posts a request. | The Playwright test sees the search request, the two labels and no request from a member or Kid. `rg -n "discover.calendarStatus.downloadEpisode'" app/frontend/src/lib/discover/calendar-status.ts` prints one line. |
| REQ-005 | The details sheet uses the same status words as List and Cards and offers Search now only to a manager with a searchable entry. | `rg -n 'calendar-status' app/frontend/src/lib/discover/CalWindow.svelte` prints one line and `calendar-status.test.ts` covers the shared status text. |
| REQ-006 | New English lines exist in `discover.json`, no banned word enters the app, and the design system and code skill change in the same change. | `(go test ./app/backend/cmd/holyarrs)` exits 0, `(node design-system/scripts/check.mjs)` exits 0, and `rg -n 'CalStatus' design-system/pages/calendar/README.md sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` finds both files. |
| REQ-014 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | List rows and Cards tiles stay readable in light and dark, on desktop and phone, and in right-to-left layout, with a quiet Keep hidden on phones while Download remains. | `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0. |
| REQ-008 | Build, type checks and lint pass with the new component and message keys. | `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0. |
| REQ-009 | List, Cards and the header match `cal-list-d`, `calendar-p1`, `cal-cards-d` and `calendar-p2` in layout, order of controls and words. | The Playwright cases check the day headings, the order Keep then Download on a row, no Keep on a tile or a phone, the `Today` button on desktop, the two phone header buttons and `Will download` on a phone tile. `history.spec.ts`, `show-organise.spec.ts` and `music-organise.spec.ts` pass under `--project=history`, `--project=showorganise` and `--project=musicorganise`. |
| REQ-011 | A row that holds several dates shows the most pressing state in the order of In Scope, and a `searching` date reads `Searching`. | Unit cases cover one kept and one missing episode in one group, a stuck and a missing one, and a `searching` state. |
| REQ-012 | After Keep on an episode, at least one version of the show keeps up to date. | The Playwright case answers the title with no kept version and sees the title `PUT` after the episode `PUT`. With a kept version it sees no title `PUT`. |
| REQ-013 | Buttons never open the details window, cannot be pressed twice while busy, keep focus on the row when they disappear, and report a failure in a toast without changing the row. | The Playwright cases press Download once, find no dialog and one request, check the focused element after a Keep, and answer one request with 409 to find the server's words. |
| REQ-010 | A getting date shows the percentage of its running download as the concept page says (`getting shows progress`). Without a matching row it reads `Downloading`. | Unit cases in `calendar-status.test.ts` cover a movie, an episode inside a season download, an album, no matching row and a finished row. The Playwright case sees `Downloading 42%` for a fixture row. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 and covers every dot and permission case.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 for desktop and phone, manager, member and Kid.
- **SC-003**: `(node design-system/scripts/check.mjs)` exits 0 after the Calendar page and controls docs update.
- **SC-004**: `(go test ./app/backend/cmd/holyarrs)` exits 0, so the new visible words stay clear of banned words.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/007-frontend-recipes/` and the page and guide folders under `specs/002-holyarrs-design-system/` | Med | Keep code independent of docs. Update the general recipes, calendar README, controls guide and pictures in the same change as the code. |
| Risk | A member or Kid sees Download or Keep and gets a failed request | High | Hide both with `canManageCalendar` in `calendar-status.ts`. Keep `PermManageLibrary` as the server gate. Cover member and Kid in Playwright. |
| Risk | A new message key is missing from English or trips a banned word | Med | Add every key to `messages/en/discover.json` and run the i18n tests plus `go test ./app/backend/cmd/holyarrs`. |
| Risk | Reading the download rows again and again loads the server | Med | Read them only while a shown date is getting and the tab is visible, one request every 5 seconds, and stop when no date is getting. |
| Risk | Off-screen placeholders keep the old size, so days that draw late move the scroll position | Med | Give the status and action area a fixed height and size the placeholders in `ComingSoon.svelte` and `CalListRows.svelte` to it. |
| Risk | Switching a show off with its own switch also turns its versions off, and `TickEpisode` turns on only the show, season and episode (`shows/keep_ticks.go`) | High | Read the title after the episode calls and send the title `PUT` only when no version is kept (REQ-012). That `PUT` turns on every version that is not look-only. |
| Risk | Later release edits to upstream calendar parts conflict on repin | Med | Put logic and words in new `calendar-status.ts` and new `CalStatus.svelte`. Keep edits in `CalListRows`, `CalTile`, `CalWindow`, the page and `discover.json` small. Re-run the checks after each repin. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does a member without Manage library see a missing date? Decision: the row shows `Missing` in words and no Download or Keep button.
- Does a manager see Download and Keep on a notkept Cards tile? Decision: Download only, as `cal-cards-d` shows. Keep up to date stands on desktop List rows and in the Month agenda.
- What happens when the artist is off and Keep is pressed on an album? Decision: the album route does not switch the artist on. If the entry still reads not kept after the reload, a toast says the artist is not kept up to date and links to the artist.
- What words describe a followed show outside the Library before phase 003 adds its Add or Ask path? Decision: `Not in the Library yet` with no Download or Keep. Phase 003 adds the single Add or Ask link.
<!-- /ANCHOR:questions -->

---
