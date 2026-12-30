---
title: "Goal: Level and badges"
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
    packet_pointer: "013-f08-personal-profile/010-level-and-badges"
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
# Goal: Level and badges

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees a level with name, sign and percent and 60 badges worked out by the server, and others see the level inside Totals and level.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Points are one per episode outside specials and two per movie, against the threshold table in plan.md. Rewatches add nothing (shared decision 115). |
| D2 | There are exactly 60 badges in ten families. No ranking of people and no streak that punishes a missed day. |
| D3 | A source that cannot be read marks the answer partial and is never counted as zero. A failed read of the plays answers 500. |
| D4 | Others get the level only with Totals on, from plays older than 24 hours, with no badges or points. |
| D5 | This phase is not released to people without phase 013, which keeps what was reached. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediaservers -run '^(TestLevelFor|TestBadgeTable|TestLevelKid|TestLevelPartial)$' -count=1 -v)" && for t in TestLevelFor TestBadgeTable TestLevelKid TestLevelPartial; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: thresholds, badges, Kid limit and partial state are right.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles -run '^(TestProfileViewLevel)$' -count=1 -v)" && for t in TestProfileViewLevel; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: others get the level only as allowed.
- [ ] `(cd app/frontend && test -f src/lib/profile/profile-level.test.ts && npx vitest run src/lib/profile/profile-level.test.ts)` exits 0: near badges and order are right.
- [ ] `test -f app/frontend/src/routes/profile/badges/+page.svelte && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile profile.spec.ts)` exits 0: card and badges page work at both widths.
- [ ] `rg -q '"/profile/badges":\s*Core' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts/... -count=1)` exits 0: the screen has its part owner.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules and route table hold.
- [ ] `rg -qF 'my/level' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new route.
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
| Level and badges | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
