---
title: "Feature Specification: Phase 1: graph"
description: "One graph loop builds every phase in the order of its dependencies, proves each one with a receipt, waits for approved mockups before screens and asks for eleven yeses of the owner."
trigger_phrases:
  - "holyarrs build loop graph"
  - "phase 1 graph"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 1: graph

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `main` |
| **Parent Spec** | ../spec.md |
| **Phase** | 1 of 1 |
| **Predecessor** | None |
| **Successor** | None |
| **Handoff Criteria** | The owner has approved all eleven stops and the loop reports done |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 1** of the Build loop over all phases specification.

**Scope Boundary**: Run the build loop. The content of each build phase stays in the folder of that phase.

**Dependencies**:
- A `goal.md` that `scripts/verify-phase.py` can read, in every phase and topic of the table
- The word of the owner to start

**Deliverables**:
- `loop.md`, `scripts/verify-phase.py`, `scripts/owner-yes.py`, `scripts/design-check.py`, `approvals.md`, `design/`
- During the run: `receipts/`, `loop-state.jsonl`, the pictures in `design/` and one live artifact with the mockups
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The build has 129 phases in 15 topics, and many depend on others. By hand, a phase can start too early, pass without proof or run past a point where the owner wanted to look.

### Purpose
Build every phase in the order of its dependencies, with proof for each one, approved mockups before any screen, a stop for the owner after the groundwork and a yes of the owner for each feature.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
N/A: nothing is built. The table `loop.md` holds 175 items: 129 build phases, 15 topic checks, 11 stops and 20 rows for the ten mockup rounds. 60 of the build phases change a screen. All goals of the table are readable by `verify-phase.py`.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### What the loop is
- A graph loop in the form of `deep/loop`. Each row of `loop.md` is one item with the items it waits for and one command that proves it.
- A build phase is proved by `scripts/verify-phase.py`. It runs the criteria of the phase's `goal.md` before and after the build and keeps a receipt.
- A topic check runs the criteria of the topic's `goal.md`.
- Before the screens of a feature, a mockup round runs. `scripts/design-check.py` proves that the mockups exist and that the owner approved their newest versions.
- A stop is proved by `scripts/owner-yes.py`, which reads `approvals.md`.
- `loop.cjs` offers the next item and writes the log. It starts no worker. The session that runs the loop does that.

### In Scope
- Run the rounds of the loop in a clone of the repository on a path without spaces
- Stop for the owner after the groundwork, and show each finished feature while the others go on
- Make the mockups of each feature and wait for the answers of the owner
- Commit each phase on the machine

### Out of Scope
- Pushing and posting: both need the word of the owner
- The phases 015 that wait for the online service: `hosted-copy-and-outbox`, `public-lists-screen`, `profile-preview`, `public-profile-and-find`, `follow-details`
- The research phases: their work is done

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `specs/016-build-loop/001-graph/loop-state.jsonl` | Create | Log of the runner |
| `specs/016-build-loop/001-graph/receipts/` | Create | One receipt per phase and topic |
| `specs/016-build-loop/001-graph/approvals.md` | Modify | The yes of the owner |
| `specs/016-build-loop/001-graph/design/` | Modify | Proposals, answers and pictures of the mockups |
| `specs/016-build-loop/001-graph/implementation-summary.md` | Modify | Progress and result |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The loop contract is valid and pinned before the first item | `loop.cjs check` exits 0 and the log starts with a rebind row made on the word of the owner |
| REQ-002 | A phase starts only when all phases it depends on are verified | The log has no work row for an item before the verified rows of its `after` items |
| REQ-003 | A phase counts only with proof | Its receipt has a criterion that failed before the build, all criteria pass after it, and the content of the repository outside `specs/` is unchanged at the record. A commit alone changes nothing |
| REQ-004 | The loop waits for the owner after the groundwork, and is done only with all eleven yeses | No feature phase starts before `owner-yes.py owner-groundwork` exits 0 |
| REQ-005 | The loop sends nothing out | No push and no post by the loop. The private artifact with the mockups holds made-up data only |
| REQ-007 | No screen is built before the owner approved its mockup | `design-check.py yes` exits 0 for the round before a screen phase starts, and only the owner answers |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | The loop goes on after a stop or a new HolyArrs release | The steps in `plan.md` section 4 work from the log alone |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `loop.cjs status` reports `"stop":"done"`.
- **SC-002**: `owner-yes.py` exits 0 for all eleven stops.
- **SC-003**: Each of the 15 topic checks has a receipt in which every criterion passed.
- **SC-004**: `design-check.py yes` exits 0 for all ten feature rounds.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Every phase and topic goal is readable by `verify-phase.py` | The loop halts at the first one that is not | Task T002 checks all of them before the rebind |
| Dependency | `verify-phase.py` can take a fingerprint of the repository without `specs/` | When Git ignores `specs/`, every run fails, also the first before run | The clone step writes `!/specs/` to `.git/info/exclude`. Task T010 shows it |
| Risk | Files outside `specs/` change during `--run`, or after it | The run is refused, or the record fails and uses an attempt | Change nothing while it runs. Run `--run` again after a change |
| Risk | Proposals are written before `next` took the baseline of a mockup row | The runner refuses that row for good | Call `next` first |
| Risk | `design-check.py` sees only file names and versions | A round can pass with a missing artifact, a wrong picture or a picture changed under the same version | The lead follows the mockup round in `plan.md` section 4 |
| Risk | The baseline is taken after `--run` | The runner refuses the phase for good | Call `next` before the build, always |
| Risk | A worker edits `approvals.md`, `design/decisions.json` or a phase goal | A stop or a proof is worth nothing | The session reads the diff of both after each worker |
| Risk | `loop-state.jsonl` stands in `specs/` and holds the full path of the clone | A path of this machine could become public | The private details check covers it before any push |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Before the start: how `.skilled/`, which is not part of the repository, gets into the clone. The same holds for the example folders `ref/` and `reference/` that some phases read.
- Whether `specs/.gitignore` lists `loop-state.jsonl`, which holds a path of this machine. Until that is decided, the private details check stops it before a push.
- A third red round ends the loop for good under the cap of 3. Going on needs the owner to raise the cap and a new rebind.
<!-- /ANCHOR:questions -->

---
