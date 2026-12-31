---
title: "Goal: Movie Download button and add sheet"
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
    packet_pointer: "007-f02-title-page-buttons/003-movie-download-add-sheet"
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
# Goal: Movie Download button and add sheet

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** One press on a movie's Download adds it at once and opens a sheet with quality, Start looking and Undo, and the button then shows where the movie stands.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The press posts the movie with no timer or pending state, then opens the sheet. The address stays on `/title/...` (shared 30). |
| D2 | Undo is offered only while no file and no active download exists. The title is read again before the delete, which sends `delete_files: false` and `never_add: false`. |
| D3 | `Download when released` sends `release_gate: 'released'` whatever gate the browser saved. A 409 that needs a folder choice opens the full add form. |
| D4 | Save to device is built only with `saveHref`. A Kid or a person without `save_files` gets no link. |
| D5 | `oneTap` is off by default, so other callers of `AddMovieDialog` behave as before. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitleMovieDownloadButton.test.ts)` exits 0: the five states, member Request and the Kid and rights cases are right.
- [ ] `rg -q 'Looking for a release' app/tests/discover/title-page-buttons.spec.ts && rg -q '/delete' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: one-tap add, sheet saves and Undo pass in the browser.
- [ ] `f=app/frontend/src/lib/requests/AddMovieDialog.svelte; rg -q oneTap $f && ! rg -q 'setTimeout|clearTimeout|pendingAdd' $f` exits 0: the add has no waiting timer.
- [ ] `(npm --prefix app/frontend run e2e -- --project=checkreleases discover/check-releases.spec.ts)` exits 0: the release flow that shares the dialog still works.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q 'Looking for a release' 'design-system/pages/title/[kind]/[tmdb]/README.md'` exits 0: the page doc and pictures are refreshed.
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
