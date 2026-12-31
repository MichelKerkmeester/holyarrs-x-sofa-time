---
title: "Goal: Score question after a tick and at the next visit"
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
    packet_pointer: "012-f07-personal-ratings/006-rating-prompt"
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
# Goal: Score question after a tick and at the next visit

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person is asked once for a score right after finishing a movie or season by a tick, or at the next title page visit after playback elsewhere, can skip it, and can turn the question off.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Right after a tick the only source is `onFinishedPlay` (shared decisions 110 and 125). This phase defines no second signal. |
| D2 | At the next visit it asks only about the newest item of that title with `from_server` true, finished in the last 30 days, with watch history on and an account linked. |
| D3 | The key `kind:tmdb_id:season` is stored under `ratings.skipped` when the question opens. Only that view name gets 8192 bytes. Undo of the tick while the question is open takes the key out. |
| D4 | One question is open at a time and it waits for other dialogs. After 60 seconds of waiting it is dropped and no key is stored. |
| D5 | Skip, close, Escape and a press outside save no score. Save reads the watched state again and saves nothing when the mark is gone. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |
| D7 | Each person has a `Score question` switch, on by default, stored under `ratings.ask`. Off means no question at either moment and no stored key (shared decision 137). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(set -o pipefail; f=app/backend/internal/accounts/saved_views_ratings_test.go && test -f "$f" && rg -q 'ratings\.skipped' "$f" && n=$(rg -o -r '$1' '^func (Test\w+)\(' "$f" | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/accounts -run "^($n)$" -count=1 -v | rg '^--- PASS: ' >/dev/null)` exits 0: the asked keys are saved per person, capped at 8192 bytes, and other names keep their cap.
- [ ] `(npm --prefix app/frontend run test -- src/lib/requests/rating-question.test.ts src/lib/requests/rating-prompt.test.ts)` exits 0: the waiting line, the dropped cases, Undo, the key ring and the next-visit picker pass.
- [ ] `(rg -q "'ratings\.ask'" app/frontend/src/lib/accounts/Account.svelte && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings requests/rating-prompt.spec.ts -g 'Score question off')` exits 0: the switch turns both questions off and Still to rate and the score tile stay.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings requests/rating-prompt.spec.ts)` exits 0: both moments, Skip, asked once, Kid and phone work in a browser.
- [ ] `(rg -q '<RatingPrompt' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q titleExtras 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte' && rg -q '<RatingQuestionHost' app/frontend/src/routes/+layout.svelte && ! rg -q RatingPrompt app/frontend/src/lib/discover/TitlePage.svelte)` exits 0: both moments are wired in and `TitlePage.svelte` is not edited.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap -count=1 && npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: file sizes, types and lint pass.
- [ ] `(node design-system/scripts/check.mjs && rg -q ratings.skipped sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' sk-code--holyarrs/SKILL.md)` exits 0: the design system and the code skill describe the question.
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
| Build the score question | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
