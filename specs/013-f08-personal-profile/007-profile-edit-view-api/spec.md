---
title: "Feature Specification: Profile settings, cover and other-person API"
description: "Routes to read and save the five profile switches and the cover taken from a favourite, and to read another person's allowed profile."
trigger_phrases:
  - "profile edit view api"
  - "profile settings and cover routes"
  - "other person profile route"
  - "phase 7 profile edit view api"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: profile-edit-view-api

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 7 of 12 |
| **Predecessor** | 006-my-tv-shows |
| **Successor** | 008-edit-profile-screen |
| **Handoff Criteria** | The settings routes save the five switches and the cover. `GET /api/v1/users/{id}/profile` answers only the parts the person opened, and the same 404 for every refusal. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Personal profile specification.

**Scope Boundary**: Three routes. No screen, no table and no upload.

**Dependencies**:
- `../002-profile-tables-cleanup/` for `ProfileSettingsOf`, `PutProfileSettings`, `ProfileFactsOf` and `FavouritesOf`.
- `../003-own-profile-first-cut/` for `TotalsOf` and `ProfileTitle`.
- `../004-favourites-api-store/` for the favourite item form and `TitleFacts`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. For the days this phase passes `from` as `time.Time{}`, the `before` time of the delay of a day as `to`, and the time zone of the viewer as `loc`, and `title` as nil.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `RatingsForProfile`, which never returns a note.
- Shared decisions 17, 18, 22, 46, 53, 54, 56, 81 and 83.

**Deliverables**:
- `GET` and `PUT /api/v1/my/profile-settings`.
- `GET /api/v1/users/{id}/profile`.
- Permission, scope, part and plugin rows, generated files and tests.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Nothing saves what others may see, nothing picks a cover, and no route shows one person's profile to another.

### Purpose
Save the five choices and the cover, and give one route that answers only what the person opened.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n 'profile-settings|/users/\{id\}/profile' app/backend/internal --glob '*.go' || echo 'no profile settings or profile route'
ls app/backend/internal/mediafiles/routes_profile_view.go 2>&1
no profile settings or profile route
ls: app/backend/internal/mediafiles/routes_profile_view.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `GET /api/v1/my/profile-settings`: the five switches (`favourites`, `shared_lists`, `totals`, `activity`, `scores`), the chosen cover, its picture address and the cover choices, which are the person's favourites that have a backdrop, from the Library or from the title facts of phase 004. When the stored cover is no longer a favourite, `cover` is null, so saving works again (shared decision 83). A stored cover that is still a favourite but has no backdrop right now, for example because the provider is down, stays in `cover`, so a save cannot wipe it by accident.
- `PUT /api/v1/my/profile-settings`: save all five switches and the cover. The cover is null or one of the person's favourites with a TMDB id and a backdrop (shared decision 53). Without a saved row, favourites and shared lists are on and the other three are off (shared decision 54).
- `GET /api/v1/users/{id}/profile`: shown name, picture, cover and only the opened parts: favourites, shared lists (a flag, the lists stay with their own route), totals for the level and totals line, the days watched in the last 30 days, and the scores without notes.
- The cover address is the backdrop of the chosen favourite. When it is unset or no longer a favourite, the newest favourite with a backdrop is used. When the favourites switch is off, another person gets no cover, so no favourite leaks.
- The same 404 for unknown, removed, disabled and Kid targets and for a Kid viewer (shared decision 18). Every other signed-in person sees name and picture.
- Hidden parts apply to favourites and scores.
- The name is the display name. It is empty when the person has none. The sign-in name is never in the answer (shared decision 81).
- A day of delay (shared decision 81): totals, days, scores, favourites and the cover in this answer use only plays, scores and favourites that are at least 24 hours old, also when a person asks for their own id.
- Imported plays count in the totals. They are left out of the days, which show new activity (shared decision 56).

### Out of Scope
- A cover upload, a `user_covers` table, cover routes and a change to `httpguard.go`. Shared decision 53 drops them.
- Changing the avatar routes (shared decision 22).
- An overall private switch. The concept page has none. Feature 10 adds audiences later (shared decision 15), taking the five choices over once (shared decision 54).
- Hidden titles and `PartVisible`. Feature 10 adds them to this route in its own phases (shared decisions 16 and 81).
- Screens. Phases 008 and 009 own them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediafiles/routes_profile_view.go` | Create | The three handlers and `CoverOfSettings` |
| `app/backend/internal/mediafiles/routes_profile_view_test.go` | Create | Defaults, save, validation, parts and 404 tests |
| `app/backend/internal/mediafiles/routes.go` | Modify | Register the routes and hold the wired functions |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Wire totals, days and scores |
| `app/backend/internal/accounts/scopes_profile_view.go` | Create | Permissions and read scopes |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Core` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three routes to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Describe the routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated |
| `docs/dev/api-routes.md` | Modify | Regenerated |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/profile-settings` answers the defaults of shared decision 54 without a row, and the saved values after `PUT`. After the favourite of the cover is removed, `cover` is null and a save with that answer works. | `(go test ./app/backend/internal/mediafiles -run TestProfileSettingsRoutes)` passes. |
| REQ-002 | `PUT` needs all five booleans. A new cover that is not an own favourite with a TMDB id and a backdrop answers 400 and saves nothing. The stored cover sent back unchanged is accepted while it is still a favourite. | `(go test ./app/backend/internal/mediafiles -run TestProfileSettingsValidation)` passes, with a failing title lookup and the stored cover sent back. |
| REQ-003 | The profile route answers shown name and picture to any signed-in non-Kid, and each further part only when its switch is on. A closed part has no key in the answer. Scores carry no note. An empty display name gives an empty `name`, never the sign-in name. | `(go test ./app/backend/internal/mediafiles -run TestProfileViewParts)` passes. |
| REQ-004 | A Kid viewer, a Kid target, a removed or disabled person and an unknown id get the same 404. | `(go test ./app/backend/internal/mediafiles -run TestProfileViewNotFound)` passes. |
| REQ-005 | The cover follows the rules in scope, and is null for others when the favourites switch is off. | `(go test ./app/backend/internal/mediafiles -run TestProfileCover)` passes. |
| REQ-006 | The routes have permission `NeedSignedIn`, part `Core`, read scope for the two `GET`, and are closed to plugins. | `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run TestEveryRouteHasAPart)` passes. |
| REQ-007 | A play, score or favourite younger than 24 hours changes nothing in the profile answer. An imported play counts in the totals and adds no day. | `(go test ./app/backend/internal/mediafiles -run TestProfileViewDelay)` and `(go test ./app/backend/internal/mediaservers -run TestProfileTotals)` pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A second person sees exactly the parts that were switched on.
- **SC-002**: No answer to another person holds a note, a title of a closed part or a sign-in name.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phases 002, 003, 004, feature 1 and `012/ratings-table-store` | A part has no source | Build after them. |
| Risk | A closed part leaks | High | Build each key only behind its switch and test every switch off and on. |
| Risk | `mediafiles` cannot import `mediaservers` or `requests` | Build fails | Pass totals, days and scores as functions wired in `cmd/holyarrs/routes.go`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which days does `Viewing activity` show to others? Decision: the days with a play in the last 30 days, in the viewer's time zone, without imported plays and without the last 24 hours. The month page stays with feature 9.
- Which phase writes the same choice from Viewing activity (shared decisions 32 and 71)? Decision: `014/003-your-month-screen`, through `PUT /api/v1/my/profile-settings`. It depends on this phase.
<!-- /ANCHOR:questions -->

---
