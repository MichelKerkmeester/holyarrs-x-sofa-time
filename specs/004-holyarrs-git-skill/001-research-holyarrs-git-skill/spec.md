---
title: "Feature Specification: Research: HolyArrs Git skill"
description: "How HolyArrs takes contributions, how our public fork is kept, and which build phases give a Git skill for both."
trigger_phrases:
  - "research holyarrs git skill"
  - "git skill phase 1"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 1: research-holyarrs-git-skill

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `main` |
| **Parent Spec** | ../spec.md |
| **Phase** | 1 of 6 |
| **Predecessor** | None |
| **Successor** | 002-skill-skeleton-and-modes |
| **Handoff Criteria** | `research/research.md` settles the questions and `phases.json` lists five build phases. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 1** of the HolyArrs Git skill specification.

**Scope Boundary**: Reading and design. No build, no push, no post.

**Dependencies**:
- `ref/.github`, `ref/AGENTS.md`, `ref/docs/dev`, `ref/github`, the repository root with its history, `.skilled/skills/sk-git`, `fork/repin.sh`.

**Deliverables**:
- `research/research.md`.
- Five build phases with `phases.json`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Decisions 120 and 121 make both repositories public and ask for one Git skill with a fork mode and a contribute mode. Nobody had checked how that fits the ruleset, the repin, the workflows of HolyArrs and their contribution rules.

### Purpose
Settle each open point with a cited source and name the phases.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ git remote -v | wc -l
       0
$ git config --get commit.gpgsign
false
$ git ls-files .github/workflows | wc -l
      11
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Read the rules, templates and workflows of HolyArrs and the settings of the public repository.
- Read the history for commit titles and merged contributions.
- Settle default branch, repin and ruleset, the way of a fix, the proof of a clean contribution, workflows, signing, tags, releases and unanswered issues.
- Design the skill and its phases.

### Out of Scope
- Building the skill - phases 002 to 006.
- Any write on GitHub.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `specs/004-holyarrs-git-skill/001-research-holyarrs-git-skill/research/research.md` | Create | Findings and decisions |
| `specs/004-holyarrs-git-skill/phases.json` | Create | Build phases |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | Every question of the order is answered with a source or marked UNKNOWN. | `rg -c '^## ' specs/004-holyarrs-git-skill/001-research-holyarrs-git-skill/research/research.md` prints `14`. |
| REQ-002 | The phases are listed with files, tests and dependencies. | `python3 -m json.tool specs/004-holyarrs-git-skill/phases.json >/dev/null` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-003 | All workflow files of HolyArrs have a row. | `rg -c '^\| .[a-z]+\.yml. \|' specs/004-holyarrs-git-skill/001-research-holyarrs-git-skill/research/research.md` prints `11`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The five build phases follow from the findings.
- **SC-002**: Nothing was pushed, posted or changed outside this topic.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | Facts about GitHub come from its documentation, not from a real repository | A setting behaves differently | Phase 004 reads the settings back, and the owner confirms. |
| Dependency | No `upstream` remote in the clone | `upstream/main` not read | Marked UNKNOWN. The contribute recipes fetch first. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Name and address of the outer repository, the commit name of the owner and the two old commit addresses: see `../spec.md`.
<!-- /ANCHOR:questions -->

---

