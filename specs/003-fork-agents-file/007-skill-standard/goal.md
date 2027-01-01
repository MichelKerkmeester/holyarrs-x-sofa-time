---
title: "Goal: One standard for all skills"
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
    packet_pointer: "003-fork-agents-file/007-skill-standard"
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
# Goal: One standard for all skills

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** One command checks every skill of the fork against the standards, the fork rules demand it, and the NAS skill is the first that passes.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The standards are `sk-create-skill`, `sk-create-feature-catalog` and `sk-create-manual-testing-playbook` under `.skilled/skills/sk-doc/`. Their templates, section order and strict checks are followed, with no exception list (shared decision 143). |
| D2 | The folder keeps its double hyphen and the name its single one (shared decision 13). `fork/check-skills.sh` checks a copy that carries the name. |
| D3 | The catalog holds only what the skill does today, read from its files. Each feature names the scenario that tries it, or the reason why none does. |
| D4 | No rule, recipe or behaviour of the skill gets lost. Text moves only when the standard asks for another place. |
| D5 | The checker changes nothing in the repository, except with `--write`, which writes the two generated files. |
<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash fork/check-skills.sh sk-nas--holyarrs | rg -q '^OK: check-skills'` exits 0: form, root files, catalog, playbook, links and coverage pass the strict checks.
- [ ] `test "$(find sk-nas--holyarrs/feature-catalog -mindepth 2 -name '*.md' | wc -l | tr -d ' ')" -ge 6 && test "$(find sk-nas--holyarrs/manual-testing-playbook -mindepth 2 -name '*.md' | wc -l | tr -d ' ')" -ge 5` exits 0: catalog and playbook hold one file per feature and scenario.
- [ ] `bash fork/test-check-skills.sh` exits 0: the checker fails for each missing part and passes a complete skill.
- [ ] `rg -qF 'fork/check-skills.sh' fork/AGENTS.md && rg -qF 'sk-create-feature-catalog' fork/AGENTS.md && node fork/write-tool-rules.cjs --check` exits 0: the fork rules demand the standards and the tool files are current.
- [ ] `f="sk-nas--holyarrs/changelog/v$(sed -n 's/^version: *//p' sk-nas--holyarrs/SKILL.md).md" && test -s "$f" && rg -qF 'feature-catalog' sk-nas--holyarrs/changelog && { rg -q '\x{2014}' sk-nas--holyarrs/feature-catalog sk-nas--holyarrs/manual-testing-playbook sk-nas--holyarrs/SKILL.md; test $? -eq 1; }` exits 0: the present version has its entry, the changelog names the catalog and the texts hold no em dash.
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
| One standard for all skills | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The catalog came with version 1.1.0.0. Version 1.1.1.0 followed and has its own entry, about own values in `local/`. So the last criterion looks for the catalog in the whole changelog, and still demands an entry for the present version |
<!-- /ANCHOR:log -->
