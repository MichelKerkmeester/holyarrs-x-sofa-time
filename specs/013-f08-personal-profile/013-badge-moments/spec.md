---
title: "Feature Specification: Phase 13: badge-moments"
description: "Keeps what a person reached, dates each badge from the plays, tells a new badge or level in one short message, sums up an import and lets each person turn levels off."
trigger_phrases:
  - "badge moments"
  - "phase 13 badge moments"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 13: badge-moments

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P2 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 13 of 13 |
| **Predecessor** | 012-my-tv-shows-page |
| **Successor** | None |
| **Handoff Criteria** | Every earned badge shows a date or `Date unknown`, a new one gives one message, an import gives one summary, and the switch hides levels and badges. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 13** of the Personal profile specification.

**Scope Boundary**: Two tables, the dates, one check route, one settings pair, the message and the switch. The level curve and the 60 badges belong to phase `../010-level-and-badges/` and do not change here.

**Dependencies**:
- `../010-level-and-badges/` for `level_rules.go`, `level_counts.go`, `GET /api/v1/my/level` and the two views.
- `../008-edit-profile-screen/` for `ProfileEdit.svelte`.
- `specs/006-f01-watched-history/006-episode-tick/` for `addPlay` in `lib/mediafiles/plays.ts`.
- `specs/010-f05-import-history/004-import-run-ledger/` for `ImportRunsForPerson`.
- `specs/010-f05-import-history/005-confirmed-import-job/` for the undo route of a run.
- Shared decisions 81 and 115.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- Tables `badge_awards` and `level_settings`.
- `POST /api/v1/my/level/check`, `GET` and `PUT /api/v1/my/level/settings`.
- `BadgeNews.svelte`, the dates on the cards and the switch.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 010 works everything out again at each view. A badge has no date, nothing says when one is reached, a level can drop when plays go away, and a person cannot turn it off.

### Purpose
Keep what was reached with its date, say it once and quietly, and let each person switch it off.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/core/level-news.ts
ls: app/frontend/src/lib/core/level-news.ts: No such file or directory
rg -n 'prefers-reduced-motion: reduce' app/frontend/src/app.css
445:@media (prefers-reduced-motion: reduce) {
507:@media (prefers-reduced-motion: reduce) { [data-pin-pills], [data-pin-pills] .ui-seg { transition: none; } }
535:@media (prefers-reduced-motion: reduce) {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- A date per earned badge, worked out from the plays and other records, also for plays without a date.
- Keeping every badge and level once reached.
- One short message for a new badge or level, a summary after an import and at the first count.
- A switch `Levels and badges` on Edit profile, on by default.
- Motion that stays still with reduced motion.

### Out of Scope
- Push messages, the bell, email and sharing a badge. Nothing asks for them.
- A message for another person. Nobody is told about somebody else's badge.
- Changing thresholds, names or signs.

### Files to Change

Paths are under `app/` unless they say otherwise.

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `backend/internal/core/database/migrations/fork/<next>_level_badges.sql` | Create | Two tables |
| `backend/tools/structurecheck/allow.go` | Modify | Owner `mediaservers` for both |
| `backend/internal/accounts/store_delete_person.go` | Modify | Clear both |
| `backend/internal/mediaservers/store_badges.go` | Create | Reads and writes |
| `backend/internal/mediaservers/store_badges_test.go` | Create | Store and person delete |
| `backend/internal/mediaservers/level_dates.go` | Create | Date of each badge and level |
| `backend/internal/mediaservers/level_dates_test.go` | Create | Date rules |
| `backend/internal/mediaservers/routes_level.go` | Modify | Dates in the read, check and settings routes |
| `backend/internal/mediaservers/routes_level_test.go` | Modify | Messages, summary, off, kept level |
| `backend/internal/accounts/scopes_level.go` | Modify | Three routes |
| `backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `backend/internal/accounts/plugin_scopes.json` | Modify | Closed to plugins |
| `backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | Groups |
| `backend/cmd/holyarrs/openapi.json`, `backend/tools/structurecheck/testdata/route-table.txt`, `../docs/dev/api-routes.md` | Modify | Routes |
| `backend/internal/requests/routes_my_import.go` | Modify | Undo of a run marks a recount |
| `backend/cmd/holyarrs/routes.go` | Modify | Wire `ImportRunning` and the level for others |
| `frontend/src/lib/core/level-news.ts` | Create | `noteWatchSaved`, `onWatchSaved` |
| `frontend/src/lib/mediafiles/plays.ts` | Modify | `addPlay` calls `noteWatchSaved` |
| `frontend/src/lib/profile/BadgeNews.svelte` | Create | Watches, checks and shows the message |
| `frontend/src/lib/profile/profile-level.ts` | Modify | Check, settings, dates |
| `frontend/src/lib/profile/ProfileBadges.svelte`, `ProfileLevelCard.svelte`, `ProfileEdit.svelte`, `index.ts` | Modify | Dates, off state, switch |
| `frontend/src/routes/+layout.svelte` | Modify | Mount `BadgeNews` |
| `frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | `profile.news.*`, `profile.level.off*` |
| `tests/profile/level.spec.ts` | Create | Browser cases |
| `../design-system/pages/profile/badges/README.md`, `screenshots/`, `../design-system/pictures.json` | Modify | Dates and message |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | What the check route teaches |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Each earned badge has the date of the record that reached its goal, by the rules in `plan.md`. A date that cannot be known is empty and shows `Date unknown`. No date is made up. | `(go test ./app/backend/internal/mediaservers -run TestBadgeDates)` passes dated, undated, mixed, rewatch and 1970 cases. |
| REQ-002 | A badge or level once reached stays, also after a play is removed, a show gets a new season or watch history goes off. | `go test ./app/backend/internal/mediaservers -run TestBadgeKept` from the repository root passes. |
| REQ-003 | A new badge or level is told once. More than three new things, or the first count, give one summary. While an import of the person is queued or running nothing is told. | `-run TestLevelCheck` passes one, three, sixty, first count, running import and a second call that answers nothing. |
| REQ-004 | With the switch off there is no card, no page content, no message and no level for others. Nothing is deleted. | `-run TestLevelOff` passes and `level.spec.ts` passes the off case. |
| REQ-005 | With reduced motion the message and its sign do not move. | `level.spec.ts` with `reducedMotion: 'reduce'` finds no running animation in the dialog. |
| REQ-006 | Every table is cleared when a person is removed. | `-run TestDeletePersonBadges` passes. |
| REQ-011 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | After the undo of an import, badges and levels that are no longer reached go, without a message. | `-run TestBadgeRecount` passes. |
| REQ-008 | A mark that is undone within eight seconds gives no message and keeps no badge. | `level.spec.ts` presses Undo and sees no check request before the eight seconds and no dialog. |
| REQ-009 | The message is a dialog with a title, a close button and focus back where it was. It never opens over another dialog or a playing trailer. | `level.spec.ts` passes the keyboard case and the open sheet case. |
| REQ-010 | New routes are closed to plugins, have a key group and take no user id. A Kid gets the own message and switch like anybody. | `(go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys)` passes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: After an import of 5,000 episodes a person reads one message with the number of badges and the level.
- **SC-002**: `npm --prefix app/frontend run build` prints `word check: clean`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | How feature 1 and 5 store a play without a date | `user_plays.watched_at` is `NOT NULL` in `006/plays-and-hidden-tables`, while `010-f05-import-history/context/sofa-time-format.md` asks for plays without a date | This phase treats an empty value and any time before 1971 as unknown, so either choice of those features works. |
| Risk | A mistaken mark gives a badge that stays | A badge for nothing | The check waits eight seconds after the last save. |
| Risk | The answer of the check is lost on the way | That message is never shown | Accepted. The badge and its date stay on the page. |
| Risk | The import undo is in a file of feature 5 | Conflict | One added call. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does the undo of an import take back its badges? Decision: yes, because the data was a mistake. Removing single marks takes nothing back.
- Where is the switch? Decision: on Edit profile, per person, on by default.
<!-- /ANCHOR:questions -->

---
