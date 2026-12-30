---
title: "Feature Specification: Phase 10: citation-checker-and-final-pass"
description: "Add one deterministic citation and skill checker, finish the package metadata and prove the HolyArrs code skill passes its own checks."
trigger_phrases:
  - "citation checker and final pass"
  - "phase 10 citation checker and final pass"
  - "holyarrs skill citation checker"
  - "holyarrs code skill final pass"
  - "validate holyarrs code skill"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: citation-checker-and-final-pass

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
| **Phase** | 10 of 10 |
| **Predecessor** | 009-checklists-templates-playbook |
| **Successor** | None |
| **Handoff Criteria** | The citation checker and its self-test pass, the skill contract keeps its single-hyphen name and required sections, and the private surface probes still detect HOLYARRS. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Add `scripts/check-citations.cjs`, update `README.md`, `SKILL.md`, `ROUTER.md` and `graph-metadata.json`, add `changelog/v0.1.8.0.md`, and run the checker, its self-test, the skill contract check and the private probes. No app code, table, route, test or upstream file changes. No step runs a `--fix` script, a hub guard or a leaf generator.

**Dependencies**:
- `specs/001-holyarrs-code-skill/009-checklists-templates-playbook` for the complete checklist, template and playbook corpus that the checker scans.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, `graph-metadata.json`, the `.skilled` link and the tracking of `fork/`.
- `specs/002-holyarrs-design-system` for the design system folder and `node design-system/scripts/check.mjs` named by the sync rule kept in `README.md`.
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` for the checked findings and review corrections.
- Read-only HolyArrs source at release 1.4.26 for the cited files and line bounds.

**Deliverables**:
- `scripts/check-citations.cjs` with default and `--self-test` modes.
- Updated `README.md`, `SKILL.md`, `ROUTER.md` and `graph-metadata.json`.
- `changelog/v0.1.8.0.md`.
- Passing final runs of all four test commands in `../phases.json`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The skill now holds many cited paths, line ranges, recipes, checklists and scenarios, so a release move or an edit can leave a stale citation or an em dash unnoticed. No command checks the citations and the required topics, so a broken skill can ship.

### Purpose
Add one deterministic checker for citations and wording, refresh the package metadata, and prove the skill passes its contract check and its surface probes before release.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/sk-code--holyarrs/scripts/check-citations.cjs 2>&1
ls: fork/sk-code--holyarrs/scripts/check-citations.cjs: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write `scripts/check-citations.cjs`, a dependency-free CommonJS Node script. It takes the repo root as its argument, scans the skill docs, checks source citation tags for file existence and line bounds, fails a reference or recipe file that has no tag, checks required topics, checks banned words and em dashes, prints a summary and returns 0, 1 or 2.
- Add a `--self-test` mode that runs fixed pass and fail cases in a temporary folder and prints `self-test: ok (9 cases)`.
- Update `README.md` with the checker command, the check list and the design system sync rule, and set it to the final skill version.
- Update `SKILL.md` and `ROUTER.md` with the checker pointer and final intent, and bump them to versions `0.1.8.0` and `1.0.8.0`.
- Update `graph-metadata.json`.
- Run all four phase test commands, repair only skill files that fail, add `changelog/v0.1.8.0.md` and commit the change.

### Out of Scope
- Any edit to a file of HolyArrs - the source stays read-only at release 1.4.26.
- Running `fork/repin.sh` or any other git write - a release move stays with the owner.
- A leaf manifest, hub guards and any `--fix` run of a script in `.skilled` - they rewrite files outside the skill that git cannot restore.
- CI workflow changes - the owner runs the checker before a skill release, as research open question 5 records.
- New reference, recipe, checklist, template or scenario content beyond fixes that the checker names, such as a missing source tag.
- Tables, routes, permissions, scopes, parts, screens and message files - this phase adds no app behavior and defines no table from `specs/context/decisions/shared-decisions.md`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/scripts/check-citations.cjs` | Create | Deterministic citation and wording checker with self-test |
| `fork/sk-code--holyarrs/README.md` | Modify | Add the checker command, check list and sync rule |
| `fork/sk-code--holyarrs/SKILL.md` | Modify | Add the checker pointer, set version `0.1.8.0` |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Add the check intent, set version `1.0.8.0` |
| `fork/sk-code--holyarrs/graph-metadata.json` | Modify | Add checker signals and final key files |
| `fork/sk-code--holyarrs/changelog/v0.1.8.0.md` | Create | Final release notes for the skill |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `scripts/check-citations.cjs` runs from the root of the repository with the repo root argument, exits 0 and prints a summary line that starts with `citations: ok`. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints a line starting `citations: ok`. |
| REQ-002 | The checker validates every source citation tag for file existence from the root of the repository, positive start line, non-reversed range and end line within the file. A tag reads `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`. A bad tag prints a failure line with file and line and exits 1. A file under `references/` or `recipes/` without any tag fails too. A bad argument exits 2. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` exits 0 and prints `self-test: ok (9 cases)`. |
| REQ-003 | The checker requires all sixteen topics named in the plan across the scanned corpus and fails when one is missing. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` covers a missing-topic case. |
| REQ-004 | The checker fails on any em dash or banned word from the case-sensitive whole-word list in `app/backend/cmd/holyarrs/words_test.go:14-15`, and the skill docs contain none. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `! rg -q '\x{2014}' fork/sk-code--holyarrs/references fork/sk-code--holyarrs/recipes fork/sk-code--holyarrs/assets fork/sk-code--holyarrs/manual-testing-playbook fork/sk-code--holyarrs/SKILL.md fork/sk-code--holyarrs/ROUTER.md fork/sk-code--holyarrs/README.md && echo clean` prints `clean`. |
| REQ-005 | `README.md` names the checker command and the design system sync rule. `SKILL.md` sets version `0.1.8.0` and names the checker. `ROUTER.md` sets version `1.0.8.0`, keeps the guarded functions and the `MACHINE ROUTER` section last, and routes a final check prompt. | `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/README.md && rg -q 'design-system' fork/sk-code--holyarrs/README.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && rg -q 'check-citations.cjs' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 1.0.8.0$' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`. |
| REQ-006 | `graph-metadata.json` carries the final checker signals and key file. | `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/graph-metadata.json && echo ok` prints `ok`. |
| REQ-007 | The skill contract keeps its single-hyphen name, version `0.1.8.0` and ROUTER link. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-008 | Every reference and recipe file carries at least one source tag. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' -g '*.md' fork/sk-code--holyarrs/references fork/sk-code--holyarrs/recipes` prints no lines. |
| REQ-009 | The final pass uses only the skill's own scripts and direct file checks, and the skill has no leaf manifest. | `test ! -e fork/sk-code--holyarrs/leaf-manifest.json && test ! -e fork/sk-code--holyarrs/leaf-aliases.json && echo ok` prints `ok`. |
| REQ-010 | The private surface and file-label probes detect HOLYARRS for the final skill. | `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The changelog entry records the checker and the final pass at version `0.1.8.0`. | `rg -q '0.1.8.0' fork/sk-code--holyarrs/changelog/v0.1.8.0.md && rg -q 'check-citations.cjs' fork/sk-code--holyarrs/changelog/v0.1.8.0.md && echo ok` prints `ok`. |
| REQ-012 | No file of HolyArrs changes during this phase. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` prints `citations: ok` and exits 0.
- **SC-002**: The checker self-test passes all nine cases.
- **SC-003**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens, version `0.1.8.0` and the `./ROUTER.md` link.
- **SC-004**: Every reference and recipe file carries a source tag, and no step ran a `--fix` script, a hub guard or a leaf generator.
- **SC-005**: The private surface and file-label probes detect HOLYARRS.
- **SC-006**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/009-checklists-templates-playbook` | The checker would scan an incomplete corpus and pass by accident | Finish phase 009 first and run the checker only after all references, recipes, checklists, templates and scenarios exist. |
| Risk | The banned-word scan flags a quoted upstream word in a citation or example | The checker fails on valid skill text or hides a real problem | Keep the skill prose free of the banned list and point to `words_test.go` and `check-words.mjs`. The self-test covers both the banned word and the em dash case. |
| Risk | A `--fix` run or a hub guard in `.skilled` rewrites manifests of other skills | `.skilled` is ignored by git in this checkout, so the files cannot be restored | Run only the skill scripts and direct file checks. |
| Risk | A move to a newer release shifts upstream line numbers | Citations go stale after a repin | No upstream file is edited. After each move rerun `check-citations.cjs .`, fix every reported path or range, bump the changelog and rerun the skill contract check and the private probes. |
| Risk | The packaging check compares the frontmatter name with the folder and would reject the deliberate single-hyphen name with the double-hyphen folder | Running it would fail because the frontmatter name `sk-code-holyarrs` differs from the folder `fork/sk-code--holyarrs` | No phase runs the packaging check that compares the name with the folder. Check the frontmatter name, version and ROUTER link directly and keep the folder, link and name fixed by `specs/context/decisions/shared-decisions.md` decision 13. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the checker run in CI? Decision: no CI change in this phase. The owner runs `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` before a skill release, as research open question 5 allows.
- Should the checker scan the changelog files? Decision: no. Changelog files record history and are not scanned for citations. Their shape and version follow the changelog template, while the citation and wording scan covers the current guidance corpus plus `SKILL.md`, `ROUTER.md` and `README.md`.
- Should the checker read the banned list from the app scripts at run time? Decision: no. It carries the same case-sensitive list as `words_test.go:14-15`, so it stays deterministic when the app tree moves, and the plan says to compare the two when a release move changes the list.
<!-- /ANCHOR:questions -->

---
