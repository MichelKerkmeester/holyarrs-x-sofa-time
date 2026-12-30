---
title: "Feature Specification: Waiting shows get Add or Ask, never Search"
description: "Followed shows outside the Library stop posting to titles 0 search. They show one Add or Ask link to the existing show page, and people without that right see only the status words."
trigger_phrases:
  - "waiting shows add ask"
  - "calendar waiting show path"
  - "phase 3 waiting shows add ask"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: waiting-shows-add-ask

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
| **Phase** | 3 of 6 |
| **Predecessor** | 002-calendar-status-actions |
| **Successor** | 004-month-view-count |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Calendar with download status specification.

**Scope Boundary**: Fix waiting shows that are followed but not in the Library in Calendar helper code, List and Cards actions and the details sheet. The week batch is fixed through `missingToSearch`, so the page file needs no edit. Add no backend route, table, permission, scope or part owner row. Do not change the existing title page Add and Ask controls.

**Dependencies**:
- `specs/011-f06-calendar-download-status/002-calendar-status-actions/` for `calendar-status.ts`, `CalStatus.svelte` and the safe action rules.
- `specs/001-holyarrs-code-skill/004-frontend-references/` for the frontend routes and guards reference.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the Calendar page README and pictures.
- `specs/011-f06-calendar-download-status/001-research-calendar-download-status/` for the checked waiting show facts.

**Deliverables**:
- A `isWaitingShow` helper and a `waitingAction` helper in `calendar-status.ts`.
- A guard in `calendar.ts` so `canSearch` and `missingToSearch` skip entries without a real `title_id`.
- `CalStatus.svelte` and `CalWindow.svelte` offering one Add or Ask link to `/title/show/<tmdb>` and no Search now for waiting rows.
- A week batch that never posts to `/titles/0/search`, through the guard in `missingToSearch`.
- Unit cases, Playwright waiting show cases, English words, and design system and code skill updates in the same change.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A show that a person follows but does not have in the Library arrives from `waitingEpisodes` with a zero `title_id`. `canSearch` only checks for `have`, so the details sheet and the week batch post to `/titles/0/search`, which cannot work. The row also has no Add or Ask path to the show page.

### Purpose
Stop every search request for a waiting show and show one Add or Ask link to the existing show page, while managers and members without that right see only the status words.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg --sort path -n -o 'TitleID int64|TitleID:|TMDB: id,|return itemDot\(e, today\) !== .have.|titles/\$\{x\.title_id\}/search|titles/\$\{e\.title_id\}/search' app/backend/internal/library/calendar.go app/backend/internal/discover/calendar_waiting.go app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/CalWindow.svelte app/frontend/src/routes/calendar/+page.svelte
app/backend/internal/library/calendar.go:19:TitleID int64
app/backend/internal/library/calendar.go:274:TitleID:
app/backend/internal/library/calendar.go:408:TitleID:
app/backend/internal/library/calendar.go:496:TitleID:
app/backend/internal/discover/calendar_waiting.go:122:TMDB: id,
app/frontend/src/lib/discover/calendar.ts:287:return itemDot(e, today) !== 'have'
app/frontend/src/lib/discover/CalWindow.svelte:52:titles/${x.title_id}/search
app/frontend/src/routes/calendar/+page.svelte:109:titles/${e.title_id}/search
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `isWaitingShow` for an episode with no real `title_id` and a `tmdb` id, and `waitingAction` for manager Add, asker Ask or null.
- Make `canSearch` and `missingToSearch` skip waiting entries. The page's Search missing batch takes its list from `missingToSearch`, so it needs no guard of its own.
- Render one Add or Ask link to the existing show page in `CalStatus.svelte` and `CalWindow.svelte`, never Search now.
- **The link:** it reads `Add` with the `plus` icon or `Ask` with the `wish` icon, as a secondary button that is really a link, so a new tab works. Its accessible name is `Add {name}` or `Ask for {name}`. It stands where Download stands: after the words on a row, beside them on a phone card (also on phones, unlike Keep), full width under them on a tile. A row with several episodes has one link. It sits above the full-row link, so it opens the show page and not the details window.
- **States:** a past episode reads `Not in the Library yet` too, never `Missing`. A person who already asked still sees `Ask`, and the show page says where the request stands. After the show is added, the next read of the dates turns the row into a normal one.
- Keep Add behind `session.can('manage_library') && !session.kid` and Ask behind `session.can('ask')`.
- Add message keys, unit and Playwright cases, and design system and code skill updates in the same change.

### Out of Scope
- Changing the title page Add and Ask controls - the link opens the existing page where they already work.
- New backend routes for Add or Ask - `POST /api/v1/shows` and `POST /api/v1/asks` already exist.
- Visible status words for List and Cards - owned by `specs/011-f06-calendar-download-status/002-calendar-status-actions/`.
- Month view, count bar and agenda - owned by `specs/011-f06-calendar-download-status/004-month-view-count/`.
- Movie release gate fields and words - owned by `specs/011-f06-calendar-download-status/005-movie-release-gate/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/calendar-status.ts` | Modify | Add `isWaitingShow`, `waitingAction` and waiting status handling. |
| `app/frontend/src/lib/discover/calendar-status.test.ts` | Modify | Add waiting show unit cases for Search, Add and Ask rules. |
| `app/frontend/src/lib/discover/CalStatus.svelte` | Modify | Show one Add or Ask link for a waiting show and never Download or Keep. |
| `app/frontend/src/lib/discover/calendar.ts` | Modify | Make `canSearch` and `missingToSearch` skip entries without a real `title_id`. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `isWaitingShow` and `waitingAction`. |
| `app/frontend/src/lib/discover/CalWindow.svelte` | Modify | Exclude waiting rows from Search now and show the Add or Ask link instead. |
| `app/frontend/src/lib/discover/calendar.test.ts` | Modify | Cover `canSearch` and `missingToSearch` on a waiting row. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add `discover.calendarStatus.add` and `discover.calendarStatus.ask`. |
| `app/tests/discover/calendar-status.spec.ts` | Modify | Add waiting show cases for no Search, no title 0 request and the show page link. |
| `design-system/pages/calendar/README.md` | Modify | Document the waiting show row state and its single Add or Ask link. |
| `design-system/pages/calendar/screenshots/` | Modify | Recapture the Calendar pictures with a waiting show state. |
| `design-system/pictures.json` | Modify | Record the refreshed picture metadata and hashes. |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the waiting show rule, its guard and test cases: it links to the show page and never searches title 0. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A waiting show is an episode with no real `title_id` and a TMDB id. `canSearch` and `missingToSearch` return false or skip it. | `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 and includes a waiting row with zero `title_id`. |
| REQ-002 | The details sheet and the week batch send no request to `/titles/0/search` or any waiting title. | The Playwright waiting case records all search requests and finds none. A unit case in `calendar.test.ts` finds that `missingToSearch` returns nothing for a past waiting row. |
| REQ-003 | A manager sees one Add link to `/title/show/<tmdb>`. A member with the ask permission sees one Ask link to the same page. A member with neither sees only the status words. | `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 with manager, asker and member waiting cases. |
| REQ-004 | No waiting row shows Download, Keep up to date, Search now or any POST action. | Unit cases in `calendar-status.test.ts` return null action for waiting rows without permission and never Download or Keep. The browser case finds no Search, Download or Keep button. |
| REQ-005 | A removed Library show with a TMDB follow appears as a waiting show with the Add or Ask link and no Download. | `(npm --prefix app/frontend run test -- calendar-status)` exits 0 with a case that has `title_id: 0` and a TMDB id, and `(go test ./app/backend/internal/discover)` exits 0. |
| REQ-009 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-06` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | A Kid cannot see Add or Download, and sees Ask only when `session.can('ask')` is true. A show above the Kid limit stays absent as upstream filters it. | Unit cases cover Kid manager false and ask true or false. The Playwright case checks the Kid view. |
| REQ-007 | A list over 30 waiting shows keeps the upstream cap and shows its rows without an error. | `(go test ./app/backend/internal/discover -run TestCalendarListsFollowedShowNotInLibrary)` exits 0 and the Playwright case has no error banner. |
| REQ-008 | The design system calendar README and code skill update in the same change. | `rg -n 'waiting show' design-system/pages/calendar/README.md fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` finds both files and `(node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test -- calendar-status calendar)` exits 0 with waiting cases.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=calendarstatus)` exits 0 and records zero requests to `/titles/0/search`.
- **SC-003**: `(node design-system/scripts/check.mjs)` exits 0.
- **SC-004**: `(go test ./app/backend/internal/discover ./app/backend/cmd/holyarrs)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/011-f06-calendar-download-status/002-calendar-status-actions/` | High | Build on its `calendar-status.ts` helper and `CalStatus.svelte` part and keep the same permission helper. |
| Dependency | `specs/001-holyarrs-code-skill/004-frontend-references/` and the design system page docs | Med | Update the routes reference, README and pictures in the same change as the code. |
| Risk | A waiting show still reaches `/titles/0/search` through the details sheet or week batch | High | Guard both `canSearch` and `missingToSearch`, which every search path uses, and test search requests in Playwright. |
| Risk | An Add or Ask button shows to someone whose server request fails | High | Use `canManageCalendar` for Add and `session.can('ask')` for Ask. Add and Ask themselves stay on the existing title page with its server gate. |
| Risk | A deleted title or disabled person leaves a stale waiting row | Med | Upstream already excludes disabled users and removed shows read as waiting. Do not add a second cache in the Calendar. |
| Risk | Upstream calendar waiting rows change shape on a newer release | Med | Keep `isWaitingShow` in one new helper and re-open `calendar_waiting.go` and the Playwright fixture after each repin. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should a waiting show offer Search? Decision: no. It has no Library slot, so Search cannot work. It gets one Add or Ask link to `/title/show/<tmdb>` or words only.
- Should the Calendar post Add or Ask itself? Decision: no. It links to the existing show page where `AddShowDialog` and the Ask controls already work.
- What if a manager also has the ask permission? Decision: the manager gets Add, matching `mayAsk = session.can('ask') && !manage` on `TitlePage.svelte`.
<!-- /ANCHOR:questions -->

---
