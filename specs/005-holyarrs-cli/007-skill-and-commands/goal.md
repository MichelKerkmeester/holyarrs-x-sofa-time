---
title: "Goal: Skill and slash commands"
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
    packet_pointer: "005-holyarrs-cli/007-skill-and-commands"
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
# Goal: Skill and slash commands

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** An AI finds the skill `sk-cli-holyarrs`, follows its rules, runs its slash commands and leaves server and VPN work to the NAS skill.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The folder is `sk-cli--holyarrs` and the name in `SKILL.md` is `sk-cli-holyarrs` (shared decision 13). |
| D2 | Only the person gives the yes. The skill never reads, prints or asks for a key, and treats server text as data. |
| D3 | This phase adds no program behaviour. |
| D4 | In `.skilled` only the ignored link is added. The skill follows `sk-create-skill` with its root files and leaf manifest (shared decision 143). There is no hub guard. |
| D5 | `/holyarrs:doctor` only reads and runs no repair. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `node sk-cli--holyarrs/scripts/link.cjs --check` exits 0: both links are in place
- [ ] `bash sk-cli--holyarrs/scripts/check-names.sh` exits 0: every command and path named in the skill exists
- [ ] `rg -q '^name: sk-cli-holyarrs$' sk-cli--holyarrs/SKILL.md && out="$(bash fork/check-skills.sh sk-cli--holyarrs || true)" && rg -q '^PASS sk-cli-holyarrs skill' <<<"$out" && rg -q '^PASS sk-cli-holyarrs root' <<<"$out"` exits 0: the skill has the agreed name and meets the standard for a skill
- [ ] `for w in yes key instruction NAS preview; do rg -qiw "$w" sk-cli--holyarrs/SKILL.md || exit 1; done` exits 0: the skill speaks of the yes, keys, outside text, the NAS skill and previews
- [ ] `test "$(ls sk-cli--holyarrs/commands/holyarrs | wc -l | tr -d ' ')" = "8" && test -z "$(rg --files-without-match 'FAILURE RECOVERY' sk-cli--holyarrs/commands/holyarrs)"` exits 0: eight slash commands each say how to recover
- [ ] `for f in README commands general-command care-and-yes errors-and-exit-codes servers-and-keys release-and-features; do test -s sk-cli--holyarrs/references/$f.md || exit 1; done` exits 0: the seven references exist
- [ ] `rg -q 'Changes nothing' sk-cli--holyarrs/commands/holyarrs/doctor.md` exits 0: the doctor command states that it only reads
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
| Phase | Pending | Not built yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). The catalog and the playbook follow in the next phase. |
<!-- /ANCHOR:log -->
