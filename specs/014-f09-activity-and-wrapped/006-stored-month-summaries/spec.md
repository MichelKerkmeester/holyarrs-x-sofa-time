---
title: "Feature Specification: Phase 6: Stored month summaries"
description: "Store one summary row per person and finished month, by a job and again before a source is erased, so the Wrapped card of that month survives."
trigger_phrases:
  - "stored month summaries"
  - "wrapped card after history cleared"
  - "user_month_summaries table"
  - "phase 6 stored month summaries"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: Stored month summaries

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
| **Phase** | 6 of 7 |
| **Predecessor** | 005-save-and-share-image |
| **Successor** | 007-year-and-past-cards |
| **Handoff Criteria** | Finished months are stored by a job and again before playback is cleared or watch history goes off. The month is worked out live and the stored row is used only when its sources are gone. A limited view never writes or reads one. Every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Viewing activity and Wrapped specification.

**Scope Boundary**: The table `user_month_summaries`, the job that fills it, the step before each erasing action, the stored branch of the month read and the person delete line. No route, permission or daily bucket.

**Dependencies**:
- `014/002-month-read-api` for `readMonth` and the answer. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of that person as `loc`, and `title` as nil.
- `014/004-wrapped-card` for the view and `wrappedHasData`.
- `014/003-your-month-screen` for `DayPlays.svelte`.
- `006/002-fork-migration-series` for `migrations/fork/`.
- `013/002-profile-tables-cleanup` for `accounts.ProfileFactsOf`, the age limit of a person in the loop.

**Deliverables**:
- One fork migration, `store_month_summaries.go`, `month_jobs.go` and tests.
- Five one-line hooks in the media server routes, one loop in `main.go`, the delete line and the table owner.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Clearing playback history, turning watch history or monitoring off, or removing a server erases plays behind a finished month. Its Wrapped card would change or vanish, also for a month nobody has opened.

### Purpose
Keep the card of each finished month, without ever showing an older number while the sources still exist.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/core/database/migrations/fork 2>&1
ls: app/backend/internal/core/database/migrations/fork: No such file or directory
$ ls app/backend/internal/mediaservers/store_month_summaries.go 2>&1
ls: app/backend/internal/mediaservers/store_month_summaries.go: No such file or directory
$ rg -l "user_month_summaries" app/backend app/frontend | wc -l | tr -d ' '
0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- One row per person and month with totals, most watched show with poster and backdrop, busiest day, top genre, zone and whether its sources are gone.
- A loop that stores finished months without a visit.
- The same store step before: clearing playback, turning playback monitoring off (its own switch and the server form), turning watch history off and removing a media server.
- The read rule of shared decision 62: live first, stored only when the sources are gone.
- In the day view of phase 003, an empty day of a stored month says that the plays were erased, not that nothing was watched.
- An unlimited read of a finished month refreshes its row. A limited view never writes or reads a row.
- Person delete clears the rows.

### Out of Scope
- Day buckets and day titles: the grid and the day view of an erased month are empty.
- Storing a running month, or a month of a person with an age limit.
- The year: phase 007 adds up months.
- Changes to shared decisions: this phase adds no rule there.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_month_summaries.sql` | Create | The table |
| `app/backend/internal/mediaservers/store_month_summaries.go` | Create | All SQL of the table |
| `app/backend/internal/mediaservers/store_month_summaries_test.go` | Create | Store tests |
| `app/backend/internal/mediaservers/month_jobs.go` | Create | `StoreFinishedMonths` and `KeepMonths` |
| `app/backend/internal/mediaservers/store_month.go` | Modify | Stored branch |
| `app/backend/internal/mediaservers/routes_month.go` | Modify | Pass the time and write after the read |
| `app/backend/internal/mediaservers/routes_month_test.go` | Modify | Read rule tests |
| `app/backend/internal/mediaservers/routes_playback.go` | Modify | Keep before clear and before monitoring off |
| `app/backend/internal/mediaservers/routes_watch.go` | Modify | Keep before watch history off |
| `app/backend/internal/mediaservers/routes.go` | Modify | Keep before a server is removed |
| `app/backend/cmd/holyarrs/main.go` | Modify | The loop `month_summaries` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete line |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Prove it |
| `app/backend/tools/structurecheck/allow.go` | Modify | Table owner `mediaservers` |
| `app/frontend/src/lib/mediaservers/month.svelte.ts` | Modify | `source` may be `stored` |
| `app/frontend/src/lib/mediaservers/DayPlays.svelte` | Modify | The words for an erased month |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | `mediaservers.month.day.erased` |
| `app/tests/mediaservers/month.spec.ts` | Modify | Card after erasing |
| `design-system/pages/viewing-activity/README.md` | Modify | The stored summary rule |
| `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` | Modify | The stored summary rule |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The fork migration creates `user_month_summaries` as `plan.md` says. No main migration changes. | `go test ./app/backend/internal/core/database/...` passes. |
| REQ-002 | `store_month_summaries.go` holds all SQL. A save replaces the row of that person and month, except a row whose sources are gone and that counts more plays than the new one. | `go test ./app/backend/internal/mediaservers -run TestMonthStore` passes. |
| REQ-003 | The loop stores every finished month with plays of every person without an age limit, with no page opened. | `-run TestStoreFinishedMonths` passes, with no GET before. |
| REQ-004 | The month is worked out live. The stored totals and summary are used, as `source: "stored"`, only when the row says its sources are gone and the live month has fewer plays. | `-run TestMonthSource`: import after first view, a deleted play, a re-import after clearing and a lifted limit. |
| REQ-005 | Person delete removes the rows. The table owner is `mediaservers`. | Accounts tests and the structure check pass. |
| REQ-006 | A limited view never writes and never reads a row. The route keeps its permission, scope and part. | `-run TestMonthSummaryKid` passes, also after a lowered limit. |
| REQ-009 | Before playback is cleared, monitoring goes off (`PUT .../playback` or `PUT /api/v1/media-servers/{id}`), watch history goes off or a server is removed, every finished month with plays is stored and marked. When storing fails, nothing is erased. A month the person emptied by hand is not marked and does not come back. | `-run TestKeepBeforeErase` passes, each of the five actions with no earlier GET, and an emptied month. |
| REQ-010 | A stored month holds the same numbers as the month route gave before the erase, exact playback days and rewatches included. | `-run TestStoredMatchesLive` passes with playback rows. |
| REQ-012 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | When the month answer has `source: "stored"`, a day with 0 plays opens with "The plays of this month were erased. Only its totals are kept." in place of "Nothing marked as watched on this day.", and sends no request. A day that still has plays shows them. | A case of the `month` project with a stored answer checks both days. |
| REQ-007 | The card opens for a stored month with no days. | Vitest and the `month` project pass. |
| REQ-008 | Design system page and table recipe record the rule. | `rg -n 'stored summary' design-system/pages/viewing-activity/README.md sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` prints two lines, and both checks pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The database, mediaservers and accounts tests exit 0.
- **SC-002**: The structure check and `go vet ./...` exit 0.
- **SC-003**: The `month` project exits 0: the card of a finished month stays after its sources are erased.
- **SC-004**: `make test` exits 0 from a path without spaces.
- **SC-005**: The design system and citation checks exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Fork migration series and the month read | No table or nothing to store | Build after them |
| Risk | A stored row holds titles above a later limit | High | Never read by a limited view |
| Risk | Keeping takes long for many people before an erase | Medium | Lookups come from the cache, and the erase answers after it. A failure refuses the erase with 500. |
| Risk | A newer release moves the hooked handlers | Medium | One line each. The test of REQ-009 fails when a hook is lost. |
| Risk | Unlinking an account or Trakt is not hooked | Low | The row stays unmarked and the live month wins. Recorded. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- When is a month stored? Decision: by the loop, on each unlimited read of a finished month, and before an erase (shared decision 62).
- Which zone does the loop use? Decision: the zone of the person's newest row, else the zone of the server.
- What if a month with a row loses all plays while its sources are there? Decision: the row is deleted.
- A running month cleared in its middle? Decision: not stored. Only finished months are.
<!-- /ANCHOR:questions -->

---
