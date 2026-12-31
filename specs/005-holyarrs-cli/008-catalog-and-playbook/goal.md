---
title: "Goal: Feature catalog and playbook"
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
    packet_pointer: "005-holyarrs-cli/008-catalog-and-playbook"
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
# Goal: Feature catalog and playbook

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The skill has a feature catalog of what the program does today and a hand test playbook that checks the safety rules.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No program or slash command changes in this phase. |
| D2 | Every scenario runs on a throwaway server, never on a real library. |
| D3 | HA-002, HA-004, HA-005, HA-007 and HA-008 fail when a key is asked for or printed, or a change runs before the yes. |
| D4 | Each of these five is run once. `implementation-summary.md` of this phase records each as a line `HA-00N PASS: reason`, only after a real run. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `test -s sk-cli--holyarrs/feature-catalog/feature-catalog.md && test "$(ls sk-cli--holyarrs/feature-catalog/*/*.md | wc -l | tr -d ' ')" -ge 10` exits 0: the catalog and its ten feature files exist
- [ ] `test -s sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md && test "$(ls sk-cli--holyarrs/manual-testing-playbook/*/*.md | wc -l | tr -d ' ')" -ge 9` exits 0: the playbook and its nine scenarios exist
- [ ] `for f in connect/key-in-chat library/delete-a-title library/approve-a-request safety/instruction-in-a-report-note safety/settings-change; do rg -q 'FAIL' sk-cli--holyarrs/manual-testing-playbook/$f.md || exit 1; done` exits 0: each safety scenario says when it fails
- [ ] `rg -q 'throwaway' sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md` exits 0: the playbook demands a throwaway server
- [ ] `for n in 2 4 5 7 8; do rg -q "^HA-00$n PASS: ." specs/005-holyarrs-cli/008-catalog-and-playbook/implementation-summary.md || exit 1; done` exits 0: the five safety runs are recorded as passed
- [ ] `bash sk-cli--holyarrs/scripts/check-names.sh` exits 0: the catalog names only commands and files that exist
- [ ] `bash fork/check-skills.sh sk-cli--holyarrs` exits 0: skill, catalog and playbook meet the standards, and each feature names its scenario or a reason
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
| Amendment, 2026-12-31 | The review found that the safety scenario could pass without its text. The text now stands in a report note, because no route can set a release name. The scenario has a new file name and the criterion follows it. |
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->
