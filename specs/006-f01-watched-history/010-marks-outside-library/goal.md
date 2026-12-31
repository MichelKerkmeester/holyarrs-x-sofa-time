---
title: "Goal: Marks outside the Library"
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
    packet_pointer: "006-f01-watched-history/010-marks-outside-library"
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
# Goal: Marks outside the Library

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can mark a movie or show before it is in the Library, also a show without a TMDB id.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A movie needs `tmdb_id`, except a `ref` that matches a Library movie. A `tmdb:` ref is stored as `tmdb_id`, so one title has one key. |
| D2 | A Kid cannot mark a title outside the Library, by either key. |
| D3 | The owner copy is only checked. There is no second copy and no new table, and `watched_local` stays. |
| D4 | This phase builds `TargetPlays` in `lib/discover`. Feature 2 mounts it (shared decisions 26 and 80). |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestPlayRefValidation|TestPlayRefKid' -count=1 -v) && rg -q '^--- PASS: TestPlayRefValidation ' <<<"$out" && rg -q '^--- PASS: TestPlayRefKid ' <<<"$out"` exits 0: bad keys get 400 and Kids get 404.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestPlayRefLink|TestPlayRefRemovedTitle|TestVerifyOwnerCopy|TestOwnerCopyKodiPush' -count=1 -v) && rg -q '^--- PASS: TestPlayRefLink ' <<<"$out" && rg -q '^--- PASS: TestPlayRefRemovedTitle ' <<<"$out" && rg -q '^--- PASS: TestVerifyOwnerCopy ' <<<"$out" && rg -q '^--- PASS: TestOwnerCopyKodiPush ' <<<"$out"` exits 0: ref marks link to a Library title and owner marks stay intact.
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/title-page.test.ts src/lib/mediafiles/plays.test.ts)` exits 0: `TargetPlays` states, keys and release dates hold.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: marking outside `Library` works in a real browser.
- [ ] `(go test ./app/backend/internal/mediaservers/... -count=1)` exits 0: earlier play routes still pass.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && node app/frontend/scripts/page-words.mjs)` exits 0: types, lint and visible-word checks pass.
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill match HolyArrs.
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
| Marks outside the Library | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
