---
title: "Implementation Plan: Month view, agenda and count"
description: "Add a Month view with a pager, grid, phone poster cells, legend, next 3 week count and agenda, built from the filtered entries the page holds, loading only months it does not hold."
trigger_phrases:
  - "month view count plan"
  - "calendar month grid agenda plan"
  - "phase 4 month view count plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: month-view-count

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 in the HolyArrs web app |
| **Framework** | SvelteKit web app with Vitest and Playwright |
| **Storage** | None for backend data. The existing `calendar.view` account view stores the string `month`. |
| **Testing** | Vitest, Playwright project `calendarmonth`, Svelte check, ESLint, Go banned-word test, structure check and design system checks |

### Overview
Add `month` to the Calendar view helpers and the view switch. Build `calendar-month.ts` for the next 3 week count and agenda and add `CalMonth.svelte` for the month grid, cell text, phone poster cells and legend. Render the count and `CalListRows` agenda beside the grid on desktop and under it on phone, all from the `shown` entries, with a month pager that widens the loaded range when needed. Prove the work with unit tests, a Playwright project that counts Calendar requests, and the full checks.

Screens that shaped choices the pictures leave open: Twitch, Stream schedule (Today stands with the arrows and the range, and today's day is marked in the grid itself) and Prime Video, Deleting a watch history (several episodes of one show fold into one row, so the counts count rows). The concept pictures win over both.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/frontend/src/lib/discover/calendar-status.ts && test -f app/frontend/src/lib/discover/CalStatus.svelte && test -f app/frontend/src/lib/discover/CalListRows.svelte && echo ok` prints `ok`.
- [ ] `rg -n "export function monthRange|export function monthGrid|export function dayMarks" app/frontend/src/lib/discover/calendar.ts` prints three lines.
- [ ] `rg -n "monthRange|monthGrid|dayMarks" app/frontend/src/lib/discover/MiniMonth.svelte` finds the existing day math.
- [ ] `test -f design-system/scripts/check.mjs && test -f fork/sk-code--holyarrs/references/frontend/state-and-runes.md && echo ok` prints `ok`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run test -- calendar-month calendar)` exits 0.
- [ ] `(npm --prefix app/frontend run check)` exits 0.
- [ ] `(npm --prefix app/frontend run lint)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs)` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendartoday --project=history)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component with pure helper

### Key Components
- **`calendar-month.ts`**: Pure helpers. `nextThreeWeeks(entries, today)` keeps entries whose `entryDay` is from today through 20 days ahead. `calendarCounts(entries, today)` groups them with `groupDates` and counts each group by `statusKey` into `byItself`, `waits`, `getting` and `problem`, so a waiting show stays outside both main buckets. `monthAgenda(entries, today)` returns `byDay(nextThreeWeeks(...))`. `monthWeeks(year, month, entries, today, min)` gives the weeks from `monthRange(year, month).start`, at least `min` (6 on desktop, 0 on phones), grouping the entries by day once for the whole grid. `monthNeeds(year, month, min, today)` gives the first and last day the view must have loaded. `cellMarks` and `cellPoster` give the icon and poster of a day.
- **`CalMonth.svelte`**: Draws the grid and legend as In Scope of the spec, with poster cells when its own container is 640px or less. It calls no API, emits the picked group, which the page opens in `CalWindow`, and the picked day, which the page opens in a `Sheet` with `CalListRows`. Cells carry no `data-day`, so the scroll code never takes them for list rows. Posters are sized with `sized(..., 'poster', 200)` and load lazily.
- **`calendar.ts`**: Adds `month` to `CalendarView` and accepts it in `viewFromAddress`, `readView` and `saveView`. `startView` keeps `cards` as its default.
- **`calendar-scroll.svelte.ts`**: `pickView` accepts `month` and sets `pickYear` and `pickMonth` from the day in view. It skips the anchor scroll into or out of Month. It remembers the view shown before, so the phone Month button returns to it, else to Cards. Leaving Month lands on today when the month shown is today's, else on its first day. In Month, `follow`, `checkToday`, `atToday`, `more` and the small month fetch return early. New `pickMonthView(n)` moves by one month between the month of `earliest` (or an earlier linked month) and the month of `latest`; Today sets the month of today. After each move, `monthNeeds` is compared with `firstDay` and `lastDay`, and `start` or `end` is moved out, never in, so the range effect runs `load()`.
- **`CalListRows.svelte`**: Adds an optional `side` prop for the agenda: day headings with the full words, small poster, title, second line, `CalStatus` in the `agenda` variant, today's card highlighted. Phones use the phone card.
- **`+page.svelte`**: Adds Month first in `viewSeg`, the phone Month button in place of the day picker button, the Month header with pager and Today, the render branch with `CalMonth`, the side panel with count card and agenda, the stacked phone layout and the count bar over List and Cards. In Month it does not draw the `.endless` sentinel, the loading-next-weeks line, the nothing-ahead note, the small month, its button, the week heading and arrows or Search missing. The bar that appears on scrolling shows the month name and month arrows.
- **`index.ts`**: Exports `CalMonth`, `calendarCounts`, `nextThreeWeeks`, `monthAgenda`, `monthWeeks` and the cell helpers.

### Data Flow
The page loads `GET /api/v1/calendar` as today, filters dates through `shows`, `followsOk`, the Kid server filter, personal view and watch-history off into `shown`. `CalMonth` receives `shown`, `pickYear` and `pickMonth` and calls `monthWeeks`. It asks for nothing itself. A month outside the loaded days widens `start` or `end` and the page's `load()` reads it. `calendarCounts(shown, todayKey)` and `monthAgenda(shown, todayKey)` feed the count card and the `CalListRows` agenda. From 1024px the side panel holds the count card and agenda in place of `MiniMonth`, whatever `monthHidden` says. Below that, tablets and phones use the stacked layout. On phone the grid, legend and agenda stack under the same controls. The view switch and the Month button call `scroller.pickView('month')`, which writes `calendar.view` through `views.set` and `?view=month` through `replaceState`. No API call is made for a view change whose days are loaded.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. No table, column or migration changes. |
| Table columns and types | None. No SQL file is opened for edit. |
| Route methods | No route is added or changed. Existing routes used: `GET /api/v1/calendar` and `GET` and `PUT /api/v1/my/views`. The frontend route stays `/calendar` with `?view=cards|list|month` and `?month=YYYY-MM`. |
| Request and answer fields | `GET /api/v1/calendar` takes query `from=YYYY-MM-DD`, `to=YYYY-MM-DD`, `titles=all|movies|shows|music` and answers `{"from","to","titles","dates":CalendarEntry[],"my_follows","people","library_empty","personal?"}`. The Month grid adds no query. The page asks the same route with a wider range only for days it does not hold. `PUT /api/v1/my/views` takes a JSON object of view names and short values, for example `{"calendar.view":"month"}`. Answer 200 is the same object as `GET /api/v1/my/views`, the person's saved picks. `calendar.view` is already allowed at `accounts/saved_views.go:34` and values are compact JSON up to 256 bytes at `saved_views.go:19-20`. |
| Permission | `GET /api/v1/calendar` needs `NeedSignedIn` at `accounts/scopes.go:473`. `GET /api/v1/my/views` and `PUT /api/v1/my/views` need `NeedSignedIn` at `accounts/scopes.go:320-321`. No permission row changes. |
| Scope | `GET /api/v1/calendar` needs `read` because it is in `ReadRoutes` at `accounts/scope_routes.go:312`. `PUT /api/v1/my/views` needs `write` by the default method rule. `GET /api/v1/my/views` needs `read` because it is in `ReadRoutes` at `accounts/scope_routes.go:317`. No scope row changes. |
| Part owner | `GET /api/v1/calendar` and the `/calendar` screen belong to `Media` at `core/parts/table.go:536` and `core/parts/table_screens.go:51`. `GET /api/v1/my/views` and `PUT /api/v1/my/views` belong to `Core` at `core/parts/table.go:309-310`. No part ownership changes. |
| Kid rule | The Calendar route accepts a signed-in Kid and the server filters Library dates in `discover/calendar.go:108-156` and waiting shows by Kid rating at `discover/calendar_waiting.go:105` in `waitingEpisodes` (`discover/calendar_waiting.go:65-154`). Month receives the page `shown` list and adds no query, so it shows the same allowed and blocked titles as List and Cards. Saving `calendar.view` is allowed for any signed-in person. No Kid rule changes. |
| Component names | New: `CalMonth`. Reused: `CalListRows` with `side` prop, `CalStatus`, `CalWindow`, `Button`, `IconButton`, `Icon`, `SegmentedControl`, `MiniMonth` for Cards, List and the day sheet, `PageHeader`, `Sheet`, `Popover`, `EmptyState`, `LoadError`. Existing icons: `calendar`, `grid`, `list`, `chevronLeft`, `chevronRight`, `download`, `refresh`, `check`, `alert`. No new token or shared `lib/ui` part. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/discover.json` adds `discover.calendar.month` (`Month`), `discover.calendarMonth.nextThreeWeeks` (`Next 3 weeks`), `nothingSoon` (`Nothing in the next 3 weeks`), `more` (`{n} more`), `legend` (`Legend`), `legendByItself` (`Downloads by itself when it comes out`), `legendByItselfShort` (`Downloads by itself`), `legendNotKept` (`Not kept up to date`), `legendNotKeptOffered` (`Not kept up to date, Download offered`) and these pairs read with `tn`, which hold no number because the number is drawn apart: `byItself` (`downloads by itself`, `download by themselves`), `waits` (`waits for your Download`, `wait for your Download`), `waitsOthers` (`waits for Download`, `wait for Download`), `getting` (`downloading now` twice) and `problem` (`needs attention`, `need attention`). The arrows reuse `discover.miniMonth.monthBefore` and `monthAfter`. `discover.calendarCaptions.atHome`, `inCinemas` and `discover.calendar.homeRelease` are reused. |

### Month Layout and Count Rules
- `CalendarView` is `'cards' | 'list' | 'month'`. `viewFromAddress('month')` returns `'month'`, old numeric and `now` links keep their existing meaning, and `startView` still defaults to `'cards'`.
- Desktop `viewSeg` shows Month, Cards and List in that order, in the header and in the bar. The phone view button still switches Cards and List and opens Cards from Month.
- Desktop Month uses a `.cal-body.month-view` layout with the grid in the main column and a side panel with the count card and the agenda. The phone layout stacks month name and arrows, grid, legend and agenda.
- The count window is today through 20 days ahead, matching the `Next 3 weeks` title, whatever month is shown. The same `calendarCounts` helper feeds the List and Cards count bar.
- Count buckets follow `statusKey`: `upcoming` adds to `byItself`, `missing` and `notkept` add to `waits`, `have`, `getting`, `problem` and `notInLibrary` stay outside both. `getting` shows a progress line when greater than zero. `problem` shows its own line only when greater than zero.
- List and Cards count bars show only on wide screens. Phone List and Cards hide the count bar and phone List keeps Keep up to date hidden as phase 002 decided.
- Legends and count words are listed in In Scope of the spec.
- `CalMonth` holds no `fetch`, no `api.get` and no `miniDates` use. The page passes `shown`, not raw `entries` or `monthDates`.

### Upstream Files and Release Conflict
- Upstream files edited: `calendar.ts`, `calendar.test.ts`, `calendar-scroll.svelte.ts`, `CalListRows.svelte`, `index.ts`, `app/frontend/src/routes/calendar/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/frontend/playwright.config.ts` and `app/tests/discover/calendar-today.spec.ts`. New files: `calendar-month.ts`, `CalMonth.svelte` and their tests.
- Fork-owned docs changed: `design-system/pages/calendar/README.md`, `design-system/pages/calendar/screenshots/`, `design-system/pictures.json`, `references/frontend/state-and-runes.md` and `references/frontend/ui-tokens-rtl-a11y.md`.
- How a move to a newer release is solved: `fork/repin.sh` aborts and restores everything on conflict and lists the both-sides files. Resolve on the `sofa-time` branch with `git rebase --onto <new> <old> sofa-time`. Keep upstream Calendar controls, caption and scroll logic. Re-apply the small Month view branch, count bar and side panel changes. Keep all grid, count and agenda math in new `calendar-month.ts` and `CalMonth.svelte`. Keep the `calendar-scroll.svelte.ts` effect guard small and retest the request count. Never hand-merge generated snapshots. After each move run the full checks from `AGENTS.md`, including `go test -tags structure ./app/backend/tools/structurecheck`, `make test`, the web build, `check`, `lint`, `test`, the `calendarmonth`, `calendartoday` and `calendarstatus` projects, the phone audit, the banned-word test, the design system check, and the citation checker of the code skill. Recapture Month desktop and phone pictures and update `pictures.json`.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- Month view, desktop: grid with agenda, count card and legend.
- Month view, phone: poster grid and agenda, with the header button.
- The count bar over List and Cards, desktop, a crowded day and the sheet behind `{n} more`.
- States: loading month, empty month, load failed, filled, crowded day, today, past days, and the member or Kid legend.

Example screens, what to take from each:

- `context/inspiration/phone/Spotify - Filtering dates - 03.webp`: a phone month grid with marked days.
- `context/inspiration/phone/Peacock - Olympics schedule - 03.webp`: moving between days in a strip.
- `context/inspiration/phone/Netflix - Coming soon - 03.webp`: a month change read from the date rail.
- `context/inspiration/phone/Spotify - Saved events - 02.webp`: an agenda list sorted by date.
- `context/inspiration/phone/Twitch - My schedule - 02.webp`: how empty days can read.
- `context/inspiration/desktop/Twitch - Stream schedule - 02.webp`: Today, arrows and the range in one toolbar.
- `context/inspiration/desktop/Twitch - Stream schedule - 04.webp`: a marked range in a small month.
- `context/inspiration/desktop/Apple Music - Filtering concerts - 04.webp`: month grid cells and the marked day.
- `context/inspiration/desktop/Spotify - Filtering event dates - 03.webp`: two months with today outlined and past days dim.
- `context/inspiration/desktop/Apple Music - Nearby concerts - 02.webp`: an agenda with date headings beside content.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the existing grid math and view helpers. Implementation adds the Month helper, grid component, view state, layout, count, messages and tests, and updates the design system and code skill in one task. Verification runs unit, build, lint, browser, phone, Go, design system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. Use a clone path without spaces for the web build.

| Command | Expected result |
|---|---|
| `(npm --prefix app/frontend run build)` | Exits 0. |
| `(npm --prefix app/frontend run test -- calendar-month calendar)` | Exits 0 with count, window, agenda and view helper cases. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` | Exits 0 on desktop and phone with no extra Calendar request for loaded days. |
| `(npm --prefix app/frontend run e2e -- --project=calendartoday)` | Exits 0. |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Exits 0. |
| `(go test ./app/backend/cmd/holyarrs)` | Exits 0. |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | Exits 0. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

The `calendarmonth` Playwright project opens Month at desktop and phone width, counts `/api/v1/calendar` requests, switches from Cards and List to Month and asserts the count does not rise for loaded days and that no endless load starts. It presses next, a month more than six weeks ahead and Today. It checks the count card and bar, the legends, six desktop weeks, phone poster cells, the agenda on both widths, no count on phone, saved `calendar.view` month, light and dark, right to left and the List filter parity.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/011-f06-calendar-download-status/002-calendar-status-actions/` for `CalStatus` and the status helpers.
- `specs/011-f06-calendar-download-status/003-waiting-shows-add-ask/` for the waiting show status and link.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for the state and right-to-left references.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the Calendar page README and pictures.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `pictures.json` and the capture script.
- Tools: `node`, `npm`, `go`, `rg`, `bash` and `python3`. No new package, table, route or migration.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: Month shows a date that List hides, Month asks again for days it holds, the count buckets disagree with the decided rule, or a check in `tasks.md` cannot pass. Revert the phase commit or commits with `git revert <commit>`. The only stored value is the optional `calendar.view` string on a person's account. A saved `month` value from a reverted build is ignored by `readView` and falls back to the earlier view, and `?view=month` falls back to Cards. No table or migration rollback is needed. Those reverts restore the design system docs, pictures and code skill.
<!-- /ANCHOR:rollback -->

---
