---
title: "Goal: See it as others do"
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
    packet_pointer: "013-f08-personal-profile/009-see-it-as-others"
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
# Goal: See it as others do

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can open the profile of another adult, preview the own one as others see it and share its address.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | /profile/[id] draws exactly the parts in the answer. It never draws a download, My TV shows, an edit control or a note. |
| D2 | Every 404 and a bad id show one not-found state. Only a network or server failure shows a retry. |
| D3 | The preview shows the banner and Close preview. A Kid has no preview button. |
| D4 | Shared lists show only when the answer says so, and a failed list read leaves the rest of the page. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(cd app/frontend && test -f src/lib/profile/profile-other.test.ts && npx vitest run src/lib/profile/profile-other.test.ts)` exits 0: part filtering and banner words hold.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile other.spec.ts)` exits 0: parts on and off, not found, preview and share work.
- [ ] `rg -qF '/profile/' app/frontend/src/lib/requests/ListHero.svelte` exits 0: shared lists lead to the owner profile.
- [ ] `rg -q '"/profile/\[id\]":\s*Core' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the screen has its part owner.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the phone layout still passes.
- [ ] `test -f design-system/pages/'profile/[id]/README.md' && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules hold.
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
| See it as others do | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
