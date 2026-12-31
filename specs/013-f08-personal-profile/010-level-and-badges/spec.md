---
title: "Feature Specification: Phase 10: level-and-badges"
description: "A level with a name and a picture sign, a percent bar and 60 badges on /profile, worked out by the server from what the person watched, rated, saved and listed."
trigger_phrases:
  - "level and badges"
  - "profile level and badges"
  - "phase 10 level and badges"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: level-and-badges

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P2 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 10 of 13 |
| **Predecessor** | 009-see-it-as-others |
| **Successor** | 011-manage-into-profile |
| **Handoff Criteria** | `GET /api/v1/my/level` answers level, sign, percent and 60 badges. `/profile` shows the level card, `/profile/badges` shows the badges, and another person sees the level when Totals and level is open. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Personal profile specification.

**Scope Boundary**: Level rules, badge rules and one read route on the server, the level card, the badges page and the level for others. No table. Dates, messages, the off switch and keeping a level once reached are phase `../013-badge-moments/`.

**Dependencies**:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays`.
- `../002-profile-tables-cleanup/` for `mediafiles.FavouritesOf`.
- `../003-own-profile-first-cut/` for `TotalsOf`, its Kid rule and running times, and `ProfileView.svelte`.
- `../006-my-tv-shows/` for `ShowsOf`, which names the finished shows.
- `../007-profile-edit-view-api/` and `../009-see-it-as-others/` for the profile of another person.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `requests.RatingsForProfile`.
- `specs/009-f04-watchlist-and-lists/002-list-tables-store/` for the table `user_lists`.
- Shared decisions 81, 87, 103 and 115.

**Deliverables**:
- `GET /api/v1/my/level`, `ProfileLevelCard.svelte`, `ProfileBadges.svelte`, `/profile/badges` and the level on `/profile/{id}`.
- Screen owner, phone audit entry, design system page, code skill recipe and tests.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The profile has no level and no badges. Shared decision 115 asks for a level with a name and a picture sign, a bar with the percent and a count of badges out of 60, with a level that grows ever slower.

### Purpose
Show a person how far they have come and what is close, without ranking people, without streaks and without taking anything away.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n 'my/level|badge_awards|level_settings|LevelFor' app/backend app/frontend/src || echo 'no level, badge table or route'
no level, badge table or route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- A level from 1 to 50 from the threshold table in `plan.md`. Points are one per watched episode outside the specials and two per watched movie. Level 1 needs nothing, 100 episodes with 10 movies give level 5, 5,200 episodes with 540 movies give level 19.
- Ten level names, each with a picture sign from the existing icon set.
- 60 badges in ten families, listed in `plan.md`.
- `GET /api/v1/my/level`.
- The level card on `/profile`: sign, `Level {n} · {name}`, percent bar and `{earned} / 60`.
- `/profile/badges` with the back path `Profile > Level and badges`: the level card, `Almost there`, `Earned` and a closed section with all 60 badges by family.
- The level on the profile of another person, inside `Totals and level`.

### Out of Scope
- Dates on badges, messages, the switch to turn levels off and keeping a reached level. Phase `../013-badge-moments/`.
- Any ranking or comparison of people. Any streak. Points for rewatches, so that replaying does not raise a level.
- Sharing a badge as a picture. Nothing asks for it.
- Tables.

### Files to Change

Paths are under `app/` unless they say otherwise.

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `backend/internal/mediaservers/level_rules.go` | Create | Thresholds, level names, the 60 badges, `LevelFor`, `BadgesFor` |
| `backend/internal/mediaservers/level_rules_test.go` | Create | Curve, examples, families |
| `backend/internal/mediaservers/level_counts.go` | Create | `LevelCounts` from plays, shows, scores, lists and favourites |
| `backend/internal/mediaservers/routes_level.go` | Create | `GET /api/v1/my/level` |
| `backend/internal/mediaservers/routes_level_test.go` | Create | Counts, Kid, history off, failed source |
| `backend/internal/mediaservers/routes_profile_totals.go` | Modify | Move the Kid filter and running time of each play into `keptPlays`, used by `TotalsOf` and the level |
| `backend/internal/mediaservers/routes.go` | Modify | Register the route |
| `backend/internal/requests/level_extras.go` | Create | Times of the scores and of the own lists of one person |
| `backend/internal/mediafiles/routes_profile_view.go` | Modify | `level` beside `totals` |
| `backend/cmd/holyarrs/routes.go` | Modify | Wire `LevelExtras` and `ProfileLevel` |
| `backend/internal/accounts/scopes_level.go` | Create | Permission and read scope |
| `backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `backend/internal/core/parts/table_screens.go` | Modify | `"/profile/badges": Core` |
| `backend/internal/accounts/plugin_scopes.json` | Modify | Closed to plugins |
| `backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | Group `see` |
| `backend/cmd/holyarrs/openapi.json` | Modify | Route and the `level` field |
| `backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated |
| `../docs/dev/api-routes.md` | Modify | Regenerated |
| `frontend/src/lib/profile/profile-level.ts` | Create | Types, read, names, signs, order of Earned |
| `frontend/src/lib/profile/profile-level.test.ts` | Create | Vitest |
| `frontend/src/lib/profile/ProfileLevelCard.svelte` | Create | The card |
| `frontend/src/lib/profile/ProfileBadges.svelte` | Create | The page body |
| `frontend/src/routes/profile/badges/+page.svelte` | Create | Thin page |
| `frontend/src/lib/profile/ProfileView.svelte` | Modify | Card first in the card row |
| `frontend/src/lib/profile/ProfileOther.svelte` | Modify | Level line |
| `frontend/src/lib/profile/index.ts` | Modify | Export |
| `frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | `profile.level.*` |
| `tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/badges` |
| `tests/profile/profile.spec.ts` | Modify | Browser cases |
| `../design-system/pages/profile/README.md`, `screenshots/` | Modify | Level card |
| `../design-system/pages/profile/badges/README.md`, `screenshots/` | Create | Page doc and four pictures |
| `../design-system/pages/pages.json`, `../design-system/pictures.json` | Modify | Add the page |
| `sk-code--holyarrs/references/recipes/frontend/add-a-module.md` | Modify | Rules on the server, views in the app |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The level follows the threshold table of `plan.md`. No movie and no episode is level 1 with 0 percent. | `(go test ./app/backend/internal/mediaservers -run TestLevelFor)` passes every row of the examples table. |
| REQ-002 | There are exactly 60 badges in ten families with the ids, goals and counts of `plan.md`. | `(go test ./app/backend/internal/mediaservers -run TestBadgeTable)` counts 60, unique ids and rising goals. |
| REQ-003 | `Almost there` holds at most three unearned badges at 50 percent or more, closest first. With none that close, the block is headed `First up` and holds the three closest. | `(npm --prefix app/frontend run test)` passes `profile-level.test.ts`. |
| REQ-004 | `/profile` shows the card with sign, name, percent and `{earned} / 60` and opens `/profile/badges`, which shows the level, the near badges, Earned and all 60. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes the cases at both widths. |
| REQ-005 | A source that cannot be read sets `partial`. Its family is left out, `of 60` is hidden and nothing counts as zero. A failed read of the plays answers 500. | `(go test ./app/backend/internal/mediaservers -run TestLevelPartial)` and the profile e2e pass. |
| REQ-008 | The route takes no user id. It counts only what the person may see: a Kid limit and hidden parts apply as in the totals. | `(go test ./app/backend/internal/mediaservers -run TestLevelKid && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` passes. |
| REQ-009 | Another person gets `level` only with `totals`, worked out from plays older than 24 hours. It holds no badge and no points. | `(go test ./app/backend/internal/mediafiles -run TestProfileViewLevel)` passes. |
| REQ-011 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | The page works in light, dark, phone (two columns, back button), desktop and right to left, with a screen owner and a design system page. | `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-007 | The card shows skeleton, failed, partial and no badge states as `plan.md` says, and `Earned` starts with the highest badge of each family. | The unit test checks the order and the profile e2e checks each state. |
| REQ-010 | The sign is decoration. Level and percent are also words, and earned differs from open in words and not in colour alone. | The profile e2e passes `axe` in light and dark. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A new person with one movie sees level 2 and two badges or goals within reach. A person with 5,200 episodes and 540 movies sees level 19 and still has open badges in several families.
- **SC-002**: `npm --prefix app/frontend run build` prints `word check: clean`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | The readers of features 1, 7 and 4 | A family has no count | Build after them. A failed reader gives `partial`, never zero. |
| Risk | A level drops when watch history goes off or plays are cleared | A level is lost, against decision 115 | Phase 013 keeps what was reached. Do not release this phase to people without phase 013. |
| Risk | Reading every play for each view is slow for 50,000 episodes | Slow card | One `ProfilePlays` call per request. The card loads after the totals and never holds back the page. A test reads 50,000 plays and logs the time. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does Sofa Time grow its level? UNKNOWN. No public source says. The curve here is our own and meets the three points of decision 115.
- The concept page shows `Level 14, Marathoner` at 130 points a level. Decision 115 replaces the numbers. The name `Marathoner` is kept, for levels 12 to 14.
- Do rewatches raise the level? Decision: no. They have their own badges.
<!-- /ANCHOR:questions -->

---
