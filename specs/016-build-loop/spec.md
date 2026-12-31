---
title: "Feature Specification: Build loop over all phases"
description: "Build the groundwork and the ten features through one bounded graph loop that stops for the owner."
trigger_phrases:
  - "build loop phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "016-build-loop"
    last_updated_at: "2026-12-30T08:00:00Z"
    last_updated_by: "claude"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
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
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md: these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: Build loop over all phases

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `main` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 016-build-loop |
| **Predecessor** | 015-f10-public-profiles |
| **Successor** | None |
| **Handoff Criteria** | The owner has said to start the loop |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The groundwork and the ten features are split into many build phases that depend on each other. Nothing yet keeps their order, proves each one, shows screens before they are built or stops for the owner.

### Purpose
Build all phases through one bounded graph loop that the owner controls.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- One graph loop over the build phases of topics 001 to 015, with a check per topic
- Eleven stops for a yes of the owner
- A mockup round per feature, approved by the owner before its screens are built (shared decision 132)

### Out of Scope
- Pushing and posting: both need the word of the owner (shared decision 120)
- The phases that wait for the online service (shared decision 105)
- Changes on the running HolyArrs on the NAS

### Files to Change

The full list of files stands in each build phase.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `specs/016-build-loop/001-graph/loop.md` | Create | 001-graph | Items, dependencies and checks |
| `specs/016-build-loop/001-graph/approvals.md` | Create or modify | 001-graph | The yes of the owner |
| `specs/016-build-loop/001-graph/design/` | Create or modify | 001-graph | Mockup proposals, answers and pictures |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-graph/ | The build loop: table, receipts, mockup rounds, stops and how a round goes | Draft |
| 2 | 002-review-holyarrs-fork-skills/ | A review in five rounds of the four skills and the design system | Complete |
| 3 | 003-repair-review-findings/ | Repair of the findings, and a skill check that keeps them away | Complete |
| 4 | 004-component-variants/ | Five forms for each new component, and the choice of the owner | In Progress |
| 5 | 005-design-system-library/ | The approved parts, tokens and pictures in the design system, before a live page uses them | In Progress |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-graph | 002-review-holyarrs-fork-skills | The groundwork is recorded | `001-graph/scripts/verify-phase.py` |
| 002-review-holyarrs-fork-skills | 003-repair-review-findings | The report names every finding with its file and line | `review/review-report.md` section 3 |
| 003-repair-review-findings | 004-component-variants | The skill check is green | `fork/check-skills.sh` |
| 004-component-variants | 005-design-system-library | The owner approved the part | `004-component-variants/tasks.md` |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- When the loop starts is the word of the owner
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
