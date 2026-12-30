---
title: "Tasks: Phase 10: Hosted copy and outbox"
description: "Ordered tasks for the blocked home server side of hosted copy and outbox: tables, outbound client, preview and publish gates, retrying worker, local list reads, tests and skill references."
trigger_phrases:
  - "hosted copy and outbox tasks"
  - "profiles outbox tasks"
  - "public list backend tasks"
  - "phase 10 hosted copy and outbox tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: Hosted copy and outbox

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended. The whole phase is blocked until the owner decides who runs the online service, or drops it. Build only the home server side against the test stand-in and name no real host.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the fork migration runner and schema bookkeeping exist (`app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql`). Verify: `test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && echo ok` prints `ok`.
- [ ] T002 Confirm the visibility base and hidden title routes exist (`app/backend/internal/profiles/store_visibility.go`, `app/backend/internal/profiles/routes_visibility.go`). Verify: `test -f app/backend/internal/profiles/store_visibility.go && test -f app/backend/internal/profiles/routes_visibility.go && echo ok` prints `ok`.
- [ ] T003 Confirm outbound and secrets APIs exist (`app/backend/internal/core/outbound/outbound.go`, `app/backend/internal/core/outbound/offline.go`, `app/backend/internal/core/secrets/secrets.go`). Verify: `test -f app/backend/internal/core/outbound/outbound.go && test -f app/backend/internal/core/outbound/offline.go && test -f app/backend/internal/core/secrets/secrets.go && echo ok` prints `ok`.
- [ ] T004 Confirm the `requests.ListsOfPerson` reader added by phase 015/002 exists and the owner decision is still open (`app/backend/internal/requests/lists_of_person.go`). Verify: `rg -n 'func ListsOfPerson' app/backend/internal/requests/lists_of_person.go | wc -l | tr -d ' '` prints `1`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Add the fork migration with `public_copy` and `public_outbox`, including the nullable tombstone `user_id`, `handle`, checks and index (`app/backend/internal/core/database/migrations/fork/<next>_f10_copy.sql`). Verify: `rg -n 'CREATE TABLE (public_copy|public_outbox)' app/backend/internal/core/database/migrations/fork/*_f10_copy.sql | wc -l | tr -d ' '` prints `2`.
- [ ] T006 Add `public_copy` and `public_outbox` to `tableOwner` as `profiles` (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"(public_copy|public_outbox)": "profiles"' app/backend/tools/structurecheck/allow.go | wc -l | tr -d ' '` prints `2`.
- [ ] T007 Write the SQL store for copies, outbox rows, tombstone queue, lease, finish and local published list reads (`app/backend/internal/profiles/store_copy.go`). Verify: `rg -n 'func .*EnqueueOutbox|func .*LeaseOutbox|func .*PublishedListsOfHandle' app/backend/internal/profiles/store_copy.go | wc -l | tr -d ' '` prints `3`.
- [ ] T008 Write the outbound client with URL from `HOLYARRS_PROFILES_URL` only, local test flag, `op, err := outbound.Begin(ctx, target)` and then `op.Finish(outcome)`, offline refusal and token vault store (`app/backend/internal/profiles/hosted_client.go`). Verify: `rg -n 'HOLYARRS_PROFILES_URL' app/backend/internal/profiles/hosted_client.go | wc -l | tr -d ' '` prints a number above zero and `rg -n 'https?://' app/backend/internal/profiles/hosted_client.go | wc -l | tr -d ' '` prints `0`.
- [ ] T009 Write the preview answer using phase 006 `PreviewPayload`, `PreviewHash` and `CanPublish` for list and profile scope, delete queue, audience-narrowing cleanup, private and feature-off hooks, retrying outbox worker with 200-row batches, and the single `RemoveListState` definition in `store_copy.go` called from `publish.go` (`app/backend/internal/profiles/publish.go`, `app/backend/internal/profiles/store_copy.go`). Verify: `rg -n 'PreviewPayload|PreviewHash|CanPublish|EnqueuePublish|DrainOutbox|QueueCopyDelete|RemoveListState' app/backend/internal/profiles/publish.go app/backend/internal/profiles/store_copy.go | wc -l | tr -d ' '` prints a number of `5` or more and `rg -n 'func RemoveListState' app/backend/internal/profiles/store_copy.go | wc -l | tr -d ' '` prints `1`.
- [ ] T010 Add the five route handlers, hook the private switch route and the audience-narrowing cleanup in part and list writes (`app/backend/internal/profiles/routes_visibility.go`). Verify: `rg -n '/my/profile-visibility/preview|/my/profile-visibility/publish|/my/profile-visibility/public-copy|/profiles/\{handle\}/lists' app/backend/internal/profiles/routes_visibility.go | wc -l | tr -d ' '` prints `5` and `rg -q 'DeleteCopyWithDelete|AudienceClosed' app/backend/internal/profiles/routes_visibility.go && echo cleanup` prints `cleanup`.
- [ ] T011 Add route permissions, read scope entries, plugin closed entries and part owners (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n 'GET /api/v1/my/profile-visibility/preview|POST /api/v1/my/profile-visibility/publish|DELETE /api/v1/my/profile-visibility/public-copy|GET /api/v1/profiles/\{handle\}/lists' app/backend/internal/accounts/scopes_profiles.go app/backend/internal/accounts/plugin_scopes.json app/backend/internal/core/parts/table_fork.go | wc -l | tr -d ' '` prints `15`.
- [ ] T012 Wire the hosted client with the vault credential, start the outbox worker and set the profile delete drain hook (`app/backend/cmd/holyarrs/wiring.go`). Verify: `rg -n 'profiles|ProfilesDrain' app/backend/cmd/holyarrs/wiring.go | wc -l | tr -d ' '` prints a number above zero.
- [ ] T021 Extend `profiles.RemoveListState` of phase 002 to remove the saved copy and queue its delete (`app/backend/internal/profiles/store_copy.go`). Verify: `go test ./app/backend/internal/profiles -run TestDeletePersonClearsProfilesAndQueuesHostedDelete` exits 0.
- [ ] T013 Clear feature 10 rows for a deleted person and queue one handle tombstone with `user_id` NULL when a copy exists or any publish row is `queued`, `sending` or `failed` (`app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person.go`). Verify: `rg -n 'public_copy|public_outbox|public_profiles' app/backend/internal/accounts/store_delete_person.go | wc -l | tr -d ' '` prints a number above zero.
- [ ] T014 Extend the delete person test to check local rows are gone and the tombstone row is queued (`app/backend/internal/accounts/delete_person_test.go`). Verify: `go test ./app/backend/internal/accounts -run 'TestDeletePerson|TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` exits 0.
- [ ] T015 Write the stand-in tests for outbound only, preview requirement, preview matches publish, update silence, going private delete, audience narrowing delete, lists part audience, deleted list cleanup, reused list id, never sent fields, offline, busy retry, batches, open list reads, token storage, backoff, person delete, partial publish tombstone and the full test list (`app/backend/internal/profiles/publish_test.go`). Verify: `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNarrowingAudienceRemovesHostedCopy|TestListLeavesOnlyWhenListsPartIsEveryone|TestDeletedListCopyIsGone|TestReusedListIDStartsOnlyMe|TestNeverSentFields|TestUpdateDoesNotPublish|TestPublishStaysQueuedWhileOffline|TestDeleteRetriesAfterBusy|TestLargeLibraryPublishesInBatches|TestPersonDeleteAfterPartialPublishQueuesTombstone|TestDeletePersonClearsProfilesAndQueuesHostedDelete'` exits 0.
- [ ] T016 Regenerate the API contract, route snapshot, JSON key snapshot and route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run 'TestRouteTableUnchanged|TestMigrationsUnchanged' && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` exits 0.
- [ ] T017 Update the code skill for the changed outbound and route rules. There is no screen in this phase, so no design system page changes (`fork/sk-code--holyarrs/references/backend-outbound.md`, `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`, `fork/sk-code--holyarrs/recipes/add-an-outbound-call.md`). Verify: `rg -n 'HOLYARRS_PROFILES_URL' fork/sk-code--holyarrs/references/backend-outbound.md | wc -l | tr -d ' '` prints a number above zero.
- [ ] T022 Build first inside this blocked phase, without a service: the two local list reads from live lists, with `title_id` and `on_server` per item, the cover fields only from visible items (also in snapshots) and their tests (`app/backend/internal/profiles/routes_visibility.go`, `store_visibility.go`, `publish_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestLocalListReadsNeedNoService|TestListCoverOnlyFromVisibleItems')` prints `ok`.
- [ ] T023 Remove a saved copy and queue its delete when a title in it is hidden, in the transaction of the hide (`app/backend/internal/profiles/store_copy.go`, `app/backend/internal/profiles/routes_visibility.go`, `publish_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestHidingTitleRemovesHostedCopy)` prints `ok`.
- [ ] T024 Put `kind` in list answers and snapshots, leave the name and poster of items outside the Library empty for `resolveListDisplay` and leave out items added less than a day ago (`app/backend/internal/profiles/publish.go`, `routes_visibility.go`, `publish_test.go`).  Verify: `(go test ./app/backend/internal/profiles -run TestSnapshotListHasKindAndKeys)` prints `ok`.
- [ ] T025 Add `copies` with `outdated` to the preview answer (`app/backend/internal/profiles/publish.go`, `publish_test.go`). Verify: `go test ./app/backend/internal/profiles -run TestCopyOutdatedAfterRemoval` prints `ok`.
- [ ] T026 Add `sends` to the preview answer with `TestPreviewShowsUnfinishedSends` (`app/backend/internal/profiles/publish.go`, `store_copy.go`, `publish_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestPreviewShowsUnfinishedSends)` prints `ok`.
- [ ] T027 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T028 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T029 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profile-visibility/publish' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T018 Run the required profiles, requests, database, accounts and cmd Go tests and the structure check. Verify: `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNarrowingAudienceRemovesHostedCopy|TestListLeavesOnlyWhenListsPartIsEveryone|TestDeletedListCopyIsGone|TestReusedListIDStartsOnlyMe|TestNeverSentFields|TestUpdateDoesNotPublish|TestPublishStaysQueuedWhileOffline|TestDeleteRetriesAfterBusy|TestLargeLibraryPublishesInBatches|TestPersonDeleteAfterPartialPublishQueuesTombstone|TestDeletePersonClearsProfilesAndQueuesHostedDelete' && go test ./app/backend/internal/requests -run TestListDeleteHookClearsFeature10State && go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts/... && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T019 Run `go vet` and the code skill citation check. Verify: `(go vet ./...) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T020 Confirm no real host is named and the blocked status is recorded. Verify: `rg -n 'https?://' app/backend/internal/profiles/hosted_client.go app/backend/internal/profiles/publish.go app/backend/internal/profiles/store_copy.go | wc -l | tr -d ' '` prints `0`, and `rg -n 'BLOCKED' specs/015-f10-public-profiles/010-hosted-copy-and-outbox/spec.md | wc -l | tr -d ' '` prints a number above zero.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining unless the owner has dropped the phase
- [ ] Manual verification passed
- [ ] The home server side passes every stand-in test, no real host is named, the phase stays marked BLOCKED until the owner decides who runs the online service or drops it, and every Verify line passes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../009-recommend-title/spec.md`
- **Successor phase**: See `../011-public-lists-screen/spec.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
<!-- /ANCHOR:cross-refs -->

---
