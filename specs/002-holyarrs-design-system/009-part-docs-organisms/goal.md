---
title: "Goal: Part docs: larger parts"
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
    packet_pointer: "002-holyarrs-design-system/009-part-docs-organisms"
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
# Goal: Part docs: larger parts

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can reuse any of the 27 organisms and 10 loading parts from its written page.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Each of the 10 loading parts has its own page, and each states the shared loading rule, so no second file is needed. |
| D2 | Only hand prose outside the generated markers changes. |
| D3 | The `confirm` page says it is a password prompt. It points to `ask.svelte.ts` for yes or no questions (shared decision 92) and to the toasts. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `test "$(find design-system/components/organisms design-system/components/skeletons -mindepth 2 -maxdepth 2 -name README.md | wc -l | tr -d ' ')" = "37" && test "$(rg -l '^## Keyboard and screen reader$' design-system/components/organisms design-system/components/skeletons | wc -l | tr -d ' ')" = "37" && ! rg -q 'Not written yet' design-system/components/organisms design-system/components/skeletons` exits 0: all 37 part pages are written and each has the keyboard and screen reader section
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` exits 0: section order, shape limits, links and banned words hold in every document
- [ ] `(node design-system/scripts/component-pages.mjs --check)` exits 0: the generated blocks still match the source after the hand edits
- [ ] `test "$(rg -l '\.sk|shimmer|reduced motion' design-system/components/skeletons | wc -l | tr -d ' ')" = "10" && rg -q 'aria-busy' design-system/components/skeletons/silhouette/README.md && rg -q 'role="status"' design-system/components/skeletons/orbit/README.md` exits 0: the loading rule and the spoken states are written
- [ ] `rg -q 'ask\.svelte\.ts' design-system/components/organisms/confirm/README.md && rg -q 'toasts' design-system/components/organisms/confirm/README.md` exits 0: the password prompt cannot be mistaken for a yes or no question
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
| Larger part pages | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
