---
title: "Goal: Playbook and final pass"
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
    packet_pointer: "004-holyarrs-git-skill/006-playbook-and-final-pass"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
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
# Goal: Playbook and final pass

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can try both modes and the safety stops from a playbook, and a tool in the fork is sent to the finished skill for every Git job.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase adds no job and no rule. |
| D2 | `check-skill.sh` checks that the nine recipes exist and are routed, each script has a test and each relative link resolves. |
| D3 | Every scenario runs on stand-in repositories and says so first. A person runs the safety scenarios once, and `tasks.md` records each result. |
| D4 | In `fork/AGENTS.md` only `## Commits` gets the pointer, then `write-tool-rules.cjs` runs. `fork/README.md` stays with topic 003. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash sk-git--holyarrs/scripts/check-skill.sh | rg -q '^OK: check-skill'` exits 0: the skill is complete.
- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-check-skill.sh | rg -q PASS` exits 0: the skill check fails when a recipe is missing.
- [ ] `bash sk-git--holyarrs/tests/run-all.sh && go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0: all tests of the skill pass and its files pass the comment check of HolyArrs.
- [ ] `rg -qF 'sk-git--holyarrs/SKILL.md' fork/AGENTS.md && node fork/write-tool-rules.cjs --check` exits 0: the fork rules point at the skill and the tool files are current.
- [ ] `test -s sk-git--holyarrs/manual-testing-playbook/manual-testing-playbook.md && for d in fork-mode contribute-mode safety; do ls sk-git--holyarrs/manual-testing-playbook/$d/*.md >/dev/null || exit 1; done; test -s sk-git--holyarrs/changelog/v0.5.0.0.md` exits 0: the playbook index, its three groups and the entry of version 0.5.0.0 exist.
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
| Playbook and final pass | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | Phase 007 gave each scenario its own file and raised the version. Criterion 5 reads the new places and the entry of the version this phase made. |
<!-- /ANCHOR:log -->
