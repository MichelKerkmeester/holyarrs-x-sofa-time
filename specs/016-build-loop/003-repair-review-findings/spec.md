---
title: "Feature Specification: Phase 3: Repair of the review findings"
description: "Repair all findings of the review and extend the skill check so the same faults cannot return."
trigger_phrases:
  - "repair review findings"
  - "phase 3 repair review findings"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: Repair of the review findings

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
| **Phase** | 3 of 4 |
| **Predecessor** | 002-review-holyarrs-fork-skills |
| **Successor** | 004-component-variants |
| **Handoff Criteria** | Every finding is repaired or carries a written reason |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context
This is **Phase 3** of the build loop.

**Scope Boundary**: the four skills, two index files of the design system and `fork/check-skills.sh`.

**Dependencies**:
- `../002-review-holyarrs-fork-skills/review/review-report.md`

**Deliverables**:
- The repaired files, and a skill check that reads every document and every changelog entry
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE
### Problem Statement
The review found 31 faults. A session can trust a check that compared nothing, a scenario can pass without testing its rule, and 63 references do not open the way the standard asks.

### Purpose
The skills follow the sk-doc standards, and every sentence in them is true against the code.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
### Measured Behavior
```text
validate_document.py over all markdown files of the four skills: 67 files fail
check_changelog_shape.py over all 26 changelog entries: 19 entries fail
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE
### In Scope
- Repair each finding and the same fault in the neighbouring files
- Let `fork/check-skills.sh` also run the document check and the changelog check
- Prove the changed scripts and router blocks with a run

### Out of Scope
- The scripts on the NAS itself - they need the word of the owner
- Changelog entries that are already public - history is not written again

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `sk-holyarrs-nas/` | Modify | VPN proof, optional machine, router, scenarios, README |
| `sk-cli--holyarrs/` | Modify | README, index, safety scenarios, router, first changelog entry |
| `sk-code--holyarrs/` | Modify | Pass rules, router, overview sections |
| `sk-git--holyarrs/` | Modify | Ignore check, stop file, overview sections, README |
| `design-system/guides/README.md`, `design-system/components/README.md` | Modify | Complete lists |
| `fork/check-skills.sh` | Modify | Two more checks per skill |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A VPN check says ok only after it compared two filled addresses | With an empty answer each of the three scripts prints no ok line for the comparison |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-002 | Every document and every open changelog entry follows its standard | `bash fork/check-skills.sh` exits 0 with the two new parts |
| REQ-003 | Each router block runs and picks the promised page | The block of each skill runs over its own playbook prompts |
| REQ-004 | A scenario passes only when its live step ran | `rg "records SKIP" sk-code--holyarrs/manual-testing-playbook` finds no pass rule |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA
- **SC-001**: `bash fork/check-skills.sh` exits 0 over all four skills
- **SC-002**: `node design-system/scripts/check.mjs` exits 0
- **SC-003**: Each serious finding was read again after the repair
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES
| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | The review report | Without it the lanes have no list | It is committed in phase 2 |
| Risk | A new section moves lines that source tags point to | A tag points to the wrong line | The citation check runs after everything is joined |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS
- May the owner's NAS get the repaired VPN scripts? It waits for the word of the owner.
<!-- /ANCHOR:questions -->

---
