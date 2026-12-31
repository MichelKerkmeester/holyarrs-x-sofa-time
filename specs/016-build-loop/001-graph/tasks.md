---
title: "Tasks: Phase 1: graph"
description: "Check the contract, rebind on the word of the owner, run the loop with its mockup rounds and close it."
trigger_phrases:
  - "graph tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 1: graph

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. `L` is `.skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs`. `P` is `specs/016-build-loop/001-graph`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Check the contract (`loop.md`, `goal.md`). Verify: `node $L check --packet $P` prints `"ok":true`.
- [ ] T002 Check that every goal in the table is readable (`scripts/verify-phase.py`). Verify: `python3 -c "import re,runpy; p='specs/016-build-loop/001-graph'; v=runpy.run_path(p+'/scripts/verify-phase.py'); [v['criteria'](v['phase_dir'](k)) for k in re.findall(r'verify-phase\.py ([0-9/]+)', open(p+'/loop.md').read())]"` exits 0.
- [ ] T003 Make the clone on a path without spaces (`plan.md` section 3). Verify: `node $L check --packet $P` in the clone prints `"ok":true`.
- [ ] T010 Check that the fingerprint works in the clone, before T004 (`scripts/verify-phase.py`). Verify: `python3 -c "import runpy; runpy.run_path('$P/scripts/verify-phase.py')['state']()"` exits 0.
- [ ] T004 On the word of the owner, pin the contract in the clone (`loop-state.jsonl`). Verify: `node $L rebind --packet $P` prints one row with `"kind":"rebind"`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Run the groundwork rounds, topics 001 to 005, up to the first stop (`plan.md` section 4). Verify: `python3 $P/scripts/owner-yes.py owner-groundwork` exits 0.
- [ ] T011 Make the mockups of each feature before its screens, as `plan.md` section 4 says (`design/`). Verify: `python3 $P/scripts/design-check.py ready feature-NN` exits 0.
- [ ] T012 Get the answers of the owner for each round and copy them (`design/decisions.json`). Verify: `python3 $P/scripts/design-check.py yes feature-NN` exits 0.
- [ ] T006 Run the rounds of the features, topics 006 to 015, with a mockup round before the screens and a yes of the owner for each (`approvals.md`). Verify: `node $L status --packet $P` prints `"stop":"done"`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the five criteria of `goal.md`. Verify: each command exits 0.
- [ ] T008 Close the loop (`implementation-summary.md`): what was built, open findings, where the commits are. Nothing is pushed. Verify: `rg -c 'Not started' $P/implementation-summary.md` finds nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] `loop.cjs status` reports done and all eleven stops are approved
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
