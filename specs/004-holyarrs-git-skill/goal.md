---
title: "Goal: HolyArrs Git skill"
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
    packet_pointer: "004-holyarrs-git-skill"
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
# Goal: HolyArrs Git skill

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The skill `sk-git--holyarrs` commits and prepares pushes for our one public repository and prepares clean contributions to HolyArrs, and checks all of it for private details before it leaves the machine.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No phase pushes, posts, opens or changes a setting on a real remote or account. Tests use local bare repositories and a stand-in `gh`. |
| D2 | Two modes, `fork` and `contribute`, that never mix. An unclear mode is asked about, never guessed (decision 121). |
| D3 | No script runs a push. Every push needs the word of the owner, and only the owner runs a forced push (decisions 120, 121). |
| D4 | Nothing is posted at HolyArrs without a yes for that exact text. Only the person agrees to the CLA (decision 121). |
| D5 | Every push and posted text first passes the private check. What is never public is listed in decisions 120 and 139. |
| D6 | The skill builds on `sk-git` and repeats none of it. |
| D7 | One repository, one branch `sofa-time` (decision 139). A push takes code, tools and specs together. No phase changes a file of HolyArrs, and a contribution holds nothing of `fork/`, `specs/` or `design-system/`. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-holyarrs-git-skill | `001-research-holyarrs-git-skill/goal.md` |
| 002-skill-skeleton-and-modes | `002-skill-skeleton-and-modes/goal.md` |
| 003-private-details-check | `003-private-details-check/goal.md` |
| 004-fork-mode | `004-fork-mode/goal.md` |
| 005-contribute-mode | `005-contribute-mode/goal.md` |
| 006-playbook-and-final-pass | `006-playbook-and-final-pass/goal.md` |
| 007-skill-standard | `007-skill-standard/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `bash sk-git--holyarrs/tests/run-all.sh` exits 0: every test of the skill passes.
- [ ] `set -o pipefail; bash sk-git--holyarrs/scripts/check-skill.sh | rg -q '^OK: check-skill' && bash fork/check-skills.sh sk-git--holyarrs` exits 0: the completeness check of the skill passes.
- [ ] `bash sk-git--holyarrs/tests/test-check-ignored.sh | rg -q PASS && test ! -e fork/.git && git check-ignore -q specs/z_personal/x && git check-ignore -q local/x && ! git check-ignore -q specs/README.md` exits 0: the ignore rules hold.
- [ ] `s="$(git status --porcelain -- app docs deploy)" && test -z "$s" && git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json' && go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0: no file of HolyArrs has changed and our scripts pass the comment check.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 004/007` exits 0: the receipt of the last phase is green.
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
| HolyArrs Git skill | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
| None | None |
<!-- /ANCHOR:log -->
