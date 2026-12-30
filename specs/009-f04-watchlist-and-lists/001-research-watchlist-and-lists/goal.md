---
title: "Goal: Research: Watchlist and lists"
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
    packet_pointer: "009-f04-watchlist-and-lists/001-research-watchlist-and-lists"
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
# Goal: Research: Watchlist and lists

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Know what HolyArrs has, what is missing and which build phases give people a watchlist and their own lists.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase produces findings only. Nothing in HolyArrs changes. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [x] `test -s specs/009-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md` exits 0: the findings are written down.
- [x] `test "$(ls specs/009-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/iterations/iteration-*.md | wc -l | tr -d ' ')" = 5` exits 0: all five research rounds are on disk.
- [x] `python3 -c 'import json,sys; sys.exit(len(json.load(open("specs/009-f04-watchlist-and-lists/phases.json"))) != 10)'` exits 0: ten build phases are named.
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
| Research: Watchlist and lists | Done | research/research.md |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
