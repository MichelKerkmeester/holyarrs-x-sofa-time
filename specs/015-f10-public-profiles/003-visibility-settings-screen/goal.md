---
title: "Goal: Visibility settings screen"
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
    packet_pointer: "015-f10-public-profiles/003-visibility-settings-screen"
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
# Goal: Visibility settings screen

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person opens /settings/profile-visibility, picks a level and a made-up handle, turns people on or off, opens each part to a chosen audience and can return to private.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | In this phase "Check and make public" is disabled with "Not available yet", and no preview, publish or public copy route is called. |
| D2 | A control never shows a choice the server does not hold: after a failed write it returns to the saved value, and a stale page reads the answer anew. |
| D3 | "Visible to" becomes a link to this page and nothing writes `show_activity`. Saving the cover still sends the five stored switches unchanged. |
| D4 | The owner switch has a line that says what happens to names in the Calendar, in both positions and in the feature-off state (shared decision 104). |
| D5 | The score toast says "Only you can see it." only while the `scores` part is closed to everybody else. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for s in 'level cards' 'show people switch' 'owner switch' 'handle dialog' 'parts and lists' 'going private' 'failed save keeps the old choice' 'second tab' 'owner switch says what happens to Calendar names'; do rg -qF -- "$s" app/tests/profiles/visibility.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/visibility.spec.ts)` exits 0: the screen works from private to public and back, and never shows an unsaved choice.
- [ ] `test -d app/frontend/src/lib/profiles && ! rg -q '/preview|/publish|public-copy' app/frontend/src/lib/profiles app/frontend/src/routes/settings/profile-visibility` exits 0: the screen calls nothing that would send data out.
- [ ] `rg -q 'profile-visibility' app/frontend/src/lib/mediaservers/VisibleTo.svelte && ! rg -q 'my/profile-settings' app/frontend/src/lib/mediaservers/visibility.svelte.ts && ! rg -q 'profile\.note\.private' app/frontend/src/lib/profile/ProfileView.svelte && (npm --prefix app/frontend run e2e -- --project=month)` exits 0: the old places link to the new page and the month view still works.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: types, lint, structure and UI usage tests pass.
- [ ] `for s in /settings/profile-visibility; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the page fits a phone and the design system pages are current.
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
| Visibility settings screen | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
