---
title: "Goal: Lists button and favourite heart"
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
    packet_pointer: "007-f02-title-page-buttons/008-lists-and-favourite-buttons"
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
# Goal: Lists button and favourite heart

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can put a title on lists and favourites from its page, and drop a show or bring it back.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Marking watched sends no list delete. A watched title is only uncounted and disabled on the Watchlist (shared 49). |
| D2 | On a list shared with the person, adding has no Undo and a ticked row cannot be unticked (shared 50). |
| D3 | A control whose route answers 404, also for a title a Kid may not see, is hidden with no error. |
| D4 | The row reads Download, Check releases, Trailer, Mark watched, Lists, Favourite. Dropped is a line under the progress panel. |
| D5 | Undo of a bring back restores the old drop date and `import_run_id` (shared 74, 106). |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleListButton.test.ts)` exits 0: ticks, new list, revert, shared lists and the Watchlist rule are right.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleFavouriteButton.test.ts)` exits 0: the heart toggles and reverts.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleDropped.test.ts)` exits 0: drop, bring back and Undo are right.
- [ ] `rg -q Watchlist app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: lists, heart and drop work in the browser.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q TitleListButton sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` exits 0: design system and recipe name the new controls.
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
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
| None | |
<!-- /ANCHOR:log -->
