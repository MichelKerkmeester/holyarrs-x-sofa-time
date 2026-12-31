---
title: "Goal: Up next backend"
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
    packet_pointer: "008-f03-up-next/002-up-next-backend"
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
# Goal: Up next backend

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can read their shows in progress from GET /api/v1/my/up-next, with the next aired episode, counts, last watch date and server state.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The route needs a sign-in, has read scope, part `media` and is closed to plugins. Its rows go in `scopes_upnext.go` and `table_fork.go`. |
| D2 | With watch history off this phase answers `enabled:false`, `linked:false`, `days:30` and no shows. |
| D3 | The next episode is the next aired one above the highest watched pair of raw numbers. Specials, dropped items and unknown or future air days do not count. Alternative numbers are for display only. |
| D4 | Kid filtering works as in the Calendar and fails closed when the limit is active and no filter function is set. |
| D5 | `mediaservers` runs no SQL on library tables, the list is read in one bounded query set, and no table is added. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out=$(go test ./app/backend/internal/mediaservers -run 'TestUpNextKidFilter|TestUpNextWatchHistoryOff|TestUpNextAnswerShape' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextKidFilter" <<<"$out" && rg -q -e "^--- PASS: TestUpNextWatchHistoryOff" <<<"$out" && rg -q -e "^--- PASS: TestUpNextAnswerShape" <<<"$out"` exits 0: Kid limits, the switched-off history and the answer fields hold.
- [ ] `out=$(go test ./app/backend/internal/library -run 'TestUpNextNextEpisode|TestUpNextEpisodeGroup|TestUpNextBatched' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextNextEpisode" <<<"$out" && rg -q -e "^--- PASS: TestUpNextEpisodeGroup" <<<"$out" && rg -q -e "^--- PASS: TestUpNextBatched" <<<"$out"` exits 0: the right episode is picked in one batch.
- [ ] `rg -q '^GET /api/v1/my/up-next auth=signed_in scope=read .*part=media$' app/backend/tools/structurecheck/testdata/route-table.txt && (go test -tags structure ./app/backend/tools/structurecheck)` exits 0: the route is registered and no code border is broken.
- [ ] `rg -q 'GET /api/v1/my/up-next' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0: plugins cannot call it.
- [ ] `rg -q '/api/v1/my/up-next' app/backend/cmd/holyarrs/openapi.json && rg -q '/api/v1/my/up-next' docs/dev/api-routes.md && (go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` exits 0: the generated API files are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && out=$(cd fork/holyarrs-cli && go test ./... -run 'TestUpNext' -count=1 -v) && rg -q -e "^--- PASS: TestUpNext" <<<"$out"` exits 0: the CLI has the route and its `upnext` command.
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
