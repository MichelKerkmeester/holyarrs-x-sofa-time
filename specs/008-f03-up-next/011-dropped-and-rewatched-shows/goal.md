---
title: "Goal: Dropped and rewatched shows"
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
    packet_pointer: "008-f03-up-next/011-dropped-and-rewatched-shows"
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
# Goal: Dropped and rewatched shows

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can drop a show and bring it back, and a finished show returns to Up next while it is watched again.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `dropped_titles` has the columns of shared decision 106. A drop changes no history, score, list, download or Keep up to date. |
| D2 | Only a dated mark pressed in the app brings a title back. Linked playback, the watched route, undated plays and imports do not (shared decisions 123 and 127). |
| D3 | A Kid gets 404 for a title they may not see, and the Dropped list shows them no such title. |
| D4 | Watching again needs a finished show and a repeated episode. A late first watch of a skipped one does not count. |
| D5 | Watch pages offer Drop show for shows only. The title page action belongs to topic 007. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out=$(go test ./app/backend/internal/mediaservers ./app/backend/internal/library -run 'TestDropped|TestUpNext' -count=1 -v) && rg -q -e "^--- PASS: TestDroppedSchema" <<<"$out" && rg -q -e "^--- PASS: TestUpNextDropped" <<<"$out" && rg -q -e "^--- PASS: TestDroppedBackOnMark" <<<"$out" && rg -q -e "^--- PASS: TestDroppedKid" <<<"$out" && rg -q -e "^--- PASS: TestDroppedPersonRemoved" <<<"$out" && rg -q -e "^--- PASS: TestDroppedImport" <<<"$out" && rg -q -e "^--- PASS: TestUpNextAgain" <<<"$out"` exits 0: drop, return, Kid, removal, import undo and rewatch rules hold.
- [ ] `out=$(go test ./app/backend/internal/mediaservers -run 'TestDroppedRoutes' -count=1 -v) && rg -q -e "^--- PASS: TestDroppedRoutes" <<<"$out" && test "$(rg -c '/api/v1/my/dropped.*part=media' app/backend/tools/structurecheck/testdata/route-table.txt)" = 3 && (go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0: the three routes work and plugins cannot call them.
- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-dropped.spec.ts)` exits 0: drop show, the Dropped view and watching again work.
- [ ] `rg -q '/api/v1/my/dropped' app/backend/cmd/holyarrs/openapi.json && (go test -tags structure ./app/backend/tools/structurecheck) && (go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated) && (go test ./app/backend/internal/ai/mcpkeys)` exits 0: layout, API file and key groups are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && out=$(cd fork/holyarrs-cli && go test ./... -run 'TestDropped' -count=1 -v) && rg -q -e "^--- PASS: TestDropped" <<<"$out"` exits 0: the CLI knows the three routes.
- [ ] `test -f app/frontend/src/lib/mediafiles/dropped.test.ts && (npm --prefix app/frontend run test) && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the client, page words and phone layout hold.
- [ ] `rg -q 'Dropped' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the change.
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
