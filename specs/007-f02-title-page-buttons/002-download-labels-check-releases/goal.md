---
title: "Goal: Labelled Download and visible Check releases"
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
    packet_pointer: "007-f02-title-page-buttons/002-download-labels-check-releases"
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
# Goal: Labelled Download and visible Check releases

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The title page shows its facts, score tiles and a labelled action row where Download names what it will fetch and Check releases is visible, and later features have three named places to add content.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `firstScore` takes the variant `'chips' \| 'tiles' \| 'list' \| 'mono'`, draws first in both score areas and outside the `#ratings` link. `titleActions` and `titleExtras` are plain snippets. No other place is added (shared 24, 40). |
| D2 | A missing season is a regular one, not dropped, with `aired > in_library`. Download turns on keep and searches one season at a time, ascending, and stops at the first failure. |
| D3 | A movie is released only with a digital or physical date at or before now. A cinema date alone is not. |
| D4 | A person with `manage_library` sees Check releases beside Trailer and no longer under More on an unowned title. A member keeps Request in the first slot. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts)` exits 0: season ranges and release words are right.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleDownloadButton.test.ts)` exits 0: the season requests, their order and the stop on failure are right.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts)` exits 0: manager and member get the right actions.
- [ ] `(npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: labels, Check releases, facts and score tiles work in the browser.
- [ ] `(npm --prefix app/frontend run e2e -- --project=checkreleases discover/check-releases.spec.ts)` exits 0: Check releases still works after the move.
- [ ] `test "$(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)" -le 800 && (npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the page fits the cap and types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q 'Download season' 'design-system/pages/title/[kind]/[tmdb]/README.md'` exits 0: the page doc and pictures are refreshed.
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
