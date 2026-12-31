---
title: "Goal: Your score tile and rating sheet"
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
    packet_pointer: "012-f07-personal-ratings/004-score-tile-and-sheet"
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
# Goal: Your score tile and rating sheet

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person sees Your score first in the title page score row and can save or clear a score out of 10 with a note there, on desktop and phone, also when no other score exists.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `TitlePage.svelte` and `TitleScores.svelte` are not edited. Both route pages pass only a `firstScore` snippet (shared decision 40), outside the `#ratings` link. |
| D2 | The Library route makes its `TitlePage` call in the new `LibraryTitlePage.svelte`, so `+page.svelte` stays under 800 lines (shared decision 97). |
| D3 | The tile shows the newest saved row by `updated_at`, also a season row. Save is not offered until the current row was read. |
| D4 | Signed out, or without a positive TMDB id: no tile and no rating request. Sign-out clears the cached scores. |
| D5 | Undo restores the earlier score, note and `import_run_id`, or deletes a new row. Delete has the same Undo (shared decision 74). |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/requests/ratings.test.ts)` exits 0: the client, the store, Undo and the signed-out and sign-out rules pass.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings requests/ratings.spec.ts)` exits 0: save, reload, delete, phone sheet, desktop dialog, title without other scores and right-to-left work in a browser.
- [ ] `(rg -q '<YourScore' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q '<YourScore' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte' && rg -q LibraryTitlePage 'app/frontend/src/routes/library/[id]/+page.svelte' && test "$(wc -l < 'app/frontend/src/routes/library/[id]/+page.svelte')" -le 800 && ! rg -q 'YourScore|RatingSheet' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/TitleScores.svelte)` exits 0: both routes place the tile without editing the shared title page parts.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: types, lint, structure, part use and message tests pass.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap -count=1)` exits 0: no file passes the size cap.
- [ ] `(node design-system/scripts/check.mjs && rg -q createRatings sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' sk-code--holyarrs/SKILL.md)` exits 0: the design system and the code skill describe the tile.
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
| Build the tile and sheet | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
