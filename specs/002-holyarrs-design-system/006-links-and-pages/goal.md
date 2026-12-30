---
title: "Goal: Folder links and route coverage"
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
    packet_pointer: "002-holyarrs-design-system/006-links-and-pages"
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
# Goal: Folder links and route coverage

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A reader can browse every part and every route in one folder, with real pictures and links to its code, and a check fails on anything missing or stale.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `pages.json` holds only routes with a `+page.svelte`. Redirect-only routes stay out. |
| D2 | READMEs and pictures are real files. Code is linked with relative symlinks. |
| D3 | `--apply` never deletes a real file or overwrites a hand-written README. `check-pages.mjs --write` keeps hand-set names and patterns. |
| D4 | `--older` lists pictures older than their code and exits 0. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs)` exits 0: link repair, kept files and route coverage are tested
- [ ] `(test "$(node design-system/scripts/check-pages.mjs)" = "routes 89 pages 89 ok")` exits 0: every route is listed
- [ ] `(node design-system/scripts/component-links.mjs --check)` exits 0: folders, links and pictures are complete
- [ ] `test "$(find design-system/components -type l -name '*.svelte' | wc -l | tr -d ' ')" = "91" && test "$(find design-system/pages -path '*/code/+page.svelte' -type l | wc -l | tr -d ' ')" = "89" && test "$(find design-system -name README.md -type l | wc -l | tr -d ' ')" = "0"` exits 0: code is linked and no README is a link
- [ ] `rg -q 'component-links' fork/sk-code--holyarrs/references/generated-files.md` exits 0: the code skill names the link check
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
| Links and route coverage | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
