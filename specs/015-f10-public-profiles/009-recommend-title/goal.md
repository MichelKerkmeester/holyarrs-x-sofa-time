---
title: "Goal: Recommendations and final checks"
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
    packet_pointer: "015-f10-public-profiles/009-recommend-title"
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
# Goal: Recommendations and final checks

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person recommends a movie or show to people on this server who follow them and whom they follow, without a message, and reads what others recommended on the Following page.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The table holds no message, comment, reaction or like column, and a body with an extra field answers 400. |
| D2 | Only mutual approved follows can receive (shared decision 59). One invalid recipient means no row at all. |
| D3 | A Kid sender gets 403. A Kid, blocked, private, removed or unknown recipient gets the same 404 status and body. |
| D4 | The status line beside a person counts only what they opened and what is at least a day old. |
| D5 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestRecommendIsIdempotent$|^TestRecommendRefusesKidRecipient$|^TestRecommendRefusesBlockedBothWays$|^TestRecommendRefusesUnknownAndSelf$|^TestRecommendRefusesMessageField$|^TestRecommendListOwnRowsOnly$|^TestRecommendListHidesBlockedSender$|^TestRecommendStoresOnlyTitleFields$|^TestRecommendPeopleAreMutual$|^TestRecommendNeedsMutualFollow$|^TestRecommendStatusDelayedADay$|^TestNoCommentsReactionsOrLikes$|^TestKidViewerIsRefused$' -count=1 -v)" && for t in 'TestRecommendIsIdempotent ' 'TestRecommendRefusesKidRecipient ' 'TestRecommendRefusesBlockedBothWays ' 'TestRecommendRefusesUnknownAndSelf ' 'TestRecommendRefusesMessageField ' 'TestRecommendListOwnRowsOnly ' 'TestRecommendListHidesBlockedSender ' 'TestRecommendStoresOnlyTitleFields ' 'TestRecommendPeopleAreMutual ' 'TestRecommendNeedsMutualFollow ' 'TestRecommendStatusDelayedADay ' 'TestNoCommentsReactionsOrLikes ' 'TestKidViewerIsRefused '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: only mutual follows can send and receive, without a message.
- [ ] `for s in profile_recommendations; do rg -qw $s app/backend/internal/accounts/store_delete_person.go || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/accounts -run '^TestDeletePerson' -count=1 -v)" && for t in 'TestDeletePerson'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: deleting a person removes recommendations on both sides.
- [ ] `for s in 'recommend sheet states' 'two senders one row'; do rg -qF -- "$s" app/tests/profiles/recommend.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/recommend.spec.ts)` exits 0: the sheet and the received rows work.
- [ ] `for s in profiles/recommend my/recommendations my/recommend-people; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1)` exits 0: the three routes are owned and closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and the old migrations are untouched.
- [ ] `(go vet ./... && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: the sweep of vet, types, lint and unit tests passes.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in profiles/recommend my/recommendations; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Recommendations and final checks | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
