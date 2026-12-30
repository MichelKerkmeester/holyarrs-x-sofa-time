---
title: "Feature Specification: Watched history"
description: "Give every person a dated watch record that they can correct, also for titles that are not on the server."
trigger_phrases:
  - "f01 watched history phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "006-f01-watched-history"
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

# Feature Specification: Watched history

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
| **Parent Packet** | 006-f01-watched-history |
| **Predecessor** | 003-fork-agents-file |
| **Successor** | 007-f02-title-page-buttons |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Most people cannot mark an episode or movie as watched in HolyArrs, and nobody can see a dated history.

### Purpose
Give every person a dated watch record that they can correct, also for titles that are not on the server.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Fork migration series: Fork SQL files run in their own series on holyarrs.db after the main migrations, with their own bookkeeping table, checks and a backup before the first run on a database that held data.
- Plays and hidden play tables: Both personal tables, their stores, person delete and title re-match handlers exist, a mark links to its title when saved or when the title is added, and the owner's watched_local marks are copied once.
- Minimal personal plays API: A signed-in person can add and delete their own plays, read one title's episode state and hide a synced play, with Kids filtered.
- Synced join and dedupe: Own plays merge with server, Kodi, Trakt and Simkl plays by the join rules, one reader lists everything a person watched, and personal marks stay readable when watch history is off.
- Episode tick on show cards: A signed-in person ticks an episode on a Library show card with today's date and Undo, and the mark survives reload. It also tells listeners when a movie or a season was just finished.
- Play dates and month history API: A person can change a play date, add a season in one request and read a month of own and synced plays in their own time zone. It also lists plays without a date and refuses dates before 1900.
- Season tick and date sheets: Show cards in the Library offer season ticks, the question about earlier episodes, a date sheet with release date and earlier day, and a rewatch, built as parts that feature 2 uses on the title page. The date sheet reaches any month since 1900 in a few presses.
- Watched history page: The Watched history page at /settings/watched-history shows plays by local day with counts, filters, sources, entry actions, the date sheet and a show progress panel.
- Marks outside the Library: A person can mark movies and shows before they are in the Library, shows without a TMDB id use ref keys, and copied owner marks are verified.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/core/database/forkmigrate.go` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/forkmigrate_test.go` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/store.go` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/migrate_rules_test.go` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/migrate.go` | Create or modify | 002-fork-migration-series | Fork migration series |
| `app/backend/internal/core/database/migrations/fork/<next>_user_plays.sql` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/mediaservers/store_plays.go` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/mediaservers/store_plays_test.go` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/accounts/delete_person_test.go` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/mediaservers/store_change_match.go` | Create or modify | 003-plays-and-hidden-tables | Plays and hidden play tables |
| `app/backend/internal/mediaservers/routes_plays.go` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/mediaservers/routes_plays_test.go` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/accounts/scopes_plays.go` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/mediaservers/routes.go` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 004-personal-plays-api | Minimal personal plays API |
| `app/backend/internal/mediaservers/plays_merge.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/backend/internal/mediaservers/plays_merge_test.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/backend/internal/mediaservers/watched_mine.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/backend/internal/mediaservers/watched_mine_test.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/backend/internal/mediaservers/store_watched_local.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/backend/internal/mediaservers/store_watched_when.go` | Create or modify | 005-synced-join-and-dedupe | Synced join and dedupe |
| `app/frontend/src/lib/mediafiles/plays.ts` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/frontend/src/lib/mediafiles/plays.svelte.ts` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/frontend/src/lib/mediafiles/PlayTick.svelte` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/frontend/src/lib/mediafiles/plays.test.ts` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/frontend/src/lib/mediafiles/index.ts` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Create or modify | 006-episode-tick | Episode tick on show cards |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `docs/dev/api-routes.md` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `app/backend/internal/ai/mcpkeys/groups.go` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Create or modify | 007-dates-and-month-api | Play dates and month history API |
| `app/frontend/src/lib/mediafiles/SeasonTick.svelte` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/frontend/src/lib/mediafiles/DateSheet.svelte` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/frontend/src/lib/shows/ShowPage.svelte` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/tests/mediafiles/plays.spec.ts` | Create or modify | 008-mark-controls-and-sheets | Season tick and date sheets |
| `app/frontend/src/routes/settings/watched-history/+page.svelte` | Create or modify | 009-watched-history-page | Watched history page |
| `app/frontend/src/lib/mediafiles/HistoryDay.svelte` | Create or modify | 009-watched-history-page | Watched history page |
| `app/frontend/src/lib/mediafiles/HistoryEntry.svelte` | Create or modify | 009-watched-history-page | Watched history page |
| `app/frontend/src/lib/mediafiles/EntryMenu.svelte` | Create or modify | 009-watched-history-page | Watched history page |
| `app/frontend/src/lib/core/settings.ts` | Create or modify | 009-watched-history-page | Watched history page |
| `app/backend/internal/core/parts/table_screens.go` | Create or modify | 009-watched-history-page | Watched history page |
| `app/frontend/src/lib/discover/TargetPlays.svelte` | Create or modify | 010-marks-outside-library | Marks outside the Library |
| `app/frontend/src/lib/discover/title-page.test.ts` | Create or modify | 010-marks-outside-library | Marks outside the Library |
| `design-system/planned.json` | Create or modify | 010-marks-outside-library | Marks outside the Library |
| `design-system/planned.md` | Create or modify | 010-marks-outside-library | Marks outside the Library |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Create or modify | 010-marks-outside-library | Marks outside the Library |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Create or modify | 010-marks-outside-library | Marks outside the Library |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-watched-history/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-fork-migration-series/ | Fork SQL files run in their own series on holyarrs.db after the main migrations, with their own bookkeeping table, checks and a backup before the first run on a database that held data. | Draft |
| 3 | 003-plays-and-hidden-tables/ | Both personal tables, their stores, person delete and title re-match handlers exist, a mark links to its title when saved or when the title is added, and the owner's watched_local marks are copied once. | Draft |
| 4 | 004-personal-plays-api/ | A signed-in person can add and delete their own plays, read one title's episode state and hide a synced play, with Kids filtered. | Draft |
| 5 | 005-synced-join-and-dedupe/ | Own plays merge with server, Kodi, Trakt and Simkl plays by the join rules, one reader lists everything a person watched, and personal marks stay readable when watch history is off. | Draft |
| 6 | 006-episode-tick/ | A signed-in person ticks an episode on a Library show card with today's date and Undo, and the mark survives reload. It also tells listeners when a movie or a season was just finished. | Draft |
| 7 | 007-dates-and-month-api/ | A person can change a play date, add a season in one request and read a month of own and synced plays in their own time zone. It also lists plays without a date and refuses dates before 1900. | Draft |
| 8 | 008-mark-controls-and-sheets/ | Show cards in the Library offer season ticks, the question about earlier episodes, a date sheet with release date and earlier day, and a rewatch, built as parts that feature 2 uses on the title page. The date sheet reaches any month since 1900 in a few presses. | Draft |
| 9 | 009-watched-history-page/ | The Watched history page at /settings/watched-history shows plays by local day with counts, filters, sources, entry actions, the date sheet and a show progress panel. | Draft |
| 10 | 010-marks-outside-library/ | A person can mark movies and shows before they are in the Library, shows without a TMDB id use ref keys, and copied owner marks are verified. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-watched-history | 002-fork-migration-series | The owner approved the phase list | Approval recorded in this file |
| 002-fork-migration-series | 003-plays-and-hidden-tables | Fork SQL files run in their own series on holyarrs.db after the main migrations, with their own bookkeeping table, checks and a backup before the first run on a database that held data. | Every Verify line in `tasks.md` of 002-fork-migration-series passes |
| 003-plays-and-hidden-tables | 004-personal-plays-api | Both personal tables, their stores, person delete and title re-match handlers exist, a mark links to its title when saved or when the title is added, and the owner's watched_local marks are copied once. | Every Verify line in `tasks.md` of 003-plays-and-hidden-tables passes |
| 004-personal-plays-api | 005-synced-join-and-dedupe | A signed-in person can add and delete their own plays, read one title's episode state and hide a synced play, with Kids filtered. | Every Verify line in `tasks.md` of 004-personal-plays-api passes |
| 005-synced-join-and-dedupe | 006-episode-tick | Own plays merge with server, Kodi, Trakt and Simkl plays by the join rules, one reader lists everything a person watched, and personal marks stay readable when watch history is off. | Every Verify line in `tasks.md` of 005-synced-join-and-dedupe passes |
| 006-episode-tick | 007-dates-and-month-api | A signed-in person ticks an episode on a Library show card with today's date and Undo, and the mark survives reload. It also tells listeners when a movie or a season was just finished. | Every Verify line in `tasks.md` of 006-episode-tick passes |
| 007-dates-and-month-api | 008-mark-controls-and-sheets | A person can change a play date, add a season in one request and read a month of own and synced plays in their own time zone. It also lists plays without a date and refuses dates before 1900. | Every Verify line in `tasks.md` of 007-dates-and-month-api passes |
| 008-mark-controls-and-sheets | 009-watched-history-page | Show cards in the Library offer season ticks, the question about earlier episodes, a date sheet with release date and earlier day, and a rewatch, built as parts that feature 2 uses on the title page. The date sheet reaches any month since 1900 in a few presses. | Every Verify line in `tasks.md` of 008-mark-controls-and-sheets passes |
| 009-watched-history-page | 010-marks-outside-library | The Watched history page at /settings/watched-history shows plays by local day with counts, filters, sources, entry actions, the date sheet and a show progress panel. | Every Verify line in `tasks.md` of 009-watched-history-page passes |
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
