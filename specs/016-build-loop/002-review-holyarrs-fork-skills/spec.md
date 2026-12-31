---
title: "Feature Specification: Phase 2: Review of the skills and the design system"
description: "A review in five rounds of the four skills and the design system against the sk-doc standards and against the code."
trigger_phrases:
  - "review holyarrs fork skills"
  - "phase 2 review holyarrs fork skills"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: Review of the skills and the design system

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA
| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-31 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 3 |
| **Predecessor** | 001-graph |
| **Successor** | 003-repair-review-findings |
| **Handoff Criteria** | The report names every open finding with its file and line |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context
This is **Phase 2** of the build loop.

**Scope Boundary**: read and report. Nothing outside this folder changes.

**Dependencies**:
- The four skills and the design system as they stood at commit 406a9c501

**Deliverables**:
- `review/review-report.md` with all findings, and one file per round under `review/iterations/`
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE
### Problem Statement
The four skills and the design system pass their own checks. Those checks do not read every rule of the sk-doc standards, and they do not compare the text with the code. So nobody knew which sentences are untrue and which parts depart from the standard.

### Purpose
Every departure from the standard and every untrue sentence is known, with its file and line, before the features are built.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
### Measured Behavior
```text
bash fork/check-skills.sh
OK: check-skills 4 skills
```
The check was green and the review still found 31 faults.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE
### In Scope
- Read `sk-holyarrs-nas`, `sk-cli--holyarrs`, `sk-code--holyarrs`, `sk-git--holyarrs` and `design-system` in five rounds
- Compare each part with the standard that owns it and with the code it describes
- Write one report with a severity for each finding

### Out of Scope
- Repairs - they are phase 3
- Pictures, the running NAS and live AI sessions - the review reads text

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `review/review-report.md` | Create | The result |
| `review/iterations/` | Create | The full text of each finding |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Five rounds run, as the owner asked | `ls review/iterations/*.md` lists five files |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-002 | Each finding names a file, a line and a case that goes wrong | Section 3 of the report holds all three for each finding |
| REQ-003 | Each serious finding is read a second time | Section 1 of the report says so |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA
- **SC-001**: The report states the count for each severity
- **SC-002**: Each finding belongs to one stream of work for the repairs
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES
| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | The sk-doc standards behind the `.skilled` link | Without them there is nothing to compare with | The link is checked before a round starts |
| Risk | A finding is wrong | A repair would break a true sentence | The worker checks each finding against the files before the repair |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS
None.
<!-- /ANCHOR:questions -->

---
