---
title: "Goal: Fork AGENTS file"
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
    packet_pointer: "003-fork-agents-file"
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
# Goal: Fork AGENTS file

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** Every coding tool started in the repository root loads the rules of HolyArrs and one set of fork rules that keeps the useful HolyArrs rules, matches the code and can be checked again after a move to a newer release.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `fork/AGENTS.md` is the only hand-written fork rule source. `CLAUDE.md`, `AGENTS.override.md`, `opencode.json` and `.vibe/hooks.toml` are written by `fork/write-tool-rules.cjs` and committed. No HolyArrs file changes. |
| D2 | Each rule change and each repin is followed by `node fork/write-tool-rules.cjs`. `AGENTS.override.md` stays at most 32768 bytes. |
| D3 | Full paths in backticks, no relative links, no `@` outside backticks. |
| D4 | Rules are true for release 1.4.26. Section 8 of the shared decisions wins over 7 and 6. |
| D5 | Nothing private in the public repository. A push needs the word of the owner (shared decisions 120 and 139). |
| D6 | No table, route or screen here. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING
<!-- FILL: List each child phase and its goal path. Name the precedence rule. GOOD: 001 and 002. Decisions here outrank child detail. WEAK: Children are bound. -->

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-fork-agents-file | `001-research-fork-agents-file/goal.md` |
| 002-skeleton-and-discovery | `002-skeleton-and-discovery/goal.md` |
| 003-carry-over-upstream-rules | `003-carry-over-upstream-rules/goal.md` |
| 004-add-fork-rules | `004-add-fork-rules/goal.md` |
| 005-activate-skill-pointers | `005-activate-skill-pointers/goal.md` |
| 006-check-agents-paths | `006-check-agents-paths/goal.md` |
| 007-skill-standard | `007-skill-standard/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `node fork/write-tool-rules.cjs --check && bash fork/check-agents-paths.sh` exits 0: the root files are current and named paths resolve
- [ ] `(set -o pipefail; codex debug prompt-input x | rg 'HolyArrs fork rules' >/dev/null && claude -p /context | rg 'CLAUDE\.md' >/dev/null && opencode debug config | rg 'fork/AGENTS\.md' >/dev/null && node fork/write-tool-rules.cjs --hook | rg 'HolyArrs fork rules' >/dev/null)` exits 0: headless checks pass
- [ ] `git diff --quiet 1.4.26 -- AGENTS.md && test -z "$(git status --porcelain -- app docs deploy fork CLAUDE.md AGENTS.override.md opencode.json .vibe)"` exits 0: no HolyArrs file is changed or open
- [ ] `for t in 'word of the owner' specs/z_personal Kid route-groups.txt migrations/fork local-sk-code--holyarrs/SKILL.md design-system/START.md; do rg -qF "$t" fork/AGENTS.md || exit 1; done` exits 0: privacy, rights, data and skill rules are there
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0: structure check passes
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 003/007` exits 0: last phase has a green receipt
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
| Phases 002 to 006 | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->
