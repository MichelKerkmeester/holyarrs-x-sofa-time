---
title: "Goal: Messages for profiles"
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
    packet_pointer: "015-f10-public-profiles/015-profile-messages"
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
# Goal: Messages for profiles

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The bell tells a person about a follow request, an accepted request and a recommended title, with a switch per kind, read state and removal when the reason is gone.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Only those three events make a message. A decline, block, unfollow, removal, report or automatic approval makes none (shared decision 112). |
| D2 | A message leaves when its reason is gone. A block removes all messages between the two people. |
| D3 | A switched-off kind stores nothing and hides old ones, and the sender sees no difference. |
| D4 | No answer holds a sign-in name, an email or free text. |
| D5 | The bell shows these messages also without the Requests part or the wishlist right. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestMessageFollowRequest$|^TestMessageAccepted$|^TestMessageRecommended$|^TestMessageNoneForOtherEvents$|^TestMessageKid$|^TestMessageOwnerSwitchOff$|^TestMessagePeopleSwitchedOff$|^TestMessageOwnRowsOnly$|^TestMessageKindOff$|^TestMessagePrivateAccount$|^TestMessageRemoved' -count=1 -v)" && for t in 'TestMessageFollowRequest ' 'TestMessageAccepted ' 'TestMessageRecommended ' 'TestMessageNoneForOtherEvents ' 'TestMessageKid ' 'TestMessageOwnerSwitchOff ' 'TestMessagePeopleSwitchedOff ' 'TestMessageOwnRowsOnly ' 'TestMessageKindOff ' 'TestMessagePrivateAccount ' 'TestMessageRemoved'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: messages come, go and stay private as ruled.
- [ ] `for s in profile_messages profile_message_settings; do rg -qw $s app/backend/internal/accounts/store_delete_person.go || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/accounts -run '^TestDeletePerson' -count=1 -v)" && for t in 'TestDeletePerson'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: deleting a person clears both message tables.
- [ ] `(cd app/frontend && npx vitest run bell-profile)` exits 0: the bell feed reads and drops messages.
- [ ] `for s in 'request reaches the bell and leaves when withdrawn' 'accepted and recommended reach the bell' 'switch a kind off'; do rg -qF -- "$s" app/tests/profiles/following.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/following.spec.ts)` exits 0: the messages reach the bell with two accounts.
- [ ] `for s in my/profile-messages; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1)` exits 0: the four routes are owned, grouped and closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and snapshots pass.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in my/profile-messages; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Messages for profiles | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
