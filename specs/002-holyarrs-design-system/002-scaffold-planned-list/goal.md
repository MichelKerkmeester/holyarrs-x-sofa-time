---
title: "Goal: Scaffold folder and planned list"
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
    packet_pointer: "002-holyarrs-design-system/002-scaffold-planned-list"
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
# Goal: Scaffold folder and planned list

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has a design-system folder with a 1.4.26 version pin, empty manifests, folder READMEs and a separate planned list that features can name parts in early.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Planned parts live only in `planned.json` and `planned.md`, with `id`, `name`, `status`, `conceptRef` and `notes`. No planned id stands in `components.json` or `pages/pages.json`. |
| D2 | The planned list starts empty. |
| D3 | No document links to a `design-system.html` catalogue. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node -e "const fs=require('node:fs');for(const f of ['components.json','pages/pages.json','planned.json'])JSON.parse(fs.readFileSync('design-system/'+f,'utf8'));if(require('./design-system/version.json').holyarrsVersion!=='1.4.26')process.exit(1)")` exits 0: the manifests parse and the pin is 1.4.26
- [ ] `(node -e "const fs=require('node:fs');const r=f=>fs.readFileSync('design-system/'+f,'utf8');const p=JSON.parse(r('planned.json')).parts;const m=r('components.json')+r('pages/pages.json');if(!Array.isArray(p)||p.length!==0||p.some(x=>m.includes(x.id)))process.exit(1)")` exits 0: the planned list is empty and nothing leaks into a manifest
- [ ] `test "$(find design-system -name README.md | wc -l | tr -d ' ')" = "10" && test -f design-system/assets/screenshots/.gitkeep && test "$(rg -l 'component-pages:(folder-list|manifest-list):start' design-system | wc -l | tr -d ' ')" = "4"` exits 0: all folders, READMEs and the four generated-block markers exist
- [ ] `test -f design-system/README.md && test -f design-system/START.md && test -f design-system/DESIGN.md && ! rg -q 'design-system\.html|Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' design-system/README.md design-system/START.md design-system/DESIGN.md` exits 0: the three front pages use no banned word and no catalogue link
- [ ] `rg -q 'design-system/planned.json' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` exits 0: the code skill points at the planned list
- [ ] `(go test -count=1 -tags structure ./app/backend/tools/structurecheck)` exits 0: the new folder does not break the structure check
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
| Scaffold | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
