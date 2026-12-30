---
title: "Feature Specification: Activity and Wrapped"
description: "Show a person their viewing per month and per year."
trigger_phrases:
  - "f09 activity and wrapped phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "014-f09-activity-and-wrapped"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: Activity and Wrapped

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `main` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 014-f09-activity-and-wrapped |
| **Predecessor** | 013-f08-personal-profile |
| **Successor** | 015-f10-public-profiles |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The watch record is not turned into anything a person can look back on.

### Purpose
Show a person their viewing per month and per year.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Personal month read API: A signed-in person fetches their own month of plays, daily buckets and summary in their time zone from GET /api/v1/my/month, and the titles of one day from GET /api/v1/my/month/day.
- Viewing activity screen: A signed-in person sees Viewing activity under Profile: the month day by day, what was watched on a pressed day, its numbers and who can see it, on desktop and phone in light, dark and right to left.
- Wrapped card: Viewing activity opens the Wrapped view of a finished month with its numbers, most watched show, busiest day, top genre and artwork.
- Save and share image: The Wrapped card saves as a PNG and shares as an image where the browser allows, with no server name, host or origin on it.
- Stored month summaries: Finished months are stored by a job and again before their sources are erased, and the stored card is used only when the sources are gone.
- Wrapped row and the year: Viewing activity shows the Wrapped cards of past months, a card for the year that opens on 1 January, the earlier totals and the six tiles.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/mediaservers/routes_month.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/backend/internal/mediaservers/store_month.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/backend/internal/mediaservers/month_viewings.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/backend/internal/mediaservers/month_viewings_test.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/backend/internal/mediaservers/month_day.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/backend/internal/mediaservers/month_day_test.go` | Create or modify | 002-month-read-api | Personal month read API |
| `app/frontend/src/routes/profile/viewing/+page.svelte` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/VisibleTo.svelte` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/MonthGrid.svelte` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/DayPlays.svelte` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/month.svelte.ts` | Create or modify | 003-your-month-screen | Viewing activity screen |
| `app/frontend/src/lib/mediaservers/WrappedCard.svelte` | Create or modify | 004-wrapped-card | Wrapped card |
| `app/frontend/src/lib/mediaservers/index.ts` | Create or modify | 004-wrapped-card | Wrapped card |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Create or modify | 004-wrapped-card | Wrapped card |
| `app/tests/mediaservers/month.spec.ts` | Create or modify | 004-wrapped-card | Wrapped card |
| `design-system/pages/viewing-activity/README.md` | Create or modify | 004-wrapped-card | Wrapped card |
| `design-system/pages/viewing-activity/screenshots/` | Create or modify | 004-wrapped-card | Wrapped card |
| `app/frontend/src/lib/mediaservers/wrapped-image.ts` | Create or modify | 005-save-and-share-image | Save and share image |
| `app/frontend/src/lib/mediaservers/wrapped-image.test.ts` | Create or modify | 005-save-and-share-image | Save and share image |
| `app/frontend/src/lib/mediaservers/WrappedActions.svelte` | Create or modify | 005-save-and-share-image | Save and share image |
| `design-system/pictures.json` | Create or modify | 005-save-and-share-image | Save and share image |
| `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Create or modify | 005-save-and-share-image | Save and share image |
| `app/backend/internal/core/database/migrations/fork/<next>_user_month_summaries.sql` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/store_month_summaries.go` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/store_month_summaries_test.go` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/month_jobs.go` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/routes_month_test.go` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/routes_playback.go` | Create or modify | 006-stored-month-summaries | Stored month summaries |
| `app/backend/internal/mediaservers/routes_wrapped.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
| `app/backend/internal/mediaservers/store_wrapped.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
| `app/backend/internal/mediaservers/routes_wrapped_test.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
| `app/backend/internal/mediaservers/routes.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
| `app/backend/internal/accounts/scopes_wrapped.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 007-year-and-past-cards | Wrapped row and the year |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-activity-and-wrapped/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-month-read-api/ | A signed-in person fetches their own month of plays, daily buckets and summary in their time zone from GET /api/v1/my/month, and the titles of one day from GET /api/v1/my/month/day. | Draft |
| 3 | 003-your-month-screen/ | A signed-in person sees Viewing activity under Profile: the month day by day, what was watched on a pressed day, its numbers and who can see it, on desktop and phone in light, dark and right to left. | Draft |
| 4 | 004-wrapped-card/ | Viewing activity opens the Wrapped view of a finished month with its numbers, most watched show, busiest day, top genre and artwork. | Draft |
| 5 | 005-save-and-share-image/ | The Wrapped card saves as a PNG and shares as an image where the browser allows, with no server name, host or origin on it. | Draft |
| 6 | 006-stored-month-summaries/ | Finished months are stored by a job and again before their sources are erased, and the stored card is used only when the sources are gone. | Draft |
| 7 | 007-year-and-past-cards/ | Viewing activity shows the Wrapped cards of past months, a card for the year that opens on 1 January, the earlier totals and the six tiles. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-activity-and-wrapped | 002-month-read-api | The owner approved the phase list | Approval recorded in this file |
| 002-month-read-api | 003-your-month-screen | A signed-in person fetches their own month of plays, daily buckets and summary in their time zone from GET /api/v1/my/month, and the titles of one day from GET /api/v1/my/month/day. | Every Verify line in `tasks.md` of 002-month-read-api passes |
| 003-your-month-screen | 004-wrapped-card | A signed-in person sees Viewing activity under Profile: the month day by day, what was watched on a pressed day, its numbers and who can see it, on desktop and phone in light, dark and right to left. | Every Verify line in `tasks.md` of 003-your-month-screen passes |
| 004-wrapped-card | 005-save-and-share-image | Viewing activity opens the Wrapped view of a finished month with its numbers, most watched show, busiest day, top genre and artwork. | Every Verify line in `tasks.md` of 004-wrapped-card passes |
| 005-save-and-share-image | 006-stored-month-summaries | The Wrapped card saves as a PNG and shares as an image where the browser allows, with no server name, host or origin on it. | Every Verify line in `tasks.md` of 005-save-and-share-image passes |
| 006-stored-month-summaries | 007-year-and-past-cards | Finished months are stored by a job and again before their sources are erased, and the stored card is used only when the sources are gone. | Every Verify line in `tasks.md` of 006-stored-month-summaries passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Example screens**: `context/inspiration/` holds the folders pages/viewing-activity, pages/wrapped, pages/profile, features/share-image and parts/empty-and-error-states of the library. These pictures belong to others, are examples only, stand on this machine and are not public.
- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
