---
title: "Goal: Poster grid view"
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
    packet_pointer: "008-f03-up-next/004-poster-grid-view"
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
# Goal: Poster grid view

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can switch the Watch page to a poster grid and finds that choice again on every device.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The choices are grid and list, list is the default, and both use the same sorted shows. |
| D2 | The pick is saved as `watch.view`. The account value wins over the session fallback. `?view=` works. |
| D3 | Below 768 px the grid has three columns. A card shows poster, progress line and code with `+n`. The name and the word left stay in its accessible name. |
| D4 | Cards have no Download, Ask or tick in this phase. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-grid.spec.ts)` exits 0: cards, the switch, the saved pick and the phone form work.
- [ ] `rg -q 'viewFromAddress' app/frontend/src/lib/mediafiles/watch-view.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts)` exits 0: the view helpers hold.
- [ ] `rg -q '"watch.view": *true' app/backend/internal/accounts/saved_views.go && (go test ./app/backend/internal/accounts -run TestMyViews)` exits 0: the account keeps the view pick.
- [ ] `rg -q 'PosterCell' app/frontend/src/routes/watch/+page.svelte && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test) && (npm --prefix app/frontend run build)` exits 0: the part is used and the app builds.
- [ ] `test -f app/tests/upnext/watch-grid.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the grid holds on a phone.
- [ ] `rg -q -i 'grid' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the grid.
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
