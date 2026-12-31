---
title: "Goal: Viewing activity screen"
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
    packet_pointer: "014-f09-activity-and-wrapped/003-your-month-screen"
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
# Goal: Viewing activity screen

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person sees Viewing activity under Profile, with the month day by day, what was watched on a pressed day, its numbers and who can see it, on desktop and phone.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The page is `/profile/viewing`, named Viewing activity, and gets no menu row (shared decision 27). |
| D2 | "Visible to" changes `show_activity` only. It reads the settings again before it writes them back, and a failed save restores the old choice (shared decisions 32 and 71). |
| D3 | The note always says that the owner and admins can see server playback. While the setting is unknown, no text claims "only you". A Kid cannot change it and sends no settings request. |
| D4 | A press on a day opens a read-only view. It has no tick, date change or delete, and an empty day sends no request (shared decision 108). |
| D5 | Days follow the time zone of the browser, never UTC (shared decision 46). |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/mediaservers/month.test.ts)` exits 0: month math, day keys and strengths are right.
- [ ] `(rg -q 'profile-settings' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: grid, states, visibility, privacy note and Kid cases pass in a browser, and the word check is clean.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts -g 'day view')` exits 0: the day view cases pass on desktop and phone.
- [ ] `(rg -qF '"/profile/viewing"' app/backend/internal/core/parts/table_screens.go && go test ./app/backend/internal/core/parts -count=1 && test -f 'app/frontend/src/routes/(frame)/nav.ts' && ! rg -q 'profile/viewing' 'app/frontend/src/routes/(frame)/nav.ts')` exits 0: the screen has its owner and no menu row.
- [ ] `(rg -qF "'/profile/viewing'" app/tests/whole-app/phone-audit.spec.ts && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page passes the phone audit.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint hold.
- [ ] `test -f design-system/pages/viewing-activity/README.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the design system page and the code skill match the code.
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
| Viewing activity screen | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
