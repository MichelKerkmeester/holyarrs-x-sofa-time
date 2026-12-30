---
title: "Goal: Sharing, order and covers"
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
    packet_pointer: "009-f04-watchlist-and-lists/008-sharing-order-covers"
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
# Goal: Sharing, order and covers

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can share a list with chosen adults, put its titles in order, pick a cover and keep the Covers view.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The people route gives active adults with id, shown name and picture, and Kids without an id. It never gives a sign-in name and refuses Kids (shared decision 6.21). |
| D2 | A picked person sees only Add titles in the list menu (shared decision 7.50). |
| D3 | The view is saved under the key `lists.view`. |
| D4 | The list menu has no Download entry yet. Phase 010 adds it. |
| D5 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestListSharing|TestListPeople|TestListItemOrder)$' -count=1 -v) && rg -q '^--- PASS: TestListSharing ' <<<"$out" && rg -q '^--- PASS: TestListPeople ' <<<"$out" && rg -q '^--- PASS: TestListItemOrder ' <<<"$out")` exits 0: sharing, the people route and saved order keep their rights and hidden rows.
- [ ] `set -o pipefail; (go test ./app/backend/internal/accounts -run 'TestMyViewsKeepsListsView' -count=1 -v | rg -q '^--- PASS: TestMyViewsKeepsListsView')` exits 0: the Covers choice is saved per person.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run 'TestEveryRouteHasAGroup' -count=1)` exits 0: the new route is documented, has a part and a key group, and is closed for plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the route table and the module borders hold.
- [ ] `(rg -q 'Edit order' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: sharing, order, Undo, covers and the saved view work in a browser.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && node design-system/scripts/check.mjs)` exits 0: types, lint and the design system pass.
- [ ] `rg -q 'my/lists/people' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new route.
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
| Sharing, order and covers | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
