---
title: "Goal: Shape, words and one driver check"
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
    packet_pointer: "002-holyarrs-design-system/007-shape-words-and-driver"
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
# Goal: Shape, words and one driver check

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder runs one command that checks document shape, links, banned words and every other design system rule.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The banned words are the list of `words_test.go`, matched by whole word and case. A test keeps both lists equal. |
| D2 | Limits: sentence 22 words, paragraph 2 to 40, bullet 2 to 35, table cell 25, 8 bullets, heading depth 3, no semicolon or em dash. |
| D3 | Front matter, code and generated blocks skip the shape and word checks. Links in generated blocks are still checked. |
| D4 | The driver runs one ordered step list, stops at the first failure and names that step. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_check_readme_shape.mjs)` exits 0: every limit, section list, dead link and the word list parity are tested
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` exits 0: section order, shape limits, links and banned words hold in every document
- [ ] `(test "$(node design-system/scripts/check.mjs | tail -n 1)" = "design check: ok")` exits 0: the driver passes
- [ ] `(node -e "const s=require('node:fs').readFileSync('design-system/scripts/check.mjs','utf8');let i=-1;for(const k of ['tokens-export','build-manifest','component-pages','capture-screenshots','component-links','check-pages','check-readme-shape']){i=s.indexOf(k,i+1);if(i<0)process.exit(1)}")` exits 0: the seven steps stand in order
- [ ] `rg -q 'check.mjs' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` exits 0: the code skill names the command
- [ ] `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0: the folder exists and no file of HolyArrs 1.4.26 under app/backend, app/frontend, docs, deploy changed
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
| Shape check and driver | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
