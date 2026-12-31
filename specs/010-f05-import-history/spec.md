---
title: "Feature Specification: Import history"
description: "Bring an existing watch history, lists and ratings into HolyArrs with a check before anything is saved."
trigger_phrases:
  - "f05 import history phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "010-f05-import-history"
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

# Feature Specification: Import history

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
| **Parent Packet** | 010-f05-import-history |
| **Predecessor** | 009-f04-watchlist-and-lists |
| **Successor** | 011-f06-calendar-download-status |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
People who come from Sofa Time, Simkl or Trakt would lose their past viewing.

### Purpose
Bring an existing watch history, lists and ratings into HolyArrs with a check before anything is saved.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Live preview API for Simkl and Trakt: A signed-in adult with ask rights reads live counts of watched movies, watched episodes, ratings, Watchlist titles and lists with Library matches, and the source account name, for Simkl or Trakt, while watch history off and blocked accounts are reported correctly and no table is created.
- Guided import page and preview counts: A signed-in adult opens Bring in your history at /settings/import-history, picks Simkl or Trakt, signs in with a short code, has Bring in what I watch elsewhere switched on with a message and sees what was found, while Kids, restricted accounts, plugins and watch history off get clear states.
- Import run ledger and cleanup: The fork migration series adds import_runs, import_run_parts, import_matches, import_missing and import_run_favourites with store functions, a run can be marked stopped, person deletion clears import runs, and delete-by-import leaves pre-existing rows intact.
- Confirmed import job and Undo: A confirmed Simkl or Trakt import runs in the background with progress per part, writes movies, episodes, ratings, Watchlist and lists through owner functions, saves the missing Watchlist titles, sends a message when done, and Undo removes only that run, is safe to call twice and starts no download.
- Full guided import page: The check step has a switch and count per part, a run shows one percent and a row per part and can be left, the done view shows what came across with Go to Up next and Undo, and the bell message opens the page.
- Sofa Time export reader: An uploaded Sofa Time export ZIP is read within strict limits into the shared preview with notes on what is left out, imports plays, scores, Watchlist, own lists, favourites and dropped shows with Undo, and its temporary file is removed when done.
- Sofa Time file picker screen: The import page offers a Sofa Time card, uploads a chosen or dropped export ZIP from a sheet to the preview, says what in the file is left out or has no date, works while watch history is off, and shows clear errors for a file that cannot be used.
- Match chooser for ambiguous titles: A title without an id is looked up by name and year, one hit counts, a title with more than one hit appears in the chooser, a picked match writes the rows once, and an unpicked title stays out and can be picked later.
- Optional download for missing titles: A run that was started with download_missing sends its missing Watchlist titles through the normal add or search path, or as a Request when the person may not add, while other runs, Kids and restricted accounts send nothing.
- Stop, find back and missing titles: A person can stop an import, finds the latest run back and chooses on the check step to download what is missing.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/requests/routes_my_import.go` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/backend/internal/requests/import_preview.go` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/backend/internal/requests/import_preview_test.go` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/backend/internal/accounts/scopes_import.go` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 002-preview-api | Live preview API for Simkl and Trakt |
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/frontend/src/lib/historyimport/index.ts` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/frontend/src/lib/historyimport/SourcePick.svelte` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/frontend/src/lib/historyimport/SignInStep.svelte` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/frontend/src/lib/historyimport/PreviewSummary.svelte` | Create or modify | 003-guided-preview-shell | Guided import page and preview counts |
| `app/backend/internal/core/database/migrations/fork/<next>_import_runs.sql` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/internal/requests/store_import.go` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/internal/requests/store_import_test.go` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/tools/structurecheck/allow.go` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/internal/accounts/delete_person_import_test.go` | Create or modify | 004-import-run-ledger | Import run ledger and cleanup |
| `app/backend/internal/requests/import_job.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/backend/internal/requests/import_job_test.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/backend/internal/requests/import_register.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/backend/internal/mediaservers/store_plays_import.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/backend/internal/mediaservers/store_plays_import_test.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/backend/internal/requests/store_lists_import.go` | Create or modify | 005-confirmed-import-job | Confirmed import job and Undo |
| `app/frontend/src/lib/historyimport/PreviewStep.svelte` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/frontend/src/lib/historyimport/RunProgress.svelte` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/frontend/src/lib/historyimport/DoneUndo.svelte` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/frontend/src/lib/historyimport/MatchPlaceholder.svelte` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Create or modify | 006-full-guided-page | Full guided import page |
| `app/backend/internal/requests/sofa_time.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/backend/internal/requests/sofa_time_zip.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/backend/internal/requests/sofa_time_plist.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/backend/internal/requests/sofa_time_test.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/backend/internal/requests/sofa_time_zip_test.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/backend/internal/requests/sofa_time_fixture_test.go` | Create or modify | 007-sofa-time-reader | Sofa Time export reader |
| `app/frontend/src/lib/historyimport/FilePick.svelte` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `app/frontend/src/lib/historyimport/FileNotes.svelte` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `app/tests/import-history/import-history.spec.ts` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `design-system/pages/pages.json` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `design-system/pages/settings/import-history/README.md` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `design-system/pages/settings/import-history/screenshots/` | Create or modify | 008-sofa-time-file-picker | Sofa Time file picker screen |
| `app/backend/internal/requests/import_matches.go` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `app/backend/internal/requests/import_matches_test.go` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `docs/dev/api-routes.md` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `app/frontend/src/lib/historyimport/MatchChooser.svelte` | Create or modify | 009-match-chooser | Match chooser for ambiguous titles |
| `app/backend/internal/requests/import_download.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/internal/requests/import_download_test.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/cmd/holyarrs/wire_history_import.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/internal/requests/outside_lists.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/internal/requests/routes_outside_lists.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/cmd/holyarrs/router.go` | Create or modify | 010-optional-download | Optional download for missing titles |
| `app/backend/internal/requests/import_control.go` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
| `app/backend/internal/requests/import_control_test.go` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
| `design-system/pictures.json` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Create or modify | 011-run-control-and-missing | Stop, find back and missing titles |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-import-history/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-preview-api/ | A signed-in adult with ask rights reads live counts of watched movies, watched episodes, ratings, Watchlist titles and lists with Library matches, and the source account name, for Simkl or Trakt, while watch history off and blocked accounts are reported correctly and no table is created. | Draft |
| 3 | 003-guided-preview-shell/ | A signed-in adult opens Bring in your history at /settings/import-history, picks Simkl or Trakt, signs in with a short code, has Bring in what I watch elsewhere switched on with a message and sees what was found, while Kids, restricted accounts, plugins and watch history off get clear states. | Draft |
| 4 | 004-import-run-ledger/ | The fork migration series adds import_runs, import_run_parts, import_matches, import_missing and import_run_favourites with store functions, a run can be marked stopped, person deletion clears import runs, and delete-by-import leaves pre-existing rows intact. | Draft |
| 5 | 005-confirmed-import-job/ | A confirmed Simkl or Trakt import runs in the background with progress per part, writes movies, episodes, ratings, Watchlist and lists through owner functions, saves the missing Watchlist titles, sends a message when done, and Undo removes only that run, is safe to call twice and starts no download. | Draft |
| 6 | 006-full-guided-page/ | The check step has a switch and count per part, a run shows one percent and a row per part and can be left, the done view shows what came across with Go to Up next and Undo, and the bell message opens the page. | Draft |
| 7 | 007-sofa-time-reader/ | An uploaded Sofa Time export ZIP is read within strict limits into the shared preview with notes on what is left out, imports plays, scores, Watchlist, own lists, favourites and dropped shows with Undo, and its temporary file is removed when done. | Draft |
| 8 | 008-sofa-time-file-picker/ | The import page offers a Sofa Time card, uploads a chosen or dropped export ZIP from a sheet to the preview, says what in the file is left out or has no date, works while watch history is off, and shows clear errors for a file that cannot be used. | Draft |
| 9 | 009-match-chooser/ | A title without an id is looked up by name and year, one hit counts, a title with more than one hit appears in the chooser, a picked match writes the rows once, and an unpicked title stays out and can be picked later. | Draft |
| 10 | 010-optional-download/ | A run that was started with download_missing sends its missing Watchlist titles through the normal add or search path, or as a Request when the person may not add, while other runs, Kids and restricted accounts send nothing. | Draft |
| 11 | 011-run-control-and-missing/ | A person can stop an import, finds the latest run back and chooses on the check step to download what is missing. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-import-history | 002-preview-api | The owner approved the phase list | Approval recorded in this file |
| 002-preview-api | 003-guided-preview-shell | A signed-in adult with ask rights reads live counts of watched movies, watched episodes, ratings, Watchlist titles and lists with Library matches, and the source account name, for Simkl or Trakt, while watch history off and blocked accounts are reported correctly and no table is created. | Every Verify line in `tasks.md` of 002-preview-api passes |
| 003-guided-preview-shell | 004-import-run-ledger | A signed-in adult opens Bring in your history at /settings/import-history, picks Simkl or Trakt, signs in with a short code, has Bring in what I watch elsewhere switched on with a message and sees what was found, while Kids, restricted accounts, plugins and watch history off get clear states. | Every Verify line in `tasks.md` of 003-guided-preview-shell passes |
| 004-import-run-ledger | 005-confirmed-import-job | The fork migration series adds import_runs, import_run_parts, import_matches, import_missing and import_run_favourites with store functions, a run can be marked stopped, person deletion clears import runs, and delete-by-import leaves pre-existing rows intact. | Every Verify line in `tasks.md` of 004-import-run-ledger passes |
| 005-confirmed-import-job | 006-full-guided-page | A confirmed Simkl or Trakt import runs in the background with progress per part, writes movies, episodes, ratings, Watchlist and lists through owner functions, saves the missing Watchlist titles, sends a message when done, and Undo removes only that run, is safe to call twice and starts no download. | Every Verify line in `tasks.md` of 005-confirmed-import-job passes |
| 006-full-guided-page | 007-sofa-time-reader | The check step has a switch and count per part, a run shows one percent and a row per part and can be left, the done view shows what came across with Go to Up next and Undo, and the bell message opens the page. | Every Verify line in `tasks.md` of 006-full-guided-page passes |
| 007-sofa-time-reader | 008-sofa-time-file-picker | An uploaded Sofa Time export ZIP is read within strict limits into the shared preview with notes on what is left out, imports plays, scores, Watchlist, own lists, favourites and dropped shows with Undo, and its temporary file is removed when done. | Every Verify line in `tasks.md` of 007-sofa-time-reader passes |
| 008-sofa-time-file-picker | 009-match-chooser | The import page offers a Sofa Time card, uploads a chosen or dropped export ZIP from a sheet to the preview, says what in the file is left out or has no date, works while watch history is off, and shows clear errors for a file that cannot be used. | Every Verify line in `tasks.md` of 008-sofa-time-file-picker passes |
| 009-match-chooser | 010-optional-download | A title without an id is looked up by name and year, one hit counts, a title with more than one hit appears in the chooser, a picked match writes the rows once, and an unpicked title stays out and can be picked later. | Every Verify line in `tasks.md` of 009-match-chooser passes |
| 010-optional-download | 011-run-control-and-missing | A run that was started with download_missing sends its missing Watchlist titles through the normal add or search path, or as a Request when the person may not add, while other runs, Kids and restricted accounts send nothing. | Every Verify line in `tasks.md` of 010-optional-download passes |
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
