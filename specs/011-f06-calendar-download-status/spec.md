---
title: "Feature Specification: Calendar download status"
description: "Show the download status of every title in the calendar."
trigger_phrases:
  - "f06 calendar download status phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "011-f06-calendar-download-status"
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

# Feature Specification: Calendar download status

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
| **Parent Packet** | 011-f06-calendar-download-status |
| **Predecessor** | 010-f05-import-history |
| **Successor** | 012-f07-personal-ratings |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The calendar shows when something airs, but not clearly whether it is ready to watch.

### Purpose
Show the download status of every title in the calendar.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Visible calendar words and safe actions: List, Cards and the header look as the concept pictures, every date says in words what will happen, a row with several dates shows the most pressing one, managers get Download when missing or not kept and a quiet Keep up to date on List rows, and a member or Kid sees no failing action.
- Waiting shows get Add or Ask, never Search: Followed shows outside the Library never post to titles 0 search and show one Add or Ask path to the existing show page while managers and members without that right see only the words.
- Month view, agenda and count: Month joins Cards and List on both widths with its own month pager. It draws the month grid and the agenda of the concept pictures from the filtered dates, loads a month that is not loaded yet, and counts the rows that download by themselves and the rows that wait, also with crowded days, keyboard and screen reader.
- Movie release gate fields and words: The Calendar API sends the movie release gate fields, and movie dates in List, Cards and Month put the gate into localized words from gate_driver without using the server English reason or claiming a hand Download is blocked.
- Calendar docs and end-to-end acceptance: The Calendar user docs match the visible words, Month view, count, action rules, search schedule wording and movie gate words, and the full check set passes at desktop and phone, light and dark, right to left, member and Kid with the feed still matching the page filter.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/frontend/src/lib/discover/calendar-status.ts` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/calendar-status.test.ts` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/calendar-progress.svelte.ts` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/CalStatus.svelte` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/calendar.ts` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/calendar-captions.ts` | Create or modify | 002-calendar-status-actions | Visible calendar words and safe actions |
| `app/frontend/src/lib/discover/index.ts` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `app/frontend/src/lib/discover/CalWindow.svelte` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `app/frontend/src/lib/discover/calendar.test.ts` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `app/tests/discover/calendar-status.spec.ts` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `design-system/pages/calendar/README.md` | Create or modify | 003-waiting-shows-add-ask | Waiting shows get Add or Ask, never Search |
| `app/frontend/src/lib/discover/calendar-month.ts` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/frontend/src/lib/discover/calendar-month.test.ts` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/frontend/src/lib/discover/CalMonth.svelte` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/frontend/src/lib/discover/CalMonth.test.ts` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/frontend/src/lib/discover/calendar-scroll.svelte.ts` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/frontend/src/lib/discover/CalListRows.svelte` | Create or modify | 004-month-view-count | Month view, agenda and count |
| `app/backend/internal/library/calendar.go` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `app/backend/internal/library/calendar_gate_test.go` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `app/backend/internal/library/calendar_movie_dates_test.go` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `app/frontend/src/lib/core/types-system.ts` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `app/frontend/src/lib/discover/CalTile.svelte` | Create or modify | 005-movie-release-gate | Movie release gate fields and words |
| `docs/discover/calendar.md` | Create or modify | 006-calendar-docs-acceptance | Calendar docs and end-to-end acceptance |
| `app/tests/discover/calendar-month.spec.ts` | Create or modify | 006-calendar-docs-acceptance | Calendar docs and end-to-end acceptance |
| `app/tests/discover/calendar-today.spec.ts` | Create or modify | 006-calendar-docs-acceptance | Calendar docs and end-to-end acceptance |
| `app/frontend/playwright.config.ts` | Create or modify | 006-calendar-docs-acceptance | Calendar docs and end-to-end acceptance |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-calendar-download-status/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-calendar-status-actions/ | List, Cards and the header look as the concept pictures, every date says in words what will happen, a row with several dates shows the most pressing one, managers get Download when missing or not kept and a quiet Keep up to date on List rows, and a member or Kid sees no failing action. | Draft |
| 3 | 003-waiting-shows-add-ask/ | Followed shows outside the Library never post to titles 0 search and show one Add or Ask path to the existing show page while managers and members without that right see only the words. | Draft |
| 4 | 004-month-view-count/ | Month joins Cards and List on both widths with its own month pager. It draws the month grid and the agenda of the concept pictures from the filtered dates, loads a month that is not loaded yet, and counts the rows that download by themselves and the rows that wait, also with crowded days, keyboard and screen reader. | Draft |
| 5 | 005-movie-release-gate/ | The Calendar API sends the movie release gate fields, and movie dates in List, Cards and Month put the gate into localized words from gate_driver without using the server English reason or claiming a hand Download is blocked. | Draft |
| 6 | 006-calendar-docs-acceptance/ | The Calendar user docs match the visible words, Month view, count, action rules, search schedule wording and movie gate words, and the full check set passes at desktop and phone, light and dark, right to left, member and Kid with the feed still matching the page filter. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-calendar-download-status | 002-calendar-status-actions | The owner approved the phase list | Approval recorded in this file |
| 002-calendar-status-actions | 003-waiting-shows-add-ask | List, Cards and the header look as the concept pictures, every date says in words what will happen, a row with several dates shows the most pressing one, managers get Download when missing or not kept and a quiet Keep up to date on List rows, and a member or Kid sees no failing action. | Every Verify line in `tasks.md` of 002-calendar-status-actions passes |
| 003-waiting-shows-add-ask | 004-month-view-count | Followed shows outside the Library never post to titles 0 search and show one Add or Ask path to the existing show page while managers and members without that right see only the words. | Every Verify line in `tasks.md` of 003-waiting-shows-add-ask passes |
| 004-month-view-count | 005-movie-release-gate | Month joins Cards and List on both widths with its own month pager. It draws the month grid and the agenda of the concept pictures from the filtered dates, loads a month that is not loaded yet, and counts the rows that download by themselves and the rows that wait, also with crowded days, keyboard and screen reader. | Every Verify line in `tasks.md` of 004-month-view-count passes |
| 005-movie-release-gate | 006-calendar-docs-acceptance | The Calendar API sends the movie release gate fields, and movie dates in List, Cards and Month put the gate into localized words from gate_driver without using the server English reason or claiming a hand Download is blocked. | Every Verify line in `tasks.md` of 005-movie-release-gate passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
