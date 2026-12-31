---
title: "Feature Specification: Watchlist and lists"
description: "Give every person a watchlist and personal lists that never start a download."
trigger_phrases:
  - "f04 watchlist and lists phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "009-f04-watchlist-and-lists"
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

# Feature Specification: Watchlist and lists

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
| **Parent Packet** | 009-f04-watchlist-and-lists |
| **Predecessor** | 008-f03-up-next |
| **Successor** | 010-f05-import-history |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
People cannot keep a watchlist or their own lists of titles in HolyArrs.

### Purpose
Give every person a watchlist and personal lists that never start a download.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- List tables and store: The three list tables exist with cleanup on person delete, triggers that link list items to titles and nullable import-run columns on lists and list items for Undo.
- List CRUD and sharing API: Signed in people can create, list, read, rename and delete their lists and pick who sees them, the Watchlist is made at the first read, with scopes, part owners and regenerated route snapshots.
- List items and order API: Owners and picked viewers can add titles, owners can remove and reorder them, and a title page can read its membership in own and shared lists with the owner named, through the remaining four list routes. An add keeps an import run id only when the run belongs to the person.
- Progress counts and Kid filter: List answers show per viewer watched and total counts and episode progress from own and synced plays, and Kid accounts only see and add titles within their limit.
- Lists page and list view: The Lists page shows personal lists as rows, the list page shows a header with counts and Not watched first, New list asks a name, Delete asks first and the menu has Lists.
- Add titles and ticks: People can search and add titles on or off the server on an add page, tick a row to save a play with Undo and untick after a question, which ships the smallest useful version.
- Sharing, order and covers: People can save the Covers view, share lists with picked active adults, reorder and remove items on an order page and see list covers.
- Watchlist read and server state: Watchlist reads hide watched titles, return next episode or title count and carry server state for list rows.
- Watchlist UI and download: List rows show Download, Request or the server state, one press requests or downloads every missing movie of a list, and empty lists suggest titles from the Watchlist. Before watched movies are sent, the press asks whether to include them.
- Lists page with shelves: The Lists page shows the Watchlist as a TV shows shelf and a Movies shelf, a featured personal list with its titles, side cards and Watchlist cover tiles.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_user_lists.sql` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/internal/core/database/migrate_rules_test.go` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/tools/structurecheck/allow.go` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/internal/requests/store_lists.go` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/internal/requests/store_lists_test.go` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 002-list-tables-store | List tables and store |
| `app/backend/internal/requests/routes_my_lists.go` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/internal/requests/routes_my_lists_test.go` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/internal/accounts/scopes_lists.go` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/cmd/holyarrs/router.go` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 003-list-crud-api | List CRUD and sharing API |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 004-list-items-api | List items and order API |
| `docs/dev/api-routes.md` | Create or modify | 004-list-items-api | List items and order API |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Create or modify | 004-list-items-api | List items and order API |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 004-list-items-api | List items and order API |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Create or modify | 004-list-items-api | List items and order API |
| `app/backend/internal/ai/mcpkeys/groups.go` | Create or modify | 004-list-items-api | List items and order API |
| `app/backend/internal/requests/lists_progress.go` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `app/backend/internal/requests/lists_progress_test.go` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `sk-code--holyarrs/references/recipes/add-a-kid-check.md` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `app/backend/internal/mediafiles/store_list_reads.go` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `app/backend/internal/mediafiles/store_list_reads_test.go` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `fork/holyarrs-cli/cmd_lists.go` | Create or modify | 005-list-progress-and-kid | Progress counts and Kid filter |
| `app/frontend/src/routes/lists/+page.svelte` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/routes/lists/+page.ts` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/routes/lists/[id]/+page.ts` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/lib/requests/personal-lists.ts` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Create or modify | 006-lists-and-list-page | Lists page and list view |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `app/frontend/src/lib/requests/ListRow.svelte` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `app/tests/requests/personal-lists.spec.ts` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `design-system/pages/lists/[id]/README.md` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `design-system/pages/lists/[id]/screenshots/` | Create or modify | 007-add-titles-and-ticks | Add titles and ticks |
| `app/frontend/src/lib/requests/ListCover.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/frontend/src/lib/requests/ListMenu.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/frontend/src/lib/requests/ShareSheet.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/frontend/src/lib/requests/EditOrder.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/frontend/src/lib/requests/ListCard.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/frontend/src/lib/requests/NewListSheet.svelte` | Create or modify | 008-sharing-order-covers | Sharing, order and covers |
| `app/backend/internal/requests/lists_watchlist.go` | Create or modify | 009-watchlist-read-and-state | Watchlist read and server state |
| `app/backend/internal/requests/lists_watchlist_test.go` | Create or modify | 009-watchlist-read-and-state | Watchlist read and server state |
| `design-system/pages/lists/README.md` | Create or modify | 009-watchlist-read-and-state | Watchlist read and server state |
| `fork/holyarrs-cli/features_test.go` | Create or modify | 009-watchlist-read-and-state | Watchlist read and server state |
| `sk-cli--holyarrs/references/commands.md` | Create or modify | 009-watchlist-read-and-state | Watchlist read and server state |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/ListDownload.svelte` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/AddMovieDialog.svelte` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/AddShowDialog.svelte` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/AskMovieDialog.svelte` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/AskShowDialog.svelte` | Create or modify | 010-watchlist-ui-and-download | Watchlist UI and download |
| `app/frontend/src/lib/requests/WatchlistShelves.svelte` | Create or modify | 011-lists-page-shelves | Lists page with shelves |
| `app/frontend/src/lib/requests/FeaturedList.svelte` | Create or modify | 011-lists-page-shelves | Lists page with shelves |
| `app/frontend/src/lib/requests/index.ts` | Create or modify | 011-lists-page-shelves | Lists page with shelves |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-watchlist-and-lists/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-list-tables-store/ | The three list tables exist with cleanup on person delete, triggers that link list items to titles and nullable import-run columns on lists and list items for Undo. | Draft |
| 3 | 003-list-crud-api/ | Signed in people can create, list, read, rename and delete their lists and pick who sees them, the Watchlist is made at the first read, with scopes, part owners and regenerated route snapshots. | Draft |
| 4 | 004-list-items-api/ | Owners and picked viewers can add titles, owners can remove and reorder them, and a title page can read its membership in own and shared lists with the owner named, through the remaining four list routes. An add keeps an import run id only when the run belongs to the person. | Draft |
| 5 | 005-list-progress-and-kid/ | List answers show per viewer watched and total counts and episode progress from own and synced plays, and Kid accounts only see and add titles within their limit. | Draft |
| 6 | 006-lists-and-list-page/ | The Lists page shows personal lists as rows, the list page shows a header with counts and Not watched first, New list asks a name, Delete asks first and the menu has Lists. | Draft |
| 7 | 007-add-titles-and-ticks/ | People can search and add titles on or off the server on an add page, tick a row to save a play with Undo and untick after a question, which ships the smallest useful version. | Draft |
| 8 | 008-sharing-order-covers/ | People can save the Covers view, share lists with picked active adults, reorder and remove items on an order page and see list covers. | Draft |
| 9 | 009-watchlist-read-and-state/ | Watchlist reads hide watched titles, return next episode or title count and carry server state for list rows. | Draft |
| 10 | 010-watchlist-ui-and-download/ | List rows show Download, Request or the server state, one press requests or downloads every missing movie of a list, and empty lists suggest titles from the Watchlist. Before watched movies are sent, the press asks whether to include them. | Draft |
| 11 | 011-lists-page-shelves/ | The Lists page shows the Watchlist as a TV shows shelf and a Movies shelf, a featured personal list with its titles, side cards and Watchlist cover tiles. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-watchlist-and-lists | 002-list-tables-store | The owner approved the phase list | Approval recorded in this file |
| 002-list-tables-store | 003-list-crud-api | The three list tables exist with cleanup on person delete, triggers that link list items to titles and nullable import-run columns on lists and list items for Undo. | Every Verify line in `tasks.md` of 002-list-tables-store passes |
| 003-list-crud-api | 004-list-items-api | Signed in people can create, list, read, rename and delete their lists and pick who sees them, the Watchlist is made at the first read, with scopes, part owners and regenerated route snapshots. | Every Verify line in `tasks.md` of 003-list-crud-api passes |
| 004-list-items-api | 005-list-progress-and-kid | Owners and picked viewers can add titles, owners can remove and reorder them, and a title page can read its membership in own and shared lists with the owner named, through the remaining four list routes. An add keeps an import run id only when the run belongs to the person. | Every Verify line in `tasks.md` of 004-list-items-api passes |
| 005-list-progress-and-kid | 006-lists-and-list-page | List answers show per viewer watched and total counts and episode progress from own and synced plays, and Kid accounts only see and add titles within their limit. | Every Verify line in `tasks.md` of 005-list-progress-and-kid passes |
| 006-lists-and-list-page | 007-add-titles-and-ticks | The Lists page shows personal lists as rows, the list page shows a header with counts and Not watched first, New list asks a name, Delete asks first and the menu has Lists. | Every Verify line in `tasks.md` of 006-lists-and-list-page passes |
| 007-add-titles-and-ticks | 008-sharing-order-covers | People can search and add titles on or off the server on an add page, tick a row to save a play with Undo and untick after a question, which ships the smallest useful version. | Every Verify line in `tasks.md` of 007-add-titles-and-ticks passes |
| 008-sharing-order-covers | 009-watchlist-read-and-state | People can save the Covers view, share lists with picked active adults, reorder and remove items on an order page and see list covers. | Every Verify line in `tasks.md` of 008-sharing-order-covers passes |
| 009-watchlist-read-and-state | 010-watchlist-ui-and-download | Watchlist reads hide watched titles, return next episode or title count and carry server state for list rows. | Every Verify line in `tasks.md` of 009-watchlist-read-and-state passes |
| 010-watchlist-ui-and-download | 011-lists-page-shelves | List rows show Download, Request or the server state, one press requests or downloads every missing movie of a list, and empty lists suggest titles from the Watchlist. Before watched movies are sent, the press asks whether to include them. | Every Verify line in `tasks.md` of 010-watchlist-ui-and-download passes |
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
