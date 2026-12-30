---
title: "Goal: Season cards, dots menu and episode rows"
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
    packet_pointer: "007-f02-title-page-buttons/004-season-cards-episode-rows"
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
# Goal: Season cards, dots menu and episode rows

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A show's seasons stand as cards with their server state and actions, and an opened season lists episodes a manager can download and a member can request.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | An owned show builds cards from `owned.show.seasons`, so a chosen episode order holds. All episodes load once with `?files=1`. |
| D2 | Feature 1's `PlayTick` stays on each row and `SeasonTick` on each card, with the same props. |
| D3 | Only a manager on a show with a title id gets the dots menu. Save to device lists one `saveHref` link per present file, never a folder, and nothing for a Kid. |
| D4 | Download season turns on keep, then sends one season search, not one per episode. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts)` exits 0: every card state and the manager, member and Kid menus are right.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/title-downloads.test.ts)` exits 0: the download percentages are right.
- [ ] `rg -q 'season-card' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: cards, menu, rows and request bodies work in the browser.
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: the ticks of feature 1 still work.
- [ ] `(npm --prefix app/frontend run e2e -- --project=shows shows/shows.spec.ts) && (npm --prefix app/frontend run e2e -- --project=liverefresh whole-app/live-refresh.spec.ts)` exits 0: show pages and live refresh still work.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q 'dots menu' 'design-system/pages/title/[kind]/[tmdb]/README.md'` exits 0: the page doc and pictures are refreshed.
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
