---
title: "Feature Specification: HolyArrs Git skill"
description: "One Git skill for our public fork of HolyArrs and for clean contributions to HolyArrs, with a check for private details before anything goes public."
trigger_phrases:
  - "holyarrs git skill phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "004-holyarrs-git-skill"
    last_updated_at: "2026-12-30T06:00:00Z"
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

# Feature Specification: HolyArrs Git skill

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 2 |
| **Priority** | P0 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 004-holyarrs-git-skill |
| **Predecessor** | 003-fork-agents-file |
| **Successor** | 005-holyarrs-cli |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Our fork becomes public as one repository that holds code, tools and specs, and some fixes may go to HolyArrs. Nothing keeps private details out of a push, keeps our fork out of a contribution, or keeps the rules of HolyArrs.

### Purpose
One skill, `sk-git--holyarrs`, with a mode for our repository and a mode for HolyArrs. It builds on `sk-git` and repeats none of it. It is groundwork and is built before the CLI, because later phases commit with it.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level besides `goal.md` and `phases.json`. All detailed planning lives in the child phase folders listed below.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Skill skeleton and modes: The skill sk-git--holyarrs exists, picks the fork or contribute mode from the remote and the goal, asks when unclear, and its tests run on local bare repositories.
- Private details check: check-private.sh finds secrets, private paths, addresses, names and forbidden files in commits, whole histories and texts, never prints the found value and stops when it cannot check.
- Fork mode: In fork mode the skill starts work, makes small signed commits, checks a push and prints its command, carries a repin to a forced push that only the owner runs, and proves that the HolyArrs workflows stay off.
- Contribute mode: In contribute mode the skill carries one fix to a clean branch from upstream/main, checks it and every text, and posts nothing without a yes for that exact text.
- Playbook and final pass: The playbook covers both modes and the safety stops, the skill check passes, and fork/AGENTS.md sends every Git job to the skill.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `sk-git--holyarrs/SKILL.md` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/ROUTER.md` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/README.md` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/graph-metadata.json` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/changelog/v0.1.0.0.md` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/scripts/lib.sh` | Create or modify | 002-skill-skeleton-and-modes | Skill skeleton and modes |
| `sk-git--holyarrs/scripts/check-private.sh` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/assets/private-patterns.tsv` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/assets/forbidden-paths.txt` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/assets/private-allow.tsv` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/references/recipes/check-private.md` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/tests/test-check-private.sh` | Create or modify | 003-private-details-check | Private details check |
| `sk-git--holyarrs/references/mode-fork.md` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/references/recipes/start-work.md` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/references/recipes/commit.md` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/references/recipes/push.md` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/references/recipes/repin.md` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/scripts/push-check.sh` | Create or modify | 004-fork-mode | Fork mode |
| `sk-git--holyarrs/references/mode-contribute.md` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/references/recipes/take-over-a-fix.md` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/references/recipes/prepare-issue.md` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/references/recipes/prepare-pull-request.md` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/references/recipes/answer-review.md` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/scripts/check-upstream-rules.sh` | Create or modify | 005-contribute-mode | Contribute mode |
| `sk-git--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
| `sk-git--holyarrs/manual-testing-playbook/fork-mode.md` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
| `sk-git--holyarrs/manual-testing-playbook/contribute-mode.md` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
| `sk-git--holyarrs/manual-testing-playbook/safety.md` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
| `sk-git--holyarrs/scripts/check-skill.sh` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
| `sk-git--holyarrs/tests/test-check-skill.sh` | Create or modify | 006-playbook-and-final-pass | Playbook and final pass |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder.

| Phase | Folder | Focus | Status |
|---|---|---|---|
| 1 | 001-research-holyarrs-git-skill/ | Research: how HolyArrs takes work, how the public fork is kept, and which build phases follow | Complete |
| 2 | 002-skill-skeleton-and-modes/ | The skill sk-git--holyarrs exists, picks the fork or contribute mode from the remote and the goal, asks when unclear, and its tests run on local bare repositories. | Draft |
| 3 | 003-private-details-check/ | check-private.sh finds secrets, private paths, addresses, names and forbidden files in commits, whole histories and texts, never prints the found value and stops when it cannot check. | Draft |
| 4 | 004-fork-mode/ | In fork mode the skill starts work, makes small signed commits, checks a push and prints its command, carries a repin to a forced push that only the owner runs, and proves that the HolyArrs workflows stay off. | Draft |
| 5 | 005-contribute-mode/ | In contribute mode the skill carries one fix to a clean branch from upstream/main, checks it and every text, and posts nothing without a yes for that exact text. | Draft |
| 6 | 006-playbook-and-final-pass/ | The playbook covers both modes and the safety stops, the skill check passes, and fork/AGENTS.md sends every Git job to the skill. | Draft |
| 7 | 007-skill-standard/ | The Git skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|---|---|---|---|
| 001-research-holyarrs-git-skill | 002-skill-skeleton-and-modes | The owner approved the phase list | Approval recorded in this file |
| 002-skill-skeleton-and-modes | 003-private-details-check | The skill sk-git--holyarrs exists, picks the fork or contribute mode from the remote and the goal, asks when unclear, and its tests run on local bare repositories. | Every Verify line in `tasks.md` of 002-skill-skeleton-and-modes passes |
| 003-private-details-check | 004-fork-mode | check-private.sh finds secrets, private paths, addresses, names and forbidden files in commits, whole histories and texts, never prints the found value and stops when it cannot check. | Every Verify line in `tasks.md` of 003-private-details-check passes |
| 004-fork-mode | 005-contribute-mode | In fork mode the skill starts work, makes small signed commits, checks a push and prints its command, carries a repin to a forced push that only the owner runs, and proves that the HolyArrs workflows stay off. | Every Verify line in `tasks.md` of 004-fork-mode passes |
| 005-contribute-mode | 006-playbook-and-final-pass | In contribute mode the skill carries one fix to a clean branch from upstream/main, checks it and every text, and posts nothing without a yes for that exact text. | Every Verify line in `tasks.md` of 005-contribute-mode passes |
| 006-playbook-and-final-pass | 007-skill-standard | The Git skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check. | Every Verify line in `tasks.md` of 007-skill-standard passes |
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
