---
title: "Goal: HolyArrs code skill"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "001-holyarrs-code-skill"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: HolyArrs code skill

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder of the fork has a tested code skill that leads to the right HolyArrs 1.4.26 rules and recipes.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The skill is `sk-code--holyarrs`, linked as `local-sk-code--holyarrs`, with name `sk-code-holyarrs` (shared decision 13). |
| D2 | No file of HolyArrs changes. |
| D3 | Source tags read `[SOURCE: <path>:<line>]` or `<line>-<line>` and point at real lines of 1.4.26. |
| D4 | The own scripts of the skill and `fork/check-skills.sh` check it (shared decision 143, which replaces 65). No hub guard. |
| D5 | No recipe or file for a single feature (shared decision 76). |
| D6 | `fork/` is public: no private detail, and no push without the owner (shared decisions 120 and 139). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-holyarrs-code-skill | `001-research-holyarrs-code-skill/goal.md` |
| 002-scaffold-surface-detection | `002-scaffold-surface-detection/goal.md` |
| 003-backend-references | `003-backend-references/goal.md` |
| 004-frontend-references | `004-frontend-references/goal.md` |
| 005-build-test-repin-references | `005-build-test-repin-references/goal.md` |
| 006-backend-and-shared-recipes | `006-backend-and-shared-recipes/goal.md` |
| 007-frontend-recipes | `007-frontend-recipes/goal.md` |
| 008-build-test-repin-recipes | `008-build-test-repin-recipes/goal.md` |
| 009-checklists-templates-playbook | `009-checklists-templates-playbook/goal.md` |
| 010-citation-checker-and-final-pass | `010-citation-checker-and-final-pass/goal.md` |
| 011-skill-standard | `011-skill-standard/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . | rg -q '^citations: ok' && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test | rg -qx 'self-test: ok \(10 cases\)'` exits 0: citations, topics and wording pass.
- [ ] `set -o pipefail; test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"'` exits 0: HolyArrs work is detected as HOLYARRS.
- [ ] `! test -e fork/.git && test -n "$(git ls-files sk-code--holyarrs/SKILL.md)" && s=$(git status --porcelain -- app docs deploy sk-code--holyarrs) && test -z "$s" && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0: `sk-code--holyarrs` is tracked and HolyArrs is untouched.
- [ ] `test -f sk-code--holyarrs/SKILL.md && x=$(find sk-code--holyarrs -name 'feature-[0-9]*') && test -z "$x" && bash fork/check-skills.sh sk-code--holyarrs` exits 0: no file for a single feature, and the skill meets the standards.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 001/011` exits 0: the last phase is verified.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| HolyArrs code skill | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The self-test of the citation check got a tenth case, a file of the feature catalog with a bad tag. The first criterion expects ten now. |
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). The skill now has a leaf manifest and a catalog, so the criterion that forbade them checks the standards. |
<!-- /ANCHOR:log -->
