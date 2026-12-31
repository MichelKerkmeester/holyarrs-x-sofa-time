---
title: "Feature Specification: Calendar docs and end-to-end acceptance"
description: "Bring the Calendar user docs up to the shipped words, views, counts, actions, search schedule caveat and movie gate words, then prove the full Calendar check set across roles, widths, themes, directions and the ICS feed."
trigger_phrases:
  - "calendar docs acceptance"
  - "calendar user docs"
  - "calendar end to end checks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Calendar docs and end-to-end acceptance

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
| **Predecessor** | 005-movie-release-gate |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in tasks.md passes and the Calendar docs match the shipped words at desktop and phone, light and dark, right to left, member and Kid with the feed matching the page filter. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Calendar with download status specification.

**Scope Boundary**: Update the Calendar user doc and add the end-to-end acceptance coverage that proves phases 2 to 5 together. This phase changes no app source, API field, route, permission, table, design-system page or code skill rule.

**Dependencies**:
- `../002-calendar-status-actions` for visible status words, Download and Keep up to date rules.
- `../003-waiting-shows-add-ask` for waiting show Add and Ask behavior.
- `../004-month-view-count` for Month view, legend, count and phone layout.
- `../005-movie-release-gate` for the five gate fields, no `gate_reason`, and localized movie gate words.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` only for the existing docs and skill commands that run in the full check set.

**Deliverables**:
- Updated `docs/discover/calendar.md` that matches the shipped Calendar words and behavior.
- Extended Calendar Playwright specs for views, widths, themes, right to left, roles, Today in Month and feed parity.
- Final `playwright.config.ts` project entries for the three Calendar specs.
- Full check set evidence from docs, Go, web, browser and phone checks.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`docs/discover/calendar.md` still describes only Cards and List and three dot meanings, with no Month view, count, Download and Keep rules, waiting show Add or Ask, search schedule wording or movie gate words. The Calendar browser tests also do not prove the finished screen at desktop and phone, light and dark, right to left, member and Kid while the ICS feed matches the page filter.

### Purpose
Make the Calendar user docs match the shipped screen and prove the whole Calendar behavior with the full check set.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the root of the repository.

```text
awk 'NR >= 52 && NR <= 55 || NR == 57' docs/discover/calendar.md
rg --include-zero -c 'Month|gate|Downloads by itself|search schedule' docs/discover/calendar.md || true
### Layout

- **Cards** or **List** sets how each day is drawn. The pick is kept in the address, so a shared link opens the same way.
- **Show month** and **Hide month** toggle the small month at the side.
- Each row's dot means **In the Library**, **Missing** or **Coming up**.
0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Update `docs/discover/calendar.md` for Cards, List and Month on desktop and phone, the count and legend, visible status words with the download percentage, Download and Keep up to date rules, waiting show Add and Ask, the search schedule caveat, the movie gate words and the feed filter.
- Write the doc for a person who uses the app, with no setting key names: say that HolyArrs reads new releases from the Indexers every 15 minutes and once a day searches for what is still missing, as `docs/start/first-title.md:69-70` says, and that neither promises a file. Say that one row with several dates shows the one that needs you most, what Download answers when there is nothing to search for, and that Keep on one episode of a stopped show keeps only the pressed episodes.
- Extend `app/tests/discover/calendar-status.spec.ts` for roles, themes, right to left, gate words, waiting shows and feed parity.
- Extend `app/tests/discover/calendar-month.spec.ts` for Month desktop and phone, count, legend, month arrows, no second request for a loaded month and roles.
- Extend `app/tests/discover/calendar-today.spec.ts` with Month cases for Today and an empty agenda.
- Finalize the explicit Calendar project entries in `app/frontend/playwright.config.ts`.
- Run the full check set from `phases.json`, including `make test`, phone audit, design-system check and citation checker.

### Out of Scope
- Changes to app source, API fields, routes, permissions, tables or migrations. Phases 2 to 5 own those.
- Design-system page or code skill edits. This phase changes user docs and tests only, with no screen or rule change. If acceptance finds a UI rule defect, fix it in the owning phase folder first.
- New Playwright spec files. Add cases to the three existing Calendar specs.
- Publishing or pushing anything without the word of the owner (shared decision 120).

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `docs/discover/calendar.md` | Modify | Describe Month, the count, status words, action rules, search schedule wording, gate words and feed filter. |
| `app/tests/discover/calendar-status.spec.ts` | Modify | Add acceptance coverage for roles, themes, right to left, gate words, waiting shows and feed parity. |
| `app/tests/discover/calendar-month.spec.ts` | Modify | Add acceptance coverage for Month at desktop and phone, count, legend and roles. |
| `app/tests/discover/calendar-today.spec.ts` | Modify | Add Month cases for Today and the empty agenda. |
| `app/frontend/playwright.config.ts` | Modify | Keep explicit `calendarstatus`, `calendarmonth` and `calendartoday` project entries that match the three specs. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `docs/discover/calendar.md` matches the shipped words and explains Cards, List and Month, the count and legend, visible status words, Download and Keep up to date rules, waiting show Add and Ask, the scheduled search caveat, the movie gate words and feed filtering. | `rg -n 'Month|Downloads by itself when it airs|search schedule|movie release gate|Keep up to date|Ask' docs/discover/calendar.md` prints lines for each term and `(go test ./app/backend/cmd/holyarrs -run TestNoBannedWords)` prints `ok`. |
| REQ-002 | The Calendar browser specs cover List, Cards and Month at desktop and phone, light and dark, `dir="rtl"`, owner or manager, member without Manage library and Kid. Cards show no Keep up to date. No member without that right and no Kid sees a Download, Keep or Add control that fails. Waiting shows never post to `/titles/0/search`. Gate words show from `gate_driver` and the date, and no `gate_reason` appears in the API answer or rendered text. | `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` and `(npm --prefix app/frontend run e2e -- --project=calendarmonth)` exit 0 with those cases. |
| REQ-003 | A signed-in member with personal view and a signed-in Kid both see ICS events from `/api/v1/calendar.ics` that match the page filter for their role. The feed accepts `key`, `titles` and `follows=mine`. A blocked title on the page stays out of the feed and a watch history off personal view keeps follows only. | The feed parity test in `calendar-status.spec.ts` passes under `--project=calendarstatus`, sends `titles` and `follows=mine` for followed dates, and compares the page title set with the feed events for both roles. It compares only dates from 30 days back to 90 days ahead, which the feed covers (`docs/discover/calendar.md`), and leaves the movie date choice at its default, because the feed always uses the home date (`discover/calendar_feed.go`). |
| REQ-004 | `calendar-today.spec.ts` keeps its Cards and List loop and gets Month cases at desktop and phone width. In Month, after moving to another month, Today shows the month of today again. With only past dates the agenda reads `Nothing in the next 3 weeks` and no endless load starts. | `(npm --prefix app/frontend run e2e -- --project=calendartoday)` exits 0 with the Month cases. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | The full check set in `tasks.md` passes from a checkout path without spaces. It includes `npm --prefix app/frontend ci`, build, `go vet ./...`, `make test` with its 25 minute limit, structure check, `go test ./app/backend/cmd/holyarrs`, frontend check, lint, test, all three Calendar e2e projects, phone audit, design-system check and citation checker. | Every command in Phase 3 of `tasks.md` exits 0 and the final evidence lists the commands run. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `docs/discover/calendar.md` names Month, the count, the visible status words with the download percentage, Download and Keep up to date rules, waiting show Add and Ask, the search schedule caveat, the six movie gate driver meanings and the feed filter. `TestNoBannedWords` passes.
- **SC-002**: The three Calendar Playwright projects pass at desktop and phone, light and dark, right to left, owner or manager, member and Kid, with no `/titles/0/search` request and with feed events matching the page filter.
- **SC-003**: The full check set in `tasks.md` passes with `make test` and the phone audit.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-calendar-status-actions`, `../003-waiting-shows-add-ask`, `../004-month-view-count` and `../005-movie-release-gate` | Docs cannot match final labels or selectors if an earlier phase changes them. | Run this phase last. Read the actual English strings in `discover.json` and the actual `data-testid` values before editing docs or tests. |
| Dependency | `app/frontend/playwright.config.ts` setup project and `docs/dev/testing.md` commands | Calendar projects need `setup` and a built web app. `make test` needs its 25 minute limit. | Build the web app before Go or browser tests. Keep explicit project entries with `dependencies: ['setup']`. Use `make test`, not plain `go test ./...`. |
| Risk | The role, theme, direction and width matrix makes one Playwright worker slow. | Med | Group cases into a few tests per spec, reuse route fixtures, avoid sleeps and keep the phone audit in its own command. |
| Risk | A newer HolyArrs release changes docs paths, project names, banned words or commands. | Med | After `fork/repin.sh`, reopen `docs/discover/calendar.md`, `playwright.config.ts`, `words_test.go` and `docs/dev/testing.md`, then rerun the full check set. |
| Risk | Docs promise an immediate download instead of a scheduled search. | High | Write that automatic search follows the search schedule (feed check and nightly search, which the owner can change or turn off). Check the wording with `rg`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None. The phase boundaries and wording rules are fixed by the research and the review notes.
<!-- /ANCHOR:questions -->

---
