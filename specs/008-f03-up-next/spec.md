---
title: "Feature Specification: Up next"
description: "Show the next episode of every show in progress and whether it is ready on the server."
trigger_phrases:
  - "f03 up next phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "008-f03-up-next"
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

# Feature Specification: Up next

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
| **Parent Packet** | 008-f03-up-next |
| **Predecessor** | 007-f02-title-page-buttons |
| **Successor** | 009-f04-watchlist-and-lists |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs knows what a person watched, but no page says which episode comes next.

### Purpose
Show the next episode of every show in progress and whether it is ready on the server.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Up next backend: A signed-in person gets GET /api/v1/my/up-next with their shows in progress, the next aired episode, watched and left counts, last watch date and server state, with Kids filtered and an empty answer when watch history is off.
- Watch list page: A signed-in person opens /watch from Watch under Your stuff and sees a list of shows in progress with the next episode, episodes left, progress, server state, a sort pick and a Download button for missing episodes where they may search.
- Poster grid view: The Watch page offers a poster grid with the next episode, episodes left, progress and server state on each card, a short card form on phones, and the view choice saved to the account.
- Split days setting: The owner can read and change the Up next split days setting, with a default of 30 days and a range check, and the Up next answer reports the saved days.
- Watch page groups: The desktop Watch page shows the most recent show as a header and groups its grid by the saved split days, and /watch/up-next lists all shows with sort, filter, search, both groups and the owner split days control.
- Download actions and panel: Missing episodes offer Download to people who may search and Ask to those who may not, a bulk banner on the Up next page downloads all missing next episodes, and a Downloading panel sits beside the Watch list.
- Own marks in Up next: Up next reads everything the person watched through the one reader of feature 1, so own marks count toward the next episode, totals and last watch date even when watch history is off.
- Tick moves the row: A tick on a row, desktop card or header marks the next episode, moves the show on to the following one and to the top, offers Undo, and restores the previous state when a mark fails.
- Movies to watch and header buttons: The Watch page shows the movies on the Watchlist, its header has download, check releases, lists and favourite buttons, the phone page has the TV shows and Movies sections, and the Up next search matches list names. The phone tab bar stays as it is.
- Dropped shows and watching again: A person can drop a show and bring it back, and a finished show returns to Up next when it is watched again.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/library/upnext.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/backend/internal/library/upnext_test.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/backend/internal/mediaservers/store_upnext.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/backend/internal/mediaservers/store_upnext_test.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/backend/internal/mediaservers/routes_upnext.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/backend/internal/mediaservers/routes_upnext_test.go` | Create or modify | 002-up-next-backend | Up next backend |
| `app/frontend/src/routes/watch/+page.svelte` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/mediafiles/index.ts` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | Create or modify | 003-watch-page-list-view | Watch list page |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Create or modify | 004-poster-grid-view | Poster grid view |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Create or modify | 004-poster-grid-view | Poster grid view |
| `app/backend/internal/accounts/saved_views.go` | Create or modify | 004-poster-grid-view | Poster grid view |
| `app/backend/internal/accounts/saved_views_test.go` | Create or modify | 004-poster-grid-view | Poster grid view |
| `app/tests/upnext/watch-grid.spec.ts` | Create or modify | 004-poster-grid-view | Poster grid view |
| `design-system/pages/watch/README.md` | Create or modify | 004-poster-grid-view | Poster grid view |
| `app/backend/internal/mediaservers/routes.go` | Create or modify | 005-split-days-setting | Split days setting |
| `app/backend/internal/accounts/scopes_upnext.go` | Create or modify | 005-split-days-setting | Split days setting |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 005-split-days-setting | Split days setting |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 005-split-days-setting | Split days setting |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 005-split-days-setting | Split days setting |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 005-split-days-setting | Split days setting |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | Create or modify | 006-watch-page-groups | Watch page groups |
| `app/frontend/src/lib/mediafiles/SplitDaysControl.svelte` | Create or modify | 006-watch-page-groups | Watch page groups |
| `app/tests/upnext/watch-groups.spec.ts` | Create or modify | 006-watch-page-groups | Watch page groups |
| `design-system/pages/watch/screenshots/` | Create or modify | 006-watch-page-groups | Watch page groups |
| `sk-code--holyarrs/references/recipes/frontend/add-state.md` | Create or modify | 006-watch-page-groups | Watch page groups |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Create or modify | 006-watch-page-groups | Watch page groups |
| `app/frontend/src/lib/mediafiles/DownloadingPanel.svelte` | Create or modify | 007-download-ask-and-panel | Download actions and panel |
| `app/tests/upnext/watch-download.spec.ts` | Create or modify | 007-download-ask-and-panel | Download actions and panel |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Create or modify | 007-download-ask-and-panel | Download actions and panel |
| `sk-code--holyarrs/references/frontend/routes-and-guards.md` | Create or modify | 007-download-ask-and-panel | Download actions and panel |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Create or modify | 007-download-ask-and-panel | Download actions and panel |
| `sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Create or modify | 008-up-next-own-marks | Own marks in Up next |
| `sk-code--holyarrs/references/backend-modules-and-borders.md` | Create or modify | 008-up-next-own-marks | Own marks in Up next |
| `app/frontend/src/lib/mediafiles/watch-tick.ts` | Create or modify | 009-tick-moves-row | Tick moves the row |
| `app/frontend/src/lib/mediafiles/watch-tick.test.ts` | Create or modify | 009-tick-moves-row | Tick moves the row |
| `app/tests/upnext/watch-tick.spec.ts` | Create or modify | 009-tick-moves-row | Tick moves the row |
| `sk-code--holyarrs/references/frontend/state-and-runes.md` | Create or modify | 009-tick-moves-row | Tick moves the row |
| `app/frontend/src/lib/requests/MoviesToWatch.svelte` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/frontend/src/lib/requests/watch-movies.ts` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/frontend/src/lib/requests/watch-movies.test.ts` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/frontend/src/lib/requests/index.ts` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/frontend/src/lib/discover/UpNextHeroActions.svelte` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/frontend/src/lib/discover/index.ts` | Create or modify | 010-watch-tab-and-movies | Movies to watch and header buttons |
| `app/backend/internal/core/database/migrations/fork/<next>_dropped_titles.sql` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
| `app/backend/internal/mediaservers/store_dropped.go` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
| `app/backend/internal/mediaservers/routes_dropped.go` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
| `app/backend/internal/mediaservers/routes_dropped_test.go` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
| `app/backend/internal/library/upnext_again.go` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
| `app/backend/internal/library/upnext_again_test.go` | Create or modify | 011-dropped-and-rewatched-shows | Dropped shows and watching again |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-up-next/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-up-next-backend/ | A signed-in person gets GET /api/v1/my/up-next with their shows in progress, the next aired episode, watched and left counts, last watch date and server state, with Kids filtered and an empty answer when watch history is off. | Draft |
| 3 | 003-watch-page-list-view/ | A signed-in person opens /watch from Watch under Your stuff and sees a list of shows in progress with the next episode, episodes left, progress, server state, a sort pick and a Download button for missing episodes where they may search. | Draft |
| 4 | 004-poster-grid-view/ | The Watch page offers a poster grid with the next episode, episodes left, progress and server state on each card, a short card form on phones, and the view choice saved to the account. | Draft |
| 5 | 005-split-days-setting/ | The owner can read and change the Up next split days setting, with a default of 30 days and a range check, and the Up next answer reports the saved days. | Draft |
| 6 | 006-watch-page-groups/ | The desktop Watch page shows the most recent show as a header and groups its grid by the saved split days, and /watch/up-next lists all shows with sort, filter, search, both groups and the owner split days control. | Draft |
| 7 | 007-download-ask-and-panel/ | Missing episodes offer Download to people who may search and Ask to those who may not, a bulk banner on the Up next page downloads all missing next episodes, and a Downloading panel sits beside the Watch list. | Draft |
| 8 | 008-up-next-own-marks/ | Up next reads everything the person watched through the one reader of feature 1, so own marks count toward the next episode, totals and last watch date even when watch history is off. | Draft |
| 9 | 009-tick-moves-row/ | A tick on a row, desktop card or header marks the next episode, moves the show on to the following one and to the top, offers Undo, and restores the previous state when a mark fails. | Draft |
| 10 | 010-watch-tab-and-movies/ | The Watch page shows the movies on the Watchlist, its header has download, check releases, lists and favourite buttons, the phone page has the TV shows and Movies sections, and the Up next search matches list names. The phone tab bar stays as it is. | Draft |
| 11 | 011-dropped-and-rewatched-shows/ | A person can drop a show and bring it back, and a finished show returns to Up next when it is watched again. | Draft |
| 12 | 012-more-watch-views/ | A person picks from more views of the Watch list, and the choice comes back after logging out. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-up-next | 002-up-next-backend | The owner approved the phase list | Approval recorded in this file |
| 002-up-next-backend | 003-watch-page-list-view | A signed-in person gets GET /api/v1/my/up-next with their shows in progress, the next aired episode, watched and left counts, last watch date and server state, with Kids filtered and an empty answer when watch history is off. | Every Verify line in `tasks.md` of 002-up-next-backend passes |
| 003-watch-page-list-view | 004-poster-grid-view | A signed-in person opens /watch from Watch under Your stuff and sees a list of shows in progress with the next episode, episodes left, progress, server state, a sort pick and a Download button for missing episodes where they may search. | Every Verify line in `tasks.md` of 003-watch-page-list-view passes |
| 004-poster-grid-view | 005-split-days-setting | The Watch page offers a poster grid with the next episode, episodes left, progress and server state on each card, a short card form on phones, and the view choice saved to the account. | Every Verify line in `tasks.md` of 004-poster-grid-view passes |
| 005-split-days-setting | 006-watch-page-groups | The owner can read and change the Up next split days setting, with a default of 30 days and a range check, and the Up next answer reports the saved days. | Every Verify line in `tasks.md` of 005-split-days-setting passes |
| 006-watch-page-groups | 007-download-ask-and-panel | The desktop Watch page shows the most recent show as a header and groups its grid by the saved split days, and /watch/up-next lists all shows with sort, filter, search, both groups and the owner split days control. | Every Verify line in `tasks.md` of 006-watch-page-groups passes |
| 007-download-ask-and-panel | 008-up-next-own-marks | Missing episodes offer Download to people who may search and Ask to those who may not, a bulk banner on the Up next page downloads all missing next episodes, and a Downloading panel sits beside the Watch list. | Every Verify line in `tasks.md` of 007-download-ask-and-panel passes |
| 008-up-next-own-marks | 009-tick-moves-row | Up next reads everything the person watched through the one reader of feature 1, so own marks count toward the next episode, totals and last watch date even when watch history is off. | Every Verify line in `tasks.md` of 008-up-next-own-marks passes |
| 009-tick-moves-row | 010-watch-tab-and-movies | A tick on a row, desktop card or header marks the next episode, moves the show on to the following one and to the top, offers Undo, and restores the previous state when a mark fails. | Every Verify line in `tasks.md` of 009-tick-moves-row passes |
| 010-watch-tab-and-movies | 011-dropped-and-rewatched-shows | The Watch page shows the movies on the Watchlist, its header has download, check releases, lists and favourite buttons, the phone page has the TV shows and Movies sections, and the Up next search matches list names. The phone tab bar stays as it is. | Every Verify line in `tasks.md` of 010-watch-tab-and-movies passes |
| 011-dropped-and-rewatched-shows | 012-more-watch-views | The dots menu and the line of dropped shows work, and the owner approved the drawings of the views | The e2e project `watch` passes |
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
