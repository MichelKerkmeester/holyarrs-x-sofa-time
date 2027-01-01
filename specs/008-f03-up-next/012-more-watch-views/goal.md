---
title: "Goal: More watch views"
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
    packet_pointer: "008-f03-up-next/012-more-watch-views"
    last_updated_at: "2027-01-01T15:30:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "views-2027-01-01"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: More watch views

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person picks how the Watch list looks from several views, and finds that view again after logging out and on another browser.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The views are List, Posters, Compact, Small posters and Pictures, with Shelves on a phone only (shared decision 172). |
| D2 | One View button beside the sort lists the views by name. The two groups show in every view (shared decision 172). |
| D3 | The choice stands on the account in `user_views`, never in the browser alone (shared decision 173). |
| D4 | No screen is built before the owner approved its drawing (shared decision 132). |
<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 2. COMPLETION CRITERIA

- [ ] `(go test ./app/backend/internal/accounts -run TestSavedViewsWatch -count=1 -v) | rg -q -e "^--- PASS: TestSavedViewsWatch"` exits 0: the server keeps the choice per person.
- [ ] `test -f app/tests/upnext/watch-views.spec.ts && (npm --prefix app/frontend run e2e -- --project=watch)` exits 0: every view works, and the choice is back after logging out.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page holds on a phone.
- [ ] `(node design-system/scripts/check.mjs)` exits 0: the design system shows the views.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 3. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Open, 2027-01-01 | The owner has not answered whether a phone keeps its own view and whether a setting for a fixed default view comes (shared decision 173). |
<!-- /ANCHOR:log -->
