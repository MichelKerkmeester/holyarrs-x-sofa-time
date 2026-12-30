---
title: "Goal: Icons, guides and front pages"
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
    packet_pointer: "002-holyarrs-design-system/010-icons-guides-front-pages"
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
# Goal: Icons, guides and front pages

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A designer can learn the visual system from the front pages and guides, and the icon list is checked against the code.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `check-icons.mjs` is read only. A missing or extra row fails with file and line. |
| D2 | `Icon.svelte` is not changed. The list holds its 93 names and names the four that flip right to left. |
| D3 | Phase 013, not this phase, adds the icon check to the driver. |
| D4 | The front pages use token names and link the export. They keep no second copy of token values. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_check_icons.mjs)` exits 0: literal forms, row faults and read-only use are tested
- [ ] `(test "$(node design-system/scripts/check-icons.mjs)" = "icons 93 ok")` exits 0: the list and the code agree
- [ ] `test "$(rg -c '^## (Tokens|Pick a token|Colour ledger|Type scale|Shape and space|Motion|Layout|Theme rules|Related)$' design-system/DESIGN.md)" = "9" && test "$(rg -c '^## (Change a thing|Commands|Limits)$' design-system/START.md)" = "3"` exits 0: both front pages have their headings
- [ ] `rg -q 'ask\.svelte\.ts' design-system/START.md && rg -q 'toasts\.svelte\.ts' design-system/START.md && rg -q 'load-error' design-system/START.md` exits 0: the start page leads to questions, Undo and failed loads
- [ ] `test -s design-system/guides/visual-language.md && test -s design-system/guides/controls.md && test -s design-system/guides/sizes-and-zoom.md && rg -q 'check-icons.mjs' design-system/scripts/README.md` exits 0: the three guides exist and the icon check is listed
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` exits 0: section order, shape limits, links and banned words hold in every document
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
| Icons, guides and front pages | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
