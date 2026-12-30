---
title: "Feature Specification: Public profiles"
description: "Let a person choose to share a profile and follow others, with private as the default."
trigger_phrases:
  - "f10 public profiles phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "015-f10-public-profiles"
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

# Feature Specification: Public profiles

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
| **Parent Packet** | 015-f10-public-profiles |
| **Predecessor** | 014-f09-activity-and-wrapped |
| **Successor** | None |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
People cannot share what they watch, and any sharing brings privacy risks.

### Purpose
Let a person choose to share a profile and follow others, with private as the default.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Visibility settings backend: Every person starts private with a made-up handle, level private and seven parts at Only me, can set part and list audiences, the owner can switch the feature off, Kids are refused, and person delete clears all feature 10 rows.
- Visibility settings screen: A signed-in person opens /settings/profile-visibility, picks a level and a made-up handle, turns people on or off for themselves, opens each part to a chosen audience and returns to private.
- Same-server profiles and calendar privacy: A signed-in non-Kid person opens another person's profile on this server and sees only opened parts, while Calendar hides private follower names.
- Maker pages: A signed-in person opens a maker page at /add-ons/makers/[login] with that maker's plugins and themes from existing signed lists, and maker names on plugin and theme pages link there when a GitHub login exists.
- Hide a title: A person hides or shows a single title from its title page, and a hidden title stays out of everything other people can see.
- Follow requests, blocks and reports: A person on the same server asks to follow someone, the other person approves, declines, removes, blocks or reports, and parts for followers open only after approval.
- Following feed, title people and followed lists: A person sees what people they follow on the same server watched, with shared fields only and unreached episodes hidden, and browses their shared lists.
- Recommendations and final checks: A person recommends a movie or show to people on the same server they follow and are followed by, without a message, sees what others recommended on the Following page, and blocked people and Kid accounts cannot send or receive.
- Hosted copy and public lists backend: BLOCKED until the owner decides on an online service: an opened list is sent to it over outbound calls and can be deleted there again, tested against a stand-in. The preview marks a saved copy that is older than the own data, and the next publish leaves out what is gone.
- Public list page and preview shell: A signed-in person opens a public list, downloads a title or saves a copy to their own lists, and sees opened lists in the preview page before publishing or deleting the hosted copy.
- Preview before publishing: A person sees exactly what would leave the server before anything is published, and nothing is published without that preview. The page shows when the public copy is older than the own data, with a button to publish again.
- Public profile reads and find people: A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and uses /profiles/find to see people ranked by overlap worked out on their own server.
- Details for Following: The Following page and the title page show state, scores, season position, list events, filters and public lists as the pictures show.
- Messages for profiles: The bell tells a person about a follow request, an accepted request and a recommended title, with a switch per kind, read state and removal when the reason is gone.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_profiles.sql` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/backend/internal/profiles/routes.go` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/backend/internal/profiles/routes_visibility.go` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/backend/internal/profiles/store_visibility.go` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/backend/internal/profiles/service.go` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/backend/internal/profiles/types.go` | Create or modify | 002-visibility-settings-api | Visibility settings backend |
| `app/frontend/src/lib/profiles/index.ts` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/frontend/src/lib/profiles/api.ts` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/frontend/src/lib/profiles/types.ts` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/frontend/src/lib/profiles/VisibilityCard.svelte` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/frontend/src/lib/profiles/HandleField.svelte` | Create or modify | 003-visibility-settings-screen | Visibility settings screen |
| `app/backend/internal/profiles/routes_public.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/profiles/public_test.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/discover/calendar.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/discover/calendar_privacy_test.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/accounts/scopes_profiles.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/core/parts/table_fork.go` | Create or modify | 004-same-server-profiles | Same-server profiles and calendar privacy |
| `app/backend/internal/plugins/makers.go` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/internal/plugins/routes_makers.go` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/internal/plugins/makers_test.go` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/internal/accounts/scope_makers.go` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/cmd/holyarrs/openapi.json` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Create or modify | 005-maker-pages | Maker pages |
| `app/backend/internal/mediaservers/routes_profile_totals.go` | Create or modify | 006-hide-title | Hide a title |
| `app/backend/internal/mediaservers/routes_profile_totals_test.go` | Create or modify | 006-hide-title | Hide a title |
| `app/backend/internal/mediaservers/store_watch.go` | Create or modify | 006-hide-title | Hide a title |
| `app/backend/internal/mediaservers/routes_watch.go` | Create or modify | 006-hide-title | Hide a title |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Create or modify | 006-hide-title | Hide a title |
| `docs/dev/api-routes.md` | Create or modify | 006-hide-title | Hide a title |
| `app/backend/internal/core/database/migrations/fork/<next>_f10_follows.sql` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/internal/profiles/routes_follow.go` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/internal/profiles/store_follows.go` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/internal/profiles/follow_test.go` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/tools/structurecheck/allow.go` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/internal/accounts/store_delete_person.go` | Create or modify | 007-follow-requests-and-privacy | Follow requests, blocks and reports |
| `app/backend/internal/profiles/feed_test.go` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/frontend/src/lib/profiles/FollowingFeed.svelte` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/frontend/src/lib/profiles/PeopleOnTitle.svelte` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/frontend/src/routes/profiles/following/+page.svelte` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/frontend/src/routes/profiles/following/lists/+page.svelte` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Create or modify | 008-following-feed | Following feed, title people and followed lists |
| `app/backend/internal/core/database/migrations/fork/<next>_f10_recommendations.sql` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/backend/internal/profiles/routes_recommend.go` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/backend/internal/profiles/store_recommend.go` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/backend/internal/profiles/recommend_test.go` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/backend/internal/accounts/delete_person_test.go` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/frontend/src/lib/profiles/RecommendSheet.svelte` | Create or modify | 009-recommend-title | Recommendations and final checks |
| `app/backend/internal/core/database/migrations/fork/<next>_f10_copy.sql` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/backend/internal/profiles/hosted_client.go` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/backend/internal/profiles/publish.go` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/backend/internal/profiles/store_copy.go` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/backend/internal/profiles/publish_test.go` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/backend/cmd/holyarrs/wiring.go` | Create or modify | 010-hosted-copy-and-outbox | Hosted copy and public lists backend |
| `app/frontend/src/lib/profiles/PublicList.svelte` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/lib/profiles/PreviewLeaves.svelte` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/routes/profiles/[handle]/lists/[list_id]/+page.svelte` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/structure-graph.ts` | Create or modify | 011-public-lists-screen | Public list page and preview shell |
| `app/frontend/src/lib/profiles/HideTitleButton.svelte` | Create or modify | 012-profile-preview | Preview before publishing |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Create or modify | 012-profile-preview | Preview before publishing |
| `app/tests/whole-app/phone-audit.spec.ts` | Create or modify | 012-profile-preview | Preview before publishing |
| `app/tests/profiles/public-profile.spec.ts` | Create or modify | 012-profile-preview | Preview before publishing |
| `design-system/pages/settings/profile-visibility/preview/README.md` | Create or modify | 012-profile-preview | Preview before publishing |
| `design-system/pages/settings/profile-visibility/preview/screenshots/` | Create or modify | 012-profile-preview | Preview before publishing |
| `app/frontend/src/lib/profiles/FindPeople.svelte` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `app/frontend/src/lib/profiles/PublicProfile.svelte` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `app/frontend/src/lib/profiles/ProfileHeader.svelte` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `app/frontend/src/routes/profiles/find/+page.svelte` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `app/frontend/src/routes/profiles/[handle]/+page.svelte` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `design-system/pages/profiles/find/README.md` | Create or modify | 013-public-profile-and-find | Public profile reads and find people |
| `app/backend/internal/profiles/feed_events.go` | Create or modify | 014-follow-details | Details for Following |
| `app/backend/internal/profiles/feed_events_test.go` | Create or modify | 014-follow-details | Details for Following |
| `app/backend/internal/accounts/plugin_scopes.json` | Create or modify | 014-follow-details | Details for Following |
| `app/backend/internal/core/parts/table_screens.go` | Create or modify | 014-follow-details | Details for Following |
| `app/frontend/src/lib/profiles/FeedCard.svelte` | Create or modify | 014-follow-details | Details for Following |
| `app/frontend/src/lib/profiles/FeedFilters.svelte` | Create or modify | 014-follow-details | Details for Following |
| `app/backend/internal/core/database/migrations/fork/<next>_f10_messages.sql` | Create or modify | 015-profile-messages | Messages for profiles |
| `app/backend/internal/profiles/store_messages.go` | Create or modify | 015-profile-messages | Messages for profiles |
| `app/backend/internal/profiles/routes_messages.go` | Create or modify | 015-profile-messages | Messages for profiles |
| `app/backend/internal/profiles/messages_test.go` | Create or modify | 015-profile-messages | Messages for profiles |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Create or modify | 015-profile-messages | Messages for profiles |
| `app/frontend/src/lib/profiles/messages.ts` | Create or modify | 015-profile-messages | Messages for profiles |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-public-profiles/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-visibility-settings-api/ | Every person starts private with a made-up handle, level private and seven parts at Only me, can set part and list audiences, the owner can switch the feature off, Kids are refused, and person delete clears all feature 10 rows. | Draft |
| 3 | 003-visibility-settings-screen/ | A signed-in person opens /settings/profile-visibility, picks a level and a made-up handle, turns people on or off for themselves, opens each part to a chosen audience and returns to private. | Draft |
| 4 | 004-same-server-profiles/ | A signed-in non-Kid person opens another person's profile on this server and sees only opened parts, while Calendar hides private follower names. | Draft |
| 5 | 005-maker-pages/ | A signed-in person opens a maker page at /add-ons/makers/[login] with that maker's plugins and themes from existing signed lists, and maker names on plugin and theme pages link there when a GitHub login exists. | Draft |
| 6 | 006-hide-title/ | A person hides or shows a single title from its title page, and a hidden title stays out of everything other people can see. | Draft |
| 7 | 007-follow-requests-and-privacy/ | A person on the same server asks to follow someone, the other person approves, declines, removes, blocks or reports, and parts for followers open only after approval. | Draft |
| 8 | 008-following-feed/ | A person sees what people they follow on the same server watched, with shared fields only and unreached episodes hidden, and browses their shared lists. | Draft |
| 9 | 009-recommend-title/ | A person recommends a movie or show to people on the same server they follow and are followed by, without a message, sees what others recommended on the Following page, and blocked people and Kid accounts cannot send or receive. | Draft |
| 10 | 010-hosted-copy-and-outbox/ | BLOCKED until the owner decides on an online service: an opened list is sent to it over outbound calls and can be deleted there again, tested against a stand-in. The preview marks a saved copy that is older than the own data, and the next publish leaves out what is gone. | Draft |
| 11 | 011-public-lists-screen/ | A signed-in person opens a public list, downloads a title or saves a copy to their own lists, and sees opened lists in the preview page before publishing or deleting the hosted copy. | Draft |
| 12 | 012-profile-preview/ | A person sees exactly what would leave the server before anything is published, and nothing is published without that preview. The page shows when the public copy is older than the own data, with a button to publish again. | Draft |
| 13 | 013-public-profile-and-find/ | A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and uses /profiles/find to see people ranked by overlap worked out on their own server. | Draft |
| 14 | 014-follow-details/ | The Following page and the title page show state, scores, season position, list events, filters and public lists as the pictures show. | Draft |
| 15 | 015-profile-messages/ | The bell tells a person about a follow request, an accepted request and a recommended title, with a switch per kind, read state and removal when the reason is gone. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-public-profiles | 002-visibility-settings-api | The owner approved the phase list | Approval recorded in this file |
| 002-visibility-settings-api | 003-visibility-settings-screen | Every person starts private with a made-up handle, level private and seven parts at Only me, can set part and list audiences, the owner can switch the feature off, Kids are refused, and person delete clears all feature 10 rows. | Every Verify line in `tasks.md` of 002-visibility-settings-api passes |
| 003-visibility-settings-screen | 004-same-server-profiles | A signed-in person opens /settings/profile-visibility, picks a level and a made-up handle, turns people on or off for themselves, opens each part to a chosen audience and returns to private. | Every Verify line in `tasks.md` of 003-visibility-settings-screen passes |
| 004-same-server-profiles | 005-maker-pages | A signed-in non-Kid person opens another person's profile on this server and sees only opened parts, while Calendar hides private follower names. | Every Verify line in `tasks.md` of 004-same-server-profiles passes |
| 005-maker-pages | 006-hide-title | A signed-in person opens a maker page at /add-ons/makers/[login] with that maker's plugins and themes from existing signed lists, and maker names on plugin and theme pages link there when a GitHub login exists. | Every Verify line in `tasks.md` of 005-maker-pages passes |
| 006-hide-title | 007-follow-requests-and-privacy | A person hides or shows a single title from its title page, and a hidden title stays out of everything other people can see. | Every Verify line in `tasks.md` of 006-hide-title passes |
| 007-follow-requests-and-privacy | 008-following-feed | A person on the same server asks to follow someone, the other person approves, declines, removes, blocks or reports, and parts for followers open only after approval. | Every Verify line in `tasks.md` of 007-follow-requests-and-privacy passes |
| 008-following-feed | 009-recommend-title | A person sees what people they follow on the same server watched, with shared fields only and unreached episodes hidden, and browses their shared lists. | Every Verify line in `tasks.md` of 008-following-feed passes |
| 009-recommend-title | 010-hosted-copy-and-outbox | A person recommends a movie or show to people on the same server they follow and are followed by, without a message, sees what others recommended on the Following page, and blocked people and Kid accounts cannot send or receive. | Every Verify line in `tasks.md` of 009-recommend-title passes |
| 010-hosted-copy-and-outbox | 011-public-lists-screen | BLOCKED until the owner decides on an online service: an opened list is sent to it over outbound calls and can be deleted there again, tested against a stand-in. The preview marks a saved copy that is older than the own data, and the next publish leaves out what is gone. | Every Verify line in `tasks.md` of 010-hosted-copy-and-outbox passes |
| 011-public-lists-screen | 012-profile-preview | A signed-in person opens a public list, downloads a title or saves a copy to their own lists, and sees opened lists in the preview page before publishing or deleting the hosted copy. | Every Verify line in `tasks.md` of 011-public-lists-screen passes |
| 012-profile-preview | 013-public-profile-and-find | A person sees exactly what would leave the server before anything is published, and nothing is published without that preview. The page shows when the public copy is older than the own data, with a button to publish again. | Every Verify line in `tasks.md` of 012-profile-preview passes |
| 013-public-profile-and-find | 014-follow-details | A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and uses /profiles/find to see people ranked by overlap worked out on their own server. | Every Verify line in `tasks.md` of 013-public-profile-and-find passes |
| 014-follow-details | 015-profile-messages | The Following page and the title page show state, scores, season position, list events, filters and public lists as the pictures show. | Every Verify line in `tasks.md` of 014-follow-details passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Example screens**: `context/inspiration/` holds the folders pages/public-profile, find-people, following-feed, edit-profile, person, list-detail and notifications, and features/follow-block-and-privacy, recommend-title and share-list of the library. These pictures belong to others, are examples only, stand on this machine and are not public.
- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
