---
title: "Goal: Manage moves into Profile"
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
    packet_pointer: "013-f08-personal-profile/011-manage-into-profile"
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
# Goal: Manage moves into Profile

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** On a phone the tabs are Home, Watch, Lists, Calendar and Profile, and every entry of the old Manage sheet stands on the profile page.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The phone tabs and the places on the profile page follow shared decision 102. The Profile tab keeps the dot the Manage tab had. |
| D2 | Every former sheet entry and every tab that left stays reachable in at most one more tap (shared decision 31). |
| D3 | The Manage block shows below 768 px only. The desktop sidebar and nav.ts stay unchanged. |
| D4 | This phase adds no token, shared part, route or table. |
| D5 | A person who must set up two-step sign-in can still switch account and sign out on a phone. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `test -f 'app/frontend/src/routes/+layout.svelte' && ! rg -q 'frame\.nav\.manage|moreOpen' app/frontend/src/routes/+layout.svelte` exits 0: the Manage tab and sheet are gone.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile manage.spec.ts)` exits 0: entries per role, two taps, dot and sign out work.
- [ ] `(npm --prefix app/frontend run build && for p in phone requests appframe accounts music shows; do npm --prefix app/frontend run e2e -- --project=$p || exit 1; done && npm --prefix app/frontend run test:e2e:plugins)` exits 0: the other browser tests that used the sheet or tabs pass.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the phone layout passes without the sheet.
- [ ] `(cd app/frontend && npx vitest run structure.test ui-usage.test nav.test)` exits 0: module layers, shared part use and the menu hold.
- [ ] `rg -q 'ProfileManage' design-system/pages/profile/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the block.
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
| Manage moves into Profile | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
