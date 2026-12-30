---
title: "Implementation Plan: Movie release gate fields and words"
description: "Add the movie release gate fields to the Calendar API and map gate_driver to localized Calendar sentences without showing the server English reason."
trigger_phrases:
  - "movie release gate calendar plan"
  - "calendar gate words plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Movie release gate fields and words

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend, SvelteKit and TypeScript frontend, Markdown docs |
| **Framework** | HolyArrs Go modules and Svelte 5 runes |
| **Storage** | Existing SQLite `titles` columns. No new table or migration. |
| **Testing** | Go tests, Vitest, Playwright and repository structure checks |

### Overview
Add five gate fields to `library.CalendarEntry` and fill them for movie dates from the loaded `mediafiles.Title`, with no `gate_reason`. Publish the same five fields in `openapi.json` and `types-system.ts`, then map `gate_driver` and the date to localized English keys in `discover.json`. Keep the mapping in `calendar-status.ts` and show the words through `CalStatus.svelte` in List, Cards, the Month agenda and the details sheet, with the design-system page and code skill updated in the same change.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `../002-calendar-status-actions` and `../004-month-view-count` are complete with `calendar-status.ts`, `CalStatus.svelte` and `CalMonth.svelte`.
- [ ] `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` exist with the general references and the Calendar page doc.
- [ ] All five Calendar gate JSON key names exist in `app/backend/tools/structurecheck/testdata/json-keys.txt` at lines 945 to 949 and 2015.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` prints `ok` for every package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] `(npm --prefix app/frontend run test -- calendar-status calendar)` passes.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` and `--project=calendarmonth` pass.
- [ ] `(node design-system/scripts/check.mjs)` and the citation checker of the code skill pass.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Monolith, layered Go modules with a SvelteKit single-page app.

### Key Components
- **`library.CalendarEntry` and `library.Calendar`**: `app/backend/internal/library/calendar.go` holds the existing struct at lines 18 to 81 and builds movie entries at lines 249 to 267. Add the five gate fields and fill them for each movie date from the loaded `mediafiles.Title`. Do not add `gate_reason`.
- **OpenAPI schema**: `app/backend/cmd/holyarrs/openapi.json` holds `CalendarEntry` at line 1582. Add the same five properties with their existing types and descriptions. Do not add `gate_reason`.
- **TypeScript contract**: `app/frontend/src/lib/core/types-system.ts` holds `CalendarEntry` at lines 57 to 105. Add optional fields because test fixtures may omit them.
- **Status helper**: `app/frontend/src/lib/discover/calendar-status.ts` adds `gateWord(e)` and a driver to message-key map. `gateWord` picks the delay form when `gate_delay_days > 0`, and `when out` for a `digital` or `physical` row without delay. `statusKey` treats a kept movie that is not in the Library, not getting, with `gate_open` false and a `gate_opens_at` as `upcoming`. Keep it pure beside the phase 2 status helper. The closed gate rule changes the words and counts only: `actionEntries` and `keepEntries` keep reading `itemDot`, so the buttons do not change.
- **Visible status part**: `app/frontend/src/lib/discover/CalStatus.svelte` renders the visible sentence, so List rows, tiles and the agenda get it without a change of their own. `CalWindow.svelte` and `CalMonth.svelte` call `gateWord` from the helper. None reads or expects `gate_reason`.
- **Movie kind check**: `app/frontend/src/lib/discover/calendar.ts` exports the existing movie kind check so the gate helper applies only to `cinema`, `digital` and `physical` entries.
- **Message file**: `app/frontend/src/lib/core/i18n/messages/en/discover.json` is the only English message file changed. No new message file.
- **Docs and skill**: `design-system/pages/calendar/README.md`, its `screenshots/` folder, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md` and `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` record the new field and word rule.

**Tables and columns**: No table, column or migration is added or changed. Movie gate data comes from existing `titles` columns mapped by `mediafiles.Title` (`app/backend/internal/mediafiles/types.go:80-95`): `release_gate` string, `gate_delay_days` int, `gate_driver` string, `gate_opens_at` date time nullable, `cinema_date`, `digital_date` and `physical_date` nullable date times.

**API fields added to `CalendarEntry`**:

| JSON key | Go field and type | TypeScript field | Value source |
|----------|-------------------|------------------|--------------|
| `release_gate` | `ReleaseGate string` | `release_gate?: string` | `ti.ReleaseGate` |
| `gate_delay_days` | `GateDelayDays int` | `gate_delay_days?: number` | `ti.GateDelayDays` |
| `gate_driver` | `GateDriver string` | `gate_driver?: string` | `ti.GateDriver` |
| `gate_opens_at` | `GateOpensAt *time.Time` with `json:"gate_opens_at,omitempty"` | `gate_opens_at?: string` | `ti.GateOpensAt` |
| `gate_open` | `GateOpen bool` | `gate_open?: boolean` | `library.GateOpen(ti.GateDriver, ti.GateOpensAt, time.Now())` as in `discover/title_view.go:236` |

The Calendar API sends no `gate_reason`. The words come from `gate_driver` and the date. Do not call `library.gateReason` or add a `GateReason` field to `CalendarEntry`.

**Route and permission contract**:
- Route method `GET /api/v1/calendar`, registered in `app/backend/internal/discover/routes.go:144`. No route change.
- Request query fields: `from` date `YYYY-MM-DD` default today UTC, `to` date `YYYY-MM-DD` default 30 days after `from` and at most 366 days, `titles` one of `all`, `movies`, `shows`, `music` default `all`.
- Answer fields: `from`, `to`, `titles`, `dates` array of `CalendarEntry`, `my_follows`, `people`, `library_empty`, and `personal` when personal view is on. Existing fields stay as they are.
- Permission: `NeedSignedIn` (`app/backend/internal/accounts/scopes.go:473`). Scope: `read` through the read routes list (`app/backend/internal/accounts/scope_routes.go:312`). Part owner: `Media` (`app/backend/internal/core/parts/table.go:536`). Screen owner: `/calendar` is `Media` (`app/backend/internal/core/parts/table_screens.go:51`).
- Kid rule: a Kid is a member with `max_rating`, and `kidLimit` rejects Manage library (`app/backend/internal/accounts/users.go:98-122`). `calendarDates` filters titles through `AllowedTitleIDs` (`app/backend/internal/discover/calendar.go:114-130`) and waiting episodes by Kid rating (`app/backend/internal/discover/calendar_waiting.go:105`). The ICS feed calls `calendarDates`, so it follows the same filter.
- Hand Download: `POST /api/v1/titles/{id}/search` with `PermManageLibrary` (`app/backend/internal/accounts/scopes.go:442`) skips the release gate on a hand search (`app/backend/internal/sources/routes_search_title.go:74-78`). Keep up to date uses `PUT /api/v1/titles/{id}` with `PermManageLibrary` (`scopes.go:382`).

**Message keys in `discover.json`**:

| Key | English value | `gate_driver` |
|-----|---------------|---------------|
| `discover.calendar.gateAnnounced` | Downloads by itself as soon as it is announced | `announced` |
| `discover.calendar.gateCinema` | Downloads by itself at the cinema date | `cinema` |
| `discover.calendar.gateDigital` | Downloads by itself when out at home | `digital`, on a row that is not the home release |
| `discover.calendar.gatePhysical` | Downloads by itself when out at home | `physical`, on a row that is not the home release |
| `discover.calendar.gateCinemaPlus90` | Downloads by itself 90 days after the cinema date | `cinema_plus_90` |
| `discover.calendar.gateNone` | Waits for a release date | `none` |

The home release row with `digital` or `physical` reuses `discover.calendarStatus.downloadsWhenReleased` (`Downloads by itself when out`). With `gate_delay_days` above 0 these keys apply, each with `one` and `other` forms:

| Key | English value (other) | `gate_driver` |
|-----|-----------------------|---------------|
| `discover.calendar.gateCinemaDelay` | Downloads by itself {n} days after the cinema date | `cinema` |
| `discover.calendar.gateHomeDelay` | Downloads by itself {n} days after the home release | `digital`, `physical` |
| `discover.calendar.gateCinemaPlus90Delay` | Downloads by itself {n} days after the cinema date (`n` is 90 plus the delay) | `cinema_plus_90` |

### Data Flow
`titles` rows load as `mediafiles.Title` inside `library.Calendar`. For each movie date in the requested window, `Calendar` copies the five gate fields and computes `GateOpen`, then `discover.calendarDates` applies parts, Kid limits, poster links, follows, personal view and localized names before the JSON answer reaches the Calendar page. The page filters `shown` and passes entries to `CalListRows`, `CalTile`, `CalWindow` and `CalMonth`. `calendar-status.ts` resolves `itemDot` first and asks `gateWord(e)` only for an upcoming movie date with a known `gate_driver`; the localized word comes from `gate_driver`, `gate_delay_days` and the date. The component renders the localized sentence through `CalStatus.svelte`. A Download press still uses the phase 2 action and `searchBody(e)` to post to `/titles/{id}/search`, which skips the gate by design.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- A movie date with each gate sentence in List, Cards and the details sheet, phone and desktop.
- The Month agenda and a Month cell for a movie, phone and desktop.
- States: cinema, home release, a delay in days, no date yet, unknown driver, and a closed gate after the date with Download for a manager.

Example screens, what to take from each:

- `context/inspiration/phone/Netflix - Coming soon - 01.webp`: a full sentence with the coming date.
- `context/inspiration/phone/Netflix - Coming soon - 03.webp`: two coming titles with their own sentences.
- `context/inspiration/phone/Netflix - Setting a reminder - 01.webp`: a plain "coming" sentence above the action.
- `context/inspiration/phone/Netflix - Show detail (Coming soon) - 02.webp`: the date sentence on a detail sheet.
- `context/inspiration/phone/YouTube TV - Event detail - 02.webp`: the air time in words under the title.
- `context/inspiration/desktop/HBO Max - Coming soon - 02.webp`: a short date line in small capitals on a card.
- `context/inspiration/desktop/Spotify - Filtering event dates - 04.webp`: date marks that stay readable on posters.
- `context/inspiration/desktop/Apple Music - Filtering concerts - 05.webp`: date, place and time on two short lines.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup reads the current Calendar entry, openapi schema and JSON key snapshot. Implementation adds the Go fields and tests, OpenAPI and TypeScript types, message keys, status helper, component use and design-system and skill text. Verification runs Go, Vitest, Playwright, design-system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository. If the checkout path has a space, build and test from a clone on a path without spaces because `app/frontend/scripts/precompress.mjs` fails on an encoded path.

1. `(go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs)`. It must print `ok` for all three packages, including `TestCalendarMovieGate`, `TestCalendarMovieDetails`, `TestOpenAPIGenerated` and `TestNoBannedWords`.
2. `(go test -tags structure ./app/backend/tools/structurecheck)`. It must print `ok` with no JSON key snapshot change.
3. `(npm --prefix app/frontend run build)`. It must exit 0. Build first because Go tests and e2e read the built web app.
4. `(npm --prefix app/frontend run test -- calendar-status calendar)`. It must pass the six-driver table, fallback and existing Calendar tests.
5. `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)`. Both must exit 0.
6. `(npm --prefix app/frontend run e2e -- --project=calendarstatus)`, `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` and `(npm --prefix app/frontend run e2e -- --project=calendartoday)`. All must pass with manager, member and Kid cases.
7. `(npm --prefix app/frontend run test:e2e:phone-audit)`. It must pass with no sideways scroll at 360 and 390 wide.
8. `(node design-system/scripts/check.mjs)` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .`. Both must exit 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phases `../002-calendar-status-actions` and `../004-month-view-count` for the status part and Month component.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` for the skill files and Calendar design-system page.
- Go toolchain, Node and npm, and Playwright Chromium for e2e. No new package.
- `fork/repin.sh` only when the fork moves to a newer release. It needs branch `sofa-time` and a clean tree.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `GET /api/v1/calendar` sends wrong gate fields or a `gate_reason`, a gate word does not come from `gate_driver` and the date, or a manager, member or Kid loses the correct Download, Keep, Add or Ask behavior. Revert the phase 5 commit on `sofa-time`. There is no table, migration or stored data to undo. If `fork/repin.sh` already moved the fork and no later commit exists, `fork/repin.sh undo` returns to the release before the move. After a revert run the web build and `go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs`.

**Upstream edits and release moves**: This phase edits upstream `library/calendar.go`, `library/calendar_movie_dates_test.go`, `openapi.json`, `types-system.ts`, `discover/calendar.ts`, `CalListRows.svelte`, `CalTile.svelte`, `CalWindow.svelte` and `discover.json`. New files `calendar_gate_test.go`, `calendar-status.ts`, `CalStatus.svelte` and `CalMonth.svelte` stay clear of upstream edits. `fork/repin.sh` rebases our commits onto the new tag, aborts on conflict and lists the files both sides changed. On a conflict open the new upstream file first, keep its new behavior, re-add the five fields or the small status hook, run `(go generate ./app/backend/cmd/holyarrs)` only if the generated operations changed, then rerun the full check set from `AGENTS.md`.
<!-- /ANCHOR:rollback -->

---
