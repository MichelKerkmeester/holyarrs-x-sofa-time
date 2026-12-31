---
title: "Goal: Watched and server progress"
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
    packet_pointer: "007-f02-title-page-buttons/005-watched-progress-episode-ticks"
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
# Goal: Watched and server progress

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The title page shows watched progress against aired episodes beside server progress, names the next episode and dates each watched row.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The server adds `aired` and `aired_in_library` to the show, each season and each version. A dropped episode and specials stay out of the show total. |
| D2 | The old-app pin test is written and passes before any count changes. |
| D3 | `nextEpisode` in `watched.ts` is the only next-episode rule. |
| D4 | The watched part also shows with watch history off when own plays exist. It is absent on a movie, a 404 or a failed read. |
| D5 | A show outside the Library loads its other seasons only when something is watched, at most four at once. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/shows -run 'TestAiredCount' -count=1 -v)" && rg -q '^--- PASS: TestAiredCount' <<<"$out"` exits 0: the server counts are right.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged' -count=1 -v)" && rg -q '^--- PASS: TestPinArrAnswerShapes' <<<"$out" && rg -q '^--- PASS: TestOldAppCountsUnchanged' <<<"$out"` exits 0: old-app counts are unchanged.
- [ ] `set -o pipefail; out="$(go test ./app/backend/cmd/holyarrs -run 'OpenAPI' -count=1 -v)" && rg -q '^--- PASS: .*OpenAPI' <<<"$out"` exits 0: the API description matches.
- [ ] `(npm --prefix app/frontend run test -- src/lib/mediafiles/TitleWatchedProgress.test.ts) && (npm --prefix app/frontend run test -- src/lib/discover/TitleServerProgress.test.ts) && (npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0: both panels and the next episode are right.
- [ ] `rg -q 'Next up' app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: progress, next episode and dates show in the browser.
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: the plays flows still work.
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
| Aired | Repaired on review: the counts use the air day, not after today (shared decision 44). |
<!-- /ANCHOR:log -->
