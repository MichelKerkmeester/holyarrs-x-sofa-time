---
title: "Goal: Visible calendar words and safe actions"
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
    packet_pointer: "011-f06-calendar-download-status/002-calendar-status-actions"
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
# Goal: Visible calendar words and safe actions

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person reads on every List row and Cards tile what will happen to each date, and a manager can press Download or keep it up to date right there.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A row with several dates shows one status, the most pressing: Needs attention, Missing, Not kept, Downloading or Searching, Downloads by itself, In the Library. |
| D2 | Download shows only on `missing` and `notkept` entries with a real `title_id`. Keep up to date shows only on desktop List rows for `notkept`, never on a tile or a phone. |
| D3 | Keep uses the episode, album or title route by kind (shared decision 67). After episode Keep, the title `PUT` is sent only when no version of the show is kept. |
| D4 | A getting date reads `Downloading 42%` only with a matching row of `downloads/view`. Those rows are read only while a shown date is getting. |
| D5 | No backend file changes. A waiting show reads `Not in the Library yet` with no button until phase 003. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/calendar-status.test.ts src/lib/discover/calendar.test.ts)` exits 0: every status, the group order, the keep routes and the rights cases hold
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarstatus discover/calendar-status.spec.ts)` exits 0: manager, member and Kid see only working actions on desktop and phone
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendartoday --project=history --project=showorganise --project=musicorganise discover/calendar-today.spec.ts downloads/history.spec.ts shows/show-organise.spec.ts music/music-organise.spec.ts)` exits 0: the older specs that use Calendar test ids still pass
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass
- [ ] `set -o pipefail; (go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords' -count=1 -v | rg -c '^--- PASS: TestNoBannedWords' >/dev/null)` exits 0: the new words hold no banned word
- [ ] `rg -q 'CalStatus' design-system/pages/calendar/README.md && rg -q 'CalStatus' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill describe the new part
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

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
