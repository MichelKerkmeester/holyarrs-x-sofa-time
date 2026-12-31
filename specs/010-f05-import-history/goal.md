---
title: "Goal: Import history"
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
    packet_pointer: "010-f05-import-history"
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
# Goal: Import history

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** People can bring their Sofa Time, Simkl or Trakt history into HolyArrs, check it before saving and undo it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Nothing is saved before the person confirms. |
| D2 | Writes go through the owning package with `import_run_id`, overwrite nothing, and Undo removes only those rows (shared decisions 5, 6.4). |
| D3 | Nothing downloads without `download_missing`. |
| D4 | Kids, plugins and restricted accounts without ask rights cannot import. |
| D5 | The watch history switch never concerns a file (shared decision 52). |
| D6 | An unknown date stays unknown (123). |
| D7 | New routes go in `table_fork.go` and the CLI (85, 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING
<!-- FILL: List each child phase and its goal path. Name the precedence rule. GOOD: 001 and 002. Decisions here outrank child detail. WEAK: Children are bound. -->

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-import-history | `001-research-import-history/goal.md` |
| 002-preview-api | `002-preview-api/goal.md` |
| 003-guided-preview-shell | `003-guided-preview-shell/goal.md` |
| 004-import-run-ledger | `004-import-run-ledger/goal.md` |
| 005-confirmed-import-job | `005-confirmed-import-job/goal.md` |
| 006-full-guided-page | `006-full-guided-page/goal.md` |
| 007-sofa-time-reader | `007-sofa-time-reader/goal.md` |
| 008-sofa-time-file-picker | `008-sofa-time-file-picker/goal.md` |
| 009-match-chooser | `009-match-chooser/goal.md` |
| 010-optional-download | `010-optional-download/goal.md` |
| 011-run-control-and-missing | `011-run-control-and-missing/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0: guided import works in a browser.
- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^Test(Import(Preview|Job|Undo|Matches|Download|Control)|SofaTime)$' -count=1 -v | rg -c '^--- PASS: Test(Import[A-Za-z]+|SofaTime) ' | rg -x 7 >/dev/null)` exits 0: all import parts work together.
- [ ] `rg -q 'my/import/sofa-time' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0: import routes are closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: code structure holds.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 010/011` exits 0: phase 011 has a green receipt.
- [ ] `bash fork/check-skills.sh` exits 0: every skill still meets the standards (shared decision 143).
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
| Import history | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->
