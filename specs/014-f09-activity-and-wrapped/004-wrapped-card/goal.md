---
title: "Goal: Wrapped card"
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
    packet_pointer: "014-f09-activity-and-wrapped/004-wrapped-card"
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
# Goal: Wrapped card

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can open a finished month from Viewing activity as a Wrapped view with its numbers, most watched show, busiest day, top genre and artwork.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Only a finished month with plays opens. The running month and an empty month have no button. |
| D2 | The name is the display name, never the sign-in name. Without one the card says "My month" (shared decision 81). |
| D3 | The view reads one month answer and sends no second month request. Pictures come from the app's own picture route, never from TMDB. |
| D4 | A missing fact hides its tile and its page. No name is made up, and `title_id` 0 reads "Not on the server". |
| D5 | Share and Save are not built in this phase. No page moves by itself. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'My month' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts -g 'Wrapped')` exits 0: the Wrapped cases pass in a browser, the one without a display name included.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: the whole month screen still passes and the word check is clean.
- [ ] `test -f app/frontend/src/lib/mediaservers/WrappedCard.svelte && ! rg -q 'canShare|toBlob|image\.tmdb\.org' app/frontend/src/lib/mediaservers/WrappedCard.svelte` exits 0: no export is added early and no picture comes from TMDB.
- [ ] `(npm --prefix app/frontend run test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: unit tests, types and lint hold.
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the design system and the code skill match the code.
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
| Wrapped card | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
