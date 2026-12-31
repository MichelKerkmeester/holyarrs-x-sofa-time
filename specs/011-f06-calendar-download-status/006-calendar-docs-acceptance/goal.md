---
title: "Goal: Calendar docs and end-to-end acceptance"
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
    packet_pointer: "011-f06-calendar-download-status/006-calendar-docs-acceptance"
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
# Goal: Calendar docs and end-to-end acceptance

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Calendar user doc matches the screen, and the whole feature is proven for every role, width, theme and direction, with a feed that matches the page.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase changes only the user doc, the three Calendar specs and `playwright.config.ts`. A defect in a screen rule is fixed in the phase that owns it. |
| D2 | The doc is for a person who uses the app: no setting key names, and no promise of a file or of an immediate download. |
| D3 | Feed parity compares dates from 30 days back to 90 days ahead, for a personal-view member and a Kid, with the movie date choice at its default. |
| D4 | No new Playwright spec file is added. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for t in 'Month' 'Downloads by itself when it airs' 'search schedule' 'movie release gate' 'Keep up to date' 'Ask'; do rg -q "$t" docs/discover/calendar.md || exit 1; done` exits 0: the doc covers each new part
- [ ] `rg -q 'follows=mine' app/tests/discover/calendar-status.spec.ts && rg -q 'rtl' app/tests/discover/calendar-month.spec.ts && rg -q 'Nothing in the next 3 weeks' app/tests/discover/calendar-today.spec.ts && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarstatus --project=calendarmonth --project=calendartoday discover/calendar-status.spec.ts discover/calendar-month.spec.ts discover/calendar-today.spec.ts)` exits 0: roles, themes, right to left, Today and feed parity pass
- [ ] `(npm --prefix app/frontend ci && npm --prefix app/frontend run build && go vet ./... && make test)` exits 0: the whole Go set passes, banned words in docs included
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0: the structure rules hold
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: types, lint and all unit tests pass
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: no screen breaks on a phone
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill citations still hold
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
