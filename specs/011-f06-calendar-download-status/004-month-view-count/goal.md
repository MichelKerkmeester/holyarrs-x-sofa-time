---
title: "Goal: Month view, agenda and count"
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
    packet_pointer: "011-f06-calendar-download-status/004-month-view-count"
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
# Goal: Month view, agenda and count

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can switch the Calendar to a month with a grid, an agenda of the next 3 weeks and a count of what downloads by itself and what waits.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Month asks for calendar data only when the shown month or the next 3 weeks are not loaded. It starts no endless loading and adds no saved view key. |
| D2 | A count counts one title on one day. `upcoming` downloads by itself; `missing` and `notkept` wait. `have`, `getting`, `problem` and waiting shows are in neither. |
| D3 | The count bar is hidden on phones, when both numbers are 0 and while the 3 weeks are not all loaded. It never shows a part number. |
| D4 | A desktop cell shows at most two titles and then `{n} more`. Each status has an icon, so colour is never the only sign. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/calendar-month.test.ts src/lib/discover/CalMonth.test.ts src/lib/discover/calendar.test.ts)` exits 0: counts, window, a large fixture and the saved view hold
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarmonth discover/calendar-month.spec.ts)` exits 0: grid, agenda, count, crowded days, keys and request count pass on desktop and phone
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendartoday --project=history discover/calendar-today.spec.ts downloads/history.spec.ts)` exits 0: the older Calendar flows still pass
- [ ] `test -f app/frontend/src/lib/discover/CalMonth.svelte && ! rg -q 'api\.get|fetch\(' app/frontend/src/lib/discover/CalMonth.svelte` exits 0: the grid reads no data of its own, so it keeps the page filter
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass
- [ ] `set -o pipefail; (go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords' -count=1 -v | rg -c '^--- PASS: TestNoBannedWords' >/dev/null) && (go test -tags structure ./app/backend/tools/structurecheck)` exits 0: words and structure rules hold
- [ ] `rg -q 'Month' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && rg -q 'Month' design-system/pages/calendar/README.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill describe Month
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
