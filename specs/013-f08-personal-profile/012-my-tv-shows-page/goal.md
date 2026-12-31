---
title: "Goal: My TV shows page"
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
    packet_pointer: "013-f08-personal-profile/012-my-tv-shows-page"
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
# Goal: My TV shows page

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person opens /profile/shows and sees every own show with filters, sort, progress, next episode, air words and Download.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The page uses the one read of phase 006 and adds no route. |
| D2 | A dropped show stands only under Dropped, never in a main group (shared decision 106). |
| D3 | Filter and sort stay in the address. A wrong value falls back to All and Last watched. |
| D4 | Today and tomorrow follow the clock of the viewer. No known date reads No date yet. |
| D5 | Download on a Library show opens its title page. Else it opens the add or ask sheet. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(cd app/frontend && test -f src/lib/profile/profile-shows-view.test.ts && npx vitest run src/lib/profile/profile-shows-view.test.ts)` exits 0: sorting, air words and dropped grouping are right.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile shows.spec.ts)` exits 0: filters, cards, Download and states work.
- [ ] `rg -qF '/profile/shows' app/frontend/src/lib/profile/ProfileShows.svelte` exits 0: the profile links to the page.
- [ ] `rg -q '"/profile/shows":\s*Core' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the screen has its part owner.
- [ ] `rg -qF "'/profile/shows'" app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page fits a phone.
- [ ] `test -f design-system/pages/profile/shows/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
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
| My TV shows page | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
