---
title: "Goal: Import run ledger and cleanup"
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
    packet_pointer: "010-f05-import-history/004-import-run-ledger"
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
# Goal: Import run ledger and cleanup

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder has five import tables in the fork migration series with store functions that record one run and remove it without touching other rows.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The migration takes the next free fork number (shared decision 6.2). No table of another feature is created, altered or named. |
| D2 | A run has one part row for each of seven parts. A part not chosen is `skipped`. A stopped run has `stopped_at`, not a new state. |
| D3 | A person has at most one `queued` or `running` run, checked and inserted in one write transaction. |
| D4 | Removing a person deletes their runs explicitly, because the `users` row stays. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestImportRun)$' -count=1 -v | rg -c '^--- PASS: (TestImportRun) ' | rg -x 1 >/dev/null)` exits 0: schema, seven parts, one active run, stop and delete by run work.
- [ ] `set -o pipefail; (go test ./app/backend/internal/accounts -run '^(TestDeletePersonDropsImportRuns)$' -count=1 -v | rg -c '^--- PASS: (TestDeletePersonDropsImportRuns) ' | rg -x 1 >/dev/null)` exits 0: person removal deletes own runs only.
- [ ] `test "$(ls app/backend/internal/core/database/migrations/fork/*_import_runs.sql | wc -l | tr -d ' ')" = 1` exits 0: exactly one ledger migration exists.
- [ ] `(go test ./app/backend/internal/core/database/... -count=1)` exits 0: database migrations apply.
- [ ] `test "$(rg -c '"import_(runs|run_parts|matches|missing|run_favourites)"' app/backend/tools/structurecheck/allow.go)" = 5 && (go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: five new tables have owners and structure check passes.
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
| Import run ledger and cleanup | Pending | |
<!-- /ANCHOR:log -->
