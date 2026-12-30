---
title: "Goal: Graph"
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
    packet_pointer: "016-build-loop/001-graph"
    last_updated_at: "2026-12-30T08:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the word of the owner before the loop starts"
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
# Goal: Graph

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every build phase of the groundwork and the ten features is built and verified in the order of its dependencies, with approved mockups before any screen and the owner's yes at each stop.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Loop: graph. Round cap: at most 3 rounds, which counts attempts per phase. No-progress exit: stop, name the phase and its open findings, and ask the owner. |
| D2 | A phase starts only when all phases it depends on are verified. |
| D3 | The loop stops eleven times for a yes of the owner: after the groundwork and after each of the ten features. While a stop is ready and not approved, no new phase starts. Only the owner writes the yes in `approvals.md`. |
| D4 | The loop starts only on the word of the owner. |
| D5 | The loop commits on the machine. It does not push and it posts nothing. |
| D6 | The phases that wait for the online service stay out of the loop. |
| D7 | The loop runs in a clone of the repository on a path without spaces. After the rebind, `goal.md` and `loop.md` change only with a new word of the owner and a new rebind. |
| D8 | No screen is built before the owner approved the newest version of its mockup. Only the owner answers, in a private live artifact. Phases without a screen do not wait (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `node .skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs check --packet specs/016-build-loop/001-graph` exits 0: the loop contract is valid.
- [ ] `for s in groundwork feature-01 feature-02 feature-03 feature-04 feature-05 feature-06 feature-07 feature-08 feature-09 feature-10; do python3 specs/016-build-loop/001-graph/scripts/owner-yes.py owner-$s || exit 1; done` exits 0: the owner approved all eleven stops.
- [ ] `node .skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs status --packet specs/016-build-loop/001-graph | grep -q '"stop":"done"'` exits 0: the loop reports every item verified.
- [ ] `python3 -c "import glob,json,sys; f=glob.glob('specs/016-build-loop/001-graph/receipts/fork-*.json'); sys.exit(not (len(f)==15 and all(r['exit']==0 for p in f for r in json.load(open(p))['after']['rows'])))"` exits 0: each of the 15 topic checks has a receipt in which every criterion passed.
- [ ] `for r in 01 02 03 04 05 06 07 08 09 10; do python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-$r || exit 1; done` exits 0: the owner approved the newest version of every mockup.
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
| Build loop | Pending | Not started |

### Deviations and findings

| Item | Note |
|------|------|
| Log after the rebind | The runner digests this whole file. Progress after the rebind goes into `implementation-summary.md`, not into this log. |
<!-- /ANCHOR:log -->
