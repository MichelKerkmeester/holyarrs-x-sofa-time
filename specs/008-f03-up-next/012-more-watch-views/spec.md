---
title: "Feature Specification: Phase 12: more-watch-views"
description: "The Watch page has a list and posters only, and the chosen view has to come back after logging out. This phase adds Compact, Small posters, Pictures and Shelves, the View button, the groups in every view and the saved choice."
trigger_phrases:
  - "more watch views"
  - "phase 12 more watch views"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 12: more-watch-views

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2027-01-01 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 12 of 12 |
| **Predecessor** | 011-dropped-and-rewatched-shows |
| **Successor** | None |
| **Handoff Criteria** | Every chosen view works on a phone and a wide screen, the last choice is back after logging out, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 12** of the Up next specification. The owner asked for it on 2027-01-01 (shared decisions 172 and 173).

**Scope Boundary**: More views of the same shows on `/watch`, the button that changes them, the groups in every view and where the choice is kept. No new data about shows.

**Dependencies**:
- `../004-poster-grid-view/` for `WatchView`, `readView`, `saveView`, `startView` and the name `watch.view` in the saved views.
- `../006-watch-page-groups/` for `splitWatch` and the two groups.
- `../011-dropped-and-rewatched-shows/` for the dots menu and the line of dropped shows.
- Mockups with a yes of the owner: `../../016-build-loop/004-component-variants/` tasks T024 to T026.

**Deliverables**:
- The views Compact, Small posters and Pictures on every screen, and Shelves on a phone.
- A View button beside the sort, with filled buttons on a phone.
- The groups in every view.
- The last view and order kept on the account.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Watch page shows a list or posters, and on a phone four to five shows fit on a screen in both. Someone with many shows scrolls a lot. The choice between the two has to be the same again after logging out.

### Purpose
Let each person pick the view that fits their list, and find that view again wherever they sign in.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n 'watch\.view|watch\.sort' app/backend || echo 'no matches'
no matches
$ rg -n 'CREATE TABLE user_views' app/backend/internal/core/database/migrations/main
app/backend/internal/core/database/migrations/main/0115_user_views.sql:4:CREATE TABLE user_views (
```

HolyArrs keeps the picks of a person on the account already, in `user_views`, and sends them with the session. `app/backend/internal/accounts/saved_views.go` keeps only the names in `viewNames` and drops an unknown name without an error. So a new name that is missing there looks saved in the browser and is gone after logging out.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Draw Compact, Small posters and Pictures on every screen, and Shelves below 768 px (shared decision 172).
- Put Download first in the dots menu in Compact and Small posters, which have no button for it. The state is a coloured word.
- Replace the switch of two icons with a View button beside the sort. It lists the views by name with a check. On a phone the button no longer stands on the large card.
- Line the bar up with the right edge of the list, and give it filled buttons on a phone.
- Show "Watching recently" and "Haven't watched in a while" in every view.
- Keep the last view and order on the account, for a phone and a wide screen apart.

### Out of Scope
- Picture list and Details - the owner did not choose them.
- Shelves on a wide screen - the owner wants them on a phone only.
- Frosted glass - a concept first (shared decision 174).
- A fixed default view - only after the owner says yes to the setting "Open Watch with" (section 7).

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/accounts/saved_views.go` | Modify | The names `watch.view`, `watch.view.phone` and `watch.sort` in `viewNames` |
| `app/backend/internal/accounts/saved_views_test.go` | Modify | The names come back after signing out and in |
| `app/frontend/src/lib/core/views.svelte.ts` | Modify | The new name in `ViewName` |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | The views per screen, and reading and saving them |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Unknown, missing and phone-only values |
| `app/frontend/src/lib/mediafiles/WatchItem.svelte` | Create | One show in each new view |
| `app/frontend/src/lib/mediafiles/WatchViews.svelte` | Create | The shows of one group in a view |
| `app/frontend/src/lib/mediafiles/ViewMenu.svelte` | Create | The View button |
| `app/frontend/src/lib/mediafiles/DropMenu.svelte` | Modify | Entries before the others |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Exports |
| `app/frontend/src/lib/ui/Icon.svelte` | Modify | The icons of the views, from Phosphor |
| `app/frontend/src/routes/watch/+page.svelte` | Modify | The views, the button and the groups |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | The names of the views |
| `app/tests/upnext/watch-views.spec.ts` | Create | Browser tests |
| `design-system/pages/watch/README.md` | Modify | The views and their pictures |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The last view and order of a person come back after logging out and in, on another browser too, without a press on save. | `(go test ./app/backend/internal/accounts -run TestSavedViewsWatch)` passes, and `(npm --prefix app/frontend run e2e -- --project=watch --grep "view stays")` passes. |
| REQ-002 | A phone and a wide screen each keep their own view. A saved view that does not exist on a screen falls back to the list and is not overwritten. | `(npm --prefix app/frontend run test -- watch-view.test.ts)` passes those cases. |
| REQ-003 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of this phase (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-004 | Every view has the check, the dots menu, the state and a way to download. In Compact and Small posters Download is the first entry of the menu. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "every view")` passes. |
| REQ-005 | The View button names the view that is on. On a wide screen the bar ends at the right edge of the list. On a phone every button of the bar has a fill and a touch area of 44 px. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "view bar")` passes. |
| REQ-006 | The two groups show in every view, on a phone too. An empty group shows no heading. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "groups in every view")` passes. |
| REQ-007 | Shelves exists below 768 px only, and no page is wider than its screen. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A person picks Compact, signs out, signs in on another browser and sees Compact.
- **SC-002**: A person downloads, ticks and drops a show in every view.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Risk | A name is missing in `viewNames` | The choice is gone after logging out, without an error | REQ-001 tests the whole way through the server. |
| Risk | Download takes one tap more in two views | Slower for who downloads a lot | List, Posters and Pictures keep the button. |
| Risk | Many shows have no wide picture | Pictures looks empty | The top of the poster stands in. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a phone keep its own view beside that of a wide screen? Proposed: yes. The owner has not answered yet.
- Is there a setting "Open Watch with", with the last used view or one fixed view? The owner asked for a default view "AND/OR" a choice that stays. The choice that stays is in scope. The setting waits for a drawing and an answer.
<!-- /ANCHOR:questions -->

---
