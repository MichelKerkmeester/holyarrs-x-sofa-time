---
title: "Tasks: Phase 15: Messages for profiles"
description: "Ordered tasks for the bell messages of follow requests, accepted requests and recommendations, each with a file path and a Verify command."
trigger_phrases:
  - "profile messages tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 15: Messages for profiles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T023 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the follow and recommendation stores exist (`app/backend/internal/profiles/store_follows.go`, `app/backend/internal/profiles/store_recommend.go`). Verify: `test -f app/backend/internal/profiles/store_follows.go && test -f app/backend/internal/profiles/store_recommend.go && echo present` prints `present`.
- [ ] T002 Confirm no profile message code exists (`app`). Verify: `rg -n 'profile_messages|profile-messages' app || echo none` prints `none`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add both tables and the index as in `plan.md` (`app/backend/internal/core/database/migrations/fork/<next>_f10_messages.sql`). Verify: `rg -c 'CREATE TABLE profile_message' app/backend/internal/core/database/migrations/fork/*_f10_messages.sql` prints `2`.
- [ ] T004 Set the table owner of both tables (`app/backend/tools/structurecheck/allow.go`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestTableOwnership)` prints `ok`.
- [ ] T005 Write the SQL, `addMessage`, `dropMessages` and the read filter (`app/backend/internal/profiles/store_messages.go`). Verify: `rg -q 'func addMessage' 'app/backend/internal/profiles/store_messages.go' && echo present` prints `present`.
- [ ] T006 Write the four handlers and register them (`app/backend/internal/profiles/routes_messages.go`, `app/backend/internal/profiles/routes.go`). Verify: `rg -c 'HandleFunc' app/backend/internal/profiles/routes_messages.go` prints `4`.
- [ ] T007 Call the helpers for follow, unfollow, approve, decline, remove follower and block, as the table in `plan.md` says (`app/backend/internal/profiles/routes_follow.go`, `app/backend/internal/profiles/service.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestMessageFollowRequest|TestMessageAccepted|TestMessageNoneForOtherEvents|TestMessageRemoved')` prints `ok`. Run after T010.
- [ ] T008 Call `addMessage` for each inserted recommendation and `dropMessages` when going private (`app/backend/internal/profiles/store_recommend.go`, `app/backend/internal/profiles/routes_visibility.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestMessageRecommended|TestMessageRemovedOnPrivate')` prints `ok`. Run after T010.
- [ ] T009 Delete the rows of a removed person and cover it (`app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`). Verify: `(go test ./app/backend/internal/accounts -run 'TestDeletePerson')` prints `ok`.
- [ ] T010 Write every test named in `plan.md` (`app/backend/internal/profiles/messages_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestMessage')` prints `ok`.
- [ ] T011 Add permissions, scopes, part owner, closed plugin entries and AI key groups (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAGroup')` prints `ok`.
- [ ] T012 Regenerate the snapshots and API files and write summaries and answers (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- [ ] T013 Add the types and the four calls and export them (`app/frontend/src/lib/profiles/messages.ts`, `app/frontend/src/lib/profiles/index.ts`). Verify: `rg -q 'my/profile-messages' 'app/frontend/src/lib/profiles/messages.ts' && echo present` prints `present`.
- [ ] T014 Write the bell feed and its tests, start it from the existing feeds and stub it in their test (`app/frontend/src/routes/(frame)/bell-profile.svelte.ts`, `bell-profile.test.ts`, `bell-feeds.svelte.ts`, `bell-feeds.test.ts`). Verify: `(npm --prefix app/frontend run test -- bell-)` passes.
- [ ] T015 Build the three switches with their states, show the card on the settings page and add the words (`app/frontend/src/lib/profiles/MessageSwitches.svelte`, `app/frontend/src/routes/settings/profile-visibility/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run build)` exits 0.
- [ ] T016 Add the browser cases `request reaches the bell and leaves when withdrawn`, `accepted and recommended reach the bell` and `switch a kind off` (`app/tests/profiles/following.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T017 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/profile-messages' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T018 Give new server messages their keys (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T019 Record who never gets a message (`fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T020 Update the page doc, then run the design system `Refresh step` of `002/maintenance-release-gate` once (`design-system/pages/settings/profile-visibility/README.md`, `screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Run the full backend checks. Verify: `(go vet ./... && make test)` exits 0.
- [ ] T022 Run the frontend checks and the phone audit. Verify: `(npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T024 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] A withdrawn request leaves no row in the other person's bell, checked with two accounts
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
