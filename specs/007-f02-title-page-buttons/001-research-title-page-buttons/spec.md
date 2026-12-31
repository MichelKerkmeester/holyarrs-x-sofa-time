---
title: "Feature Specification: Phase 1: research-title-page-buttons"
description: "Research for Mark watched, lists and Download on every title page: what HolyArrs 1.4.22 has, what is missing and which build phases follow."
trigger_phrases:
  - "research title page buttons"
  - "phase 1 research title page buttons"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 1: research-title-page-buttons

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 1 of 11 |
| **Predecessor** | None |
| **Successor** | None |
| **Handoff Criteria** | `research/research.md` holds checked findings and an ordered list of build phases |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 1** of the Title page buttons specification.

**Scope Boundary**: Research only. Nothing in HolyArrs changes.

**Dependencies**:
- The source of HolyArrs 1.4.22 (`app/`, `docs/`, `deploy/`)
- The concept page in `specs/context/holyarrs/concept/`

**Deliverables**:
- `research/research.md` with findings, sources and build phases
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The title page is about files. Marking something watched, using lists and downloading a missing season have no clear button there. Which code exists today and which parts are missing was not checked against release 1.4.22.

### Purpose
Know exactly what to build for Mark watched, lists and Download on every title page, with every main claim checked in the code.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

N/A: this phase reads code and writes findings. It changes no behavior.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Research by one DeepSeek flash high researcher, five rounds
- Round 1: What exists today for 'Mark watched, lists and Download on every title page' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?
- Round 2: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Round 3: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- Round 4: What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Round 5: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?
- A check of the main claims against the code

### Out of Scope
- Building anything - the owner reviews the phases first
- The running HolyArrs on the NAS - it is not part of the fork work

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `research/research.md` | Create | Findings, sources and build phases |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Every researcher completes five rounds | Five `iteration-00N.md` files exist per researcher |
| REQ-002 | Main claims are checked against the code | `research/research.md` names file and line, and wrong claims are corrected |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-003 | The build phases are named in order | Each one stands in the phase map of the parent `spec.md` |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `research/research.md` exists and names its sources by file and line
- **SC-002**: Every build phase of the parent comes from this research or from a named decision
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | HolyArrs 1.4.22 source | Findings age with every release | Check the cited files again after each move to a newer release |
| Risk | A researcher states something the code does not show | Medium | The last round and a separate review open the cited files again |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block this phase. Open choices for the build stand in `research/research.md`
<!-- /ANCHOR:questions -->

---


