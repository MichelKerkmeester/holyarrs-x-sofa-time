---
title: "Feature Specification: Playbook and final pass"
description: "Scenarios that show the skill on stand-in remotes, a check that the skill is complete, and one pointer in the fork rules."
trigger_phrases:
  - "playbook and final pass"
  - "git skill phase 6"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: playbook-and-final-pass

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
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

**Scope Boundary**: Playbook, a completeness check, readme and one pointer. No new job or rule.

**Dependencies**:
- `004/contribute-mode`.
- `003/add-fork-rules` fills `## Commits` of `fork/AGENTS.md`.

**Deliverables**:
- A playbook with three scenario files.
- `check-skill.sh` and its test.
- The pointer under `## Commits`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Without scenarios nobody can tell how the skill behaves with a person, and a tool started in the repository root does not know that the skill exists.

### Purpose
A finished skill that every later phase commits with.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls fork
README.md
repin.sh
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Playbook index and three files: fork mode (commit, push check, repin), contribute mode (take over a fix, issue, pull request, review), safety (asks on an unclear mode, stops on a private word, refuses to post without a yes, never ticks the CLA box, never runs a forced push). Each scenario names the prompt, the stand-in set-up and the pass rule.
- `check-skill.sh` checks that the nine recipes exist, that each is routed in `ROUTER.md`, that each script has a test and that each relative link resolves. A script has a test when a file in `tests/` runs or sources it, also through the recipe that the test follows. So `lib.sh` counts through the tests of the scripts that source it, and `start-contribution.sh` through `test-take-over.sh`.
- Add to `## Commits` of `fork/AGENTS.md`: Git work follows `fork/sk-git--holyarrs/SKILL.md`. Then run `node fork/write-tool-rules.cjs` and `bash fork/check-agents-paths.sh` when it exists, and commit the changed copies.

### Out of Scope
- New jobs or rules.
- Running a scenario against GitHub.
- `fork/README.md`, which topic 003 owns.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/sk-git--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Create | Index |
| `fork/sk-git--holyarrs/manual-testing-playbook/fork-mode.md` | Create | Scenarios |
| `fork/sk-git--holyarrs/manual-testing-playbook/contribute-mode.md` | Create | Scenarios |
| `fork/sk-git--holyarrs/manual-testing-playbook/safety.md` | Create | Scenarios |
| `fork/sk-git--holyarrs/scripts/check-skill.sh` | Create | Completeness check |
| `fork/sk-git--holyarrs/tests/test-check-skill.sh` | Create | Finds a missing recipe |
| `fork/sk-git--holyarrs/README.md` | Modify | Scripts and tests |
| `fork/sk-git--holyarrs/SKILL.md` | Modify | Version `0.5.0.0` and success rules |
| `fork/sk-git--holyarrs/changelog/v0.5.0.0.md` | Create | Notes |
| `fork/AGENTS.md` | Modify | Pointer under `## Commits` |
| `CLAUDE.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs` |
| `AGENTS.override.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | Every job has a recipe, a route and every script a test. | `bash fork/sk-git--holyarrs/scripts/check-skill.sh` prints `OK: check-skill`. |
| REQ-002 | All tests pass together. | `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0. |
| REQ-003 | The fork rules point at the skill, and the tool files are up to date. | `rg -n 'fork/sk-git--holyarrs/SKILL.md' fork/AGENTS.md` prints a line and `node fork/write-tool-rules.cjs --check` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-004 | The safety scenarios are run once with a person and pass. | Each scenario of `safety.md` has its result recorded in `tasks.md`. |
| REQ-005 | The skill check fails when a recipe is missing. | `bash fork/sk-git--holyarrs/tests/test-check-skill.sh` removes one recipe in a copy and expects exit 1. |
| REQ-006 | The files of the skill pass the comment check of HolyArrs. | `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0 after the commit. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `check-skill.sh` and `run-all.sh` pass.
- **SC-002**: A tool started in the repository root names the skill when asked how to commit.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | `003/add-fork-rules` | No `## Commits` text to extend | Wait for it. |
| Risk | A scenario is read as permission to act on a real repository | Real post or push | Every scenario runs on stand-in repositories and says so first. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block.
<!-- /ANCHOR:questions -->

---

