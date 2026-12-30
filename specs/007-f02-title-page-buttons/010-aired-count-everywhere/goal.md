---
title: "Goal: Aired episodes everywhere"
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
    packet_pointer: "007-f02-title-page-buttons/010-aired-count-everywhere"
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
# Goal: Aired episodes everywhere

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Library views count aired episodes, show a show as finished only when nothing aired is missing, and explain the change once.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Counts come from the server's `aired` and `aired_in_library`. No Go file, route or table changes. |
| D2 | The finished check needs `seen >= aired` and `aired_in_library >= aired`. Else the ring shows with its words. Movies do not change (shared 126). |
| D3 | The note is closed per browser under the key `holyarrs.aired-count-note`, and still closes when storage fails. |
| D4 | No count is higher than its total, and a Kid gets no number for a title outside the limit. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `rg -q aired_in_library app/frontend/src/lib/mediafiles/library-state.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/library-state.test.ts src/lib/mediafiles/table.test.ts)` exits 0: cards and tables count aired episodes.
- [ ] `rg -q aired_in_library app/frontend/src/lib/mediafiles/watched.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0: a show with missing files is not finished.
- [ ] `(npm --prefix app/frontend run test -- src/lib/shows/labels.test.ts src/lib/discover/title-library-words.test.ts) && (npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts src/lib/shows/SeasonCard.test.ts)` exits 0: lines and season cards use the same count.
- [ ] `(npm --prefix app/frontend run test -- src/lib/mediafiles/AiredCountNote.test.ts)` exits 0: the note shows once.
- [ ] `(npm --prefix app/frontend run e2e -- --project=airedcount shows/aired-count.spec.ts)` exits 0: all views agree, for owner and Kid.
- [ ] `test "$(wc -l < app/frontend/src/routes/library/+page.svelte)" -le 800 && (npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1) && (node design-system/scripts/check.mjs)` exits 0: cap, types, lint, structure and design system pass.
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
| Phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| None | |
<!-- /ANCHOR:log -->
