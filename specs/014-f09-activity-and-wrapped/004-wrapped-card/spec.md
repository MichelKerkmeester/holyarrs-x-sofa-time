---
title: "Feature Specification: Phase 4: wrapped-card"
description: "The month page shows a grid but no monthly summary card. `GET /api/v1/my/month` already returns episodes, movies, watch time, top show and busiest day, but no screen shows them as a Wrapped card."
trigger_phrases:
  - "wrapped card"
  - "month summary card"
  - "open month wrapped"
  - "phase 4 wrapped card"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: wrapped-card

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
| **Phase** | 4 of 7 |
| **Predecessor** | 003-your-month-screen |
| **Successor** | 005-save-and-share-image |
| **Handoff Criteria** | Viewing activity opens the Wrapped view of a finished month with the numbers, most watched show with poster, busiest day and top genre. Every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Viewing activity and Wrapped specification.

**Scope Boundary**: The Wrapped view of one finished month, as the pictures `wrapped-d.jpg` and `activity-p2.jpg` show it, opened from a button on Viewing activity. Share and Save are phase 005. The row of past months that replaces the button is phase 007.

**Dependencies**:
- `014/003-your-month-screen` for `ViewingActivity`, `month.svelte.ts` and the test project.
- `014/002-month-read-api` for `summary` with poster, backdrop and top genre.

**Deliverables**:
- `lib/mediaservers/WrappedCard.svelte`, helpers, an export line, message keys, browser tests, design system page and the general UI part recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The month answer holds a summary that no screen shows.

### Purpose
When a month has ended, show it on one card over its artwork: the person's month, the numbers, the most watched show, the busiest day and the top genre.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/mediaservers/WrappedCard.svelte 2>&1
ls: app/frontend/src/lib/mediaservers/WrappedCard.svelte: No such file or directory
$ rg -n 'WrappedCard' app/frontend/src/lib/mediaservers/index.ts || echo 'no match'
no match
$ rg -n 'wrapped' app/frontend/src/lib/core/i18n/messages/en/mediaservers.json | wc -l | tr -d ' '
0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- A dialog over the page on desktop and full screen on the phone: five progress bars, the HolyArrs mark with "Wrapped", a close button, "{name}'s month", "November 2026", the numbers "21 episodes", "3 movies", "23 h watched", the tiles "Most watched" (poster, name, "6 episodes"), "Busiest day" ("Sun 22 Nov") and "Top genre" ("Crime"), and the backdrop of the most watched show.
- A next arrow and a previous arrow from the second page. The five pages: the overview above, then most watched, busiest day, top genre and watch time. A page whose fact is missing is left out, with its bar.
- The name line uses the display name of My account, never the sign-in name, because this card becomes a shared image (shared decision 81). Without a display name it says "My month".
- Pictures come through the app's own picture route, never straight from TMDB.
- The line "Counted from your watch history. Hours are estimated."
- "Not on the server" in the "Most watched" tile when the show is not in the Library, that is `title_id` 0 (shared decision 56).
- A button "Open {month}" on Viewing activity for a finished month with plays. For the running month a line says that Wrapped comes when it ends.

### Out of Scope
- "Share image", "Save image" and the line about the server name: phase 005.
- The row of past months, the "New" mark and the year: phase 007.
- A stored summary: phase 006.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediaservers/WrappedCard.svelte` | Create | The Wrapped view |
| `app/frontend/src/lib/mediaservers/month.svelte.ts` | Modify | `wrappedHasData`, `busiestDayLabel` |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Modify | Open button and the dialog |
| `app/frontend/src/lib/mediaservers/index.ts` | Modify | Export |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | `mediaservers.month.wrapped.*` |
| `app/tests/mediaservers/month.spec.ts` | Modify | Wrapped cases |
| `design-system/pages/viewing-activity/README.md` | Modify | Document the view |
| `design-system/pages/viewing-activity/screenshots/` | Modify | Recapture |
| `design-system/pictures.json` | Modify | Hashes |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | What the view teaches |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The view shows everything on the overview page of the two pictures from one `MonthAnswer`, with no second month request. | A `month` browser case checks mark, name, month, three numbers, three tiles, poster and backdrop, and counts the requests. |
| REQ-002 | Only a finished month can be opened. A month without plays and the running month show no button. A missing show, poster or genre hides that tile or picture and never shows a made-up name. A most watched show with `title_id` 0 says "Not on the server". | Cases for the running month, an empty month, an empty title, a null top show, an empty genre and a show outside the Library. |
| REQ-003 | Desktop and phone, light, dark and right to left, no sideways scroll, no axe violation, words from the message file only. | Browser cases pass and the build prints `word check: clean`. |
| REQ-004 | The button names the month. The dialog closes by the cross and by Escape. Arrows, arrow keys and taps move between the five pages, and the bars show where one is. No page moves by itself. | A browser case walks the five pages with keyboard and pointer. |
| REQ-008 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | Design system page and UI part recipe describe the view. | `node design-system/scripts/check.mjs` and `check-citations.cjs` exit 0. |
| REQ-006 | Unit tests, type check and lint pass. | `run test`, `run check`, `run lint` exit 0. |
| REQ-007 | No sign-in name appears on the card. Poster and backdrop addresses are the app's own. | A browser case with an account without a display name reads "My month" and not the account name, and every image address starts with `/api/v1/artwork`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The `month` Playwright project exits 0 with the Wrapped cases.
- **SC-002**: `run test`, `check`, `lint` and `build` exit 0.
- **SC-003**: The design system and citation checks exit 0.
- **SC-004**: `rg -n 'canShare|toBlob' app/frontend/src/lib/mediaservers/WrappedCard.svelte` exits 1, so no export is added early.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phases 002 and 003 | No data or no place for the view | Build after them |
| Risk | Text is hard to read on a bright picture | Medium | A gradient from `--surface-1` over the picture, checked by axe in both themes |
| Risk | A picture does not load | Low | Plain background, the text stays |
| Risk | `GET /api/v1/my/profile` fails | Low | "My month", the card still opens |
| Risk | A newer release changes the message file | Low | Re-add the key group |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The pictures show five progress bars and a next arrow but only the first page. Decision: four further pages from the same answer, one fact each, as named in Scope.
- The picture shows "23 h watched". Decision: keep that text and say "Hours are estimated." below (shared decision 7).
- The picture shows the HolyArrs mark. Decision: draw it. The concept keeps off the name of the server, not the product mark.
- From where is it opened before the row of phase 007 exists? Decision: the button "Open {month}".
<!-- /ANCHOR:questions -->

---
