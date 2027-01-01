---
title: "Feature Specification: HolyArrs code skill"
description: "Give the fork a tested code skill that leads to the right HolyArrs rules and recipes."
trigger_phrases:
  - "holyarrs code skill phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "001-holyarrs-code-skill"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: HolyArrs code skill

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `main` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 001-holyarrs-code-skill |
| **Predecessor** | None |
| **Successor** | 002-holyarrs-design-system |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Work on the fork has no code skill, so every session reads HolyArrs from scratch and can miss its module, migration and wording rules.

### Purpose
Give the fork a tested code skill that leads to the right HolyArrs rules and recipes.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Scaffold and surface detection: The private HOLYARRS skill root keeps its single-hyphen name, is tracked in the repository, and its own probes detect HolyArrs work. Hub route visibility is blocked on compiled-route support.
- Backend references: A builder can read cited backend rules for modules, stores, migrations, routes, jobs, accounts, outbound and structure checks.
- Frontend references: A builder can read cited frontend rules for modules, state, routes, i18n, tokens, RTL, accessibility and tests.
- Build test and repin references: A builder can read cited rules for build, tests, browser tests, generated files, repairs and private-surface discovery.
- Backend and shared recipes: A builder has copy-ready recipes for the recurring backend changes.
- Frontend recipes: A builder has copy-ready recipes for the recurring frontend changes.
- Build test and repin recipes: A builder has recipes for strings, pages with browser tests, held-back features and release moves.
- Checklists templates and playbook: A builder can follow short checklists, copy tiny templates and run manual playbook scenarios.
- Citation checker and final pass: The skill checker catches stale or missing citations and the skill's own final checks pass.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `sk-code--holyarrs/SKILL.md` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/ROUTER.md` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/README.md` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/graph-metadata.json` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/scripts/detect-workspace-surface.cjs` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/scripts/check-file-labels.cjs` | Create or modify | 002-scaffold-surface-detection | Scaffold and surface detection |
| `sk-code--holyarrs/references/backend-modules-and-borders.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/backend-migrations-and-snapshots.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/backend-jobs-and-events.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/backend-accounts-and-kids.md` | Create or modify | 003-backend-references | Backend references |
| `sk-code--holyarrs/references/frontend/architecture-and-modules.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/frontend/state-and-runes.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/frontend/routes-and-guards.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Create or modify | 004-frontend-references | Frontend references |
| `sk-code--holyarrs/references/build-and-run.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/testing.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/structure-checks.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/browser-tests.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/generated-files.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/backend-repin-and-release-move.md` | Create or modify | 005-build-test-repin-references | Build test and repin references |
| `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/add-a-job-kind.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/add-an-event.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/add-an-outbound-call.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/add-a-kid-check.md` | Create or modify | 006-backend-and-shared-recipes | Backend and shared recipes |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/frontend/add-a-module.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/frontend/add-messages.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/frontend/add-state.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Create or modify | 007-frontend-recipes | Frontend recipes |
| `sk-code--holyarrs/references/recipes/add-strings.md` | Create or modify | 008-build-test-repin-recipes | Build test and repin recipes |
| `sk-code--holyarrs/references/recipes/add-a-page-and-test.md` | Create or modify | 008-build-test-repin-recipes | Build test and repin recipes |
| `sk-code--holyarrs/references/recipes/add-a-held-back-feature.md` | Create or modify | 008-build-test-repin-recipes | Build test and repin recipes |
| `sk-code--holyarrs/references/recipes/move-to-a-newer-release.md` | Create or modify | 008-build-test-repin-recipes | Build test and repin recipes |
| `sk-code--holyarrs/changelog/v0.1.6.0.md` | Create or modify | 008-build-test-repin-recipes | Build test and repin recipes |
| `sk-code--holyarrs/assets/checklists/backend-change-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/assets/checklists/frontend-change-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/assets/checklists/frontend-verify-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/assets/checklists/build-test-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/assets/checklists/new-feature-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/assets/checklists/repin-checklist.md` | Create or modify | 009-checklists-templates-playbook | Checklists templates and playbook |
| `sk-code--holyarrs/scripts/check-citations.cjs` | Create or modify | 010-citation-checker-and-final-pass | Citation checker and final pass |
| `sk-code--holyarrs/changelog/v0.1.8.0.md` | Create or modify | 010-citation-checker-and-final-pass | Citation checker and final pass |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-holyarrs-code-skill/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-scaffold-surface-detection/ | The private HOLYARRS skill root keeps its single-hyphen name, is tracked in the repository, and its own probes detect HolyArrs work. Hub route visibility is blocked on compiled-route support. | Draft |
| 3 | 003-backend-references/ | A builder can read cited backend rules for modules, stores, migrations, routes, jobs, accounts, outbound and structure checks. | Draft |
| 4 | 004-frontend-references/ | A builder can read cited frontend rules for modules, state, routes, i18n, tokens, RTL, accessibility and tests. | Draft |
| 5 | 005-build-test-repin-references/ | A builder can read cited rules for build, tests, browser tests, generated files, repairs and private-surface discovery. | Draft |
| 6 | 006-backend-and-shared-recipes/ | A builder has copy-ready recipes for the recurring backend changes. | Draft |
| 7 | 007-frontend-recipes/ | A builder has copy-ready recipes for the recurring frontend changes. | Draft |
| 8 | 008-build-test-repin-recipes/ | A builder has recipes for strings, pages with browser tests, held-back features and release moves. | Draft |
| 9 | 009-checklists-templates-playbook/ | A builder can follow short checklists, copy tiny templates and run manual playbook scenarios. | Draft |
| 10 | 010-citation-checker-and-final-pass/ | The skill checker catches stale or missing citations and the skill's own final checks pass. | Draft |
| 11 | 011-skill-standard/ | The code skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-holyarrs-code-skill | 002-scaffold-surface-detection | The owner approved the phase list | Approval recorded in this file |
| 002-scaffold-surface-detection | 003-backend-references | The private HOLYARRS skill root keeps its single-hyphen name, is tracked in the repository, and its own probes detect HolyArrs work. Hub route visibility is blocked on compiled-route support. | Every Verify line in `tasks.md` of 002-scaffold-surface-detection passes |
| 003-backend-references | 004-frontend-references | A builder can read cited backend rules for modules, stores, migrations, routes, jobs, accounts, outbound and structure checks. | Every Verify line in `tasks.md` of 003-backend-references passes |
| 004-frontend-references | 005-build-test-repin-references | A builder can read cited frontend rules for modules, state, routes, i18n, tokens, RTL, accessibility and tests. | Every Verify line in `tasks.md` of 004-frontend-references passes |
| 005-build-test-repin-references | 006-backend-and-shared-recipes | A builder can read cited rules for build, tests, browser tests, generated files, repairs and private-surface discovery. | Every Verify line in `tasks.md` of 005-build-test-repin-references passes |
| 006-backend-and-shared-recipes | 007-frontend-recipes | A builder has copy-ready recipes for the recurring backend changes. | Every Verify line in `tasks.md` of 006-backend-and-shared-recipes passes |
| 007-frontend-recipes | 008-build-test-repin-recipes | A builder has copy-ready recipes for the recurring frontend changes. | Every Verify line in `tasks.md` of 007-frontend-recipes passes |
| 008-build-test-repin-recipes | 009-checklists-templates-playbook | A builder has recipes for strings, pages with browser tests, held-back features and release moves. | Every Verify line in `tasks.md` of 008-build-test-repin-recipes passes |
| 009-checklists-templates-playbook | 010-citation-checker-and-final-pass | A builder can follow short checklists, copy tiny templates and run manual playbook scenarios. | Every Verify line in `tasks.md` of 009-checklists-templates-playbook passes |
| 010-citation-checker-and-final-pass | 011-skill-standard | The code skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check. | Every Verify line in `tasks.md` of 011-skill-standard passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
