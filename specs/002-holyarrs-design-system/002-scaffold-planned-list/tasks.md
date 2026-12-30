---
title: "Tasks: Phase 2: scaffold-planned-list"
description: "Ordered tasks to create the design-system scaffold, version pin, empty manifests, planned list and folder READMEs at the repository root."
trigger_phrases:
  - "scaffold holyarrs design system tasks"
  - "planned list scaffold tasks"
  - "phase 2 scaffold planned list tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: scaffold-planned-list

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

Shell variables: `D` is `design-system`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the release pin is `1.4.26` and no design-system folder exists (`VERSION`). Verify: `cat VERSION && test ! -e design-system && echo absent` prints `1.4.26` then `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Create the version pin and both empty manifests with final keys (`design-system/version.json`, `components.json`, `pages/pages.json`). Verify: `node -e "const fs=require('node:fs'); for (const f of ['design-system/components.json','design-system/pages/pages.json','design-system/version.json']) JSON.parse(fs.readFileSync(f,'utf8')); console.log(require('./design-system/version.json').holyarrsVersion)"` prints `1.4.26`.
- [ ] T003 Create the planned list JSON and Markdown table with schema fields and the promotion rule (`design-system/planned.json`, `planned.md`). Verify: `node -e "const p=require('./design-system/planned.json'); if(!Array.isArray(p.parts)||p.parts.length!==0) throw Error('parts'); console.log('ok')"` prints `ok` and `rg -n '\| Id \| Name \| Status \| Concept ref \| Notes \|' design-system/planned.md` prints one table header.
- [ ] T004 Create the folder READMEs with empty generated-block markers (`design-system/components/README.md`, `components/tokens/README.md`, `components/atoms/README.md`, `components/molecules/README.md`, `components/organisms/README.md`, `tokens/README.md`, `guides/README.md`, `pages/README.md`, `scripts/README.md`). Verify: `find design-system -name README.md | wc -l` prints 10 and `rg -l 'component-pages:(folder-list|manifest-list):start' design-system | wc -l` prints 4.
- [ ] T005 Keep the screenshot staging folder in git (`design-system/assets/screenshots/.gitkeep`). Verify: `test -f design-system/assets/screenshots/.gitkeep && echo ok` prints `ok`.
- [ ] T006 Write the front pages with folder map, change lookup and baseline facts, and no HTML catalogue link (`design-system/README.md`, `START.md`, `DESIGN.md`). Verify: `test -f design-system/START.md && test -f design-system/DESIGN.md && ! rg -q 'design-system\\.html' design-system && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the JSON parse check and the planned-id leak check (`design-system/`). Verify: `node -e "const fs=require('node:fs'); const p=JSON.parse(fs.readFileSync('design-system/planned.json','utf8')); const c=fs.readFileSync('design-system/components.json','utf8'); const pg=fs.readFileSync('design-system/pages/pages.json','utf8'); for(const x of p.parts) if(c.includes(x.id)||pg.includes(x.id)) throw new Error('planned id leaked '+x.id); console.log('ok')"` prints `ok`.
- [ ] T008 Run the structure check and the banned-word check (`design-system/README.md`, `START.md`, `DESIGN.md`). Verify: `go test -tags structure ./app/backend/tools/structurecheck` exits 0 and `! rg -n 'Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' design-system/README.md design-system/START.md design-system/DESIGN.md && echo clean` prints `clean`.
- [ ] T009 Update the design-system README rule and the code skill pointer when the planned-list rule changes (`design-system/README.md`, `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`). Verify: `rg -q 'design-system/planned.json' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && rg -q 'planned.json' design-system/README.md && echo ok` prints `ok`.
- [ ] T010 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the folder and the planned list`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The parse check, planned-id leak check and `go test -tags structure ./app/backend/tools/structurecheck` all pass from the repository root
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Next phase**: See `../003-token-export-and-guide/spec.md`
<!-- /ANCHOR:cross-refs -->

---
