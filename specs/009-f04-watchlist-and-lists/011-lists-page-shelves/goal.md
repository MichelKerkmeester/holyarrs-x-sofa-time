---
title: "Goal: Lists page with shelves"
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
    packet_pointer: "009-f04-watchlist-and-lists/011-lists-page-shelves"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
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
# Goal: Lists page with shelves

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Lists page shows the Watchlist as a TV shows shelf and a Movies shelf, one featured list and the other lists as cards.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Frontend only. No backend route, field or table changes. |
| D2 | The shelves hold the person's own Watchlist. A shared Watchlist is a side card and is never featured. |
| D3 | The Movies shelf button opens the one press of phase 010. The TV shows shelf walks the normal dialogs. |
| D4 | A shelf and the featured card draw at most 20 titles. Counts and the download number cover all of them. |
| D5 | The shelf sort is not saved. |
| D6 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'shelfItems' app/frontend/src/lib/requests/personal-lists.test.ts && npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0: captions, counts, sort, the featured pick and the cap pass.
- [ ] `(rg -q 'View all' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: shelves, featured card, filter and Covers tiles work in a browser.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass.
- [ ] `(rg -q 'public props' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && node design-system/scripts/check.mjs)` exits 0: the design system matches and the recipe has the lesson.
- [ ] `(rg -q 'shelfShows' app/frontend/src/lib/core/i18n/messages/en/requests.json && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the new page passes the phone audit.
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
| Lists page with shelves | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
