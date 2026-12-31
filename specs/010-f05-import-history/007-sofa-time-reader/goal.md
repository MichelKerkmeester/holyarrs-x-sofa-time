---
title: "Goal: Sofa Time export reader"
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
    packet_pointer: "010-f05-import-history/007-sofa-time-reader"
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
# Goal: Sofa Time export reader

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder has an upload route that reads a Sofa Time export within strict limits into the shared preview and imports it with Undo.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The format is `010-f05-import-history/context/sofa-time-format.md`. Test files are made up in code. No real export enters the repository (shared decision 120). |
| D2 | Limits: 16 MiB file, 500 entries, 32 MiB per entry, 64 MiB in total by bytes read, 200,000 items. No entry is written to disk. |
| D3 | The temporary file has mode 0600 and goes after a refusal, after a final run state, or by the sweep after 24 hours. A token of another person gets 404. |
| D4 | A date of 1970 or earlier, unreadable, missing or more than a day ahead means unknown (shared decision 123). |
| D5 | A list name the person already has follows shared decisions 128 and 133. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestSofaTime|TestSofaTimeZip|TestSofaTimeLarge|TestImportExtras)$' -count=1 -v | rg -c '^--- PASS: (TestSofaTime|TestSofaTimeZip|TestSofaTimeLarge|TestImportExtras) ' | rg -x 4 >/dev/null)` exits 0: format traps, hostile files, cleanup, 50,000 episodes, favourites, drops and Undo work.
- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run '^(TestSofaTimeZip)$' -count=1 -v | rg -c '^\s*--- PASS: TestSofaTimeZip(/(limits|names))? ' | rg -x 3 >/dev/null)` exits 0: ZIP limits and entry name checks are tested.
- [ ] `set -o pipefail; (go test ./app/backend/cmd/holyarrs -run '^(TestSofaTimeBodyLimit)$' -count=1 -v | rg -c '^--- PASS: (TestSofaTimeBodyLimit) ' | rg -x 1 >/dev/null)` exits 0: only upload path takes a body over 1 MiB.
- [ ] `rg -q 'my/import/sofa-time' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1)` exits 0: upload route is closed to plugins.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' -count=1)` exits 0: API contract is current and upload route has a part.
- [ ] `rg -q 'my/import/sofa-time' fork/holyarrs-cli/route-places.txt && (cd fork/holyarrs-cli && go test ./... -count=1)` exits 0: CLI places new route.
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
| Sofa Time export reader | Pending | |
<!-- /ANCHOR:log -->
