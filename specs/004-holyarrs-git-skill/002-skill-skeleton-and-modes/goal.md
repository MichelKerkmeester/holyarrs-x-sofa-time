---
title: "Goal: Skill skeleton and modes"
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
    packet_pointer: "004-holyarrs-git-skill/002-skill-skeleton-and-modes"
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
# Goal: Skill skeleton and modes

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has the skill `sk-git--holyarrs`, which picks the fork or contribute mode from the remote and the goal, asks when unclear, and is tested on local bare repositories.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The `name` in `SKILL.md` is `sk-git-holyarrs`, the folder `sk-git--holyarrs`, as decision 13 does for the code skill. No packaging check compares them. |
| D2 | `mode.sh` prints `MODE:` with exit 0 or `ASK: <reason>` with exit 2, by the mode table of `spec.md`. It changes nothing. |
| D3 | `preflight.sh` only reads settings and never sets them. Each stop of its table is one `STOP:` line with exit 1. |
| D4 | The ignore rules stand in `specs/.gitignore` and `fork/.gitignore`, folders of one machine in `.git/info/exclude`. No ignore file of HolyArrs is edited (decision 139). |
| D5 | Every test has its own `HOME` and `GIT_CONFIG_GLOBAL`, so no hook or account of the machine is used. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-mode.sh | rg -q PASS` exits 0: every row of the mode table is answered and the repository stays unchanged.
- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-preflight.sh | rg -q PASS` exits 0: each stop reason fires and a complete stand-in clone passes.
- [ ] `test -f sk-git--holyarrs/SKILL.md && test -L .skilled/skills/local-sk-git--holyarrs && rg -q '^name: sk-git-holyarrs$' sk-git--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-git--holyarrs/SKILL.md && rg -q 'sk-git/SKILL.md' sk-git--holyarrs/SKILL.md` exits 0: the skill and its link exist, route and point to `sk-git`.
- [ ] `test ! -e fork/.git && bash sk-git--holyarrs/tests/test-check-ignored.sh | rg -q PASS && bash sk-git--holyarrs/scripts/check-ignored.sh . | rg -q '^OK: check-ignored'` exits 0: the tools and specs are kept and the private places are ignored.
- [ ] `test -f sk-git--holyarrs/tests/lib.sh && rg -q GIT_CONFIG_GLOBAL sk-git--holyarrs/tests/lib.sh && ! rg -q 'https?://|git@' sk-git--holyarrs/tests` exits 0: the tests name no real remote and ignore the machine settings.
- [ ] `bash sk-git--holyarrs/tests/run-all.sh` exits 0: the test runner runs and all tests pass.
- [ ] `s="$(git status --porcelain -- app docs deploy)" && test -z "$s" && git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json'` exits 0: no file of HolyArrs has changed.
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
| Skill skeleton and modes | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
| None | None |
<!-- /ANCHOR:log -->
