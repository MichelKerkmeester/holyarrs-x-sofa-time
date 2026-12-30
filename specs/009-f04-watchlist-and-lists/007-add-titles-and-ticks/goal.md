---
title: "Goal: Add titles and ticks"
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
    packet_pointer: "009-f04-watchlist-and-lists/007-add-titles-and-ticks"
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
# Goal: Add titles and ticks

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can search for a title on or off the server, add it to a list, and tick it as watched with Undo, which is the smallest useful version.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The tick is the shared `PlayTick` and the play calls of feature 1 (shared decisions 6.9 and 6.25). This feature has no play client of its own. |
| D2 | Adding sends one list item. It never adds a title, makes a request or starts a search. |
| D3 | A pressed tick asks first. Its Undo brings every play back with its date and import tag (shared decisions 7.42 and 7.74). |
| D4 | A show tick saves only aired episodes outside specials, without a date. When a later season fails, the saved ones are removed again. |
| D5 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'titleKey' app/frontend/src/lib/requests/personal-lists.test.ts && npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0: the key rule, the add body, the tick and its Undo pass.
- [ ] `(rg -q 'Add titles' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: add, tick, untick and Undo work in a browser.
- [ ] `(f=app/frontend/src/lib/requests/personal-lists.ts && rg -q 'markSeason' $f && ! rg -q '/my/plays|/my/unwatched|/titles/.*/watched' $f)` exits 0: plays are written only through feature 1.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass.
- [ ] `(rg -q '/lists/\[id\]/add' app/backend/internal/core/parts/table_screens.go && go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the add page has a part owner.
- [ ] `(test -d 'design-system/pages/lists/[id]/add' && node design-system/scripts/check.mjs && node app/frontend/scripts/page-words.mjs)` exits 0: the design system matches and no word is fixed in a page.
- [ ] `(rg -q '/lists/\[id\]/add' app/tests/whole-app/phone-audit.spec.ts && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the phone audit still passes with the new screen listed.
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
| Add titles and ticks | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
