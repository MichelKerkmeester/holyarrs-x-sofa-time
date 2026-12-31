---
title: "Goal: Watch list page"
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
    packet_pointer: "008-f03-up-next/003-watch-page-list-view"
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
# Goal: Watch list page

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can open /watch from the menu and see each show in progress with its next episode, progress and server state.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The row `Watch`, icon `watch`, stands first under Your stuff for everyone, and `/watch` belongs to part `Media`. |
| D2 | This phase has a list only: no tick, no groups, no grid and no Ask. |
| D3 | Sort is Last watched by default or Name, each in both directions, saved on the account as `watch.sort`. |
| D4 | Download shows only for a missing next episode to people with `manage_library` who are not a Kid. `nextKind` alone decides what is missing. |
| D5 | The list shows whenever it has rows, also with `enabled:false`. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-list.spec.ts)` exits 0: rows, order, empty states and Download rights work in the browser.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-view.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts 'src/routes/(frame)/nav.test.ts')` exits 0: the helpers and the menu order hold.
- [ ] `rg -q '"watch.sort": *true' app/backend/internal/accounts/saved_views.go && (go test ./app/backend/internal/accounts -run TestMyViews)` exits 0: the account keeps the sort pick.
- [ ] `rg -q '"/watch": *Media' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/...)` exits 0: the screen has its part.
- [ ] `test -f app/frontend/src/lib/mediafiles/watch-view.test.ts && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test)` exits 0: types, structure rules and page words stay green.
- [ ] `rg -q "'/watch'" app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page holds on a phone.
- [ ] `test -f design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->
