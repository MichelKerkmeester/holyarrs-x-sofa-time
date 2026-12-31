---
title: "Goal: Movie release gate fields and words"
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
    packet_pointer: "011-f06-calendar-download-status/005-movie-release-gate"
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
# Goal: Movie release gate fields and words

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A movie date in the Calendar says in localized words when HolyArrs will search for the movie by itself.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The Calendar answer gains `release_gate`, `gate_delay_days`, `gate_driver`, `gate_opens_at` and `gate_open`, with the key names of the title view. |
| D2 | Words come from `gate_driver`, the delay and the date. An empty or unknown driver falls back to the status word of phase 002. |
| D3 | The gate never changes an action. A kept movie past its date with a closed gate shows the gate words, keeps Download and counts as downloads by itself. |
| D4 | A phone tile keeps `Will download` and a Month cell keeps `At home`. The full sentence stands in the accessible name and is never cut off. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; (go test ./app/backend/internal/library -run 'TestCalendarMovieGate' -count=1 -v | rg -c '^--- PASS: TestCalendarMovieGate' >/dev/null)` exits 0: the five fields are filled, no reason is sent and a removed movie stays out
- [ ] `set -o pipefail; (go test ./app/backend/internal/library ./app/backend/internal/discover) && (go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated' -count=1 -v | rg -c '^--- PASS: TestOpenAPIGenerated' >/dev/null)` exits 0: Kid filtering, feed and the API description still hold
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0: no route or key snapshot drifts
- [ ] `rg -q 'gate_driver' app/tests/discover/calendar-status.spec.ts && rg -q 'gate_driver' app/tests/discover/calendar-month.spec.ts && (npm --prefix app/frontend run test -- src/lib/discover/calendar-status.test.ts src/lib/discover/calendar.test.ts) && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarstatus --project=calendarmonth discover/calendar-status.spec.ts discover/calendar-month.spec.ts)` exits 0: each driver shows its words in every view and no role gains a failing action
- [ ] `test -f app/backend/internal/library/calendar.go && test -f app/frontend/src/lib/core/types-system.ts && test -f app/frontend/src/lib/discover/calendar.ts && test -f app/frontend/src/lib/discover/calendar-status.ts && test -f app/frontend/src/lib/discover/CalStatus.svelte && test -f app/frontend/src/lib/discover/CalListRows.svelte && test -f app/frontend/src/lib/discover/CalTile.svelte && test -f app/frontend/src/lib/discover/ComingSoon.svelte && test -f app/frontend/src/lib/discover/CalWindow.svelte && test -f app/frontend/src/lib/discover/CalMonth.svelte && rg -q 'gate_driver' app/frontend/src/lib/core/types-system.ts && ! rg -q 'gate_reason|GateReason' app/backend/internal/library/calendar.go app/frontend/src/lib/core/types-system.ts app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/calendar-status.ts app/frontend/src/lib/discover/CalStatus.svelte app/frontend/src/lib/discover/CalListRows.svelte app/frontend/src/lib/discover/CalTile.svelte app/frontend/src/lib/discover/ComingSoon.svelte app/frontend/src/lib/discover/CalWindow.svelte app/frontend/src/lib/discover/CalMonth.svelte` exits 0: no Calendar source carries the server reason
- [ ] `set -o pipefail; (npm --prefix app/frontend run check && npm --prefix app/frontend run lint) && (go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords' -count=1 -v | rg -c '^--- PASS: TestNoBannedWords' >/dev/null)` exits 0: types, lint and words pass
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill are current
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
| Goal authored | Pending | Criteria not yet run by a builder |
<!-- /ANCHOR:log -->
