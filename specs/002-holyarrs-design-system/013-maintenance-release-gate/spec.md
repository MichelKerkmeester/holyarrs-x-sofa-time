---
title: "Feature Specification: Maintenance loop and release gate for the HolyArrs design system"
description: "Add version checks, a release diff report, a planned-list gate and written maintenance guides so the design system stays true across code changes and newer HolyArrs releases."
trigger_phrases:
  - "maintenance release gate"
  - "holyarrs design system release checks"
  - "design system planned gate"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 13: maintenance-release-gate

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
| **Phase** | 13 of 14 |
| **Predecessor** | 012-page-docs-settings |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 13** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add version and release checks, the planned-list gate, maintenance guides and the release baseline step in `guides/releases.md`. Do not edit app source, tables, routes, page docs, upstream files or earlier check logic beyond the listed hooks.

**Dependencies**:
- `specs/002-holyarrs-design-system/012-page-docs-settings/` for the completed page docs and guides.
- `specs/002-holyarrs-design-system/007-shape-words-and-driver/` for `check.mjs` and the single check command.
- `specs/002-holyarrs-design-system/003-token-export-and-guide/`, `004-manifest-and-part-pages/`, `005-capture-screenshots/` and `010-icons-guides-front-pages/` for the exporters, manifests, pictures and icon checks this loop runs.
- `specs/001-holyarrs-code-skill/` for the same-change sync rule and release move reference.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- `guides/keeping-it-true.md` and `guides/releases.md`.
- `scripts/check-version.mjs` with `test_check_version.mjs`.
- `scripts/release-diff.mjs` with `test_release_diff.mjs`.
- Planned-list gate and `planned.md` sync in `build-manifest.mjs` and `check-pages.mjs`.
- Version pin in `version.json`, driver update in `check.mjs`, front page links in `README.md` and `START.md`.
- Release baseline step in `design-system/guides/releases.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The design system folder has no check that its documented baseline matches the current HolyArrs release, no report of what a newer release changed, and no gate that keeps planned concept parts out of existing manifests. A code change or release move can silently leave tokens, parts, routes and pictures stale.

### Purpose
Keep the design system true across code changes and newer HolyArrs releases with version checks, a release diff report, a planned-list gate and one written maintenance loop.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ cat VERSION
$ ls design-system/scripts/check-version.mjs design-system/scripts/release-diff.mjs design-system/guides/keeping-it-true.md design-system/guides/releases.md 2>&1
$ rg -n 'design-system' app/frontend/package.json docs/dev/testing.md || true
1.4.26
ls: design-system/guides/keeping-it-true.md: No such file or directory
ls: design-system/guides/releases.md: No such file or directory
ls: design-system/scripts/check-version.mjs: No such file or directory
ls: design-system/scripts/release-diff.mjs: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Pin `version.json` to the release `VERSION` and the source commit, and check the version in `check.mjs`.
- Add `release-diff.mjs` to report added, removed, renamed and changed parts, props, tokens, icons and routes between two releases.
- Add the planned-list gate so a planned id never enters `components.json`, `pages/pages.json` or generated lists, and keep `planned.md` in sync with `planned.json`.
- Write `guides/keeping-it-true.md` and `guides/releases.md`, and link them from `README.md` and `START.md`.
- Define the `Refresh step` for interface changes once, in `guides/keeping-it-true.md`, as `plan.md` writes it.
- Put the release baseline step in `guides/releases.md` only.
- Update the code skill in the same change when this phase changes a shared rule, with both in one commit.

### Out of Scope
- App source, tables, migrations, backend routes, tokens, UI parts, theme schema and messages - read only.
- New feature screens from `specs/context/holyarrs/concept/` - owned by the feature topic folders.
- Publishing anything or changing the running HolyArrs on the NAS.
- Replacing the token, manifest, page, link, shape or icon checks from earlier phases.
- Editing `app/frontend/package.json` or any file under `docs/dev` - review note 002 keeps upstream files untouched and the check command is `node design-system/scripts/check.mjs`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/guides/keeping-it-true.md` | Create | Same-commit rule, change types, commands and stale picture handling. |
| `design-system/guides/releases.md` | Create | Baseline bump, release diff, recapture and release move steps. |
| `design-system/scripts/check-version.mjs` | Create | Compare `version.json` with `VERSION`. |
| `design-system/scripts/test_check_version.mjs` | Create | Tests for version match, mismatch and planned-gate leak rejection. |
| `design-system/scripts/release-diff.mjs` | Create | Report added, removed, renamed and changed parts, props, tokens, icons and routes between two refs. |
| `design-system/scripts/test_release_diff.mjs` | Create | Fixture test for renamed token, prop and route. |
| `design-system/scripts/check.mjs` | Modify | Run the version check first, add `check-icons.mjs` last and keep the full check order. |
| `design-system/scripts/build-manifest.mjs` | Modify | Enforce the planned-id gate and sync `planned.md`. |
| `design-system/scripts/check-pages.mjs` | Modify | Enforce the planned-id gate on `pages/pages.json`. |
| `design-system/version.json` | Modify | Hold `holyarrsVersion` and `sourceCommit`. |
| `design-system/planned.json` | Modify | Final planned-parts schema and entries. |
| `design-system/planned.md` | Modify | Generated table from `planned.json`. |
| `design-system/README.md` | Modify | Add maintenance links, commands and version line. |
| `design-system/START.md` | Modify | Add maintenance and release rows. |
| `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Modify only when a shared rule changes | Keep the code skill in step in the same change. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `version.json` holds `holyarrsVersion` matching `VERSION` and a 40-character lowercase hex `sourceCommit`. `check-version.mjs` exits 0 on a match and exits 1 on a mismatch or bad file. | `node design-system/scripts/check-version.mjs` prints `version ok 1.4.26` and exits 0. `node --test design-system/scripts/test_check_version.mjs` exits 0 and proves a mismatch exits 1. |
| REQ-002 | `release-diff.mjs` accepts two refs as `old..new` and reports added, removed, renamed and changed parts, props, tokens, icons and routes. It exits 0 for valid refs and 2 for bad usage or a missing ref. | `node design-system/scripts/release-diff.mjs 1.4.23..1.4.26` prints lines for `tokens:`, `parts:`, `icons:` and `routes:`. `node --test design-system/scripts/test_release_diff.mjs` exits 0 and reports a renamed token, prop and route. |
| REQ-003 | `planned.json` uses fields `id`, `name`, `status`, `conceptRef` and `notes`. `planned.md` is the generated table from it. `build-manifest.mjs` and `check-pages.mjs` fail when a planned id equals any string value in `components.json` or `pages/pages.json`. | `node design-system/scripts/build-manifest.mjs --check` exits 0 on a clean tree. The fixture in `test_check_version.mjs` exits 1 for a planned id inserted in either manifest. |
| REQ-004 | `check.mjs` runs `check-version.mjs` first, keeps the seven earlier steps including `capture-screenshots.mjs --check`, and adds `check-icons.mjs` last. | `node design-system/scripts/check.mjs` exits 0 and `rg -n 'check-version|capture-screenshots|check-icons' design-system/scripts/check.mjs` prints three lines. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | `guides/keeping-it-true.md` records the same-commit rule, change types, local commands and stale picture handling. `guides/releases.md` records baseline bump, release diff, recapture, scoped diff inspection and conflict handling. | `rg -n 'same commit' design-system/guides/keeping-it-true.md` and `rg -n 'release-diff.mjs' design-system/guides/releases.md` each print at least one line. |
| REQ-006 | `guides/releases.md` holds the release baseline step with the design check command and the release diff. | `rg -n 'Release baseline step' design-system/guides/releases.md` prints at least one line and `rg -n 'node design-system/scripts/check.mjs' design-system/guides/releases.md` prints at least one line. |
| REQ-007 | `README.md` and `START.md` link both maintenance guides and state the pinned version. | `rg -l 'keeping-it-true.md' design-system/README.md design-system/START.md` prints two paths. |
| REQ-008 | When this phase records a shared rule change, the same change updates the code skill reference, under `fork/sk-code--holyarrs/references/frontend/`. | `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line. |
| REQ-009 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T025 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-010 | A rename is reported only for one clear pair, and the planned-id check exists once. | The diff test gives two candidates for one removed token and sees `removed` and `added`. `rg -l 'planned id leaked' design-system/scripts --glob '*.mjs' --glob '!test_*'` prints one path. |
| REQ-011 | `guides/keeping-it-true.md` defines the one `Refresh step` of `plan.md` with its exact commands (shared decision 96), and `START.md` links to it. | `for c in 'build-manifest.mjs --apply' 'component-pages.mjs --apply' 'component-links.mjs --apply' 'capture-screenshots.mjs --apply' 'check-icons.mjs' 'check.mjs'; do rg -qF -- "$c" design-system/guides/keeping-it-true.md || echo "missing $c"; done` prints nothing and `rg -n 'Refresh step' design-system/START.md` prints at least one line. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node design-system/scripts/check-version.mjs` prints `version ok 1.4.26`.
- **SC-002**: `node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs` exits 0.
- **SC-003**: The planned-id gate rejects a leaked id in `components.json` and in `pages/pages.json` and passes a clean tree.
- **SC-004**: `node design-system/scripts/check.mjs` exits 0.
- **SC-005**: `rg -n 'Release baseline step' design-system/guides/releases.md` prints at least one line.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Predecessor `specs/002-holyarrs-design-system/012-page-docs-settings/` | Med | Run after all page docs and guides exist. The gate and diff script read their lists. |
| Dependency | `specs/002-holyarrs-design-system/007-shape-words-and-driver/` for `check.mjs` | Med | Keep `check.mjs` callable on its own. Call it with `node design-system/scripts/check.mjs` from the repository root. Do not add an npm script here. |
| Dependency | `specs/001-holyarrs-code-skill/` for the sync rule | Low | Update only the named frontend reference when a shared rule changes. |
| Risk | A newer release changes its own release docs or `VERSION` and the baseline guide drifts | Med | `check-version.mjs` fails until `version.json` matches `VERSION`, and `guides/releases.md` holds the full baseline loop. No upstream file is edited here. |
| Risk | `release-diff.mjs` calls a renamed item removed plus added or guesses a rename wrongly | Med | Match renames only by one clear rule and keep the fixture test for token, prop and route renames. Fall back to removed plus added when unsure. |
| Risk | The planned-id gate rejects a valid manifest because a short id matches a substring | Med | Compare full string values in parsed JSON, never raw substrings. Test a clean manifest beside the leak fixture. |
| Risk | HolyArrs CI does not run design system checks, so the gate can be skipped | High | Document `node design-system/scripts/check.mjs` in `guides/releases.md` and `guides/keeping-it-true.md`. The written baseline loop is the gate until CI is changed upstream. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Where does `sourceCommit` come from? Decision: use `git rev-parse <release-tag>^{commit}` in our HolyArrs fork and store the 40-character lowercase hex string in `version.json`.
- Should `release-diff.mjs` fail a release when it finds changes? Decision: no. It prints the report and exits 0 for valid refs so the maintainer can inspect and update docs. Bad usage or a missing ref exits 2.
- Should the planned-id gate compare substrings? Decision: no. It walks parsed JSON string values and compares exact strings. That avoids a short id blocking an unrelated name.
<!-- /ANCHOR:questions -->

---
