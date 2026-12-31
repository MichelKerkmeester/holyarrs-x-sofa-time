---
title: "Goal: HolyArrs design system"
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
    packet_pointer: "002-holyarrs-design-system"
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
# Goal: HolyArrs design system

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The design of HolyArrs 1.4.26 is described with checked tokens, parts, pages and pictures, so new screens follow it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The folder `design-system/` describes the app. No HolyArrs file is edited. |
| D2 | The one check is `node design-system/scripts/check.mjs` from the repository root, with no npm script (shared decision 14). |
| D3 | What a script can read from source is generated or checked. |
| D4 | All is public: invented demo data only (shared decision 120). |
| D5 | Phases commit on branch `sofa-time`. Nothing is pushed. |
| D6 | Build order: 014 comes after 005 and before 006. 013 is last. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-holyarrs-design-system | `001-research-holyarrs-design-system/goal.md` |
| 002-scaffold-planned-list | `002-scaffold-planned-list/goal.md` |
| 003-token-export-and-guide | `003-token-export-and-guide/goal.md` |
| 004-manifest-and-part-pages | `004-manifest-and-part-pages/goal.md` |
| 005-capture-screenshots | `005-capture-screenshots/goal.md` |
| 006-links-and-pages | `006-links-and-pages/goal.md` |
| 007-shape-words-and-driver | `007-shape-words-and-driver/goal.md` |
| 008-part-docs-atoms | `008-part-docs-atoms/goal.md` |
| 009-part-docs-organisms | `009-part-docs-organisms/goal.md` |
| 010-icons-guides-front-pages | `010-icons-guides-front-pages/goal.md` |
| 011-page-docs-main | `011-page-docs-main/goal.md` |
| 012-page-docs-settings | `012-page-docs-settings/goal.md` |
| 013-maintenance-release-gate | `013-maintenance-release-gate/goal.md` |
| 014-part-gallery-pictures | `014-part-gallery-pictures/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(test "$(node design-system/scripts/check.mjs | tail -n 1)" = "design check: ok")` exits 0: the whole design check passes
- [ ] `(node --test design-system/scripts/test_*.mjs)` exits 0: all script tests pass
- [ ] `test "$(find design-system/components -name README.md -mindepth 3 | wc -l | tr -d ' ')" = "91" && ! rg -q 'Not written yet' design-system/components` exits 0: every part has a written page
- [ ] `test "$(find design-system/pages -path '*/screenshots/desktop-light.png' | wc -l | tr -d ' ')" = "89"` exits 0: all 89 routes are pictured
- [ ] `(go test -count=1 -tags structure ./app/backend/tools/structurecheck) && test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0: structure holds, HolyArrs is unchanged
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 002/013` exits 0: the criteria of the last phase pass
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
| HolyArrs design system | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
