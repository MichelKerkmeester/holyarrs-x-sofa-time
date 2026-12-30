---
title: "Feature Specification: Follow requests, blocks and reports"
description: "People on one HolyArrs server cannot ask to follow another person, approve or decline requests, remove followers, block or report someone, and follower-only parts have no approval gate. This phase adds three person tables, ten signed-in routes, the request and block rules, and the screens that drive them, all on one server with no online service."
trigger_phrases:
  - "follow requests"
  - "follow requests blocks and reports"
  - "phase 7 follow requests"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Follow requests, blocks and reports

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
| **Phase** | 7 of 15 |
| **Predecessor** | 006-hide-title |
| **Successor** | 008-following-feed |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and a pending or declined follower sees `this_server` and `everyone` parts but never `followers` parts until the target approves, blocks revoke access including shared lists, and reports store a reason enum only. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Public profiles and following specification.

**Scope Boundary**: This phase runs between people on one server first and needs no hosted service. It adds person follow requests, approval, decline, follower removal, blocks and reports, plus the profile view gate for `followers` parts. It does not add the Following feed, title people rows, followed lists or recommendations.

**Dependencies**:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil.
- `specs/015-f10-public-profiles/002-visibility-settings-api` for the profiles module, visibility tables, audience values, feature switch and Kid rules.
- `specs/015-f10-public-profiles/004-same-server-profiles` for `routes_public.go`, the same-server profile answer and audience resolution.
- `specs/015-f10-public-profiles/006-hide-title` for hidden-title filtering and the shared privacy helpers in `service.go`.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables` for the `kind`, `tmdb_id` and `ref` title key used by hidden titles and profile parts.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` for skill and design-system updates.

**Deliverables**:
- Fork migration `<next>_f10_follows.sql` with `profile_follows`, `profile_blocks` and `profile_reports`.
- Ten routes in `routes_follow.go` with permission, scope, part owner and Kid rule, plus `follow_state` and block gating in `routes_public.go`.
- Explicit person-delete deletes in `accounts/store_delete_person.go` for all three tables in both directions.
- `PersonFollowButton.svelte`, `FollowRequests.svelte`, `BlockReportMenu.svelte` and the requests page.
- Tests, snapshots, API route doc, messages, phone audit, design-system page updates and code skill updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no person follow, block or report feature. The existing `follows` table follows Library titles only (`0053_follows.sql:4-10`), and `routes_follows.go:27-38` registers follows for titles, TMDB shows and movies, not people. A same-server profile therefore has no "Ask to follow" state, no approval step for follower-only parts and no way to remove, block or report someone.

### Purpose
Let a person on the same server ask to follow someone, let the other person approve, decline, remove, block or report, and open follower-only parts only after approval.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/profiles 2>&1
ls: app/backend/internal/profiles: No such file or directory
$ rg -n "profile_follows|profile_blocks|profile_reports|profile-visibility/requests" app || echo "no person follow tables or request page"
no person follow tables or request page
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the three person tables `profile_follows`, `profile_blocks` and `profile_reports` in `migrations/fork/<next>_f10_follows.sql` with no free-text message column.
- Add ten routes: follow and unfollow by handle, incoming requests, approve, decline, remove follower, list blocks, block, unblock and report.
- Make every follow start `pending`, let only an approved follower see `followers` parts, and make pending or declined people see `this_server` and `everyone` parts but never `followers` parts. `this_server` means every signed-in non-Kid person, also one whose request waits or was declined.
- Make a block remove follows and shared list rows in both directions and hide both profiles and shared lists from each other with the same 404 as an unknown handle.
- Add follow state and block checks to `GET /api/v1/profiles/{handle}`, and keep all `/api/v1/profiles*` routes at 404 for a Kid viewer.
- Add explicit deletes in `accounts/store_delete_person.go` for both person columns of all three tables, because `removePersonRow` soft-disables the user row (`store_delete_person.go:25-72`).
- Add the follow button on the profile page, the requests page with requests and followers lists, and the block and report menu.
- Update messages, snapshots, OpenAPI, API route doc, phone audit, browser test, design-system pages and photos, and the code skill.
- Keep these privacy rules word for word with a test for each: PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with `TestKidViewerIsRefused`, PR-06 "Private is the normal state, and it isn’t a lesser version." with `TestFollowRequestNeedsPublicProfile`, PR-09 "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." with `TestAudienceMatrix`, PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with `TestFollowRequestsNeverExposeSignInName`, PR-13 "Until someone approves you, you see only what they opened to everyone." with `TestPendingFollowerSeesOnlyEveryoneParts` and PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." with `TestNoCommentsReactionsOrLikes`.

### Out of Scope
- Cross-server follows, an online service or public hosted pages - this phase works on one server and needs no online service. The hosted phases `010-hosted-copy-and-outbox`, `011-public-lists-screen`, `012-profile-preview` and `013-public-profile-and-find` are blocked until the owner decides who runs such a service or drops them.
- Follower-only encryption for a future hosted copy - the decision is deferred. Until decided, `followers` parts stay home-only and must never be sent to a hosted service unencrypted.
- The Following feed, title people rows, followed lists and recommendations - those belong to `008-following-feed` and `009-recommend-title`.
- Comments, reactions, likes, free-text reports or a moderation inbox - reports store only a reason enum from a fixed list.
- Linking follows to Library titles or albums - the existing `follows`, `tmdb_follows` and `album_follows` tables stay for titles and artists.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_follows.sql` | Create | Tables `profile_follows`, `profile_blocks`, `profile_reports` and index |
| `app/backend/internal/profiles/routes_follow.go` | Create | Ten follow, request, follower, block and report handlers |
| `app/backend/internal/profiles/store_follows.go` | Create | SQL for the three tables |
| `app/backend/internal/profiles/service.go` | Modify | Follow state, audience access, block checks and report rules |
| `app/backend/internal/profiles/routes_public.go` | Modify | Add `follow_state` and user id, enforce block 404 and follower audience gate |
| `app/backend/internal/profiles/routes.go` | Modify | Register the follow routes |
| `app/backend/internal/profiles/follow_test.go` | Create | Route, audience, block, report and delete tests |
| `app/backend/tools/structurecheck/allow.go` | Modify | Set table owner `profiles` for the three new tables |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add route permissions and read scopes for the ten routes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the ten routes to the closed list |
| `app/backend/internal/requests/share_blocks.go` | Create | Exported `RemoveSharesBetween(tx, userA, userB)` deleting shared list rows between both people |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Leave blocked people out of the list picker and refuse them in list sharing |
| `app/backend/internal/requests/lists_blocked_test.go` | Create | `TestBlockedPeopleLeftOutOfSharing` |
| `app/backend/cmd/holyarrs/router.go` | Modify | Set the `Blocked` callback on `requests.ListHandlers` to `profiles.BlockedEitherWay` |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add Core part owners for the ten routes |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete rows in both directions from the three tables |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Cover deletion of follow, block and report rows |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated OpenAPI entries for the ten routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Route snapshot for the ten routes |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | JSON key snapshot for request and answer fields |
| `docs/dev/api-routes.md` | Modify | Generated route doc |
| `app/frontend/src/lib/profiles/PersonFollowButton.svelte` | Create | Ask to follow, pending, follow, remove and declined states |
| `app/frontend/src/lib/profiles/FollowRequests.svelte` | Create | Incoming requests and followers with approve, decline, remove, block and report actions |
| `app/frontend/src/lib/profiles/BlockReportMenu.svelte` | Create | Block, unblock and report with reason choices and no message field |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Modify | Follow state, requests and blocks state |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Follow, request, follower, block and report API calls |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Follow state, request, follower, block and report types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export new components and types |
| `app/frontend/src/routes/settings/profile-visibility/requests/+page.svelte` | Create | Requests and followers page |
| `app/frontend/src/routes/profiles/[handle]/+page.svelte` | Modify | Add follow button and block and report menu |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | English strings under `profiles.follow.*`, `profiles.requests.*`, `profiles.block.*` and `profiles.report.*` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add the requests route and keep the profile route covered |
| `app/tests/profiles/following.spec.ts` | Create | Browser test for requests, approve, decline, remove, block and report |
| `design-system/pages/settings/profile-visibility/requests/README.md` | Create | Page doc for the requests and followers page |
| `design-system/pages/settings/profile-visibility/requests/screenshots/` | Create | Desktop and phone pictures for the requests page |
| `design-system/pages/settings/profile-visibility/README.md` | Modify | Link the requests page and explain requests and privacy |
| `design-system/pages/settings/profile-visibility/screenshots/` | Modify | Update pictures with the requests entry |
| `design-system/pages/profiles/[handle]/README.md` | Modify | Document the follow button states and block and report menu |
| `design-system/pages/profiles/[handle]/screenshots/` | Modify | Update pictures with the follow button |
| `design-system/pages/pages.json` | Modify | Register the requests route |
| `design-system/pictures.json` | Modify | New picture hashes for changed pages |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Record the follow request, block and report recipe |
| `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md` | Modify | Record follow request Kid and delete rules |
| `fork/sk-code--holyarrs/recipes/add-a-kid-check.md` | Modify | Add the 403 Kid rule for person routes |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the follow request browser test command |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row for `/settings/profile-visibility/requests` as `Core` |
| `app/backend/internal/profiles/routes_visibility.go` | Modify | End all follows inside the visibility delete |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Block check in the directory and follower case in the title follows query |
| `app/backend/internal/mediafiles/routes_profile_view_test.go` | Modify | `TestProfileViewHonoursBlock` |
| `app/backend/internal/discover/calendar_privacy_test.go` | Modify | Block and approved follower cases |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | Modify | "Followers" row with the number of requests |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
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
| REQ-001 | The fork migration adds `profile_follows`, `profile_blocks` and `profile_reports` with their constraints and the target index, with no message or comment column. `allow.go` names `profiles` as table owner. | `(go test ./app/backend/internal/core/database/... && go test -tags structure ./app/backend/tools/structurecheck -run TestTableOwnership)` prints `ok`. |
| REQ-002 | A signed-in non-Kid person can ask to follow a public profile, unfollow or cancel, and the target can list requests, approve, decline and remove followers. A pending or declined person sees `this_server` and `everyone` parts and never `followers` parts, and an approved follower sees `followers` parts too. It keeps PR-09 "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." with `TestAudienceMatrix` and PR-13 "Until someone approves you, you see only what they opened to everyone." with `TestPendingFollowerSeesOnlyEveryoneParts`, which asserts `followers` stays hidden while `this_server` shows. | `(go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix')` prints `ok`. |
| REQ-003 | A block removes follow rows in both directions and removes shared list rows between the two people in both directions in the same transaction, so a blocked viewer gets 404 and sees no shared list while the blocker keeps the list. Both people's profile reads return 404. A report stores only a reason from `impersonation`, `spam`, `harassment` or `other`, with no free text. It keeps PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." with `TestNoCommentsReactionsOrLikes`. | `(go test ./app/backend/internal/profiles -run 'TestBlock|TestBlockRemovesSharedListAccess|TestReport|TestNoCommentsReactionsOrLikes')` prints `ok`. |
| REQ-004 | Every new route has its permission, scope, part owner, Kid rule and closed plugin entry. All `/api/v1/profiles*` routes return 404 for a Kid viewer, and person routes return 403 for a Kid caller. Every handle or person lookup returns the same 404 status and body for unknown, private (no part open to the caller), blocked, disabled, removed and Kid targets. It keeps PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with `TestKidViewerIsRefused`, PR-06 "Private is the normal state, and it isn’t a lesser version." with `TestFollowRequestNeedsPublicProfile`, PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with `TestFollowRequestsNeverExposeSignInName` and adds `TestSavedHandleWithOnlyMePartsLooksUnknown` for a saved handle with every part `only_me` at level `private`. | `(go test ./app/backend/internal/profiles -run 'TestKidViewerIsRefused|TestFollowRequestNeedsPublicProfile|TestSavedHandleWithOnlyMePartsLooksUnknown|TestFollowRequestsNeverExposeSignInName' && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok`. |
| REQ-005 | Person delete clears rows in both columns of all three tables. | `(go test ./app/backend/internal/accounts -run TestDeletePerson)` prints `ok` and the profiles test `TestDeletePersonClearsProfiles` passes. |
| REQ-006 | The profile page shows the follow button in its state, the requests page lists incoming requests and followers with approve, decline and remove actions, and the block and report menu offers a reason list and no text field. All work in light and dark, desktop and phone and right to left. | `(npm --prefix app/frontend run check)` exits 0 and `npm --prefix app/frontend run e2e -- --project=profiles` exits 0. |
| REQ-018 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Route snapshots, OpenAPI and API route doc match the ten routes, the design-system requests and profile page docs pass the design check, and the code skill updates pass validation and citation checks. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0, `node design-system/scripts/check.mjs` exits 0 and the skill citation checker and citation checker exit 0. |
| REQ-008 | Every new page has a screen owner row: `/settings/profile-visibility/requests` as `Core` in `core/parts/table_screens.go`. | `(go test ./app/backend/internal/core/parts)` prints `ok`. |
| REQ-009 | Going private ends every follow in both directions, in the same transaction as the visibility delete. | `(go test ./app/backend/internal/profiles -run TestGoingPrivateEndsFollows)` prints `ok`. |
| REQ-010 | A block works on every surface: the old profile view, Calendar, the directory and the handle route. A person with a follow row can be blocked and reported, also when private. | `(go test ./app/backend/internal/profiles -run 'TestBlockPrivateFollower|TestBlockHidesDirectory' && go test ./app/backend/internal/mediafiles -run TestProfileViewHonoursBlock && go test ./app/backend/internal/discover -run TestCalendarHonoursBlock)` prints `ok`. |
| REQ-011 | An approved follower sees the follower name on Calendar when `title_follows` is `followers`. A declined person cannot clear the declined row. With approval off a follow is approved at once. | `(go test ./app/backend/internal/discover -run TestCalendarShowsNameToApprovedFollower && go test ./app/backend/internal/profiles -run 'TestDeclinedRowStays|TestFollowWithoutApproval')` prints `ok`. |
| REQ-012 | The pages show every text of `s-reqs`, the button states of `s-pub` and `s-priv`, the follower counts and the three menu items with their second lines. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes `following.spec.ts`. |
| REQ-013 | A blocked pair stays apart in list sharing (shared decisions sections 6 item 16 and 7 item 55): `GET /api/v1/my/lists/people` leaves the other person out, and `PUT /api/v1/my/lists/{id}/sharing` refuses that person with the same answer as an unknown one. Both directions count. | `(go test ./app/backend/internal/requests -run TestBlockedPeopleLeftOutOfSharing)` prints `ok`. |
| REQ-014 | A block can be undone on screen: the Followers page lists blocked people with "Unblock". | The browser case `block and unblock` blocks a follower, finds them under Blocked and unblocks them. |
| REQ-015 | A mistaken decline can be taken back from its toast, and a declined asker is not told. | The browser case `decline and let ask again`, and `follow_state` `declined` draws a disabled "Requested". |
| REQ-016 | A repeated open report adds no row. | `(go test ./app/backend/internal/profiles -run TestReportOnce)` prints `ok`. |
| REQ-017 | `titles_in_common` of a follow request leaves out the asker's hidden titles and the asker's plays younger than 24 hours (shared decision 81). | `(go test ./app/backend/internal/profiles -run TestTitlesInCommonSkipsHiddenAndYoungPlays)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix|TestBlockRemovesSharedListAccess|TestSavedHandleWithOnlyMePartsLooksUnknown|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused|TestDeletePersonClearsProfiles')` prints `ok`.
- **SC-002**: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson')` prints `ok`.
- **SC-003**: `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` prints `ok`.
- **SC-004**: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- **SC-005**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- **SC-006**: `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build` exit 0 from a clone path without spaces.
- **SC-007**: `(npm --prefix app/frontend run e2e -- --project=profiles)` and `npm --prefix app/frontend run test:e2e:phone-audit` exit 0.
- **SC-008**: `node design-system/scripts/check.mjs` exits 0 and `check-citations.cjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `002-visibility-settings-api`, `004-same-server-profiles` and `006-hide-title` build the profiles module, tables and view helpers. | Missing profile code blocks this phase. | Start only after those children pass validation and reuse their exported helpers and route gate. |
| Dependency | Feature 1 fork migration series `specs/006-f01-watched-history/002-fork-migration-series` and the next free fork number. | Wrong migration placement breaks startup. | Put `<next>_f10_follows.sql` under `migrations/fork/` with the next free number. Do not edit `migrations/main` or `testdata/baseline-migrations.txt`. |
| Risk | `removePersonRow` soft-disables the user row so FK cascades never fire (`store_delete_person.go:25-72`). | Rows for a deleted person would stay. | Add explicit deletes for both person columns of all three tables and test delete cleanup. |
| Risk | Follower-only encryption is not designed yet. | A later hosted copy could expose follower parts. | Keep `followers` parts home-only in this phase and record that any hosted publish must fail closed until encryption is decided. |
| Risk | A block or report could be abused or leak the blocker. | Harassment or profile discovery after a block. | Return the same 404 for blocked and unknown profiles, delete follows both ways, store reports as a reason enum only and add tests. |
| Risk | `accounts/scopes.go` and `core/parts/table.go` are at the 800-line limit. | Structure check fails if lines are added there. | Add routes in `scopes_profiles.go` and `table_fork.go`, not in the capped files. |
| Risk | Wide edits to `routes_public.go`, `store_delete_person.go`, `allow.go`, profile page, messages and phone audit can conflict on a newer release. | Repin conflicts and stale snapshots. | Keep edits additive and small, regenerate snapshots, OpenAPI and API docs, and run `fork/repin.sh` checks. |
| Risk | `npm --prefix app/frontend run build` fails when the checkout path has a space. | Build and e2e checks fail for the wrong reason. | Build and test from a clone whose path has no spaces. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How are follower-only parts protected if a hosted service is added later? Decision: deferred. `followers` parts stay home-only and must not be sent to any hosted service unencrypted.
- Can a declined person ask to follow again? Decision: a declined row stays and a new follow request returns 409 until the target removes the declined row or the person is unblocked after a block.
- Who reads reports? Decision: reports are stored for the owner to review in the database for now. No admin route or screen is added in this phase, and that choice can be revisited later.
- Should a profile without a public handle accept follow requests? Decision: no, it returns 404 like an unknown handle, so private stays the normal state.
<!-- /ANCHOR:questions -->

---
