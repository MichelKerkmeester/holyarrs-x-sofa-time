---
title: "Goal: Waiting shows get Add or Ask, never Search"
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
    packet_pointer: "011-f06-calendar-download-status/003-waiting-shows-add-ask"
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
# Goal: Waiting shows get Add or Ask, never Search

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A followed show that is not in the Library offers one Add or Ask link to its show page and no search that cannot work.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A waiting show is an episode with no real `title_id` and a TMDB id. `canSearch` and `missingToSearch` skip it, so the page file needs no guard. |
| D2 | Add and Ask are links to `/title/show/<tmdb>`. The Calendar posts neither. A manager gets Add, not Ask. |
| D3 | A past waiting date reads `Not in the Library yet`, never `Missing`. A person who already asked still sees Ask. |
| D4 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `rg -qi 'waiting' app/frontend/src/lib/discover/calendar.test.ts && (npm --prefix app/frontend run test -- src/lib/discover/calendar-status.test.ts src/lib/discover/calendar.test.ts)` exits 0: waiting rows are never searched and get the right action per role
- [ ] `rg -q 'titles/0/search' app/tests/discover/calendar-status.spec.ts && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarstatus discover/calendar-status.spec.ts)` exits 0: the browser records no search for a waiting show and finds the link per role
- [ ] `set -o pipefail; (go test ./app/backend/internal/discover -run 'TestCalendarListsFollowedShowNotInLibrary' -count=1 -v | rg -c '^--- PASS: TestCalendarListsFollowedShowNotInLibrary' >/dev/null)` exits 0: the server still lists waiting shows
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass
- [ ] `set -o pipefail; (go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords' -count=1 -v | rg -c '^--- PASS: TestNoBannedWords' >/dev/null)` exits 0: the new words hold no banned word
- [ ] `rg -q 'waiting show' design-system/pages/calendar/README.md && rg -q 'title 0' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill record the rule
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
