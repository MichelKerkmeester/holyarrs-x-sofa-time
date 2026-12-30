---
title: "Goal: Research: title page buttons"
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
    packet_pointer: "007-f02-title-page-buttons/001-research-title-page-buttons"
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
    completion_pct: 100
    open_questions: []
    answered_questions: []
---
# Goal: Research: title page buttons

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has checked findings on what the title page has, what is missing and which build phases follow.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The research changes no file in HolyArrs. |
| D2 | Its source reading is of release 1.4.22. A builder reads the cited lines again on 1.4.26 (shared 130). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [x] `test -s specs/007-f02-title-page-buttons/001-research-title-page-buttons/research/research.md` exits 0: the findings exist.
- [x] `rg -q '\.(go|ts|svelte):[0-9]+' specs/007-f02-title-page-buttons/001-research-title-page-buttons/research/research.md` exits 0: the findings cite files and lines.
- [x] `test "$(python3 -I -c 'import json,sys;print(len(json.load(open(sys.argv[1]))))' specs/007-f02-title-page-buttons/phases.json)" = "10"` exits 0: ten build phases are named.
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
