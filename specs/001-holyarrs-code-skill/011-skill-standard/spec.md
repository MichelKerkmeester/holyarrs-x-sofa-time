---
title: "Feature Specification: Code skill meets the skill standard"
description: "Scenarios that show the skill on stand-in remotes, a check that the skill is complete, and one pointer in the fork rules."
trigger_phrases:
  - "code skill meets the skill standard"
  - "holyarrs code skill phase 11"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: skill-standard

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 6 of 6 |
| **Predecessor** | 005-contribute-mode |
| **Successor** | None |
| **Handoff Criteria** | All tests and the skill check pass, and the CLI topic can commit with the skill. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the HolyArrs Git skill specification.

**Scope Boundary**: The form of `sk-code--holyarrs` and its catalog and playbook. No new job or rule of the skill.

**Dependencies**:
- `001-010-citation-checker-and-final-pass`.
- `003-007-skill-standard`.

**Deliverables**:
- A feature catalog.
- A playbook in the form of the standard.
- A skill that passes `fork/check-skills.sh`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`sk-code--holyarrs` was built with its own checks only. The standards for a skill, a feature catalog and a manual testing playbook were not applied, so parts are missing or have another form.

### Purpose
The code skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ bash fork/check-skills.sh sk-code--holyarrs
FAIL sk-code-holyarrs skill
FAIL sk-code-holyarrs root
FAIL sk-code-holyarrs catalog
PASS sk-code-holyarrs playbook
PASS sk-code-holyarrs links
FAILED: check-skills 3 of 5 checks
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Every part that `fork/check-skills.sh` reports, repaired by following the standard and its templates.
- A feature catalog read from the skill as it is today.
- A playbook with one file per scenario, each with prompt, commands, expected signals, evidence, pass rule and triage. Each scenario that can run here is run once.

### Out of Scope
- New jobs, recipes or rules of the skill.
- A run against a real server, a real account or GitHub.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `sk-code--holyarrs/feature-catalog/feature-catalog.md` | Create | Root catalog, one entry per feature |
| `sk-code--holyarrs/feature-catalog/*/*.md` | Create | One file per feature with source and test anchors |
| `sk-code--holyarrs/manual-testing-playbook/` | Modify | One file per scenario in category folders, five sections each |
| `sk-code--holyarrs/leaf-manifest.config.json` | Create or modify | Which folders hold routed files |
| `sk-code--holyarrs/leaf-manifest.json` | Generate | Written by `fork/check-skills.sh --write` |
| `sk-code--holyarrs/leaf-aliases.json` | Generate | Written by `fork/check-skills.sh --write` |
| `sk-code--holyarrs/SKILL.md, ROUTER.md, README.md, graph-metadata.json` | Modify | Form, version, links to catalog and playbook |
| `sk-code--holyarrs/references/, assets/` | Modify | Headers with version where the standard asks for them |
| `sk-code--holyarrs/benchmark/` | Create or modify | Index and reports folder of the standard |
| `sk-code--holyarrs/changelog/` | Create | One entry for the new version |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | The skill passes every strict check. | `bash fork/check-skills.sh sk-code--holyarrs` prints `OK: check-skills`. |
| REQ-002 | The skill still does what it did. | Its own checks and tests in `goal.md` pass. |
| REQ-003 | The catalog is true. | Each feature file names real files and tests of the skill. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-004 | Scenarios are run. | `tasks.md` holds the result of each scenario that can run here, and SKIP with a reason for the others. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/check-skills.sh sk-code--holyarrs` passes.
- **SC-002**: A reader finds each ability of the skill in one list, with the scenario that tries it.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | `.skilled` | The strict checks live there | The checker stops with a clear message when the link is missing. |
| Risk | Green checks on empty text | A catalog that says nothing | A person reads the catalog and runs scenarios before the join. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block.
<!-- /ANCHOR:questions -->

---

