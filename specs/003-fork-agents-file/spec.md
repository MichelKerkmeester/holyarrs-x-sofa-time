---
title: "Feature Specification: Fork AGENTS file"
description: "Give the fork its own AGENTS.md that keeps the useful HolyArrs rules and survives a move to a newer release."
trigger_phrases:
  - "fork agents file phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "003-fork-agents-file"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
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
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: Fork AGENTS file

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 003-fork-agents-file |
| **Predecessor** | 002-holyarrs-design-system |
| **Successor** | 004-holyarrs-git-skill |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The AGENTS.md of HolyArrs is written for outside contributors, with issues, pull requests and a CLA. Our fork is public under its own name and has other rules.

### Purpose
Give the fork its own AGENTS.md that keeps the useful HolyArrs rules and survives a move to a newer release.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Fork rule file and discovery: Claude Code, Codex, OpenCode, Pi and Vibe started in the repository root load AGENTS.md and fork/AGENTS.md through four tracked root files that HolyArrs does not have, and no file of HolyArrs changes.
- Carry over upstream technical rules: fork/AGENTS.md carries the upstream technical rules with corrected paths, commands and scope notes, with part owners in core/parts/table_fork.go and a route-groups.txt line and openapi.json summary and answers for every new route.
- Fork-only rules and addenda: fork/AGENTS.md carries the fork-only rules for privacy, repin steps, the own migration series, spec folders, path quoting including folder paths with spaces, commits and the final checks block.
- Activate skill and design pointers: fork/AGENTS.md points at the live code skill and design system folders built by topics 001 and 002 instead of conditional fallback wording.
- Consistency check and finish: A small script proves after every repin that every path, command and link named by fork/AGENTS.md still resolves and the code of HolyArrs has no open change.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `fork/AGENTS.md` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `fork/README.md` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `fork/write-tool-rules.cjs` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `CLAUDE.md` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `AGENTS.override.md` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `opencode.json` | Create or modify | 002-skeleton-and-discovery | Fork rule file and discovery |
| `fork/check-agents-paths.sh` | Create or modify | 006-check-agents-paths | Consistency check and finish |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-fork-agents-file/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-skeleton-and-discovery/ | Claude Code, Codex, OpenCode, Pi and Vibe started in the repository root load AGENTS.md and fork/AGENTS.md through four tracked root files that HolyArrs does not have, and no file of HolyArrs changes. | Draft |
| 3 | 003-carry-over-upstream-rules/ | fork/AGENTS.md carries the upstream technical rules with corrected paths, commands and scope notes, with part owners in core/parts/table_fork.go and a route-groups.txt line and openapi.json summary and answers for every new route. | Draft |
| 4 | 004-add-fork-rules/ | fork/AGENTS.md carries the fork-only rules for privacy, repin steps, the own migration series, spec folders, path quoting including folder paths with spaces, commits and the final checks block. | Draft |
| 5 | 005-activate-skill-pointers/ | fork/AGENTS.md points at the live code skill and design system folders built by topics 001 and 002 instead of conditional fallback wording. | Draft |
| 6 | 006-check-agents-paths/ | A small script proves after every repin that every path, command and link named by fork/AGENTS.md still resolves and the code of HolyArrs has no open change. | Draft |
| 7 | 007-skill-standard/ | One command checks every skill of the fork against the standards, the fork rules demand it, and the NAS skill is the first that passes. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-fork-agents-file | 002-skeleton-and-discovery | The owner approved the phase list | Approval recorded in this file |
| 002-skeleton-and-discovery | 003-carry-over-upstream-rules | Claude Code, Codex, OpenCode, Pi and Vibe started in the repository root load AGENTS.md and fork/AGENTS.md through four tracked root files that HolyArrs does not have, and no file of HolyArrs changes. | Every Verify line in `tasks.md` of 002-skeleton-and-discovery passes |
| 003-carry-over-upstream-rules | 004-add-fork-rules | fork/AGENTS.md carries the upstream technical rules with corrected paths, commands and scope notes, with part owners in core/parts/table_fork.go and a route-groups.txt line and openapi.json summary and answers for every new route. | Every Verify line in `tasks.md` of 003-carry-over-upstream-rules passes |
| 004-add-fork-rules | 005-activate-skill-pointers | fork/AGENTS.md carries the fork-only rules for privacy, repin steps, the own migration series, spec folders, path quoting including folder paths with spaces, commits and the final checks block. | Every Verify line in `tasks.md` of 004-add-fork-rules passes |
| 005-activate-skill-pointers | 006-check-agents-paths | fork/AGENTS.md points at the live code skill and design system folders built by topics 001 and 002 instead of conditional fallback wording. | Every Verify line in `tasks.md` of 005-activate-skill-pointers passes |
| 006-check-agents-paths | 007-skill-standard | One command checks every skill of the fork against the standards, the fork rules demand it, and the NAS skill is the first that passes. | Every Verify line in `tasks.md` of 007-skill-standard passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
