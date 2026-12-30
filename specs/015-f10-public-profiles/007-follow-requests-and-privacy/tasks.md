---
title: "Tasks: Follow requests, blocks and reports"
description: "Ordered build tasks for the person follow migration, routes, service rules, person delete cleanup, profile and requests screens, tests, design-system pages and code skill updates."
trigger_phrases:
  - "follow requests tasks"
  - "phase 7 follow requests tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Follow requests, blocks and reports

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Paths are from the root of the repository, and every command runs there.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T042 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the person follow tables and request page are absent today (`app`). Verify: `rg -n "profile_follows|profile_blocks|profile_reports|profile-visibility/requests" app || echo "no person follow tables or request page"` prints `no person follow tables or request page`.
- [ ] T002 Confirm the profiles module, visibility routes and phase 006 helpers exist (`app/backend/internal/profiles`). Verify: `test -d app/backend/internal/profiles && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the fork migration with `profile_follows`, `profile_blocks`, `profile_reports` and the target index (`app/backend/internal/core/database/migrations/fork/<next>_f10_follows.sql`). Verify: `rg -c 'CREATE TABLE profile_' app/backend/internal/core/database/migrations/fork/*_f10_follows.sql` prints `3`.
- [ ] T004 Add the table owners for the three person tables (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -o '"(profile_follows|profile_blocks|profile_reports)"' app/backend/tools/structurecheck/allow.go | sort -u | wc -l | tr -d ' '` prints `3`.
- [ ] T005 Create the follow, block and report store queries (`app/backend/internal/profiles/store_follows.go`). Verify: `test -f app/backend/internal/profiles/store_follows.go && echo present` prints `present`.
- [ ] T006 Add follow state, the unexported follow-aware helper `audienceAllowsFollow` that calls phase 002's `AudienceAllows`, block and report rules, and keep the phase 004 `CanSeePart` signature with delegation to `audienceAllowsFollow` (`app/backend/internal/profiles/service.go`). Verify: `rg -q 'func .*CanSeePart' app/backend/internal/profiles/service.go && rg -q 'func audienceAllowsFollow' app/backend/internal/profiles/service.go && echo present` prints `present`.
- [ ] T007 Create the ten follow, request, follower, block and report handlers with Kid and feature-switch checks (`app/backend/internal/profiles/routes_follow.go`). Verify: `rg -c 'm.HandleFunc' app/backend/internal/profiles/routes_follow.go` prints `10`.
- [ ] T008 Register the follow routes in the profiles route function (`app/backend/internal/profiles/routes.go`). Verify: `rg -q 'followRoutes' app/backend/internal/profiles/routes.go && echo present` prints `present`.
- [ ] T009 Add `user_id`, `follow_state`, block 404 and follower audience gate to the profile read (`app/backend/internal/profiles/routes_public.go`). Verify: `rg -q 'follow_state' app/backend/internal/profiles/routes_public.go && echo present` prints `present`.
- [ ] T010 Add permissions, read scopes and plugin closed entries for the ten routes (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -q 'profile-visibility/requests' app/backend/internal/accounts/scopes_profiles.go && rg -q 'profile-visibility/requests' app/backend/internal/accounts/plugin_scopes.json && echo present` prints `present`.
- [ ] T011 Add Core part owners for the ten routes (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -q 'profile-visibility/requests' app/backend/internal/core/parts/table_fork.go && echo present` prints `present`.
- [ ] T012 Add explicit person delete statements for both columns of the three tables (`app/backend/internal/accounts/store_delete_person.go`). Verify: `rg -c 'profile_follows|profile_blocks|profile_reports' app/backend/internal/accounts/store_delete_person.go` prints `6`.
- [ ] T013 Add deletion coverage for the three person tables (`app/backend/internal/accounts/delete_person_test.go`). Verify: `rg -q 'profile_follows' app/backend/internal/accounts/delete_person_test.go && echo present` prints `present`.
- [ ] T014 Add route, audience, block, shared-list revocation, not-found, report, Kid and delete tests (`app/backend/internal/profiles/follow_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix|TestBlockRemovesSharedListAccess|TestSavedHandleWithOnlyMePartsLooksUnknown|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused|TestDeletePersonClearsProfiles')` prints `ok`.
- [ ] T015 Refresh route table, JSON key snapshot, OpenAPI file and API route doc (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- [ ] T016 Add follow, request, follower, block and report API calls and state (`app/frontend/src/lib/profiles/api.ts`, `app/frontend/src/lib/profiles/types.ts`, `app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `rg -q 'profile-visibility/requests' app/frontend/src/lib/profiles/api.ts && echo present` prints `present`.
- [ ] T017 Create the follow button component with ask, pending, following, remove and declined states (`app/frontend/src/lib/profiles/PersonFollowButton.svelte`). Verify: `test -f app/frontend/src/lib/profiles/PersonFollowButton.svelte && echo present` prints `present`.
- [ ] T018 Create the requests and followers component with approve, decline, remove, block and report actions (`app/frontend/src/lib/profiles/FollowRequests.svelte`). Verify: `test -f app/frontend/src/lib/profiles/FollowRequests.svelte && echo present` prints `present`.
- [ ] T019 Create the block and report menu with reason choices and no text field (`app/frontend/src/lib/profiles/BlockReportMenu.svelte`). Verify: `test -f app/frontend/src/lib/profiles/BlockReportMenu.svelte && echo present` prints `present`.
- [ ] T020 Export the new components and types from the profiles module (`app/frontend/src/lib/profiles/index.ts`). Verify: `rg -q 'PersonFollowButton' app/frontend/src/lib/profiles/index.ts && echo present` prints `present`.
- [ ] T021 Create the requests page route (`app/frontend/src/routes/settings/profile-visibility/requests/+page.svelte`). Verify: `test -f app/frontend/src/routes/settings/profile-visibility/requests/+page.svelte && echo present` prints `present`.
- [ ] T022 Add the follow button and block and report menu to the profile page (`app/frontend/src/routes/profiles/[handle]/+page.svelte`). Verify: `rg -q 'PersonFollowButton' 'app/frontend/src/routes/profiles/[handle]/+page.svelte' && echo present` prints `present`.
- [ ] T023 Add English follow, requests, block and report strings (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -q '"profiles\.follow' app/frontend/src/lib/core/i18n/messages/en/profiles.json && echo present` prints `present`.
- [ ] T024 Update the phone-audit route list and add the follow browser test (`app/tests/whole-app/phone-audit.spec.ts`, `app/tests/profiles/following.spec.ts`). Verify: `test -f app/tests/profiles/following.spec.ts && echo present` prints `present`.
- [ ] T025 Update the design-system requests and profile pages and pictures and update the code skill page recipe and references (`design-system/pages/settings/profile-visibility/requests/README.md`, `design-system/pages/settings/profile-visibility/requests/screenshots/`, `design-system/pages/settings/profile-visibility/README.md`, `design-system/pages/settings/profile-visibility/screenshots/`, `design-system/pages/profiles/[handle]/README.md`, `design-system/pages/profiles/[handle]/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`, `fork/sk-code--holyarrs/recipes/add-a-kid-check.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T031 Add `requests.RemoveSharesBetween(tx, userA, userB)` and call it from `BlockPerson` in the same transaction (`app/backend/internal/requests/share_blocks.go`, `app/backend/internal/profiles/service.go`). Verify: `(go test ./app/backend/internal/profiles -run TestBlockRemovesSharedListAccess)` prints `ok`.
- [ ] T035 Leave blocked people out of the list picker and refuse them in list sharing through the `Blocked` callback (`app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/requests/lists_blocked_test.go`, `app/backend/cmd/holyarrs/router.go`). Verify: `(go test ./app/backend/internal/requests -run TestBlockedPeopleLeftOutOfSharing)` prints `ok`.
- [ ] T032 Add the screen owner row for `/settings/profile-visibility/requests` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T033 End all follows inside the visibility delete, put the block check into the shared checks and the directory, and widen the title follows check for approved followers, with their tests (`app/backend/internal/profiles/service.go`, `routes_visibility.go`, `store_visibility.go`, `app/backend/internal/mediafiles/routes_profile_view_test.go`, `app/backend/internal/discover/calendar_privacy_test.go`). Verify: `(go test ./app/backend/internal/profiles ./app/backend/internal/mediafiles ./app/backend/internal/discover)` prints `ok` for the three packages.
- [ ] T034 Add the request subtitles, menu texts, follower counts and the "Followers" row (`app/frontend/src/lib/profiles/FollowRequests.svelte`, `BlockReportMenu.svelte`, `PublicProfile.svelte`, `app/frontend/src/routes/settings/profile-visibility/+page.svelte`). Verify: `(rg -c 'profiles.requests.followedBy|profiles.requests.inCommon' app/frontend/src/lib/profiles/FollowRequests.svelte)` prints a number of 1 or more.
- [ ] T036 Add the controls, texts, Blocked section, page states and `TestReportOnce` of "Every Control" and "Followers Page States and Layout" in `plan.md`, with the browser cases `block and unblock` and `decline and let ask again` (`app/frontend/src/lib/profiles/FollowRequests.svelte`, `PersonFollowButton.svelte`, `BlockReportMenu.svelte`, `app/backend/internal/profiles/follow_test.go`, `app/tests/profiles/following.spec.ts`). Verify: `(go test ./app/backend/internal/profiles -run TestReportOnce)` prints `ok`.
- [ ] T037 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T038 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T041 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profiles/\{handle\}/follow' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T044 CLI for the changed answer (shared decision 136): GET /api/v1/profiles/{handle} gains `user_id` and `follow_state`. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'follow_state' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T039 Count `titles_in_common` without the asker's hidden titles and plays younger than 24 hours, with `TestTitlesInCommonSkipsHiddenAndYoungPlays` (`app/backend/internal/profiles/follow_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestTitlesInCommonSkipsHiddenAndYoungPlays)` prints `ok`.
- [ ] T026 Verify the follow request, audience, block, shared-list revocation, not-found, report, Kid and delete tests (`app/backend/internal/profiles/follow_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused|TestDeletePersonClearsProfiles|TestBlock|TestBlockRemovesSharedListAccess|TestReport|TestFollowRequestNeedsPublicProfile|TestSavedHandleWithOnlyMePartsLooksUnknown|TestFollowRequestsNeverExposeSignInName')` prints `ok`.
- [ ] T027 Verify person delete, scopes, plugin closed, calendar privacy, route parts and OpenAPI (`app/backend/internal/accounts`, `app/backend/internal/discover`, `app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson' && go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` exits 0.
- [ ] T028 Verify migrations, table ownership and snapshots (`app/backend/internal/core/database`, `app/backend/tools/structurecheck`). Verify: `(go test ./app/backend/internal/core/database/... && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T029 Verify frontend checks, unit tests, build, profile browser test and phone audit (`app/frontend`, `app/tests`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T040 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T030 Verify design-system pages and citations (`design-system`, `fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T043 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The migration, routes, service rules, delete cleanup, screens, tests, design-system pages and code skill updates are complete and every Verify line passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Context decisions**: See `../../context/decisions/shared-decisions.md` and `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
