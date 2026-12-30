---
title: "Feature Specification: Personal profile"
description: "Give every person a page with their favourites, lists and history."
trigger_phrases:
  - "f08 personal profile phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "013-f08-personal-profile"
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

# Feature Specification: Personal profile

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
| **Parent Packet** | 013-f08-personal-profile |
| **Predecessor** | 012-f07-personal-ratings |
| **Successor** | 014-f09-activity-and-wrapped |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person has account settings, but no page of their own with what they watch and like.

### Purpose
Give every person a page with their favourites, lists and history.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Profile tables and cleanup: The fork migration adds favourites and profile_settings with five switches and the cover from a favourite, person deletion clears them, and exported stores are ready for later routes and feature 10.
- Own profile first cut: The signed-in person opens /profile and sees name, role, picture, episodes, movies and estimated total time, the current download, the Still to rate link and empty states, with Kid totals filtered.
- Favourites API and store: A signed-in person can list, add and remove favourites for Library and non-Library movies and shows with Kid filtering, and feature 2 gets its store and routes.
- Open Favourites screen: /profile/favourites has TV show and movie tabs with hearts and On server or Download, and /profile shows both favourite shelves with View all.
- My TV shows read and profile section: One read gives each watched show its group, progress, next episode and server state, also with watch history off, and /profile draws My TV shows rows and cards.
- Profile settings and other-person API: Routes save the five switches and the cover from a favourite, and give another person only the opened parts, a day later, with one 404 for every refusal.
- Edit profile screen: The Edit profile page changes picture, name, the cover from favourites and the five switches, and /profile shows the cover and the Edit button, with no tab bar on a phone.
- See it as others do: /profile/[id] shows only the opened parts, the preview shows the banner, and the share button and shared lists lead to it.
- Level and badges: A level with name, sign and percent and 60 badges, worked out by the server, shown on /profile, on /profile/badges and to others inside Totals and level.
- Manage moves into Profile: Every entry of the phone Manage sheet moves to the profile page, and the phone tabs become Home, Watch, Lists, Calendar and Profile, with Explore, Library, Search and Requests on the profile page.
- My TV shows page: /profile/shows lists all shows of the person with filters, sort, progress, next episode, air words and Download.
- Badge dates and moments: Reached badges and levels are kept and dated, a new one is told once, an import gives one summary and each person can turn levels off.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/backend/tools/structurecheck/allow.go` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/backend/internal/accounts/delete_person_profile_test.go` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/backend/internal/accounts/store_profile_settings.go` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/backend/internal/accounts/store_profile_settings_test.go` | Create or modify | 002-profile-tables-cleanup | Profile tables and cleanup |
| `app/frontend/src/routes/profile/+page.svelte` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/frontend/src/lib/profile/index.ts` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/frontend/src/lib/profile/profile-totals.ts` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/frontend/src/lib/profile/profile-totals.test.ts` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/frontend/src/lib/profile/profile-download.svelte.ts` | Create or modify | 003-own-profile-first-cut | Own profile first cut |
| `app/backend/internal/mediafiles/routes_favourites.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/backend/internal/mediafiles/routes_favourites_test.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/backend/internal/mediafiles/favourites.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/backend/internal/accounts/scopes_favourites.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/backend/internal/mediafiles/routes.go` | Create or modify | 004-favourites-api-store | Favourites API and store |
| `app/frontend/src/routes/profile/favourites/+page.svelte` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/frontend/src/lib/profile/ProfileFavourites.svelte` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/frontend/src/lib/profile/ProfileDownload.svelte` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/frontend/src/lib/profile/profile-favourites.ts` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/frontend/src/lib/profile/profile-favourites.test.ts` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Create or modify | 005-open-favourites-screen | Open Favourites screen |
| `app/backend/internal/mediaservers/routes_my_shows.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/mediaservers/routes_my_shows_test.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/mediaservers/routes.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/library/myshows.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/library/myshows_test.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/accounts/scopes_my_shows.go` | Create or modify | 006-my-tv-shows | My TV shows read and profile section |
| `app/backend/internal/mediafiles/routes_profile_view.go` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/backend/internal/mediafiles/routes_profile_view_test.go` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/backend/cmd/holyarrs/routes.go` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/backend/internal/accounts/scopes_profile_view.go` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 007-profile-edit-view-api | Profile settings and other-person API |
| `app/frontend/src/routes/profile/edit/+page.svelte` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/lib/profile/ProfileEdit.svelte` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/lib/profile/ProfileCover.svelte` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/lib/profile/profile-settings.ts` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/lib/profile/profile-settings.test.ts` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/lib/accounts/index.ts` | Create or modify | 008-edit-profile-screen | Edit profile screen |
| `app/frontend/src/routes/profile/[id]/+page.svelte` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/frontend/src/lib/profile/ProfileOther.svelte` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/frontend/src/lib/profile/ProfileLists.svelte` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/frontend/src/lib/profile/profile-other.ts` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/frontend/src/lib/profile/profile-other.test.ts` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/frontend/src/lib/requests/ListHero.svelte` | Create or modify | 009-see-it-as-others | See it as others do |
| `app/backend/internal/mediaservers/level_rules.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/backend/internal/mediaservers/level_rules_test.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/backend/internal/mediaservers/level_counts.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/backend/internal/mediaservers/routes_level.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/backend/internal/mediaservers/routes_level_test.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/backend/internal/mediaservers/routes_profile_totals.go` | Create or modify | 010-level-and-badges | Level and badges |
| `app/frontend/src/lib/profile/profile-manage.ts` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/frontend/src/lib/profile/ProfileManage.svelte` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/frontend/src/lib/profile/ProfileShortcuts.svelte` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/frontend/src/routes/+layout.svelte` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/frontend/src/routes/(frame)/TabBar.svelte` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/tests/profile/manage.spec.ts` | Create or modify | 011-manage-into-profile | Manage moves into Profile |
| `app/frontend/src/routes/profile/shows/+page.svelte` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/frontend/src/lib/profile/ProfileShowsPage.svelte` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/frontend/src/lib/profile/profile-shows-view.ts` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/frontend/src/lib/profile/profile-shows-view.test.ts` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/frontend/src/lib/profile/ProfileShowCard.svelte` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/frontend/src/lib/profile/ProfileShows.svelte` | Create or modify | 012-my-tv-shows-page | My TV shows page |
| `app/backend/internal/core/database/migrations/fork/<next>_level_badges.sql` | Create or modify | 013-badge-moments | Badge dates and moments |
| `app/backend/internal/mediaservers/store_badges.go` | Create or modify | 013-badge-moments | Badge dates and moments |
| `app/backend/internal/mediaservers/store_badges_test.go` | Create or modify | 013-badge-moments | Badge dates and moments |
| `app/backend/internal/mediaservers/level_dates.go` | Create or modify | 013-badge-moments | Badge dates and moments |
| `app/backend/internal/mediaservers/level_dates_test.go` | Create or modify | 013-badge-moments | Badge dates and moments |
| `app/backend/internal/accounts/scopes_level.go` | Create or modify | 013-badge-moments | Badge dates and moments |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-personal-profile/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-profile-tables-cleanup/ | The fork migration adds favourites and profile_settings with five switches and the cover from a favourite, person deletion clears them, and exported stores are ready for later routes and feature 10. | Draft |
| 3 | 003-own-profile-first-cut/ | The signed-in person opens /profile and sees name, role, picture, episodes, movies and estimated total time, the current download, the Still to rate link and empty states, with Kid totals filtered. | Draft |
| 4 | 004-favourites-api-store/ | A signed-in person can list, add and remove favourites for Library and non-Library movies and shows with Kid filtering, and feature 2 gets its store and routes. | Draft |
| 5 | 005-open-favourites-screen/ | /profile/favourites has TV show and movie tabs with hearts and On server or Download, and /profile shows both favourite shelves with View all. | Draft |
| 6 | 006-my-tv-shows/ | One read gives each watched show its group, progress, next episode and server state, also with watch history off, and /profile draws My TV shows rows and cards. | Draft |
| 7 | 007-profile-edit-view-api/ | Routes save the five switches and the cover from a favourite, and give another person only the opened parts, a day later, with one 404 for every refusal. | Draft |
| 8 | 008-edit-profile-screen/ | The Edit profile page changes picture, name, the cover from favourites and the five switches, and /profile shows the cover and the Edit button, with no tab bar on a phone. | Draft |
| 9 | 009-see-it-as-others/ | /profile/[id] shows only the opened parts, the preview shows the banner, and the share button and shared lists lead to it. | Draft |
| 10 | 010-level-and-badges/ | A level with name, sign and percent and 60 badges, worked out by the server, shown on /profile, on /profile/badges and to others inside Totals and level. | Draft |
| 11 | 011-manage-into-profile/ | Every entry of the phone Manage sheet moves to the profile page, and the phone tabs become Home, Watch, Lists, Calendar and Profile, with Explore, Library, Search and Requests on the profile page. | Draft |
| 12 | 012-my-tv-shows-page/ | /profile/shows lists all shows of the person with filters, sort, progress, next episode, air words and Download. | Draft |
| 13 | 013-badge-moments/ | Reached badges and levels are kept and dated, a new one is told once, an import gives one summary and each person can turn levels off. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-personal-profile | 002-profile-tables-cleanup | The owner approved the phase list | Approval recorded in this file |
| 002-profile-tables-cleanup | 003-own-profile-first-cut | The fork migration adds favourites and profile_settings with five switches and the cover from a favourite, person deletion clears them, and exported stores are ready for later routes and feature 10. | Every Verify line in `tasks.md` of 002-profile-tables-cleanup passes |
| 003-own-profile-first-cut | 004-favourites-api-store | The signed-in person opens /profile and sees name, role, picture, episodes, movies and estimated total time, the current download, the Still to rate link and empty states, with Kid totals filtered. | Every Verify line in `tasks.md` of 003-own-profile-first-cut passes |
| 004-favourites-api-store | 005-open-favourites-screen | A signed-in person can list, add and remove favourites for Library and non-Library movies and shows with Kid filtering, and feature 2 gets its store and routes. | Every Verify line in `tasks.md` of 004-favourites-api-store passes |
| 005-open-favourites-screen | 006-my-tv-shows | /profile/favourites has TV show and movie tabs with hearts and On server or Download, and /profile shows both favourite shelves with View all. | Every Verify line in `tasks.md` of 005-open-favourites-screen passes |
| 006-my-tv-shows | 007-profile-edit-view-api | One read gives each watched show its group, progress, next episode and server state, also with watch history off, and /profile draws My TV shows rows and cards. | Every Verify line in `tasks.md` of 006-my-tv-shows passes |
| 007-profile-edit-view-api | 008-edit-profile-screen | Routes save the five switches and the cover from a favourite, and give another person only the opened parts, a day later, with one 404 for every refusal. | Every Verify line in `tasks.md` of 007-profile-edit-view-api passes |
| 008-edit-profile-screen | 009-see-it-as-others | The Edit profile page changes picture, name, the cover from favourites and the five switches, and /profile shows the cover and the Edit button, with no tab bar on a phone. | Every Verify line in `tasks.md` of 008-edit-profile-screen passes |
| 009-see-it-as-others | 010-level-and-badges | /profile/[id] shows only the opened parts, the preview shows the banner, and the share button and shared lists lead to it. | Every Verify line in `tasks.md` of 009-see-it-as-others passes |
| 010-level-and-badges | 011-manage-into-profile | A level with name, sign and percent and 60 badges, worked out by the server, shown on /profile, on /profile/badges and to others inside Totals and level. | Every Verify line in `tasks.md` of 010-level-and-badges passes |
| 011-manage-into-profile | 012-my-tv-shows-page | Every entry of the phone Manage sheet moves to the profile page, and the phone tabs become Home, Watch, Lists, Calendar and Profile, with Explore, Library, Search and Requests on the profile page. | Every Verify line in `tasks.md` of 011-manage-into-profile passes |
| 012-my-tv-shows-page | 013-badge-moments | /profile/shows lists all shows of the person with filters, sort, progress, next episode, air words and Download. | Every Verify line in `tasks.md` of 012-my-tv-shows-page passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- Does the owner want profiles that people on other servers can see? That needs an online service that we or someone else must run. Phases `hosted-copy-and-outbox`, `public-lists-screen`, `profile-preview` and `public-profile-and-find` wait for that answer. The phases before them work on one server and need nothing public.
- What may the feature flag or owner switch be called in the app, given the words HolyArrs bans?
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
