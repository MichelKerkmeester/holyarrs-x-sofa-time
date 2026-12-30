---
title: "Goal: Badge dates and moments"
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
    packet_pointer: "013-f08-personal-profile/013-badge-moments"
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
# Goal: Badge dates and moments

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Reached badges and levels are kept and dated, a new one is told once, an import gives one summary and each person can turn levels and badges off.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No date is made up. A date that cannot be known reads Date unknown (shared decision 123). |
| D2 | A reached badge or level stays after a removed play, a new season or watch history going off. Only the Undo of an import takes back what that import alone gave (shared decision 134). |
| D3 | More than three new things, or the first count, give one summary. Nothing is told while an import runs. |
| D4 | Switched off there is no card, page content, message or level for others, and nothing is deleted. |
| D5 | The message waits out the 8 second Undo and never opens over a dialog or a playing trailer. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediaservers -run '^(TestBadgeDates|TestBadgeKept|TestLevelCheck|TestLevelOff|TestBadgeRecount)$' -count=1 -v)" && for t in TestBadgeDates TestBadgeKept TestLevelCheck TestLevelOff TestBadgeRecount; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: dates, keeping, telling once, the switch and the recount after an Undo work.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/accounts ./app/backend/internal/mediaservers -run '^(TestDeletePersonBadges)$' -count=1 -v)" && for t in TestDeletePersonBadges; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: removing a person clears the new tables.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile level.spec.ts)` exits 0: the message, Undo, keyboard, reduced motion and off cases work.
- [ ] `(go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys -count=1)` exits 0: the migration applies and new routes are guarded.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and route table hold.
- [ ] `test -f design-system/pages/profile/badges/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the message.
- [ ] `rg -qF 'my/level/check' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new routes.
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
| Badge dates and moments | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
