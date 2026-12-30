---
title: "Goal: Change date, watched again and remove"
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
    packet_pointer: "007-f02-title-page-buttons/007-change-watched-date"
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
# Goal: Change date, watched again and remove

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The green Watched button lets a person change the date, add another watch or remove the title from watched, without losing history.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The menu exists only for a watched movie or a show with every aired episode watched. A show action covers all aired episodes outside specials. |
| D2 | Watched again only adds plays. It deletes and hides nothing (shared 42). |
| D3 | Change date on a synced play adds an own play and hides the synced one with `hidden_before` set to now (shared 42). |
| D4 | Undo of a removal brings back every play with its date, `import_run_id` and old hidden time. A show asks first, a movie does not. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `rg -q hidden_before app/frontend/src/lib/discover/TitleWatchedSheet.test.ts && rg -q import_run_id app/frontend/src/lib/discover/TitleWatchedSheet.test.ts && (npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedSheet.test.ts)` exits 0: synced plays, removal and Undo lose no history.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleWatchedButton.test.ts)` exits 0: the menu shows only for a finished title.
- [ ] `rg -q 'Watched again' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: the three actions work in the browser.
- [ ] `d=app/frontend/src/lib/discover; test -f $d/TitleWatchedSheet.svelte && ! rg -q '/my/plays|/my/unwatched|/titles/.*/watched' $d/TitleWatchedButton.svelte $d/TitleWatchedSheet.svelte` exits 0: writes go through feature 1's client.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q 'Watched again' 'design-system/pages/title/[kind]/[tmdb]/README.md'` exits 0: the page doc and pictures are refreshed.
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
