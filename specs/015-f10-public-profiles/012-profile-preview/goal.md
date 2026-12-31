---
title: "Goal: Preview before publishing"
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
    packet_pointer: "015-f10-public-profiles/012-profile-preview"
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
# Goal: Preview before publishing

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees exactly what would leave the server before anything is published, and sees when the public copy is older than their own data.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Blocked: no task of this phase starts until the owner has chosen the online service from `015-f10-public-profiles/context/online-service.md` (shared decision 105). |
| D2 | Only parts set to Everyone are sent. Followers parts stay home and are listed as such, because there is no follower encryption. |
| D3 | Nothing is sent without a press on a preview with the current hash. An older copy only offers "Publish again". |
| D4 | Imported plays appear only in totals. Watched entries carry a date only, at least a day old. |
| D5 | This phase adds no migration and no table. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestPreviewRequiredBeforePublish$|^TestNeverSentFields$|^TestAudienceMatrix$|^TestPublicTimestampIsDayAndOneDayDelayed$|^TestImportedHistoryIsNeverNewPublicItem$|^TestUpdateDoesNotPublish$|^TestHandleStepPublishesNothing$|^TestEveryPartStartsOnlyMe$' -count=1 -v)" && for t in 'TestPreviewRequiredBeforePublish ' 'TestNeverSentFields ' 'TestAudienceMatrix ' 'TestPublicTimestampIsDayAndOneDayDelayed ' 'TestImportedHistoryIsNeverNewPublicItem ' 'TestUpdateDoesNotPublish ' 'TestHandleStepPublishesNothing ' 'TestEveryPartStartsOnlyMe '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the payload holds only opened parts and publish needs the preview.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestWatchHistoryOffKeepsAudienceAndClearsPreview$|^TestNarrowingAudienceRemovesHostedCopy$|^TestGoingPrivateDeletesHostedCopy$|^TestRemovedTitleMarkedOffServerAndRefreshQueued$|^TestKidViewerIsRefused$' -count=1 -v)" && for t in 'TestWatchHistoryOffKeepsAudienceAndClearsPreview ' 'TestNarrowingAudienceRemovesHostedCopy ' 'TestGoingPrivateDeletesHostedCopy ' 'TestRemovedTitleMarkedOffServerAndRefreshQueued ' 'TestKidViewerIsRefused '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: turning things off takes them back.
- [ ] `for s in 'preview page shows leaves stays hidden and never sent' 'stale preview shows a plain message' 'publish sends the preview hash' 'hide title makes the preview stale' 'older copy offers publish again' 'publish stays sending' 'publish failed shows retry' 'preview has no comments reactions or likes'; do rg -qF -- "$s" app/tests/profiles/public-profile.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-profile.spec.ts)` exits 0: the page says truthfully what is sent and what has arrived.
- [ ] `for s in 'preview matches the picture'; do rg -qF -- "$s" app/tests/profiles/public-list.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-list.spec.ts)` exits 0: the preview page matches its picture.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: no old migration changed and snapshots match.
- [ ] `for s in /settings/profile-visibility/preview; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the page fits a phone and the design system pages are current.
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
| Preview before publishing | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
