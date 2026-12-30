---
title: "Goal: Play dates and month history API"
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
    packet_pointer: "006-f01-watched-history/007-dates-and-month-api"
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
# Goal: Play dates and month history API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can change a play date, add a season in one request and read a month of own and synced plays in their own time zone.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A date more than 5 minutes ahead or before `1899-12-31T00:00:00Z` gets 400. A season request is written in one transaction or not at all. |
| D2 | A month runs from local midnight in the viewer's `tz`, UTC when empty (shared decision 46). |
| D3 | The route reuses the month merge of phase 005 and exports no reader of its own (shared decision 69). |
| D4 | Plays without a date come only with `month=none` and the `undated` count (shared decision 123). |
| D5 | No new table and no migration. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestUpdatePlayDate|TestAddSeasonPlays|TestPlayDateFloor' -count=1 -v) && rg -q '^--- PASS: TestUpdatePlayDate ' <<<"$out" && rg -q '^--- PASS: TestAddSeasonPlays ' <<<"$out" && rg -q '^--- PASS: TestPlayDateFloor ' <<<"$out"` exits 0: date changes, season writes and date limits hold.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestMonthPlays|TestMergeMonth|TestUndatedPlays' -count=1 -v) && rg -q '^--- PASS: TestMonthPlays ' <<<"$out" && rg -q '^--- PASS: TestMergeMonth ' <<<"$out" && rg -q '^--- PASS: TestUndatedPlays ' <<<"$out"` exits 0: month answers follow time zone, merge and no-date rules.
- [ ] `(go test ./app/backend/internal/mediaservers/... -count=1)` exits 0: Kid limits, other people and earlier play routes still pass.
- [ ] `test "$(rg -c '^(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays) ' app/backend/tools/structurecheck/testdata/route-table.txt)" = 2 && (go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys ./app/backend/cmd/holyarrs ./app/backend/tools/apidoc -run 'TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAGroup|TestOpenAPIGenerated|TestNoHiddenRoutes|TestAPIDocUpToDate' -count=1)` exits 0: both routes are listed, described and closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1) && (cd app/frontend && node scripts/server-words.mjs --check)` exits 0: structure and server messages hold.
- [ ] `bash fork/holyarrs-cli/check-release.sh && out=$(cd fork/holyarrs-cli && go test ./... -run 'TestForkPlayRoutes' -count=1 -v) && rg -q '^--- PASS: TestForkPlayRoutes' <<<"$out" && rg -q 'my/plays' fork/sk-cli--holyarrs` exits 0: `holyarrs-cli` and `sk-cli--holyarrs` cover both routes.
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
| Play dates and month history API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
