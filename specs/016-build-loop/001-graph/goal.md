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
| D3 | The loop needs eleven yeses of the owner: after the groundwork and after each of the ten features. The stop after the groundwork holds back every feature. The stop after a feature holds nothing back: the owner looks while the others go on (shared decision 144). Only the owner writes the yes in `approvals.md`. |
| D4 | The loop starts only on the word of the owner. |
| D5 | The loop commits on the machine. It does not push and it posts nothing. |
| D6 | The phases that wait for the online service stay out of the loop. |
| D7 | The loop runs in a clone of the repository on a path without spaces. After the rebind, `goal.md` and `loop.md` change only with a new word of the owner and a new rebind. |
| D8 | No screen is built before the owner approved the newest version of its mockup. Only the owner answers, in a private live artifact. Phases without a screen do not wait (shared decision 132). |
| D9 | Every skill we make or change meets `sk-create-skill`, `sk-create-feature-catalog` and `sk-create-manual-testing-playbook` in every strict check, proved by `fork/check-skills.sh` (shared decision 143). |
| D10 | The loop does not wait for answers. It takes the recommended choice, writes down which one and why, and lists what only the owner can decide. A yes that only the owner can give holds back the items behind it and nothing else. The loop never gives that yes itself. |
| D11 | Up to eight phases are built side by side, the one with the longest chain of work behind it first. `plan.md` section 4 holds the order (shared decision 144). |
| D12 | Lean work. Code, checks and tests cover what happens in normal use, with one rule and one case per cause. No layer, option or script without a present user. A test suite that gets slower is made faster or smaller in the same phase, and existing checks stay whole (shared decision 145). |
| D13 | While workers run, the lead checks every 15 minutes, also when no worker reports. A stopped worker is started again in its clone. A new session sets this check-in first (shared decision 145). |
| D14 | The mockups go component by component and screen by screen with the owner, one open at a time and no batch in the background (shared decisions 146 and 147). |
| D15 | A phase that touches a screen writes sizes in rem, except line widths and corners. `node design-system/scripts/px-to-rem.mjs --check` on its files finds nothing (shared decision 153). |
| D16 | Every page under Library gets a full redesign with the owner: Movies with TV shows, Calendar, Music and Lists. It goes page by page and component by component, with the Watch page as the measure and one page open at a time and one component or topic to judge at a time. Before the first page starts, the Watch page is locked and every component it touched is a coded part of the design system. Nothing goes into the app before the yes of the owner (shared decision 177). |
| D17 | After each yes of the owner the design is locked at once: final names in the code, its component folders, the approved screens, then a push after the checks. The owner gave this as a standing order, so it takes the place of "does not push" in D5 for approved designs (shared decision 179). |
<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `node .skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs check --packet specs/016-build-loop/001-graph` exits 0: the loop contract is valid.
- [ ] `for s in groundwork feature-01 feature-02 feature-03 feature-04 feature-05 feature-06 feature-07 feature-08 feature-09 feature-10; do python3 specs/016-build-loop/001-graph/scripts/owner-yes.py owner-$s || exit 1; done` exits 0: the owner approved all eleven stops.
- [ ] `node .skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs status --packet specs/016-build-loop/001-graph | grep -q '"stop":"done"'` exits 0: the loop reports every item verified.
- [ ] `python3 -c "import glob,json,sys; f=glob.glob('specs/016-build-loop/001-graph/receipts/fork-*.json'); sys.exit(not (len(f)==15 and all(r['exit']==0 for p in f for r in json.load(open(p))['after']['rows'])))"` exits 0: each of the 15 topic checks has a receipt in which every criterion passed.
- [ ] `for r in 01 02 03 04 05 06 07 08 09 10; do python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-$r || exit 1; done` exits 0: the owner approved the newest version of every mockup.
- [ ] `bash fork/check-skills.sh` exits 0: every skill of the fork meets the standards for a skill, a feature catalog and a manual testing playbook.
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
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). Three phases, 001/011, 003/007 and 004/007, are added to the loop. |
| Amendment, 2026-12-30 | The owner chose that the build does not wait at the stops of the features. The table names the real dependencies of each phase, taken from `depends_on` in `phases.json` (shared decision 144). |
| Amendment, 2027-01-01 | The owner asked for a full redesign of every page under Library and to keep it in the goal of the loop (shared decision 177, D16). |
| Amendment, 2027-01-01 | The owner wants each approved design locked, added as component and screen, and pushed every time (shared decision 179, D17). |
| Log after the rebind | The runner digests this whole file. Progress after the rebind goes into `implementation-summary.md`, not into this log. |
<!-- /ANCHOR:log -->
