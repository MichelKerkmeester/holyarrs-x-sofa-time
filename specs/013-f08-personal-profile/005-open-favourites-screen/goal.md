---
title: "Goal: Open Favourites screen"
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
    packet_pointer: "013-f08-personal-profile/005-open-favourites-screen"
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
# Goal: Open Favourites screen

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person opens /profile/favourites with TV show and movie tabs, hearts and server marks, and sees both favourite shelves on /profile.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The page draws the answer of the shared favourites store as received. It asks no metadata route and adds no route or table. |
| D2 | A heart removes without a question, the toast holds Undo and a failed call keeps the card. |
| D3 | A card is marked On server, or offers Download, or says Not on the server. Download opens the add or ask sheet (shared decision 38). |
| D4 | A shelf with no favourite of its kind is hidden on /profile. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(cd app/frontend && test -f src/lib/profile/profile-favourites.test.ts && npx vitest run src/lib/profile/profile-favourites.test.ts)` exits 0: cards are right for titles in, outside and removed from the Library.
- [ ] `test -f app/frontend/src/routes/profile/favourites/+page.svelte && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile profile.spec.ts)` exits 0: tabs, shelves, Undo, Download and the Kid case work.
- [ ] `rg -q '"/profile/favourites":\s*Core' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the screen has its part owner.
- [ ] `rg -qF "'/profile/favourites'" app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page fits a phone.
- [ ] `set -o pipefail; out="$(go test ./app/backend/cmd/holyarrs -run '^(TestNoBannedWords)$' -count=1 -v)" && for t in TestNoBannedWords; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the new words use no banned word.
- [ ] `test -f design-system/pages/profile/favourites/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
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
| Open Favourites screen | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
