---
title: "Feature Specification: Phase 1: research-holyarrs-cli"
description: "Research on how HolyArrs keys, groups, routes and jobs work, what a key cannot do, the design of holyarrs-cli and its skill, and eight build phases."
trigger_phrases:
  - "research holyarrs cli"
  - "phase 1 research holyarrs cli"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 1: research-holyarrs-cli

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 1 of 9 |
| **Predecessor** | None |
| **Successor** | 002-connect-and-read |
| **Handoff Criteria** | `research/research.md` names the design and the build phases, and `../phases.json` lists them |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 1** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: Read the source of HolyArrs 1.4.23 and the example skill, design the program and the skill, and name the build phases. No code.

**Dependencies**:
- the source of HolyArrs at release 1.4.23
- Shared decision 116 and the example in `ref/`

**Deliverables**:
- `research/research.md`
- `../phases.json` and the eight build phase folders
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Nobody had checked what an API key can do in HolyArrs, so a program for an AI could not be planned.

### Purpose
Know what the key reaches, what it cannot do and how to build the program and the skill.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
wc -l < app/backend/internal/ai/mcpkeys/testdata/route-groups.txt
     919
rg -c '"x-holyarrs-scope"' app/backend/cmd/holyarrs/openapi.json
766
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Read how keys, scopes, groups, rights, the AI connection, `openapi.json`, jobs and errors work
- Sort all 919 routes by module into the jobs of a person
- Design the program, the skill and the check of routes
- Name the build phases and write their specs

### Out of Scope
- Building anything - later phases do that

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md` | Create | Findings, design and build phases |
| `specs/005-holyarrs-cli/phases.json` | Create | The phase list |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The research says what a key can and cannot do, with cited files | Sections 2 and 5 of `research/research.md` name the source files |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-002 | The research holds the design and 5 to 8 build phases | Sections 6 and 7, and `../phases.json` with 8 entries |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `research/research.md` exists and names 919 routes and their classes
- **SC-002**: `../phases.json` lists eight phases and each has a folder
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Risk | A handler checks more than the lines found | Med | The closed list is tested by hand in phase 004 |
| Dependency | The source at 1.4.23 | A newer release can differ | `check-release.sh` of phase 004 |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should reading a setting run without a yes? Decision: it needs a yes, as decision 116 says. The owner may change it.
<!-- /ANCHOR:questions -->

---
