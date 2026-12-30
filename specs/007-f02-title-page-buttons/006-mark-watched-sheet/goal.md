---
title: "Goal: Mark watched button and sheet"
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
    packet_pointer: "007-f02-title-page-buttons/006-mark-watched-sheet"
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
# Goal: Mark watched button and sheet

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can mark an episode, a season, a show or a movie watched with a date from any title page, in the Library or not, and undo it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A page has one Mark watched control. `TargetPlays` is added only with `seasonsOnly`, for a show outside the Library (shared 26, 80). |
| D2 | Season and whole show marks take only aired, unwatched episodes, never specials, in requests of at most 200, with one Undo for all of them. |
| D3 | `PlayTick.svelte` is not edited. The page passes `ontick`, `inlineQuestion` and `episodes` (shared 79). |
| D4 | A Kid cannot mark a title outside the Library. Signed out, or on a 404 or 405, the button is hidden. |
| D5 | Only a movie or an episode that completes a season asks for a score (shared 125). |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedButton.test.ts)` exits 0: the button shows to the right people.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0: each choice, batches, Undo, failures and the score call are right.
- [ ] `rg -q 'Only this one' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: marks and the earlier-episode question work in the browser.
- [ ] `(npm --prefix app/frontend run e2e -- --project=kid whole-app/kid.spec.ts)` exits 0: a Kid gets no new way to mark.
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: feature 1's ticks still work.
- [ ] `d=app/frontend/src/lib/discover; test -f $d/TitleWatchedSheet.svelte && ! rg -q '/my/plays|/my/unwatched|/titles/.*/watched' $d/TitleWatchedButton.svelte $d/TitleWatchedSheet.svelte && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts` exits 0: no second play client exists.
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
