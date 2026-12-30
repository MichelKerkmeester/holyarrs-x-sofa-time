---
title: "Implementation Plan: Calendar docs and end-to-end acceptance"
description: "Align the Calendar user doc with the shipped words and views, then extend the Calendar Playwright specs for roles, widths, themes, right to left, Today in Month and feed parity."
trigger_phrases:
  - "calendar docs acceptance plan"
  - "calendar user docs plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Calendar docs and end-to-end acceptance

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown docs, TypeScript Playwright specs, Go and Node check commands |
| **Framework** | HolyArrs documentation and Playwright test harness |
| **Storage** | None. No table, column or migration. |
| **Testing** | Playwright, Vitest, Go tests, `make test`, phone audit and design-system checks |

### Overview
Rewrite the Layout and words parts of `docs/discover/calendar.md` to match the shipped Calendar after phases 2 to 5. Add browser acceptance to the three Calendar specs for desktop and phone, light and dark, right to left, manager, member and Kid, with ICS feed parity against the page. Keep explicit project entries in `playwright.config.ts`, then prove the result with the full check set.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases `../002-calendar-status-actions`, `../003-waiting-shows-add-ask`, `../004-month-view-count` and `../005-movie-release-gate` are complete.
- [ ] The English labels in `app/frontend/src/lib/core/i18n/messages/en/discover.json` are final.
- [ ] The Calendar projects `calendarstatus`, `calendarmonth` and `calendartoday` are defined in `playwright.config.ts`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` and `--project=calendarmonth` and `--project=calendartoday` print all tests passed.
- [ ] `(make test)` exits 0 within its 25 minute limit.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` prints all tests passed.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Monolith docs with black-box browser acceptance tests.

### Key Components
- **User doc**: `docs/discover/calendar.md` is the Calendar user page. Its Layout section is at lines 52 to 57 and currently names only Cards and List and three dot meanings (`docs/discover/calendar.md:52-57`). Update **See what is coming**, **Put it in your calendar app**, **Layout** and **Choices** so they match the shipped screen.
- **Calendar status spec**: `app/tests/discover/calendar-status.spec.ts` owns List and Cards words, actions, roles, waiting shows and the feed parity check.
- **Calendar Month spec**: `app/tests/discover/calendar-month.spec.ts` owns Month grid, phone poster cells, agenda, legend, count and the no-second-request check.
- **Calendar Today spec**: `app/tests/discover/calendar-today.spec.ts` loops over `['cards', 'list']` at line 21 and tests a scroll to the end of the list. Month has no such list, so keep the loop and add Month cases for Today after a month change and for an empty agenda, as phase 4 builds them.
- **Playwright config**: `app/frontend/playwright.config.ts` uses explicit `testMatch` entries. Final entries: `calendarstatus` matches `**/discover/calendar-status.spec.ts`, `calendarmonth` matches `**/discover/calendar-month.spec.ts`, `calendartoday` matches `**/discover/calendar-today.spec.ts` at line 61. Each uses Desktop Chrome and depends on `setup`.
- **Message file**: no new key. Docs and tests use the exact English text already in `app/frontend/src/lib/core/i18n/messages/en/discover.json`.
- **Component names and selectors**: no component edit. Tests use the existing components and their `data-testid` values from phases 2 to 4. Existing hooks include `cal-list` and `cal-follow` in `CalListRows.svelte`, `cal-tile` in `CalTile.svelte`, `cal-window`, `cal-status` and `cal-search` in `CalWindow.svelte`, and `cal-today` and `cal-nothing-ahead` in `calendar-today.spec.ts`. Any new hook comes from the owning component in phases 2 to 4. The phone audit already includes `/calendar` in its page list (`app/tests/whole-app/phone-audit.spec.ts:17`).

**Tables and columns**: No table, column or migration is added or changed. Expected API fields stay as in phase 5.

**Routes, request and answer fields**: No route change.
- `GET /api/v1/calendar` is registered at `app/backend/internal/discover/routes.go:144`. Query fields are `from`, `to` and `titles`. Answer fields are `from`, `to`, `titles`, `dates` as `CalendarEntry` with the five gate fields from phase 5 and no `gate_reason`, `my_follows`, `people`, `library_empty` and optional `personal`.
- `GET /api/v1/calendar.ics` is registered at `discover/routes.go:145`. Query fields are `key` for a calendar-only key, checked in the accounts middleware (`app/backend/internal/accounts/middleware.go:60`), `titles`, and `follows=mine` for only what the person follows (`app/backend/internal/discover/calendar_feed.go:27-28,44`; the account link appends it at `app/frontend/src/lib/accounts/calendar-link.ts:5`). It calls the same `calendarDates` as the page (`app/backend/internal/discover/calendar_feed.go:39`) and returns `text/calendar`.
- Permissions: both need `NeedSignedIn` (`accounts/scopes.go:473` for the page route and `accounts/scopes_calendar.go:7-8` for the feed). Scope: `read` for `GET /api/v1/calendar` (`accounts/scope_routes.go:312`) and `calendar_read` for the feed (`accounts/scopes_calendar.go:10`). Part owner: `Media` (`core/parts/table.go:536`). Screen owner: `/calendar` is `Media` (`core/parts/table_screens.go:51`).
- Kid rule: a Kid is a member with `max_rating` and cannot hold Manage library (`accounts/users.go:98-122`). `calendarDates` filters Library titles with `AllowedTitleIDs` (`discover/calendar.go:114-130`) and waiting episodes by Kid rating (`discover/calendar_waiting.go:105`). Personal view with watch history off leaves follows only. The feed and page share that filter, and no test may see a blocked title on either.

**Doc content to write**:
- Views: Cards, List and Month work at desktop and phone width. Month has its own month arrows, a grid, an agenda and a legend, and on wide screens the `Next 3 weeks` count. Wide Cards and List show the count bar. Phones show no count and switch Month with their own button.
- Words: the visible status words from phase 2, including `Searching`, "Downloads by itself when it airs" for shows and albums, the gate sentence for movies and the percentage on a date that is downloading. Explain that "Downloads by itself" means HolyArrs looks by the search schedule, not that a file is promised: the feed check every 15 minutes and the nightly search (`docs/start/first-title.md:69-70`). Name no setting key. A season pack waits for its season unless the pack window allows otherwise.
- Actions: Download and Keep up to date need Manage library. Keep up to date stands on wide List rows and on today's card of the Month agenda. A member without that right sees the words or Ask, never a failing button. A Kid sees no Download, Keep or Add. A followed show outside the Library offers Add or Ask on its Calendar row and in its details sheet, linking to its show page as phase 3 builds it, and never Search (`discover/calendar_waiting.go:61-64`).
- Movie gate words: list the six meanings from phase 5 in plain user words. Say a hand Download still works for a movie that waits on its gate because a hand search skips the gate.
- Feed: the calendar link shows dates only for the same titles and age limit as the page. Its query fields are `key`, `titles` and `follows=mine`. Personal view shows the same follows and watched shows. Status words and action buttons stay on the page.
- Banned words: keep `TestNoBannedWords` clean (`app/backend/cmd/holyarrs/words_test.go:14-15`). Use Calendar words such as Month, Download, Keep up to date, Missing and Ask.

### Data Flow
The shipped English keys and component behavior come from phases 2 to 5. The doc copies the same user-facing labels. Playwright cases sign in as owner, member or Kid through the existing helpers or route fixtures, open `/calendar` at desktop and phone sizes, emulate light and dark and set `document.documentElement.dir = 'rtl'`. They assert visible words, controls, role limits and network requests such as no `/titles/0/search` and no second `/api/v1/calendar` request for a loaded month. A feed parity case calls `GET /api/v1/calendar.ics` with the same signed-in context, the person's key, the same `titles` filter and `follows=mine` where it compares followed dates, and compares event titles with the page titles under the same role filter, inside the feed's window of 30 days back to 90 days ahead and with the default movie date.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup reads the shipped message keys and project entries. Implementation updates the Calendar doc, the three Calendar specs and the explicit Playwright project entries. Verification runs the full check set, including `make test`, the phone audit, design-system check and citation checker.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository. If the checkout path has a space, build and test from a clone on a path without spaces because `app/frontend/scripts/precompress.mjs` fails on an encoded path.

1. `(npm --prefix app/frontend ci)` and `(npm --prefix app/frontend run build)`. Both exit 0. Build first because Go tests and e2e read the built web app.
2. `(go vet ./...)`. It exits 0 with no output.
3. `(make test)`. It prints `ok` for the Go packages and exits 0 within the 25 minute limit. Do not use plain `go test ./...`, which stops at 10 minutes.
4. `(go test -tags structure ./app/backend/tools/structurecheck)` and `(go test ./app/backend/cmd/holyarrs)`. Both print `ok`.
5. `(npm --prefix app/frontend run check)`, `(npm --prefix app/frontend run lint)` and `(npm --prefix app/frontend run test)`. All exit 0.
6. `(npm --prefix app/frontend run e2e -- --project=calendarstatus)`, `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` and `(npm --prefix app/frontend run e2e -- --project=calendartoday)`. All print all tests passed.
7. `(npm --prefix app/frontend run test:e2e:phone-audit)`. It prints all tests passed with no sideways scroll at 360 and 390 wide.
8. `(node design-system/scripts/check.mjs)` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .`. Both exit 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phases `../002-calendar-status-actions`, `../003-waiting-shows-add-ask`, `../004-month-view-count` and `../005-movie-release-gate` for the final labels, components and gate fields.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` only for the design-system and skill commands in the full check set.
- Node, npm, Playwright Chromium, Go toolchain and the existing fakes under `app/tests/fakes`. No new package.
- `fork/repin.sh` only when the fork moves to a newer release. It needs branch `sofa-time` and a clean tree.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the docs contradict the shipped Calendar, the new acceptance cases expose a role, theme, direction, Month or feed defect, or a full check fails. If the defect is in app behavior, fix it in the owning phase folder first. Otherwise revert the single phase 6 commit on `sofa-time`. This phase changes docs and tests only, so there is no table, migration or stored data to undo. If `fork/repin.sh` already moved the fork and no later commit exists, `fork/repin.sh undo` returns to the release before the move. After rollback rerun the three Calendar Playwright projects.

**Upstream edits and release moves**: This phase edits upstream `docs/discover/calendar.md`, `app/tests/discover/calendar-today.spec.ts` and `app/frontend/playwright.config.ts`. The specs `calendar-status.spec.ts` and `calendar-month.spec.ts` are fork-new files from phases 2 and 4. `fork/repin.sh` rebases our commits onto the new tag, aborts on conflict and lists the files both sides changed. On a conflict open the new upstream doc, spec or config first, re-apply the small Calendar sections and project entries, keep upstream test IDs and docs links that still exist, then rerun the full check set from `AGENTS.md` and `docs/dev/testing.md`.
<!-- /ANCHOR:rollback -->

---
