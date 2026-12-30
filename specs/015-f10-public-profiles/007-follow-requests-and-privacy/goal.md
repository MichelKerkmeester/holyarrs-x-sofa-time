---
title: "Goal: Follow requests, blocks and reports"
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
    packet_pointer: "015-f10-public-profiles/007-follow-requests-and-privacy"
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
# Goal: Follow requests, blocks and reports

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person asks to follow someone on this server, who approves, declines, removes, blocks or reports, and parts for followers open only after approval.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A pending or declined person sees This server and Everyone parts only. A declined row cannot be cleared by the asker, who is not told. |
| D2 | A block removes follows and shared list rows in both directions in the same transaction, and both people are left out of list sharing (shared decision 55). |
| D3 | A report stores one of `impersonation`, `spam`, `harassment` or `other`, with no free text. A repeated open report adds no row. |
| D4 | Going private ends every follow in both directions in the same transaction. |
| D5 | `titles_in_common` of a request leaves out hidden titles and plays younger than 24 hours. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestPendingFollowerSeesOnlyEveryoneParts$|^TestAudienceMatrix$|^TestKidViewerIsRefused$|^TestFollowRequestNeedsPublicProfile$|^TestSavedHandleWithOnlyMePartsLooksUnknown$|^TestFollowRequestsNeverExposeSignInName$|^TestNoCommentsReactionsOrLikes$|^TestDeclinedRowStays$|^TestFollowWithoutApproval$|^TestReportOnce$|^TestTitlesInCommonSkipsHiddenAndYoungPlays$' -count=1 -v)" && for t in 'TestPendingFollowerSeesOnlyEveryoneParts ' 'TestAudienceMatrix ' 'TestKidViewerIsRefused ' 'TestFollowRequestNeedsPublicProfile ' 'TestSavedHandleWithOnlyMePartsLooksUnknown ' 'TestFollowRequestsNeverExposeSignInName ' 'TestNoCommentsReactionsOrLikes ' 'TestDeclinedRowStays ' 'TestFollowWithoutApproval ' 'TestReportOnce ' 'TestTitlesInCommonSkipsHiddenAndYoungPlays '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: followers see only what approval gives, and lookups give nothing away.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestBlockRemovesSharedListAccess$|^TestBlockPrivateFollower$|^TestBlockHidesDirectory$|^TestGoingPrivateEndsFollows$|^TestDeletePersonClearsProfiles$' -count=1 -v)" && for t in 'TestBlockRemovesSharedListAccess ' 'TestBlockPrivateFollower ' 'TestBlockHidesDirectory ' 'TestGoingPrivateEndsFollows ' 'TestDeletePersonClearsProfiles '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/requests -run '^TestBlockedPeopleLeftOutOfSharing$' -count=1 -v)" && for t in 'TestBlockedPeopleLeftOutOfSharing '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: a block, going private and deleting a person cut every tie.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/mediafiles -run '^TestProfileViewHonoursBlock$' -count=1 -v)" && for t in 'TestProfileViewHonoursBlock '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/discover -run '^TestCalendarHonoursBlock$|^TestCalendarShowsNameToApprovedFollower$' -count=1 -v)" && for t in 'TestCalendarHonoursBlock ' 'TestCalendarShowsNameToApprovedFollower '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the block also works on the old profile view and the Calendar.
- [ ] `for s in 'block and unblock' 'decline and let ask again'; do rg -qF -- "$s" app/tests/profiles/following.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/following.spec.ts)` exits 0: requests, blocks and undo work on screen.
- [ ] `for s in 'profiles/{handle}/follow' profiles/reports profile-visibility/blocks; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in /settings/profile-visibility/requests; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: the new routes and page have their owner and are closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and snapshots pass the structure check.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in 'profiles/{handle}/follow' profile-visibility/requests; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Follow requests, blocks and reports | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
