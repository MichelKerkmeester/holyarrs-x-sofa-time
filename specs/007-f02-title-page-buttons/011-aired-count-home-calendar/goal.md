---
title: "Goal: Aired episodes on Home and Calendar"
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
    packet_pointer: "007-f02-title-page-buttons/011-aired-count-home-calendar"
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
# Goal: Aired episodes on Home and Calendar

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, while old-app answers stay the same.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Home adds `aired` and `aired_on_disk`, with the same Kid filter. `items`, `on_disk`, `missing`, `downloading` and `/metrics` do not change. |
| D2 | The home counts cache drops its entry when the next air date passes. |
| D3 | Calendar adds `season_aired` and `season_aired_have`. `season_total`, `season_have` and `season_last` keep their meaning. |
| D4 | A season in the request window is complete only when `aired > 0` and `aired_in_library >= aired`. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/discover -run 'TestHome' -count=1 -v)" && rg -q '^--- PASS: TestHomeAired' <<<"$out" && rg -q '^--- PASS: TestHomeAiredNextAir' <<<"$out" && rg -q '^--- PASS: TestHomeLibraryCounts' <<<"$out"` exits 0: home counts, Kid filter and cache expiry are right.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/library -run 'TestSeasonCounts' -count=1 -v)" && rg -q '^--- PASS: TestSeasonCounts' <<<"$out" && ai="$(go test ./app/backend/internal/ai -run TestListTools -count=1 -v)" && rg -q '^--- PASS: TestListTools' <<<"$ai" && rg -q aired_in_library app/backend/internal/ai/tools_lists.go` exits 0: calendar and AI tool counts are right.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged' -count=1 -v)" && rg -q '^--- PASS: TestPinArrAnswerShapes' <<<"$out" && rg -q '^--- PASS: TestOldAppCountsUnchanged' <<<"$out"` exits 0: old-app answers are unchanged.
- [ ] `(npm --prefix app/frontend run test -- 'src/routes/(home)/home.test.ts') && (npm --prefix app/frontend run test -- src/lib/discover/calendar-captions.test.ts) && (npm --prefix app/frontend run test -- src/lib/requests/ask-parts.test.ts)` exits 0: tile, calendar words and request window are right.
- [ ] `rg -q 'aired episodes on disk' app/frontend/src/lib/core/i18n/messages/en/shows.json` exits 0: the season tools line says aired.
- [ ] `(npm --prefix app/frontend run e2e -- --project=home whole-app/home.spec.ts)` exits 0: Home still works in the browser.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1) && (node design-system/scripts/check.mjs)` exits 0: types, lint, structure and design system pass.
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
| Phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| None | |
<!-- /ANCHOR:log -->
