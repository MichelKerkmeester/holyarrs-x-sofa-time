---
title: "Goal: Season tick and date sheets"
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
    packet_pointer: "006-f01-watched-history/008-mark-controls-and-sheets"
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
# Goal: Season tick and date sheets

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can mark a season, pick a date back to 1900, answer the question about earlier episodes and add a rewatch, with parts feature 2 reuses.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Closing the earlier-episode question writes nothing. It comes at a later episode tick, never at a season tick (shared decision 36). |
| D2 | Watched again only adds a play. Unticking a watched season asks first, and one Undo brings back every play (shared decision 42). |
| D3 | A picked day is stored as the earlier of 12:00 local time and now. The month picker stands inside `DateSheet` (shared decision 109). |
| D4 | A season is sent in batches of at most 200. A failure part way keeps what was saved, says so and offers Undo. |
| D5 | No backend route or table changes. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts src/lib/mediafiles/month-picker.test.ts)` exits 0: batches, dates, earlier episodes, rewatch, Undo and picker limits hold.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: marking sheets work by keyboard and on a phone.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && node app/frontend/scripts/page-words.mjs)` exits 0: types, lint and visible-word checks pass.
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill match HolyArrs.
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
| Season tick and date sheets | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
