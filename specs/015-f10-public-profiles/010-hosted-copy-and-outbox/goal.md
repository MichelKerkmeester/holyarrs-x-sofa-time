---
title: "Goal: Hosted copy and public lists backend"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "015-f10-public-profiles/010-hosted-copy-and-outbox"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Hosted copy and public lists backend

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A previewed and opened list can be sent to an online service over outbound calls and deleted there again, proven against a stand-in.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Blocked: no task of this phase starts until the owner has chosen the online service from `015-f10-public-profiles/context/online-service.md` (shared decision 105). |
| D2 | The address comes only from `HOLYARRS_PROFILES_URL`. No host name or default stands in code or docs, and tests use a stand-in. |
| D3 | Only publish sends something new, and it needs the current preview hash. An update never queues a publish (shared decision 84). |
| D4 | Only lists whose `lists` part and own audience are Everyone are sent, without hidden titles or any private field. |
| D5 | Going private, switching off, narrowing, hiding and deleting a person queue the hosted delete in the same transaction. The person tombstone holds no user id. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestPreviewPublishesNothing$|^TestPreviewMatchesPublishPayload$|^TestPreviewRequiredBeforePublish$|^TestUpdateDoesNotPublish$|^TestNeverSentFields$|^TestListLeavesOnlyWhenListsPartIsEveryone$|^TestPublishUsesOutboundOnly$|^TestPublishStaysQueuedWhileOffline$|^TestDeleteRetriesAfterBusy$|^TestLargeLibraryPublishesInBatches$|^TestOutboxBackoffAndTerminalFailure$|^TestPublishRegistrationStoresTokenEncrypted$|^TestCopyOutdatedAfterRemoval$|^TestPreviewShowsUnfinishedSends$' -count=1 -v)" && for t in 'TestPreviewPublishesNothing ' 'TestPreviewMatchesPublishPayload ' 'TestPreviewRequiredBeforePublish ' 'TestUpdateDoesNotPublish ' 'TestNeverSentFields ' 'TestListLeavesOnlyWhenListsPartIsEveryone ' 'TestPublishUsesOutboundOnly ' 'TestPublishStaysQueuedWhileOffline ' 'TestDeleteRetriesAfterBusy ' 'TestLargeLibraryPublishesInBatches ' 'TestOutboxBackoffAndTerminalFailure ' 'TestPublishRegistrationStoresTokenEncrypted ' 'TestCopyOutdatedAfterRemoval ' 'TestPreviewShowsUnfinishedSends '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: nothing leaves without a preview and a press, and sending survives faults.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestGoingPrivateDeletesHostedCopy$|^TestNarrowingAudienceRemovesHostedCopy$|^TestDeletedListCopyIsGone$|^TestHidingTitleRemovesHostedCopy$|^TestPersonDeleteAfterPartialPublishQueuesTombstone$|^TestDeletePersonClearsProfilesAndQueuesHostedDelete$' -count=1 -v)" && for t in 'TestGoingPrivateDeletesHostedCopy ' 'TestNarrowingAudienceRemovesHostedCopy ' 'TestDeletedListCopyIsGone ' 'TestHidingTitleRemovesHostedCopy ' 'TestPersonDeleteAfterPartialPublishQueuesTombstone ' 'TestDeletePersonClearsProfilesAndQueuesHostedDelete '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: taking something away also takes it from the service.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestLocalListReadsNeedNoService$|^TestListCoverOnlyFromVisibleItems$|^TestPublicListReadShowsOpenedOnly$|^TestSnapshotListHasKindAndKeys$' -count=1 -v)" && for t in 'TestLocalListReadsNeedNoService ' 'TestListCoverOnlyFromVisibleItems ' 'TestPublicListReadShowsOpenedOnly ' 'TestSnapshotListHasKindAndKeys '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: list reads on this server show only opened items.
- [ ] `test -f app/backend/internal/profiles/hosted_client.go && test -f app/backend/internal/profiles/publish.go && rg -q HOLYARRS_PROFILES_URL app/backend/internal/profiles/hosted_client.go && ! rg -q 'https?://' app/backend/internal/profiles/hosted_client.go app/backend/internal/profiles/publish.go` exits 0: no service address is built in.
- [ ] `for s in profile-visibility/preview profile-visibility/publish profile-visibility/public-copy; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1)` exits 0: the routes are owned and closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and migrations pass.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in profile-visibility/publish profile-visibility/public-copy; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Hosted copy and public lists backend | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
