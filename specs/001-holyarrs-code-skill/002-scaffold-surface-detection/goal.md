---
title: "Goal: Scaffold and surface detection"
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
    packet_pointer: "001-holyarrs-code-skill/002-scaffold-surface-detection"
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
# Goal: Scaffold and surface detection

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The repository holds a HolyArrs skill root that its own probes recognise as HolyArrs work.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The skill version is `0.1.0.0`, and no packaging check compares name and folder (shared decision 13). |
| D2 | `fork/` is a plain folder of the one repository. `fork/.gitignore` and `specs/.gitignore` hold only our rules of shared decision 139, and no file of HolyArrs is edited. |
| D3 | The surface probe reads the own `graph-metadata.json` and needs no `.opencode` plugin. |
| D4 | Hub route visibility is recorded as blocked on compiled-route support. No step runs the compiled route. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `test -L .skilled/skills/local-sk-code--holyarrs && test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && rg -qx 'name: sk-code-holyarrs' fork/sk-code--holyarrs/SKILL.md && rg -qx 'version: 0.1.0.0' fork/sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md` exits 0: the linked skill contract exists.
- [ ] `p=.skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs; d=$(mktemp -d) && e=$(mktemp -d) && test "$(SKILLED_ROOT="$PWD" node $p .)" = HOLYARRS && git archive 1.4.26 app | tar -x -C "$d" && test "$(SKILLED_ROOT="$PWD" node $p "$d")" = HOLYARRS && test "$(SKILLED_ROOT="$PWD" node $p "$e")" = null` exits 0: the probe finds the repository and a plain copy of HolyArrs, and not an empty folder.
- [ ] `set -o pipefail; SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"'` exits 0: the file label regression passes.
- [ ] `! test -e fork/.git && test -n "$(git ls-files fork/sk-code--holyarrs/SKILL.md)" && git check-ignore -q .skilled/skills/local-sk-code--holyarrs && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore` exits 0: the skill is tracked, its link is ignored and no file of HolyArrs changed.
- [ ] `for f in changelog/README.md changelog/v0.1.0.0.md manual-testing-playbook/manual-testing-playbook.md benchmark/README.md benchmark/reports/README.md README.md ROUTER.md; do test -s fork/sk-code--holyarrs/$f || exit 1; done; s=$(git status --porcelain -- app docs deploy fork/sk-code--holyarrs) && test -z "$s"` exits 0: the standalone files exist and all is committed.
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
| Scaffold | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
