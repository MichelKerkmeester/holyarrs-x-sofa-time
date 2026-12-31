---
title: "Goal: Page docs: Settings pages"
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
    packet_pointer: "002-holyarrs-design-system/012-page-docs-settings"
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
# Goal: Page docs: Settings pages

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A reader finds a document with real pictures for each of the 42 Settings pages, and guides for themes, routes and pictures.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | All 42 route files get a document, hidden pages included, and it says how the page is reached. `[group]` is one page. |
| D2 | Pictures show invented demo data only, with no secret, key or real user detail. |
| D3 | The themes guide keeps the theme switches in `FLAGS` apart from the `data-` state hooks. |
| D4 | Every page answers the same seven state lines as the main pages. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node -e "const fs=require('node:fs');const p=require('./design-system/pages/pages.json').pages.filter(x=>x.folder.startsWith('settings'));if(p.length!==42)process.exit(1);for(const x of p){const t=fs.readFileSync('design-system/pages/'+x.folder+'/README.md','utf8');for(const k of ['Loading','Empty','Load failed','Offline','No permission','Kid account','Part off'])if(!t.includes('- '+k+':'))throw Error(x.folder+': '+k);if(!t.includes('screenshots/desktop-light.png'))throw Error(x.folder+': picture')}")` exits 0: all 42 pages answer the seven states and show a picture
- [ ] `test "$(find design-system/pages/settings -path '*/screenshots/desktop-light.png' | wc -l | tr -d ' ')" = "42"` exits 0: every Settings page is pictured
- [ ] `rg -q 'holyarrs-theme-v2' design-system/guides/themes.md && rg -q 'FLAGS' design-system/guides/themes.md && rg -q '89 routes' design-system/guides/routes.md && rg -q 'pictures.json' design-system/guides/pictures.md` exits 0: the three guides hold their core facts
- [ ] `(node design-system/scripts/check-pages.mjs)` exits 0: route coverage holds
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
| Settings page documents | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
