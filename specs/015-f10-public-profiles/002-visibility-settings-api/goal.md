---
title: "Goal: Visibility settings backend"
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
    packet_pointer: "015-f10-public-profiles/002-visibility-settings-api"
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
# Goal: Visibility settings backend

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every person starts private with a made-up handle and can set who sees each part and list, while the owner can switch the feature off and Kids are refused.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The takeover of the old switches never opens more: `watched` stays Only me, for every active adult, also one without a settings row (shared decisions 82 and 95). |
| D2 | Going private removes parts and list audiences, replaces the handle with a new made-up one, keeps hidden titles, and no old switch is taken over again. |
| D3 | A list audience is never wider than the `lists` part. Deleting a list removes its audience row in the same transaction, so a reused id starts at Only me. |
| D4 | `GET /api/v1/users/{id}/profile` asks `PartVisible` for every key, shows the own id as another adult sees it, and never gives the sign-in name. |
| D5 | This phase makes no outbound call. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestProfileDefaultsToPrivate$|^TestEveryPartStartsOnlyMe$|^TestAudienceMatrix$|^TestListAudienceNeverWiderThanListsPart$|^TestReusedListIDStartsOnlyMe$|^TestPrivateLevelHidesEveryPart$|^TestGoingPrivateIsNotUndone$|^TestTakeoverForPersonWhoNeverOpenedThePage$|^TestTakeoverKeepsWatchedClosed$|^TestKidCannotEnablePublicProfile$|^TestOwnerFeatureSwitchOff$|^TestHandleStepPublishesNothing$|^TestSuggestedHandleDoesNotContainRealName$|^TestReservedHandleRejected$' -count=1 -v)" && for t in 'TestProfileDefaultsToPrivate ' 'TestEveryPartStartsOnlyMe ' 'TestAudienceMatrix ' 'TestListAudienceNeverWiderThanListsPart ' 'TestReusedListIDStartsOnlyMe ' 'TestPrivateLevelHidesEveryPart ' 'TestGoingPrivateIsNotUndone ' 'TestTakeoverForPersonWhoNeverOpenedThePage ' 'TestTakeoverKeepsWatchedClosed ' 'TestKidCannotEnablePublicProfile ' 'TestOwnerFeatureSwitchOff ' 'TestHandleStepPublishesNothing ' 'TestSuggestedHandleDoesNotContainRealName ' 'TestReservedHandleRejected '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: private is the start, the takeover opens nothing new, and Kid and owner switch rules hold.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/mediafiles -run '^TestProfileViewUsesFeature10Parts$|^TestProfileViewOnlyMeAndPrivate$|^TestProfileViewOwnIDSeesAsOthers$|^TestProfileViewNeverShowsSignInName$' -count=1 -v)" && for t in 'TestProfileViewUsesFeature10Parts ' 'TestProfileViewOnlyMeAndPrivate ' 'TestProfileViewOwnIDSeesAsOthers ' 'TestProfileViewNeverShowsSignInName '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the old profile route shows only opened parts.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/accounts -run '^TestDeletePersonClearsProfiles$' -count=1 -v)" && for t in 'TestDeletePersonClearsProfiles '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done && (go test ./app/backend/internal/requests -run TestListsOfPerson -count=1 -v | rg "^--- PASS: TestListsOfPerson" >/dev/null)` exits 0: deleting a person clears the profile rows and the list reader works.
- [ ] `for s in profile-visibility; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1)` exits 0: the new routes have scope, part, key group and are closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: module layer, table ownership, route table and migrations pass the structure check.
- [ ] `test -d app/backend/internal/profiles && ! rg -q 'core/outbound|http\.Client' app/backend/internal/profiles` exits 0: the profiles package sends nothing out.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in my/profile-visibility; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Visibility settings backend | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
