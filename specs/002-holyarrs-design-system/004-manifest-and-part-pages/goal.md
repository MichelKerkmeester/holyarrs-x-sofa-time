---
title: "Goal: Manifest and generated part pages"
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
    packet_pointer: "002-holyarrs-design-system/004-manifest-and-part-pages"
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
# Goal: Manifest and generated part pages

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder finds every shared part and helper in `components.json`, and each part has a page whose props, tokens and callers come from the source.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The manifest holds 91 parts and 43 helpers, as the source does. |
| D2 | Layers come from one checked table: 26 atoms, 28 molecules, 27 organisms and 10 skeletons. A part that is not in the table fails as `unknown part`. |
| D3 | No script or test holds a fixed total of parts, helpers or pages. |
| D4 | `--apply` never rewrites hand prose. An unclosed marker fails, and `--check` writes nothing. |
| D5 | A `var(--...)` name that `tokens.json` does not hold is shown as a local variable. A listed token that disappears fails the check. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs)` exits 0: fields, splicing, kept prose, dropped tokens and leaked ids are tested
- [ ] `(test "$(node design-system/scripts/build-manifest.mjs --check)" = "manifest check: ok (91 components, 43 internals)")` exits 0: the manifest matches the source
- [ ] `(test "$(node design-system/scripts/component-pages.mjs --check)" = "component pages check: ok (96 pages)")` exits 0: all generated blocks match the source
- [ ] `for p in atoms:26 molecules:28 organisms:27 skeletons:10; do test "$(find design-system/components/${p%:*} -mindepth 2 -maxdepth 2 -name README.md | wc -l | tr -d ' ')" = "${p#*:}" || exit 1; done` exits 0: every part has a page in its layer
- [ ] `rg -q 'component-pages.mjs' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` exits 0: the recipe for a new part names the script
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
| Manifest and part pages | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
