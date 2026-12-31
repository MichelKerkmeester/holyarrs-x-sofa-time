---
title: "Goal: Git skill meets the skill standard"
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
    packet_pointer: "004-holyarrs-git-skill/007-skill-standard"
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
# Goal: Git skill meets the skill standard

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Git skill meets the standards for a skill, a feature catalog and a manual testing playbook in every check.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The standards are `sk-create-skill`, `sk-create-feature-catalog` and `sk-create-manual-testing-playbook` under `.skilled/skills/sk-doc/`. Their templates, section order and strict checks are followed, with no exception list (shared decision 143). |
| D2 | The folder keeps its double hyphen and the name its single one (shared decision 13). `fork/check-skills.sh` checks a copy that carries the name. |
| D3 | The catalog holds only what the skill does today, read from its files. Each feature names the scenario that tries it, or the reason why none does. |
| D4 | No rule, recipe or behaviour of the skill gets lost. Text moves only when the standard asks for another place. |
<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash fork/check-skills.sh sk-git--holyarrs | rg -q '^OK: check-skills'` exits 0: form, root files, catalog, playbook, links and coverage pass the strict checks.
- [ ] `test "$(find sk-git--holyarrs/feature-catalog -mindepth 2 -name '*.md' | wc -l | tr -d ' ')" -ge 8 && test "$(find sk-git--holyarrs/manual-testing-playbook -mindepth 2 -name '*.md' | wc -l | tr -d ' ')" -ge 5` exits 0: catalog and playbook hold one file per feature and scenario.
- [ ] `bash sk-git--holyarrs/tests/run-all.sh` exits 0: every test of the skill still passes.
- [ ] `set -o pipefail; bash sk-git--holyarrs/scripts/check-skill.sh | rg -q '^OK: check-skill'` exits 0: every recipe, script and link is still there.
- [ ] `f="sk-git--holyarrs/changelog/v$(sed -n 's/^version: *//p' sk-git--holyarrs/SKILL.md).md" && test -s "$f" && rg -qF 'feature-catalog' "$f" && { rg -q '\x{2014}' sk-git--holyarrs/feature-catalog sk-git--holyarrs/manual-testing-playbook sk-git--holyarrs/SKILL.md; test $? -eq 1; }` exits 0: the new version has its entry and the texts hold no em dash.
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
| Git skill meets the skill standard | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| None | Nothing recorded yet |
<!-- /ANCHOR:log -->
