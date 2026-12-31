---
title: "Goal: Research: Personal ratings"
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
    packet_pointer: "012-f07-personal-ratings/001-research-personal-ratings"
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
# Goal: Research: Personal ratings

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder knows what HolyArrs has, what Personal ratings is missing and which five build phases follow, with the main claims checked in the code.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase produced findings only. It changed no code. |
| D2 | The research read release 1.4.22. The build phases stand on 1.4.26 (shared decision 130), so a builder opens a cited line again before relying on it. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [x] `test -s specs/012-f07-personal-ratings/001-research-personal-ratings/research/research.md` exits 0: the research text exists.
- [x] `test "$(ls specs/012-f07-personal-ratings/001-research-personal-ratings/research/iterations/iteration-00[1-5].md | wc -l)" -eq 5` exits 0: all five research rounds are written.
- [x] `test "$(python3 -I -c 'import json,sys;print(len(json.load(open(sys.argv[1]))))' specs/012-f07-personal-ratings/phases.json)" = 5` exits 0: the phase list names five build phases.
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
| Research record | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->
