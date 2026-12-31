---
title: "Goal: Edit profile screen"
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
    packet_pointer: "013-f08-personal-profile/008-edit-profile-screen"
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
# Goal: Edit profile screen

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person changes picture, name, cover and the five switches on the Edit profile page, and sees the cover and the Edit button on /profile.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A failed first load shows a retry and no form, so defaults can never overwrite saved choices. |
| D2 | A Kid gets no switches, and saving sends the stored five values unchanged. |
| D3 | The cover is picked from favourites only. There is no upload (shared decision 53). |
| D4 | Save is off until something differs, and leaving with changes asks first. |
| D5 | The score toast says that only you can see it only while the Scores switch is off. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(cd app/frontend && test -f src/lib/profile/profile-settings.test.ts && npx vitest run src/lib/profile/profile-settings.test.ts)` exits 0: reading and saving keep drafts and saved parts right.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile edit.spec.ts)` exits 0: save, cover, failures, Kid and keyboard cases work.
- [ ] `(cd app/frontend && test -f src/lib/requests/ratings.test.ts && npx vitest run src/lib/requests/ratings.test.ts)` exits 0: the score toast stays true.
- [ ] `rg -q '"/profile/edit":\s*Core' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the screen has its part owner.
- [ ] `rg -qF "'/profile/edit'" app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page fits a phone.
- [ ] `test -f design-system/pages/profile/edit/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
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
| Edit profile screen | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
