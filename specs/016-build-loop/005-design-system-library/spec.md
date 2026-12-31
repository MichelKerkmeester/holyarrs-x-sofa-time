---
title: "Feature Specification: Phase 5: The approved parts in the design system"
description: "The parts the owner approved get one home in the design system, with a README and pictures, before a live page uses them."
trigger_phrases:
  - "design system library"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: The approved parts in the design system

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA
| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | In Progress |
| **Created** | 2026-12-31 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 5 |
| **Predecessor** | 004-component-variants |
| **Successor** | None |
| **Handoff Criteria** | Every approved part has a folder with a README and pictures, and no live page uses it |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context
This is **Phase 5** of the build loop.

**Scope Boundary**: the design system and the mockups. A live page changes only when its own feature phase builds it.

**Dependencies**:
- The approvals of `../004-component-variants/`

**Deliverables**:
- `approved-designs/components/` with one folder per approved part
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE
### Problem Statement
The approved parts stand inside one mockup, where nobody can browse them. The design system still shows the released parts only.

### Purpose
One place where a designer or builder finds each approved part, with a README, pictures and its code.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
97 folders of released parts have a README, all with a picture
18 approved parts and token files had no folder
Three components of the Watch page have a chosen form, 55 wait for their round
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE
### In Scope
- A folder for each approved part, in the layers tokens, atoms, molecules and organisms
- In each folder a README, pictures in dark and light, and a link to the approved code
- A new folder after each next yes of the owner

### Out of Scope
- Using the parts in a live page - each feature phase does that for its own page
- Parts the owner did not approve yet - they join after their round in phase 4
- An overlay in the picture tool, a library check and a second token export - the owner asked for the folders only

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `approved-designs/components/` | Create | One folder per approved part |
| `design-system/README.md`, `approved-designs/parts-guide.md` | Modify | Name the library and when a part joins |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Each approved part has a folder | Each one has a README, a picture in dark and light, and a link that opens its code |
| REQ-002 | No live page uses the library | Nothing in `app/frontend/src` imports from it |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-003 | The pictures show the approved form | They come from the approved commit of the mockup |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA
- **SC-001**: A designer or builder finds each approved part in one place, with its README and pictures
- **SC-002**: The app looks and works as before this phase
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES
| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A picture shows an older form than the code | A builder copies the wrong look | Pictures, README and approved source change in one commit |
| Dependency | The approvals of phase 4 | No part joins without one | The owner decides one part at a time |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS
- None
<!-- /ANCHOR:questions -->

---
