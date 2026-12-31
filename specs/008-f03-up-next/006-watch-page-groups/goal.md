---
title: "Goal: Watch page groups"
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
    packet_pointer: "008-f03-up-next/006-watch-page-groups"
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
# Goal: Watch page groups

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees the latest show as a header, sees shows split into recent and older ones, and can sort, filter and search them all on /watch/up-next.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A show is recent when watched within the saved days, the edge included. A missing or bad date means the older group. |
| D2 | The header show is the newest watched one. It stays in its group and is chosen once per visit. |
| D3 | Groups appear only in the desktop grid and on `/watch/up-next`, never in the list or on the phone Watch page. The header starts at 768 px. |
| D4 | Only the owner edits the days, inside the Filter popover or the phone sheet. The filter is not saved. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-groups.spec.ts)` exits 0: header, groups, filter, search and the owner control work.
- [ ] `rg -q 'splitWatch' app/frontend/src/lib/mediafiles/watch-view.test.ts && rg -q 'parseSplitDays' app/frontend/src/lib/mediafiles/watch-view.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts)` exits 0: cutoff, missing dates and range are covered.
- [ ] `rg -q '"/watch/up-next": *Media' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts)` exits 0: the new screen has its part.
- [ ] `test -f app/frontend/src/routes/watch/up-next/+page.svelte && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test)` exits 0: types, structure rules and page words stay green.
- [ ] `rg -q '/watch/up-next' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page holds on a phone.
- [ ] `rg -q '/watch/up-next' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->
