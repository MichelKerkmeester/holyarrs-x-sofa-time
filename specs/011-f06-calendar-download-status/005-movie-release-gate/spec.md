---
title: "Feature Specification: Movie release gate fields and words"
description: "Send the movie release gate fields from the Calendar API and show movie dates with localized gate words instead of one generic status sentence or the server English reason."
trigger_phrases:
  - "movie release gate calendar"
  - "calendar gate words"
  - "phase 5 calendar release gate"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Movie release gate fields and words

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
| **Phase** | 5 of 6 |
| **Predecessor** | 004-month-view-count |
| **Successor** | 006-calendar-docs-acceptance |
| **Handoff Criteria** | Every Verify line in tasks.md passes and movie dates show localized gate words from gate_driver in List, Cards, the Month agenda and the details sheet. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Calendar with download status specification.

**Scope Boundary**: Add movie release gate fields to the existing Calendar API answer and show localized gate words on movie dates. This phase does not change Download, Keep up to date, Add or Ask rules from phases 2 and 3. It does not change the Month layout or count from phase 4. It does not update user docs or the acceptance matrix in phase 6.

**Dependencies**:
- `../002-calendar-status-actions` for visible status words, `CalStatus.svelte`, status helpers and action rules.
- `../004-month-view-count` for Month cells and the agenda.
- `specs/001-holyarrs-code-skill` for the frontend and backend references. No recipe is written for this feature alone.
- `specs/002-holyarrs-design-system` for the Calendar page doc, screenshots and pictures manifest.

**Deliverables**:
- Five movie release gate fields on `CalendarEntry` in Go, OpenAPI and TypeScript, with no `gate_reason`.
- Localized gate words from `gate_driver` in `discover.json` and the Calendar status helper.
- Gate words rendered in List, Cards, the Month agenda, the accessible name of a Month cell and the Calendar details sheet.
- Go, Vitest and Playwright coverage for values, words, fallbacks and roles.
- Updated Calendar design-system page and code skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Calendar API sends no movie release gate fields, so a movie date in List, Cards, Month or the details sheet cannot say when HolyArrs will search for that movie by itself. The screen can only show a generic status sentence. The Calendar API sends no `gate_reason`, and the words must come from `gate_driver` and the date.

### Purpose
Send the movie release gate fields on Calendar movie dates without `gate_reason`, and map `gate_driver` and the date to localized words without claiming that a hand Download is blocked.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the root of the repository.

```text
rg --sort path --include-zero -c 'gate_driver|gate_open|gate_reason|gate_opens_at|gate_delay_days|release_gate' app/backend/internal/library/calendar.go app/frontend/src/lib/core/types-system.ts app/backend/internal/discover/title_view.go
rg -n '"CalendarEntry": \{|"gate_driver": \{' app/backend/cmd/holyarrs/openapi.json
app/backend/internal/library/calendar.go:0
app/frontend/src/lib/core/types-system.ts:0
app/backend/internal/discover/title_view.go:6
1582:      "CalendarEntry": {
7446:          "gate_driver": {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `release_gate`, `gate_delay_days`, `gate_driver`, `gate_opens_at` and `gate_open` to `CalendarEntry` and fill them for movie dates from the loaded `mediafiles.Title` in `library/calendar.go`. Do not add `gate_reason`.
- Add the same five fields to the `CalendarEntry` schema in `openapi.json` and the `CalendarEntry` type in `types-system.ts`.
- Map the six `gate_driver` values to `discover.calendar.gate*` message keys and show those words on upcoming movie dates in List, Cards, the Month agenda and the details sheet. When `gate_delay_days` is above 0 the words name the delay, except for `announced` and `none`. A home release row with driver `digital` or `physical` and no delay reads `Downloads by itself when out`, as the pictures show. A kept movie whose gate has not opened yet reads the gate words also after its date, since the delay keeps the search closed. A phone tile keeps the short `Will download` and a Month cell keeps `At home` with its icon.
- Keep Download and Keep up to date rules from phase 2, send no `gate_reason`, show words from `gate_driver` and the date and keep hand Download able to skip the gate.
- **A closed gate beside a button:** a kept movie can read the gate words and still show Download after its date, because eligibility reads `itemDot` (`missing`) and the words read `statusKey` (`upcoming`). That is intended: a press skips the gate. Such a row counts under `download by themselves`, not under waits.
- **Long sentences:** a tile lets the gate sentence take a third line and grows. It is never cut off, also in a longer language. The accessible names of rows, tiles and Month cells hold the whole sentence.
- Update the Calendar design-system page, screenshots and pictures manifest and the code skill references for the new fields and message rule.

### Out of Scope
- New tables, columns, migrations, routes, permissions, scopes or part owners. The `titles` columns and the Calendar routes exist at 1.4.26.
- Sending `gate_reason` in the Calendar API or showing a server English reason sentence on screen. The Calendar API sends no `gate_reason`.
- Claiming that the release gate blocks a hand Download. `POST /api/v1/titles/{id}/search` skips the gate for a hand search (`app/backend/internal/sources/routes_search_title.go:74-78`).
- Changes to phase 2 status and action rules, phase 3 waiting show Add and Ask, or phase 4 Month layout and count.
- User docs `docs/discover/calendar.md` and the end-to-end acceptance matrix. Phase 6 owns those.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/library/calendar.go` | Modify | Add the five gate fields to `CalendarEntry` and fill movie entries from `mediafiles.Title`, with no `gate_reason`. |
| `app/backend/internal/library/calendar_gate_test.go` | Create | Test gate fields, drivers, `gate_open` before and after `gate_opens_at`, no `gate_reason` and absent removed movies. |
| `app/backend/internal/library/calendar_movie_dates_test.go` | Modify | Extend movie date assertions with the five gate fields. |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Add the five properties to the `CalendarEntry` schema at line 1582. |
| `app/frontend/src/lib/core/types-system.ts` | Modify | Add the five optional fields to the `CalendarEntry` interface at line 57. |
| `app/frontend/src/lib/discover/calendar-status.ts` | Modify | Add the `gate_driver` to message-key mapping and gate word helper. |
| `app/frontend/src/lib/discover/calendar-status.test.ts` | Modify | Cover six drivers, fallback, non-movie rows and the no `gate_reason` rule. |
| `app/frontend/src/lib/discover/CalStatus.svelte` | Modify | Show the gate sentence for upcoming movie dates. |
| `app/frontend/src/lib/discover/CalListRows.svelte` | Modify | Pass movie entries to the visible status part for gate words. |
| `app/frontend/src/lib/discover/CalTile.svelte` | Modify | Show gate words on Cards tiles. |
| `app/frontend/src/lib/discover/CalWindow.svelte` | Modify | Show gate words in the shared details sheet. |
| `app/frontend/src/lib/discover/CalMonth.svelte` | Modify | Name the gate words in the accessible name of a movie cell. |
| `app/frontend/src/lib/discover/calendar.ts` | Modify | Export the movie date kind check used by the gate helper. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add the six `discover.calendar.gate*` English message keys. |
| `app/tests/discover/calendar-status.spec.ts` | Modify | Add gate words, all six drivers, no `gate_reason` in the API answer or text and role rules in List and Cards. |
| `app/tests/discover/calendar-month.spec.ts` | Modify | Add gate words in the Month agenda and cell names with role rules. |
| `design-system/pages/calendar/README.md` | Modify | Document the movie gate words and their sources. |
| `design-system/pages/calendar/screenshots/` | Modify | Refresh Calendar pictures that show movie dates with gate words. |
| `design-system/pictures.json` | Modify | Update picture entries and hashes for the refreshed screenshots. |
| `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md` | Modify | Note the API field addition, existing JSON keys and OpenAPI drift check. |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Note localized gate words and the ban on showing server English reasons. |
| `fork/holyarrs-cli/cmd_calendar.go` | Modify | `calendar` shows the movie release gate of a movie date (shared decision 136). |
| `fork/holyarrs-cli/activity_test.go` | Modify | The stand-in answer and the test know the gate fields. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Movie dates from `GET /api/v1/calendar` carry `release_gate`, `gate_delay_days`, `gate_driver`, `gate_opens_at` when known and `gate_open`, filled from the stored `titles` row. No Calendar row carries `gate_reason`. Removed movies and Kid-blocked titles stay absent. | `(go test ./app/backend/internal/library -run 'TestCalendar(MovieGate|MovieDetails)')` exits 0. `calendar_gate_test.go` asserts each of the five fields, no `gate_reason`, `GateOpen` on both sides of `gate_opens_at`, and a removed movie left out. |
| REQ-002 | `openapi.json` and `types-system.ts` describe the five Calendar gate fields without `gate_reason`, and with the same key names as `TitleView` for those five. All five keys already exist in `testdata/json-keys.txt` and no snapshot key list changes. | `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0. |
| REQ-003 | The six `gate_driver` values map to localized `discover.calendar.gate*` keys in `discover.json` and the words come from `gate_driver`, `gate_delay_days` and the date. List, Cards, the Month agenda and the details sheet show the gate sentence on upcoming movie dates. The API sends no `gate_reason`, the screen never shows a server reason sentence, and an empty or unknown driver falls back to the phase 2 status word. | `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0. The Vitest table covers `announced`, `cinema`, `digital`, `physical`, `cinema_plus_90`, `none`, an unknown driver, a delay of 14 days, a home release row and a cinema row, a closed gate after the date, and an episode and album row. |
| REQ-004 | Gate words do not change action rules. A manager still sees Download on missing or not kept movie dates and the hand search is not blocked by the gate. A member without Manage library and a Kid see no failing Download or Keep control. | `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` and `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exit 0 with role and gate cases. |
| REQ-008 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | No table, column, migration, route, permission, scope or part owner changes. `GET /api/v1/calendar` stays `NeedSignedIn`, read scope and Media part. The Kid filter in `calendarDates` stays shared with the ICS feed. | `(go test ./app/backend/internal/accounts -run TestCalendarOpenToSignedIn)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0. |
| REQ-007 | A kept movie past its date with a closed gate shows the gate words and keeps Download for a manager, and counts as download by itself. | A Vitest case checks `statusKey` `upcoming`, `actionEntries` with one entry and `calendarCounts` `byItself` 1. |
| REQ-006 | The Calendar design-system page, screenshots and pictures manifest show the gate word example. The code skill references record the five fields, the absence of `gate_reason`, the message keys and the rule not to display a server reason. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `GET /api/v1/calendar` returns the five gate fields on a movie date with values from the stored `titles` row and `gate_open` from `library.GateOpen`, and sends no `gate_reason`.
- **SC-002**: Each of the six `gate_driver` values shows its localized English sentence on a movie date in List, Cards, the Month agenda and the details sheet, with the delay named when there is one. The strings "The gate is closed" and "The gate is open" from the TitleView `gate_reason` appear in no Calendar API answer or rendered page text.
- **SC-003**: `(go test ./app/backend/internal/library ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` and `(go test -tags structure ./app/backend/tools/structurecheck)` pass with no route or JSON key snapshot change.
- **SC-004**: `(node design-system/scripts/check.mjs)` and the citation checker of the code skill pass after the Calendar page and skill updates.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-calendar-status-actions` and `../004-month-view-count` | Gate words cannot hook into `calendar-status.ts`, `CalStatus.svelte` or `CalMonth.svelte` before those phases land. | Build after both phases. Keep the gate mapping in pure functions in `calendar-status.ts` and render through `CalStatus.svelte`. |
| Dependency | `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` | The references, Calendar page doc and pictures manifest may not exist yet. | Run after the folders exist. If a line is missing, add the short section named in this spec from the phase's own rule. |
| Risk | A newer HolyArrs release conflicts in edited upstream Calendar files. | Med | Keep logic in fork-new files and edit upstream files in small blocks. Resolve conflicts by hand after `fork/repin.sh`, regenerate `openapi.json` when needed and rerun the full check set. |
| Risk | The server English `gate_reason` leaks into the Calendar API or visible page text. | Med | Keep `gate_reason` off `CalendarEntry` and out of every component. Add a Go assertion that the Calendar answer has no `gate_reason` key, and Vitest and Playwright assertions that rendered text contains no server reason sentence. |
| Risk | New English message keys change the language pack fit list. | Low | Add keys in `discover.json` in this phase only. Run the web build and note that external language packs need the new keys before release. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None. The driver mapping and the field names are fixed by the research and the review notes. The delay forms follow `discover/title_view.go`, which adds the days of delay for every driver with an opening time.
<!-- /ANCHOR:questions -->

---
