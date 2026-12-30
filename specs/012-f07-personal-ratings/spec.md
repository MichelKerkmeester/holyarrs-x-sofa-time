---
title: "Feature Specification: Personal ratings"
description: "Let every person keep their own scores for shows, seasons and movies."
trigger_phrases:
  - "f07 personal ratings phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "012-f07-personal-ratings"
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

# Feature Specification: Personal ratings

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
| **Parent Packet** | 012-f07-personal-ratings |
| **Predecessor** | 011-f06-calendar-download-status |
| **Successor** | 013-f08-personal-profile |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person cannot score what they watched in HolyArrs.

### Purpose
Let every person keep their own scores for shows, seasons and movies.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Ratings table and store: The fork migration series adds user_ratings, its store keeps one private score per person, title and season, person deletion clears it, and exported helpers serve imports and public profiles.
- Own ratings API: A signed-in person can read their own rating history, read one title's rows, save a score and delete one row, while Kids see and change only titles they may see, and an Undo can put a score back with its import run.
- Your score tile and rating sheet: Your score sits first in the title page score row, opens a bottom sheet on a phone or a small dialog on desktop, and saves or clears a score out of 10 with an optional note even when no other score exists.
- Still to rate endpoint and page: A signed-in person sees watched movies and finished show seasons with no own score at /profile/ratings, newest first, scores one with a single press, opens their rating history, and watch history off or unlinked shows clear empty states.
- Score question after a tick and at the next visit: One score question comes right after the tick of a movie or of the last aired episode of a finished season, also without a linked account, and at the next title page visit after playback elsewhere, as a dialog on desktop and a bottom sheet on phone, asked once per person. Each person can turn the question off in their settings.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_ratings.sql` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/internal/requests/store_ratings.go` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/internal/requests/store_ratings_test.go` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/internal/accounts/delete_person_test.go` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/tools/structurecheck/allow.go` | Create or modify | 002-ratings-table-store | Ratings table and store |
| `app/backend/internal/requests/ratings.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/backend/internal/requests/routes_ratings.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/backend/internal/requests/routes_ratings_test.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/backend/cmd/holyarrs/ratings_wiring.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/backend/cmd/holyarrs/router.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 003-ratings-api | Own ratings API |
| `app/frontend/src/lib/requests/ratings.ts` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/frontend/src/lib/requests/ratings.svelte.ts` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/frontend/src/lib/requests/YourScore.svelte` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/frontend/src/lib/requests/index.ts` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Create or modify | 004-score-tile-and-sheet | Your score tile and rating sheet |
| `app/backend/internal/requests/still_to_rate_test.go` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `app/backend/internal/accounts/scopes_ratings.go` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `docs/dev/api-routes.md` | Create or modify | 005-still-to-rate | Still to rate endpoint and page |
| `app/frontend/src/lib/requests/RatingQuestionHost.svelte` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
| `app/frontend/src/lib/requests/rating-question.ts` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
| `app/frontend/src/lib/requests/rating-question.test.ts` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
| `app/frontend/src/routes/+layout.svelte` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
| `app/frontend/src/lib/requests/RatingPrompt.svelte` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Create or modify | 006-rating-prompt | Score question after a tick and at the next visit |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-personal-ratings/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-ratings-table-store/ | The fork migration series adds user_ratings, its store keeps one private score per person, title and season, person deletion clears it, and exported helpers serve imports and public profiles. | Draft |
| 3 | 003-ratings-api/ | A signed-in person can read their own rating history, read one title's rows, save a score and delete one row, while Kids see and change only titles they may see, and an Undo can put a score back with its import run. | Draft |
| 4 | 004-score-tile-and-sheet/ | Your score sits first in the title page score row, opens a bottom sheet on a phone or a small dialog on desktop, and saves or clears a score out of 10 with an optional note even when no other score exists. | Draft |
| 5 | 005-still-to-rate/ | A signed-in person sees watched movies and finished show seasons with no own score at /profile/ratings, newest first, scores one with a single press, opens their rating history, and watch history off or unlinked shows clear empty states. | Draft |
| 6 | 006-rating-prompt/ | One score question comes right after the tick of a movie or of the last aired episode of a finished season, also without a linked account, and at the next title page visit after playback elsewhere, as a dialog on desktop and a bottom sheet on phone, asked once per person. Each person can turn the question off in their settings. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-personal-ratings | 002-ratings-table-store | The owner approved the phase list | Approval recorded in this file |
| 002-ratings-table-store | 003-ratings-api | The fork migration series adds user_ratings, its store keeps one private score per person, title and season, person deletion clears it, and exported helpers serve imports and public profiles. | Every Verify line in `tasks.md` of 002-ratings-table-store passes |
| 003-ratings-api | 004-score-tile-and-sheet | A signed-in person can read their own rating history, read one title's rows, save a score and delete one row, while Kids see and change only titles they may see, and an Undo can put a score back with its import run. | Every Verify line in `tasks.md` of 003-ratings-api passes |
| 004-score-tile-and-sheet | 005-still-to-rate | Your score sits first in the title page score row, opens a bottom sheet on a phone or a small dialog on desktop, and saves or clears a score out of 10 with an optional note even when no other score exists. | Every Verify line in `tasks.md` of 004-score-tile-and-sheet passes |
| 005-still-to-rate | 006-rating-prompt | A signed-in person sees watched movies and finished show seasons with no own score at /profile/ratings, newest first, scores one with a single press, opens their rating history, and watch history off or unlinked shows clear empty states. | Every Verify line in `tasks.md` of 005-still-to-rate passes |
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
