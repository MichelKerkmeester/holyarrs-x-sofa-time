---
title: "Feature Specification: Phase 2: scaffold-planned-list"
description: "Create the design-system folder at the root of the repository with a 1.4.26 version pin, empty manifests, folder READMEs and a separate planned concept-parts list that feature topics can name early."
trigger_phrases:
  - "scaffold holyarrs design system"
  - "design system planned parts list"
  - "phase 2 scaffold planned list"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: scaffold-planned-list

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 14 |
| **Predecessor** | 001-research-holyarrs-design-system |
| **Successor** | 003-token-export-and-guide |
| **Handoff Criteria** | The design-system folder exists with the baseline version pin, empty manifests, folder READMEs and the separate planned list, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Create only the new folder `design-system/` and its scaffold files. No file under `app/frontend` or `docs/dev` changes, and no app behavior changes.

**Dependencies**:
- HolyArrs 1.4.26 source at the repository root
- Research in `../001-research-holyarrs-design-system/research/research.md`
- Topic 001 folder `../../001-holyarrs-code-skill/` for the code skill pointer update. `001/frontend-references` creates the file, so this phase waits for it

**Deliverables**:
- `design-system/version.json` pinned to `1.4.26`
- Empty `design-system/components.json`, `design-system/pages/pages.json` and `design-system/planned.json`
- `design-system/planned.md` with the schema and the promotion rule
- Folder READMEs, front pages `README.md`, `START.md` and `DESIGN.md`, and `assets/screenshots/.gitkeep`
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has tokens, shared parts and the `/dev/ui` page, but no design documentation folder. Later phases and feature topics need one fixed place for token guides, part pages, page docs and planned concept parts before any of those parts exist.

### Purpose
Create the checked structure that every later design-system phase fills, with a separate planned list so feature topics can name concept parts without touching real manifests.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system 2>&1
ls: design-system: No such file or directory
cat VERSION
1.4.26
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create `design-system/` with the baseline version pin `1.4.26`.
- Create valid empty `components.json` and `pages/pages.json` with their final top-level keys.
- Create `planned.json` and `planned.md` with schema fields `id`, `name`, `status`, `conceptRef` and `notes`.
- Create folder READMEs with exact generated-block markers so later scripts fill them.
- Write short `README.md`, `START.md` and `DESIGN.md` front pages with real links and no HTML catalogue link.

### Out of Scope
- Token export and token guide - owned by `../003-token-export-and-guide/`
- Manifest build and part pages - owned by `../004-manifest-and-part-pages/`
- Screenshots, folder links and route coverage - owned by later children
- Edits to `app/frontend/package.json` or `docs/dev` - review note 002 says the design system edits no upstream file
- Database tables, routes and screens - this phase adds none

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/README.md` | Create | Front page with folder map, links and commands |
| `design-system/START.md` | Create | Change-a-thing table and lookup commands |
| `design-system/DESIGN.md` | Create | Baseline pin, token groups, colour and type index |
| `design-system/version.json` | Create | Baseline version pin |
| `design-system/components.json` | Create | Empty manifest with final top-level keys |
| `design-system/pages/pages.json` | Create | Empty page manifest with final top-level keys |
| `design-system/planned.json` | Create | Separate planned concept-parts list |
| `design-system/planned.md` | Create | Human view of the planned list and its rule |
| `design-system/components/README.md` | Create | Components folder map |
| `design-system/components/tokens/README.md` | Create | Token layer README |
| `design-system/components/atoms/README.md` | Create | Atoms layer README with folder-list markers |
| `design-system/components/molecules/README.md` | Create | Molecules layer README with folder-list markers |
| `design-system/components/organisms/README.md` | Create | Organisms layer README with folder-list markers |
| `design-system/tokens/README.md` | Create | Starter token folder README that phase 003 fills |
| `design-system/guides/README.md` | Create | Starter guide index that later phases fill |
| `design-system/pages/README.md` | Create | Starter pages folder README that phase 006 fills |
| `design-system/scripts/README.md` | Create | Starter script index that later phases fill |
| `design-system/assets/screenshots/.gitkeep` | Create | Keep the staging folder in git |
| `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Modify | Pointer to the planned list |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | All four JSON files parse and carry final top-level keys. | The JSON parse command from `phases.json` prints `ok`. |
| REQ-002 | `version.json` pins `holyarrsVersion` to `1.4.26`. | `node -e "console.log(require('./design-system/version.json').holyarrsVersion)"` from the repository root prints `1.4.26`. |
| REQ-003 | `planned.json` has a `parts` array and every entry obeys the schema fields `id`, `name`, `status: "planned"`, `conceptRef` and `notes`. | `node -e "const p=require('./design-system/planned.json'); if(!Array.isArray(p.parts)) throw Error('parts'); console.log('ok')"` prints `ok`. |
| REQ-004 | No planned id appears in `components.json` or `pages/pages.json`. | The planned-id leak command from `phases.json` prints `ok`. |
| REQ-005 | Every listed folder exists and holds a README, and `assets/screenshots/.gitkeep` exists. | `find design-system -name README.md | wc -l` prints 10 and `test -f design-system/assets/screenshots/.gitkeep && echo ok` prints `ok`. |
| REQ-006 | No link to `design-system.html` exists in the folder. | `! rg -q 'design-system\\.html' design-system && echo clean` from the repository root prints `clean`. |
| REQ-007 | The structure check still passes. | `go test -tags structure ./app/backend/tools/structurecheck` from the repository root exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Layer READMEs and `README.md` hold empty generated-block markers for later scripts. | `rg -n -e 'component-pages:folder-list:start' -e 'component-pages:manifest-list:start' design-system` prints the layer and root markers. |
| REQ-009 | `README.md`, `START.md` and `DESIGN.md` avoid banned words and em dashes. | `! rg -n -e 'Monitored' -e 'Wanted' -e 'Cutoff' -e 'Quality Profile' -e 'Root Folder' -e 'Download Client' -e 'Interactive Search' -e 'Manual Import' -e 'Grabbed' -e 'Connections' -e 'Discover' -e 'Series' -e 'Activity' -e 'Collections' design-system/README.md design-system/START.md design-system/DESIGN.md && echo clean` prints `clean`. |
| REQ-010 | The design-system folder and code skill stay in sync when a rule changes. | The sync task in `tasks.md` adds `design-system/planned.json` to `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`. |
| REQ-011 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T010 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node -e "const fs=require('node:fs'); for (const f of ['design-system/components.json','design-system/pages/pages.json','design-system/planned.json','design-system/version.json']) JSON.parse(fs.readFileSync(f,'utf8')); console.log('ok')"` prints `ok` from the repository root.
- **SC-002**: `go test -tags structure ./app/backend/tools/structurecheck` exits 0 from the repository root.
- **SC-003**: Planned ids never leak into `components.json` or `pages/pages.json`, proven by the leak command printing `ok`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Topic 001 code skill file `references/frontend/traps-and-release-moves.md` | The sync task has no pointer target until topic 001 runs | `phases.json` makes this phase wait for `001/frontend-references`. The task is a pointer update only, per review note 003 |
| Risk | A planned part id enters a real manifest early | Features and docs disagree about what exists in 1.4.26 | Keep `planned.json` separate and run the leak command in tests |
| Risk | Upstream adds a root `design-system/` in a newer release | A release move has a path conflict | Stop the move and keep our folder as source of truth, then reconcile any upstream file by hand |
| Risk | Folder path with a space breaks web commands | Later scripts cannot run from that clone | Run commands from a clone path without spaces, per review note 001 |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Initial planned part ids: feature topics add entries after this phase. Decision: start with an empty `parts` array and the documented schema.
- Skeleton layer folder README: `phases.json` lists it in phase 004, not here. Decision: phase 004 creates `components/skeletons/README.md` when `build-manifest.mjs` finds the 10 `sk/` parts.
- HTML catalogue: omitted. Decision: no HTML link stands anywhere in the folder.
<!-- /ANCHOR:questions -->

---
