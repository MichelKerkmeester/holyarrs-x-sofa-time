---
title: "Goal: Optional download for missing titles"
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
    packet_pointer: "010-f05-import-history/010-optional-download"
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
# Goal: Optional download for missing titles

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A person who chose it gets the missing Watchlist titles added or requested, and a person who did not gets nothing downloaded.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `SendMissing` reads `download_missing` from the stored run, not from a request at send time. |
| D2 | With `manage_library` a title is added with search, with `ask` only it becomes a Request with its limits and approval. |
| D3 | Kids, restricted accounts without `ask`, inactive people and stopped runs send nothing. |
| D4 | A watched title is never sent. A title is sent once. One failure does not fail the run. |
| D5 | Backend only: no route, no button. Undo removes no added title and no Request. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestImportDownload)$' -count=1 -v | rg -c '^--- PASS: (TestImportDownload) ' | rg -x 1 >/dev/null)` exits 0: no send without download_missing or for blocked accounts, and one send per title by add or Request.
- [ ] `rg -q 'download_missing' app/backend/cmd/holyarrs/openapi.json && (go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated -count=1)` exits 0: run start accepts download_missing and API contract is current.
- [ ] `rg -q 'MissingSender' app/backend/cmd/holyarrs/wire_history_import.go && (go build ./app/backend/...)` exits 0: MissingSender is wired and backend compiles.
- [ ] `(go test ./app/backend/internal/requests/... -count=1)` exits 0: job, chooser and Request tests pass.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structure check passes.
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
| Optional download for missing titles | Pending | |
<!-- /ANCHOR:log -->
