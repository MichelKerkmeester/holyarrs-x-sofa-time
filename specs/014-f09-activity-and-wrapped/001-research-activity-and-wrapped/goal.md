---
title: "Goal: Research: activity and Wrapped"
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
    packet_pointer: "014-f09-activity-and-wrapped/001-research-activity-and-wrapped"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "None, the research is complete"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 100
    open_questions: []
    answered_questions: []
---
# Goal: Research: activity and Wrapped

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Settle what HolyArrs has for viewing activity and Wrapped, what is missing and which phases build it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Research only. No file of HolyArrs changes. |
| D2 | `phases.json` of the topic holds the ordered build phases. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [x] `test -s specs/014-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md` exits 0: research findings are written.
- [x] `test "$(ls specs/014-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/iterations/iteration-00?.md | wc -l)" -eq 5` exits 0: all five research rounds ran.
- [x] `python3 -c "import json,sys; sys.exit(len(json.load(open('specs/014-f09-activity-and-wrapped/phases.json')))!=6)"` exits 0: six build phases are listed.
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
| Research: activity and Wrapped | Done | research/research.md |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
