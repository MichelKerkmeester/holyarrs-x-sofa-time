---
title: "Feature Specification: Phase 5: Activate skill and design pointers"
description: "fork/AGENTS.md still tells workers to wait for a future code skill and design system. Topics 001 and 002 have built both folders, so the rule file must name the live paths and checks and drop the conditional wording."
trigger_phrases:
  - "activate skill and design pointers"
  - "where is the HolyArrs code skill"
  - "fork AGENTS design system pointer"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: activate-skill-pointers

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
| **Phase** | 5 of 6 |
| **Predecessor** | 004-add-fork-rules |
| **Successor** | 006-check-agents-paths |
| **Handoff Criteria** | `fork/AGENTS.md` names the live code skill and design-system folders and every named path resolves. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Our own AGENTS.md for the fork specification.

**Scope Boundary**: Only the code skill and design-system pointer lines in `fork/AGENTS.md` change. No file of HolyArrs changes here. The skill folder and the design-system folder are owned by topics 001 and 002.

**Dependencies**:
- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`
- `specs/002-holyarrs-design-system/013-maintenance-release-gate/`
- `../004-add-fork-rules/`

**Deliverables**:
- `fork/AGENTS.md` with live paths for the code skill and the design system, their check commands, and no conditional fallback wording
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 4 writes the code skill and design-system pointers with conditional wording because both folders did not exist yet. Workers must not see a promise of a future folder or a fallback rule. The real skill lives in `fork/sk-code--holyarrs/` with a git-ignored link at `.skilled/skills/local-sk-code--holyarrs/`. The real design system lives in `design-system/`. A worker started in the repository root loads `fork/AGENTS.md` through the files that `fork/write-tool-rules.cjs` writes.

### Purpose
Make `fork/AGENTS.md` point at the live code skill and design system so a worker opens them before changing code or anything a person can see.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/AGENTS.md fork/sk-code--holyarrs/SKILL.md design-system/START.md
ls: fork/AGENTS.md: No such file or directory
ls: design-system/START.md: No such file or directory
ls: fork/sk-code--holyarrs/SKILL.md: No such file or directory
ls .skilled/skills | grep -c local-sk-code--holyarrs
0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Replace the conditional code skill pointer in `fork/AGENTS.md` with `.skilled/skills/local-sk-code--holyarrs/SKILL.md`, its real folder `fork/sk-code--holyarrs/`, the `SPECKIT_PRIVATE_SKILL_ROOTS` note, its citation check and the rule to update the skill in the same piece of work as the app change. Skill and app stand in one repository, so both go into the same commit (shared decision 139).
- Replace the conditional design-system pointer in `fork/AGENTS.md` with `design-system/START.md`, the same-commit update rule, the check `node design-system/scripts/check.mjs` and a line that sends the reader to the `Limits` section of `START.md`. No limits are written here, because topic 002 owns that section.
- Write both pointers under `## Code skill and design system`, with commands as run from the repository root:
  - `Before you change code, open .skilled/skills/local-sk-code--holyarrs/SKILL.md (real folder fork/sk-code--holyarrs/). A tool that lists skills needs SPECKIT_PRIVATE_SKILL_ROOTS set to the fork folder. Check: node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .. Change it in the same commit as the app.`
  - `Before you change anything a person can see, open design-system/START.md and read its Limits section. Change it in the same commit as the app. Check: node design-system/scripts/check.mjs.`
  - In the file, each path, variable and command of these two lines stands in backticks.
- Run `node fork/write-tool-rules.cjs` after the edit.
- Confirm that no screen or app rule changes here, so no file in the design-system folder or the code skill changes.

### Out of Scope
- Building or editing the code skill under `fork/sk-code--holyarrs/` or `.skilled/skills/local-sk-code--holyarrs/` - owned by `specs/001-holyarrs-code-skill/`.
- Building or editing the design system under `design-system/` - owned by `specs/002-holyarrs-design-system/`.
- Adding the consistency script `fork/check-agents-paths.sh` - owned by `../006-check-agents-paths/`.
- Tables, routes, screens, permissions, scopes, part owners, Kid rules, components and message files - this phase edits documentation only.
- Files of HolyArrs - none are edited.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/AGENTS.md` | Modify | Replace the conditional code skill and design-system pointers with live paths and check commands. |
| `CLAUDE.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs`. |
| `AGENTS.override.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs`. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `fork/AGENTS.md` names the live code skill at `.skilled/skills/local-sk-code--holyarrs/SKILL.md` and its real folder `fork/sk-code--holyarrs/`, with the rule to change it in the same commit as the app. | `rg -n "local-sk-code--holyarrs" fork/AGENTS.md` and `rg -n "same commit" fork/AGENTS.md` each print at least one line and `test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && test -f fork/sk-code--holyarrs/SKILL.md` exits 0. |
| REQ-002 | `fork/AGENTS.md` names `design-system/START.md` and the check `node design-system/scripts/check.mjs`, run from the repository root. | `rg -n -e "design-system/START.md" -e "design-system/scripts/check.mjs" fork/AGENTS.md` prints at least two lines and `node design-system/scripts/check.mjs` exits 0. |
| REQ-003 | No conditional or future-folder wording remains for the skill or the design system in `fork/AGENTS.md`. | `! rg -n "conditional|future private skill|future design-system|not built yet|until .* built" fork/AGENTS.md` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-004 | The tool files are current and committed, and no file of HolyArrs changed. | `node fork/write-tool-rules.cjs --check` exits 0 and `git status --porcelain -- app docs deploy` prints nothing. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `rg -n "local-sk-code--holyarrs|design-system/START.md" fork/AGENTS.md` prints lines for both live paths.
- **SC-002**: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- **SC-003**: `git status --porcelain -- app docs deploy` prints nothing.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/` | The skill or design-system path may differ or the folder may be missing | Open the real `SKILL.md` and `START.md` before editing and use the live path that exists. The expected paths are `.skilled/skills/local-sk-code--holyarrs/SKILL.md` and `design-system/START.md`. |
| Risk | A path wraps across lines or names a stale folder after a later move | Medium | Keep each path verbatim in backticks on one line and run `bash fork/check-agents-paths.sh` in phase 6 after every repin. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None. The review note fixes the design-system folder as `design-system/` and the skill folder as `fork/sk-code--holyarrs/` with the link at `.skilled/skills/local-sk-code--holyarrs/`.
<!-- /ANCHOR:questions -->

---
