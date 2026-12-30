---
title: "Feature Specification: Phase 2: scaffold-surface-detection"
description: "Create the HOLYARRS code skill root in fork/, its surface metadata and its detection scripts so the sk-code hub detects HolyArrs work."
trigger_phrases:
  - "scaffold surface detection"
  - "phase 2 scaffold surface detection"
  - "holyarrs code skill scaffold"
  - "holyarrs surface detection"
  - "create holyarrs skill root"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: scaffold-surface-detection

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
| **Phase** | 2 of 10 |
| **Predecessor** | 001-research-holyarrs-code-skill |
| **Successor** | 003-backend-references |
| **Handoff Criteria** | The skill contract keeps its single-hyphen name and required files, the surface probe prints HOLYARRS, and the file-label probe labels the package file HOLYARRS. Hub route visibility for private surfaces is recorded as blocked on compiled-route support. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Create only the skill scaffold and surface detection under `fork/sk-code--holyarrs/` and its local link `.skilled/skills/local-sk-code--holyarrs`, which is never committed. No file of HolyArrs is edited. No app code, reference document, recipe, checklist or citation checker is written here.

**Dependencies**:
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` for the checked findings and approved phase list in `phases.json`.
- Read-only HolyArrs source at release 1.4.26. Version in `VERSION`.
- `.skilled/skills/sk-code/sk-code-quality/scripts/lib/gate-files.cjs`, which the file-label probe reads and never changes.
- Read-only structure example `reference/transcriber/sk-code--skilled-transcriber`.

**Deliverables**:
- The skill tracked in the one public repository, with the ignore rules of `fork/.gitignore` and `specs/.gitignore` checked and no file of HolyArrs edited.
- `SKILL.md`, `ROUTER.md`, `README.md` and `graph-metadata.json`.
- `scripts/detect-workspace-surface.cjs` and `scripts/check-file-labels.cjs`.
- `changelog/README.md`, `changelog/v0.1.0.0.md`, `manual-testing-playbook/manual-testing-playbook.md`, `benchmark/README.md` and `benchmark/reports/README.md`.
- Local link `.skilled/skills/local-sk-code--holyarrs`, never committed, to `fork/sk-code--holyarrs`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
There is no private HolyArrs code skill today. The sk-code hub has no HOLYARRS surface to detect, its compiled route has no scan of private `local-*` skill metadata, and sessions have no skill router that points to HolyArrs release 1.4.26 rules.

### Purpose
Create the private HOLYARRS skill root with tested surface detection so its own probes identify HolyArrs work before reference files are added. Hub route visibility for private surfaces stays blocked on compiled-route support.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls -ld fork/sk-code--holyarrs .skilled/skills/local-sk-code--holyarrs 2>&1
ls: .skilled/skills/local-sk-code--holyarrs: No such file or directory
ls: fork/sk-code--holyarrs: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create the private skill root at `fork/sk-code--holyarrs/` and link it at `.skilled/skills/local-sk-code--holyarrs`, so the workspace stands in `fork/` and never edits the upstream source.
- Write `SKILL.md`, `ROUTER.md` and `README.md` for the standalone class-S skill. The frontmatter name is `sk-code-holyarrs`, with single hyphens, as the Transcriber skill uses, and the version is `0.1.0.0`. The folder is `fork/sk-code--holyarrs` and the link is `.skilled/skills/local-sk-code--holyarrs`. The name differs from the folder on purpose, and no phase runs the packaging check that compares them.
- Write `graph-metadata.json` with `family: sk-code`, `surface_detection` label `HOLYARRS`, role `specific`, HolyArrs-specific path, file and content markers, and a `fileLabels` regression for `app/frontend/package.json`.
- Keep `fork/` as a plain folder of the one public repository (shared decision 139). The code skill, `fork/AGENTS.md`, `fork/README.md` and the check scripts are kept there. `fork/.gitignore` and `specs/.gitignore` hold only what that decision says, so this phase checks them and adds no rule of its own. Git on this machine ignores the tool folder `.skilled` through `.git/info/exclude` when it does not already. No private detail goes into a file of `fork/`. The builder commits on the machine and pushes nothing.
- Add the two CommonJS probe scripts, the changelog files, the playbook index and the benchmark layout files that the standalone shape needs.

### Out of Scope
- Backend and frontend references - phases 003 and 004 add them.
- Build and repin references, recipes, checklists and the citation checker - phases 005 to 010 add them.
- Any edit to a file of HolyArrs - the source stays read-only at release 1.4.26.
- Hub route visibility for private surfaces - blocked on compiled-route support. No phase runs the compiled route probe.
- A leaf manifest, hub guards and any `--fix` run of a script in `.skilled` - the skill is checked with its own scripts only.
- Tables, routes, screens and app messages - this phase adds no app behavior.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/SKILL.md` | Create | Skill contract, required sections and ROUTER link |
| `fork/sk-code--holyarrs/ROUTER.md` | Create | Sibling machine router with the initial intent map |
| `fork/sk-code--holyarrs/README.md` | Create | Skill overview and local checks |
| `fork/sk-code--holyarrs/graph-metadata.json` | Create | Advisor identity, HOLYARRS surface block and file label row |
| `fork/sk-code--holyarrs/scripts/detect-workspace-surface.cjs` | Create | Surface probe for a project directory |
| `fork/sk-code--holyarrs/scripts/check-file-labels.cjs` | Create | File label regression probe |
| `fork/sk-code--holyarrs/changelog/README.md` | Create | Changelog index for the private skill |
| `fork/sk-code--holyarrs/changelog/v0.1.0.0.md` | Create | First release notes |
| `fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Create | Playbook index for routing and detection scenarios |
| `fork/sk-code--holyarrs/benchmark/README.md` | Create | Benchmark run layout |
| `fork/sk-code--holyarrs/benchmark/reports/README.md` | Create | Empty run index |
| `.skilled/skills/local-sk-code--holyarrs` | Create | Local link to `fork/sk-code--holyarrs`, never committed |
| `.git/info/exclude` | Modify when needed | Keeps `.skilled` out of `git status` on this machine |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The skill root and its local link exist. | `test -f fork/sk-code--holyarrs/SKILL.md && test -L .skilled/skills/local-sk-code--holyarrs && echo ok` prints `ok`. |
| REQ-002 | The standalone skill contract has frontmatter name `sk-code-holyarrs` with single hyphens, version `0.1.0.0`, the required sections and a `./ROUTER.md` link. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.0.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-003 | `graph-metadata.json` declares `family: sk-code`, a `surface_detection` block with label `HOLYARRS`, role `specific` and non-empty path, file and content markers, plus a `fileLabels` row for `app/frontend/package.json` that requires `HOLYARRS`. | `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 and prints a JSON line whose `labels` list contains `HOLYARRS`. |
| REQ-004 | `detect-workspace-surface.cjs` accepts a project directory, reads the skill surface metadata and prints the matching label or `null`. | `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS`. |
| REQ-005 | The two private skill probes are the phase detection gate. Hub route visibility for private surfaces is not claimed and is recorded as blocked on compiled-route support. | `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS` in its labels. No phase command runs the compiled route probe. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | `fork/` is no repository of its own. The skill is tracked, the link is ignored and no file of HolyArrs is edited. | `! test -e fork/.git && test -n "$(git ls-files fork/sk-code--holyarrs/SKILL.md)" && git check-ignore -q .skilled/skills/local-sk-code--holyarrs && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore && echo ok` prints `ok`. |
| REQ-007 | The changelog, playbook and benchmark files required by the standalone shape exist. | `test -f fork/sk-code--holyarrs/changelog/v0.1.0.0.md && test -f fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && test -f fork/sk-code--holyarrs/benchmark/reports/README.md && echo ok` prints `ok`. |
| REQ-008 | No file of HolyArrs changes and the new skill files are committed. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore && test -z "$(git status --porcelain -- app docs deploy fork/sk-code--holyarrs)" && test -n "$(git ls-files fork/sk-code--holyarrs/SKILL.md)" && echo clean` prints `clean`. |
| REQ-009 | The surface probe answers for other folders too: a plain copy of HolyArrs without `fork/` is detected and an empty folder is not. | T022 in `tasks.md` prints `HOLYARRS` for a copy of the release in a new folder and `null` for an empty folder. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `fork/sk-code--holyarrs/SKILL.md` keeps the frontmatter name `sk-code-holyarrs` with single hyphens, version `0.1.0.0` and the `./ROUTER.md` link.
- **SC-002**: The surface probe prints `HOLYARRS` for the root of the repository and `null` for a directory with no HolyArrs markers.
- **SC-003**: The file-label probe prints one JSON line with `HOLYARRS` for `app/frontend/package.json`.
- **SC-004**: The private skill probes detect HOLYARRS. Hub route visibility for private surfaces is recorded as blocked on compiled-route support.
- **SC-005**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | The private skill link rule in `.skilled/skills/sk-code/README.md:170-178` | The skill probes cannot see the skill if the link is missing | Create the link as `../../fork/sk-code--holyarrs` and add `$PWD/fork` to `SPECKIT_PRIVATE_SKILL_ROOTS` for advisor processes. |
| Dependency | `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` | Scope can drift from the approved phase list | Follow `specs/001-holyarrs-code-skill/phases.json` and keep all other phases out of this change. |
| Risk | The folder name and the frontmatter name differ on purpose | The packaging check compares the name with the folder and would reject the pair | Keep the folder `fork/sk-code--holyarrs`, the link `.skilled/skills/local-sk-code--holyarrs`, and `name`, `skill_id` and `workflowMode` as `sk-code-holyarrs`. No phase runs the packaging check that compares the name with the folder. |
| Risk | The compiled route reads only `.opencode/skills/sk-code` and has no scan of private `local-*` metadata | The hub route cannot list HOLYARRS in this lab | Record hub route visibility for private surfaces as blocked on compiled-route support and use the skill probes as the detection gate. |
| Risk | Broad markers catch unrelated repositories | The hub routes unrelated work to HOLYARRS | Use HolyArrs-specific path markers such as `fork/repin.sh` and `app/frontend/src/structure-graph.ts` plus specific content markers such as `holyarrs` and `tools/structurecheck`. |
| Risk | A `--fix` run or a hub guard in `.skilled` rewrites manifests of other skills | `.skilled` is ignored by git in this checkout, so the leaf walker drops its files and nothing can restore them | Run no `--fix` script, hub guard or leaf generator. Check the skill with its own scripts. |
| Risk | The tool folder `.skilled` shows as untracked | `fork/repin.sh` refuses to run while `git status` shows a change | Name `/.skilled/` in `.git/info/exclude` when git does not ignore it yet. No file of HolyArrs changes. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the private link be tracked? Decision: no. The link stands in `.skilled`, which git on this machine ignores, and stays local. The skill files themselves are tracked.
- Which reference doc version should later phases use? Decision: use `1.0.0.0` for reference documents, as the Transcriber references do, and use the skill version such as `0.1.1.0` for changelog entries.
- Should the skill scripts depend on the OpenCode plugin file? Decision: no. The workspace probe reads its own `graph-metadata.json` so it also runs in this lab checkout, where `.opencode` is absent.
<!-- /ANCHOR:questions -->

---
