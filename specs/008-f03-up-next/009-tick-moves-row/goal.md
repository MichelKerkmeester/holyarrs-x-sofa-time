---
title: "Goal: Tick moves the row"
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
    packet_pointer: "008-f03-up-next/009-tick-moves-row"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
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
# Goal: Tick moves the row

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can tick the next episode on a row, desktop card or header, sees the show move on, and can undo it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The tick is the shared `PlayTick`, with no `episodes` prop and no second question or play client. |
| D2 | Each chosen episode is one `addPlay` with raw numbers and no user or title id. Undo removes every play the press made. |
| D3 | The next episode is never guessed. The page reads the answer again. A failed mark removes its plays and restores the old row. |
| D4 | A row moves to the top under Last watched only. The header show stays. |
| D5 | `ontick` answers `true` after all saves and `false` on failure (shared decisions 124 and 125). |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-tick.spec.ts)` exits 0: tick, move, Undo, rollback and focus work.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-tick.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts src/lib/mediafiles/watch-view.test.ts)` exits 0: counts, snapshot, restore and the `ontick` answers hold.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-tick.ts && ! rg -q '/my/plays' app/frontend/src/lib/mediafiles/watch-tick.ts` exits 0: no second play client exists.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-tick.ts && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test)` exits 0: types, structure rules and page words stay green.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-tick.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the tick holds on a phone.
- [ ] `rg -q 'Undo' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the tick and Undo.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->
