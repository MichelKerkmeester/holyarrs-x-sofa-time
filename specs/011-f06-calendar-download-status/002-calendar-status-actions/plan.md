---
title: "Implementation Plan: Visible calendar words and safe actions"
description: "Add a discover-local status helper and CalStatus part, draw List, Cards and the header as the concept pictures, and prove it with unit, Playwright and design system checks."
trigger_phrases:
  - "visible calendar words plan"
  - "calendar download keep action plan"
  - "phase 2 calendar status actions plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: calendar-status-actions

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 in the HolyArrs web app |
| **Framework** | SvelteKit web app with Vitest and Playwright |
| **Storage** | None. This phase adds no table, column or migration. |
| **Testing** | Vitest, Playwright projects `calendarstatus`, `history`, `showorganise` and `musicorganise`, Svelte check, ESLint, Go banned-word test and design system checks |

### Overview
Add `calendar-status.ts` for pure status words, action eligibility and permission checks. Add discover-local `CalStatus.svelte` and use it in Calendar List rows and Cards, redrawn with the header as the concept pictures, with the details sheet sharing the same words. Prove the work with unit tests, Playwright tests for manager, member and Kid, and the calendar, message and design system checks.

Screens that shaped choices the pictures leave open: YouTube TV, Scheduled recordings (the near days named Today and Tomorrow, the state in words on each entry), YouTube, Downloads (the percentage written after `Downloading`, not only a ring), Netflix, Setting a reminder (the button gives way to the new state in words) and Prime Video, Deleting a watch history (several episodes fold into one row). The concept pictures win over all of them.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/frontend/src/lib/discover/calendar.ts && test -f app/frontend/src/lib/discover/CalListRows.svelte && test -f app/frontend/src/lib/discover/CalTile.svelte && test -f app/frontend/src/lib/discover/CalWindow.svelte && echo ok` prints `ok`.
- [ ] `rg -n "export type ItemDot|export function itemDot|export function searchBody" app/frontend/src/lib/discover/calendar.ts` finds three lines.
- [ ] `test -f design-system/scripts/check.mjs && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
- [ ] `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are built.
- [ ] `rg -n "PermManageLibrary" app/backend/internal/accounts/scopes.go` finds the search and title edit rows.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0.
- [ ] `(npm --prefix app/frontend run check)` exits 0.
- [ ] `(npm --prefix app/frontend run lint)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component with pure helper

### Key Components
- **`calendar-status.ts`**: Pure status word keys, `entryStatus` for one date and `statusKey` for a group, Download and Keep eligibility, action labels and `canManageCalendar`. It imports `itemDot` and types from `calendar.ts` and the calendar entry type from `core/types.ts`. It imports no Svelte component and holds no API call.
- **`calendar-progress.svelte.ts`**: Holds the rows of `GET /api/v1/downloads/view?limit=100&rest=0` in `$state`. The page starts it while a shown date is `getting` and the tab is visible, reads at once and then every 5 seconds, never starts a read while one runs, and stops otherwise and when the page unmounts. An error keeps the last rows. One store serves rows, tiles and the sheet, so no part reads on its own.
- **`CalStatus.svelte`**: Discover-local part that draws the status icon, the words and the safe buttons. Props: `g` (a `CalGroup`), `today`, `variant` (`'row'` or `'card'`, later `'agenda'`) and `onchanged`. It uses `Button` and `Icon` from `lib/ui`, reads the download rows for the percentage, calls the search and keep routes and shows toasts. The icon is `aria-hidden`, so the words alone say the state. It stays in `lib/discover` because only the Calendar module uses it. It is never placed inside another button or link: on rows it sits above the full-row `.hit` link (`position: relative; z-index: 2`, as `.bell` does), and on tiles it is a sibling after the caption button.
- **`CalListRows.svelte`**: The page draws only `layout={1}`, so change that layout and leave 2 and 3 alone. Take a new `onchanged` prop. The day header gets `Today`, `Tomorrow` or the long weekday with the full date, one line at 640px and below. Month dividers go. Each group is a row with a 2:3 `CalThumb`, title, second line and `CalStatus` on the right (bottom on phones), today's row tinted. The follow bell stays after the buttons. The row height and the `.ph` placeholder change together. Keep the `data-testid` values `cal-list`, `cal-item`, `cal-cap`, `cal-season` and `cal-follow`.
- **`CalThumb.svelte`**: Gets a poster shape beside the 16:9 one.
- **`ComingSoon.svelte`**: Takes `onchanged` and passes it to each `CalTile`. Days become columns in a wrapping grid (`repeat(auto-fill, minmax(190px, 1fr))`). Several titles of one day stack in its column. At 640px and below, days stack under a one line heading with three tiles across. Month dividers go, the first day from today on gets `grid-column-start: 1`, and the `.ph` placeholder has the box of the new tile. Each day keeps its `data-day`.
- **`CalTile.svelte`**: A 2:3 poster (`poster`, else `entryArt`) with no name on the art, then title and second line inside the caption button, then `CalStatus` after that button. The status area is at least two lines tall so buttons line up. The `compact` slim form goes. The follow bell, group stack and season count stay.
- **`CalWindow.svelte`**: Replaces its local `dotWord` map with the shared status text so the sheet, rows and cards agree, the percentage included.
- **`calendar-captions.ts`**: Keeps two data caption lines. Its comment records that the status line and action sit below them.
- **`calendar.ts`**: Keeps `itemDot`, `episodeCode` and `searchBody` as the single source. Its `ItemDot` comment points to `calendar-status.ts` for visible words.
- **`+page.svelte`**: `PageHeader` shows its title on wide screens too (drop the `.cal-head` hiding rule) and holds the view switch with icons, the follows menu and a `Today` button (`data-testid="cal-today-head"`) that calls `scroller.toToday`. The `.today-slot` button beside the week arrows goes, so there is never a second one; the bar keeps `todayBtn` and its `cal-today` test id, which `calendar-today.spec.ts` reads. The `cal-view` and `cal-follows` test ids move to the header with their controls. The existing `.tools` section becomes the second row with the kinds picker, week heading and arrows, small month button and Search missing, and is hidden up to 1023px, where the slim bar still offers the arrows and Search missing. The phone header holds the existing day picker button (phase 004 replaces it), a filter button (icon `sliders`, `data-testid="cal-follows-phone"`, name from `discover.calendar.whichDates2`, opens the existing filters sheet) and the view toggle (`data-testid="cal-view-phone"`, names `discover.calendar.showAsList` and `showAsCards`). The page passes `() => (scroller.notePlace(), load(true))` as `onchanged`, the same steps as its live title event, so the date in view does not move. The loading placeholder `.days-sk` takes the shape of the new rows. Header controls wrap onto a second line when a long language does not fit, and the page never scrolls sideways.
- **`calendar-scroll.svelte.ts`**: `follow()` takes the first day of the top line, since columns share a line.
- **`index.ts`**: Exports `CalStatus`, `canManageCalendar` and the status helpers used outside the module.

### Data Flow
The page gets dates from `GET /api/v1/calendar` and filters them into `shown`. List rows and Cards group dates with `groupDates`. `CalStatus` calls `statusKey` on each group to show the words. A manager press on Download calls `POST /api/v1/titles/{id}/search` with `searchBody(e)` and shows a toast. A manager press on Keep up to date calls the route of the entry kind (see Status and Action Rules), then `onchanged`, and the page loads its dates again. Live title events reload the page entries as they already do. No button is shown to a member without Manage library or to a Kid.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Feature 6 defines no table and this phase adds no migration. |
| Table columns and types | None. No SQL file is opened for edit. |
| Route methods | No route is added or changed. Existing routes used: `POST /api/v1/titles/{id}/search`, `PUT /api/v1/titles/{id}` (movies), `PUT /api/v1/episodes/{id}` (`shows/routes_episodes.go:135`), `PUT /api/v1/albums/{id}` (`music/routes_library.go:33`) and read-only `GET /api/v1/calendar`. |
| Request and answer fields | `POST /api/v1/titles/{id}/search` takes optional `choose` bool, `slot_id` int64, `item_id` int64, `season` int, `version_id` int64, `album_id` int64 and `words` string. Calendar sends `searchBody(e)`: `{"item_id": number}` for an episode, `{"album_id": number}` for an album and `{}` for a movie. Answer 202 `{"job_ids":[int64],"imports_again":int}`. `PUT /api/v1/titles/{id}` takes any `TitleChange` field with `keep_up_to_date` bool among them. Answer 200 `{"title":TitleView,"changes":EditResult}`. It does not change a show's season or episode switches (`library/edit.go:177-179`), so it is used for movies only. `PUT /api/v1/episodes/{item_id}` takes `keep_up_to_date` bool and answers 200 with the episode. It turns the show and the season on with the episode (`shows/keep_ticks.go`, `TickEpisode`). When the show or season was off, ticks left from before are cleared. `PUT /api/v1/albums/{part_id}` takes `{"keep_up_to_date": true}`, answers 200 with the album and switches the album and its tracks, not the artist (`library/artistrefresh.go:332-342`). `GET /api/v1/calendar` takes query `from=YYYY-MM-DD`, `to=YYYY-MM-DD`, `titles=all|movies|shows|music` and answers `{"from","to","titles","dates":CalendarEntry[],"my_follows","people","library_empty","personal?"}`. |
| Download progress | `GET /api/v1/downloads/view?limit=100&rest=0` answers `{"downloads": DownloadRow[]}` with `title_id`, `episodes` (`season`, `episode`, aired numbers), `album`, `active` and `progress` from 0 to 1. Permission `NeedSignedIn` (`accounts/scopes.go:525`), scope `read` (`accounts/scope_routes.go:313`), part `Core` (`core/parts/table.go:396`). A person without Manage library gets only downloads of titles they asked for (`downloads/routes_downloads.go:269-273`). The route is not changed. `percent` is the one in `lib/downloads` (`downloaders.ts:255`), which gives `42%`. |
| Title read after Keep | `GET /api/v1/titles/{id}` answers `TitleView`, whose `versions[]` carry `keep_up_to_date` (`discover/title_versions.go:13-23`). Needs a signed-in person only. |
| Permission | `POST /api/v1/titles/{id}/search` needs `PermManageLibrary` at `app/backend/internal/accounts/scopes.go:442`. `PUT /api/v1/titles/{id}` needs `PermManageLibrary` at `scopes.go:382`, `PUT /api/v1/episodes/{id}` at `scopes.go:388` and `PUT /api/v1/albums/{id}` at `scopes.go:393`. `GET /api/v1/calendar` needs `NeedSignedIn` at `scopes.go:473`. No permission row changes. |
| Scope | Search and the three edits need `write` by the default method rule in `accounts/scope_routes.go`. Calendar read needs `read` because `GET /api/v1/calendar` stands in `ReadRoutes` in `accounts/scope_routes.go:312`. No scope row changes. |
| Part owner | `GET /api/v1/calendar` and the `/calendar` screen belong to `Media` at `core/parts/table.go:536` and `core/parts/table_screens.go:51`. Search and title edit belong to `ByTitle` at `table.go:621` and `table.go:615`, the episode route to `shows` at `table.go:720` and the album route to `music` at `table.go:732`. No part ownership changes. |
| Kid rule | A Kid is a member with `max_rating` and `kidLimit` rejects Manage library in `accounts/users.go:98-122`. The UI hides Download and Keep with `session.can('manage_library') && !session.kid` through `canManageCalendar`. The server keeps `PermManageLibrary` as the final gate. The Calendar route itself accepts a signed-in Kid and the server filters rows in `discover/calendar.go:108-156` and waiting shows by Kid rating at `discover/calendar_waiting.go:105` in `waitingEpisodes` (`discover/calendar_waiting.go:65-154`). |
| Component names | New: `CalStatus`. Reused: `Button` with `variant="primary"` for Download and `variant="secondary"` for the quieter Keep up to date, `percent` from `lib/downloads`, `Icon` with existing names `download`, `refresh`, `check`, `alert`, `sliders`, `calendar`, `grid` and `list`, plus `CalListRows`, `CalTile`, `CalThumb`, `CalWindow`, `ComingSoon`, `Sheet`, `SegmentedControl` and `PageHeader`. The hollow circle is CSS. No part moves to `lib/ui`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/discover.json` with `discover.calendarStatus.inLibrary`, `downloading`, `needsAttention`, `missing`, `notKept`, `downloadsWhenAirs`, `downloadsWhenReleased` (`Downloads by itself when out`), `downloadingPercent` (`Downloading {percent}`), `searching` (`Searching`), `willDownload`, `tomorrow`, `notInLibrary`, `download`, `downloadEpisode`, `downloadEpisodes`, `keepUpToDate`, `keptUpToDate`, `artistNotKept` and `couldntKeep`. English texts: `In the Library`, `Downloading`, `Needs attention`, `Missing`, `Not kept up to date`, `Downloads by itself when it airs`, `Will download`, `Not in the Library yet`, `Download`, `Download {episode}`, `Download {n} episodes`, `Keep up to date`, `Keeping {name} up to date` (`keptUpToDate`, where `{name}` is `Wednesday S3 E1`, the movie or the album), `The artist is not kept up to date` (`artistNotKept`) and `Couldn't keep {name} up to date` (`couldntKeep`). The accessible name of a button holds its visible words and the title: `downloadNamed` (`Download {name}`) and `keepNamed` (`Keep up to date: {name}`). `discover.calendar.homeRelease` and `discover.calendarGroups` words that exist are reused. Download success and failure reuse `discover.calWindow.searchingFor` and `discover.calWindow.couldntSearch`. |

### Status and Action Rules
- `entryStatus(e, today)` returns `searching` when `itemDot` is `getting` and no state of the entry or its versions is `chosen`, `downloading`, `importing` or `held`; else the `itemDot` value. `statusKey(g, today)` returns `notInLibrary` for a waiting show. Otherwise it returns the first of `problem`, `missing`, `notkept`, `getting`, `searching`, `upcoming`, `have` that any entry of the group has, so the words never contradict the buttons. The keys map `have` to In the Library, `getting` to Downloading, `searching` to Searching, `problem` to Needs attention, `missing` to Missing, `notkept` to Not kept up to date, `upcoming` to `Downloads by itself when it airs` for an episode and `Downloads by itself when out` for a movie or album. A phone tile shows `Will download` for `upcoming`.
- `downloadProgress(e, rows)` returns the `progress` of the first `active` row with the `title_id` of the entry, else null. An episode also needs a line in `episodes` with its season and episode. An album also needs the same `album` name. With a value, a `getting` date reads `downloadingPercent` with `percent(value)`.
- `actionEntries(g, today)` returns entries in the group that a manager may Download: a real `title_id > 0`, `itemDot(e, today)` equal to `missing` or `notkept`, and not a waiting show. Like today's details window, this may offer a not kept date before it airs, because a person may search ahead. `keepEntries(g, today)` returns the entries with a real `title_id` whose `itemDot` is `notkept`. Both require `canManageCalendar`.
- Download loops over `actionEntries` and posts `searchBody(e)` for each. A List row labels it with `downloadEpisode` and the short code `S3 E1` for one episode, `downloadEpisodes` with the count for several and `download` otherwise. Tiles and phone cards show `download` and use the longer words as the accessible name.
- Keep sends `{"keep_up_to_date": true}` with `PUT`: for episodes `/episodes/{item_id}` for each of `keepEntries`, one after the other, because the first call may turn the show on; for an album `/albums/{part_id}`; for a movie `/titles/{title_id}`. After the episode calls it reads `/titles/{title_id}` and sends the title `PUT` when no version is kept. It stops at the first refusal, shows `couldntKeep` with the server's words, and calls `onchanged` also then, because earlier calls may have worked. Success shows `keptUpToDate` with a link to the title. An album that still reads not kept shows `artistNotKept` with a link to `/library/{title_id}`. There is no Undo: the show, movie or album page turns it off again. The button uses `variant="secondary"`, stands before Download and is hidden at 640px and below and on tiles.
- Download stays `busy` until every post has answered. One toast follows: `discover.calWindow.searchingFor` when any answer has a job or `imports_again`, `discover.calWindow.nothingToSearch` when none has, `discover.calWindow.couldntSearch` with the server's words when one is refused. The row changes when the live title event makes the page read its dates again.
- `CalStatus` shows no button for `have`, `getting`, `problem`, `upcoming` or a member without Manage library.
- `discover.calendarStatus.*` text contains no banned word from `app/backend/cmd/holyarrs/words_test.go:14-15`.

### Upstream Files and Release Conflict
- Upstream files edited: `app/frontend/src/lib/discover/calendar.ts`, `calendar-captions.ts`, `calendar-scroll.svelte.ts`, `CalListRows.svelte`, `CalThumb.svelte`, `CalTile.svelte`, `ComingSoon.svelte`, `CalWindow.svelte`, `index.ts`, `app/frontend/src/routes/calendar/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/tests/downloads/history.spec.ts` and `app/frontend/playwright.config.ts`.
- New files in the fork: `calendar-progress.svelte.ts`, `calendar-status.ts`, `calendar-status.test.ts`, `CalStatus.svelte`, `app/tests/discover/calendar-status.spec.ts`, design system docs and code skill docs.
- How a move to a newer release is solved: `fork/repin.sh` needs a clean `sofa-time` branch, rebases our commits and aborts and restores everything on conflict while listing the files both sides changed. Run `bash fork/repin.sh <tag>` or `git rebase --onto <new> <old> sofa-time` from the root of the repository. Keep upstream routing and caption changes. Re-apply the row, tile and header layout and the `CalStatus` slot, keep the pure logic in `calendar-status.ts`, and append new keys to `discover.json` without removing upstream keys. Never hand-merge generated snapshots. After every move run the full checks from `AGENTS.md`, including `npm --prefix app/frontend run build`, `check`, `lint`, `test`, the `calendarstatus` and `calendartoday` projects, `test:e2e:phone-audit`, `go test ./app/backend/cmd/holyarrs`, `node design-system/scripts/check.mjs`, and the citation checker of the code skill. Recapture Calendar pictures after a layout change.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- Calendar in List view, phone and desktop, with the header and, on desktop, the second row.
- Calendar in Cards view, phone and desktop.
- One row or tile for each status, one row with several dates, and the toast after Download.
- States: loading, empty, load failed, filled, Download busy and failed, and the member or Kid view without buttons.

Example screens, what to take from each:

- `context/inspiration/phone/Netflix - Coming soon - 01.webp`: date rail and a coming date said in words.
- `context/inspiration/phone/YouTube TV - Scheduled recordings - 02.webp`: day headings and one status label per row.
- `context/inspiration/phone/HBO Max - Sports schedule - 02.webp`: compact rows under date headings.
- `context/inspiration/phone/Apple Music - Concerts - 04.webp`: a small date tile and the weekday in words.
- `context/inspiration/phone/HBO Max - Downloading an episode - 04.webp`: download and failed marks at the end of each row.
- `context/inspiration/phone/Netflix - Downloading a show - 04.webp`: progress shown inside the button.
- `context/inspiration/desktop/Apple Music - Nearby concerts - 02.webp`: dense desktop rows with date tiles.
- `context/inspiration/desktop/HBO Max - Coming soon - 02.webp`: the date as words on a card.
- `context/inspiration/desktop/Deezer - Browse concerts - 02.webp`: poster tiles with a date on each.
- `context/inspiration/desktop/YouTube - Downloads (2) - 02.webp`: waiting and percent words under each tile.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the Calendar files, shared parts and docs. Implementation adds the helper, component, message keys, page changes and tests, and updates the design system and code skill in one task. Verification runs the build, unit, Playwright, phone audit, banned-word and design system checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. A path without spaces is required for the web build because `precompress.mjs` and `server-words.mjs` read an encoded path.

| Command | Expected result |
|---|---|
| `(npm --prefix app/frontend run build)` | Exits 0. |
| `(npm --prefix app/frontend run test -- calendar-status calendar)` | Exits 0 and includes the new status and action cases. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` | Exits 0 on desktop and phone for manager, member and Kid. |
| `(npm --prefix app/frontend run e2e -- --project=calendartoday)` | Exits 0 and keeps the existing Calendar behavior. |
| `(npm --prefix app/frontend run e2e -- --project=history --project=showorganise --project=musicorganise)` | Exits 0, so the Calendar test ids other specs use still work. |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Exits 0, with `/calendar` already in the audited list. |
| `(go test ./app/backend/cmd/holyarrs)` | Exits 0, covering banned words and OpenAPI. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

New unit cases cover all six `ItemDot` values, `searching`, a mixed group, a waiting show, a manager, a member without Manage library, a Kid, a multi-episode group, Download and Keep eligibility, the download percentage and a missing English key. New Playwright cases cover List and Cards at desktop and phone width, the layout points of REQ-009, Download requests and the three Keep routes for a manager, `Downloading 42%` on a getting date, a kept show with no kept version, a press that opens no dialog, focus after Keep, a 409 answer, no Download or Keep for a member and Kid, and light and dark mode.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the part recipe and the message recipe.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for the testing reference.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the Calendar page README and pictures.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for the controls guide.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `pictures.json` and the capture script.
- `specs/011-f06-calendar-download-status/001-research-calendar-download-status/` for the checked source facts.
- Tools: `node`, `npm`, `go`, `rg`, `bash` and `python3`. No new package, table, route or migration.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a member or Kid sees an action that fails, visible words show the wrong status, a message key breaks the build or a check in `tasks.md` fails and cannot be repaired in the same phase. Revert the phase commit or commits with `git revert <commit>`. The change adds no table, route or stored data, so no data rollback or backfill is needed. Those reverts restore the design system docs and code skill and remove the new files.
<!-- /ANCHOR:rollback -->

---
