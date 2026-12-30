---
title: "Goal: Activate skill and design pointers"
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
    packet_pointer: "003-fork-agents-file/005-activate-skill-pointers"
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
# Goal: Activate skill and design pointers

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder is sent from `fork/AGENTS.md` to the live code skill before changing code and to the live design system before changing anything a person can see.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The code skill pointer names the link in `.skilled/skills/` and the real folder `fork/sk-code--holyarrs/`. Skill and app go into the same commit (shared decision 139). |
| D2 | The design system is changed in the same commit as the app. |
| D3 | No limits of the design system are written here. The pointer sends the reader to the `Limits` section of `START.md`. |
| D4 | This phase changes no file of the code skill or the design system. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `for t in 'local-sk-code--holyarrs/SKILL.md' 'fork/sk-code--holyarrs' 'SPECKIT_PRIVATE_SKILL_ROOTS' 'check-citations.cjs' 'same commit' 'design-system/START.md' 'design-system/scripts/check.mjs' 'Limits'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: both live pointers and their checks are named
- [ ] `test -f fork/AGENTS.md && ! rg -q 'conditional|future private skill|future design-system|not built yet|until .* built' fork/AGENTS.md` exits 0: no wording about a future folder is left
- [ ] `test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && test -f fork/sk-code--holyarrs/SKILL.md && test -f design-system/START.md && node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the pointed files exist and their own checks pass
- [ ] `node fork/write-tool-rules.cjs --check && test "$(wc -c < AGENTS.override.md)" -le 32768 && rg -qF 'SPECKIT_PRIVATE_SKILL_ROOTS' AGENTS.override.md` exits 0: the tool files carry the live pointers
- [ ] `rg -qF 'SPECKIT_PRIVATE_SKILL_ROOTS' fork/AGENTS.md && git ls-files --error-unmatch fork/AGENTS.md CLAUDE.md AGENTS.override.md >/dev/null && test -z "$(git status --porcelain -- fork CLAUDE.md AGENTS.override.md app docs deploy)"` exits 0: the pointers are committed and no file of HolyArrs has an open change
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG
<!-- FILL: Record each step with its command output. Keep this table current. GOOD: T001 Done. `ls logs/archive | wc -l` printed 3. WEAK: Progress is good. -->

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Activate skill and design pointers | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| None | Nothing recorded yet |
<!-- /ANCHOR:log -->
