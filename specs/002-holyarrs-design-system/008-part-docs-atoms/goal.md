---
title: "Goal: Part docs: atoms and molecules"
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
    packet_pointer: "002-holyarrs-design-system/008-part-docs-atoms"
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
# Goal: Part docs: atoms and molecules

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can reuse any of the 26 atoms and 28 molecules from its written page, without reading its source first.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Only hand prose outside the generated markers changes. |
| D2 | Variants and Sizes stand only when the source has them. A part that is not interactive still has a States section that says so. |
| D3 | Every fact and word comes from the part source and the English message file. |
| D4 | Pages of one family name each other. `empty-state` and `load-error` say which case is theirs. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `test "$(find design-system/components/atoms design-system/components/molecules -mindepth 2 -maxdepth 2 -name README.md | wc -l | tr -d ' ')" = "54" && test "$(rg -l '^## Keyboard and screen reader$' design-system/components/atoms design-system/components/molecules | wc -l | tr -d ' ')" = "54" && ! rg -q 'Not written yet' design-system/components/atoms design-system/components/molecules` exits 0: all 54 part pages are written and each has the keyboard and screen reader section
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` exits 0: section order, shape limits, links and banned words hold in every document
- [ ] `(node design-system/scripts/component-pages.mjs --check)` exits 0: the generated blocks still match the source after the hand edits
- [ ] `rg -q 'load-error' design-system/components/molecules/empty-state/README.md && rg -q 'empty-state' design-system/components/molecules/load-error/README.md && rg -q 'flip' design-system/components/atoms/icon/README.md` exits 0: the family links and the right-to-left flip rule are written
- [ ] `(node design-system/scripts/check.mjs)` exits 0: the whole design check passes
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
| Small part pages | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
