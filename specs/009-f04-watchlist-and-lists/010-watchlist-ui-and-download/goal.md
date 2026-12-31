---
title: "Goal: Watchlist UI and download"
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
    packet_pointer: "009-f04-watchlist-and-lists/010-watchlist-ui-and-download"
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
# Goal: Watchlist UI and download

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** List rows say whether a title is on the server, missing titles can be downloaded or requested, and empty lists offer titles from the Watchlist.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Every add or ask from a list goes through `ListDownload`. Walking through shows never posts by itself. |
| D2 | A movie Download is the one tap of shared decision 6.30. |
| D3 | One press can take every `not_on_server` movie (shared decision 111). Watched ones go only after the person picks them in the extra question (shared decision 138). Shows and movies not out yet are not sent. Nothing is sent before the button in the sheet. |
| D4 | At most 100 movies go out per press, one normal ask or add each. There is no new bulk route, and the weekly limit stops at the first 429. |
| D5 | A picked viewer, and a person without `ask` or `manage_library`, gets no such menu entry. |
| D6 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'bulkPlan' app/frontend/src/lib/requests/personal-lists.test.ts && npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts src/lib/requests/ask-all.test.ts)` exits 0: the button rules, the cap of 100, limits and refusals pass.
- [ ] `(rg -q 'Start with your Watchlist' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: Download, Request, Undo, the one press and the suggestions work in a browser.
- [ ] `(rg -q 'watchedToo' app/frontend/src/lib/requests/ListDownload.svelte && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts -g 'watched movies question')` exits 0: the press asks before it takes watched movies, and Cancel sends nothing.
- [ ] `(rg -q 'walk' app/frontend/src/lib/requests/ListDownload.svelte && rg -q 'one host' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md)` exits 0: one host opens the dialogs and the recipe says so.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass.
- [ ] `(rg -q 'menuDownloadMissing' app/frontend/src/lib/core/i18n/messages/en/requests.json && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0: the new words, the phone layout and the design system pass.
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
| Watchlist UI and download | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
