---
title: "Goal: Build loop over all phases"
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
    packet_pointer: "016-build-loop"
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
# Goal: Build loop over all phases

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The groundwork and the ten features are built through one bounded loop that the owner controls.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | One graph loop connects all build phases. It stands in `001-graph`, and its table is `001-graph/loop.md` (shared decision 119). |
| D2 | Nothing is built before the owner says so. |
| D3 | No screen is built before the owner approved its mockup (shared decision 132). |
| D4 | Components are designed one at a time with the owner, each shown as HolyArrs today, the best form so far and the new design, which starts from Apple TV and the other streaming apps (shared decisions 146 and 147). |
| D5 | The shared parts are improved first, on the base of Untitled UI and HeroUI with a wider palette, and every design is drawn from them (shared decision 148). |
| D6 | Every icon is Phosphor Bold, Download looks the same everywhere, and every size is in rem except line widths and corners (shared decisions 149, 151 and 153). |
| D7 | The Watch list gets more views and keeps the chosen one on the account (shared decisions 172 and 173). Phase `008-f03-up-next/012-more-watch-views` builds it. |
| D8 | Frosted glass is shown as a concept beside every approved design first. Nothing approved changes before the owner says yes (shared decision 174). |
| D9 | One Opus at low effort plans and writes the orders, Mistral 5 Flash at high does the work, and the main session leads (shared decision 175). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-graph | `001-graph/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/016-build-loop --recursive --strict` exits 0: the packet and its loop phase are valid.
- [ ] `node .skilled/skills/system-deep-loop/deep-loop/scripts/loop.cjs status --packet specs/016-build-loop/001-graph | grep -q '"stop":"done"'` exits 0: the build loop is done.
- [ ] `for s in groundwork feature-01 feature-02 feature-03 feature-04 feature-05 feature-06 feature-07 feature-08 feature-09 feature-10; do python3 specs/016-build-loop/001-graph/scripts/owner-yes.py owner-$s || exit 1; done` exits 0: the owner approved all eleven stops.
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
| 001-graph | Pending | Not started |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
