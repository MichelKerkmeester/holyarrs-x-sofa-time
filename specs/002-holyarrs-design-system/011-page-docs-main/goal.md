---
title: "Goal: Page docs: main pages"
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
    packet_pointer: "002-holyarrs-design-system/011-page-docs-main"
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
# Goal: Page docs: main pages

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A reader finds for each of the 47 pages outside Settings a short document with its layout, states and real pictures.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The redirect route `/plugins/[...rest]` has no page document. The routes guide names it. |
| D2 | Every page answers seven states as lines: Loading, Empty, Load failed, Offline, No permission, Kid account and Part off. |
| D3 | A dynamic route is pictured with one seeded sample, named in its facts table. Only a stale or wrong picture is captured again. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>!x.folder.startsWith('settings'));if(p.length!==47)process.exit(1);for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(!t.includes('- '+k+':'))throw Error(x.folder+': '+k);if(!t.includes('screenshots/desktop-light.png'))throw Error(x.folder+': picture')}")` exits 0: all 47 pages answer the seven states and show a picture
- [ ] `test "$(find design-system/pages -path '*/screenshots/desktop-light.png' -not -path '*/settings/*' | wc -l | tr -d ' ')" = "47"` exits 0: every main page is pictured
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` exits 0: section order, shape limits, links and banned words hold in every document
- [ ] `(node design-system/scripts/component-links.mjs --check)` exits 0: links and pictures resolve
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
| Main page documents | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
