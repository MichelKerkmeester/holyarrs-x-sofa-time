---
title: "Goal: Watchlist read and server state"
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
    packet_pointer: "009-f04-watchlist-and-lists/009-watchlist-read-and-state"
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
# Goal: Watchlist read and server state

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Watchlist shows only what is still to watch, and every list row carries its next episode and whether it is on the server.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A read hides watched titles and never deletes them. Undo of a play brings the title back. |
| D2 | The next episode is the first unwatched aired one in the show's chosen order, without specials (shared decision 7.44). |
| D3 | `server_state` is `on_server`, `not_on_server` or `not_out_yet` and nothing else. `missing_count` counts only unwatched `not_on_server` titles. |
| D4 | No route or table changes. `store_lists.go` names only the three list tables. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run 'TestWatchlistHidesWatched' -count=1 -v | rg -q '^--- PASS: TestWatchlistHidesWatched')` exits 0: watched titles are hidden and their rows stay.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestListNextEpisode|TestListServerCounts)$' -count=1 -v) && rg -q '^--- PASS: TestListNextEpisode ' <<<"$out" && rg -q '^--- PASS: TestListServerCounts ' <<<"$out")` exits 0: next episode and server counts are right.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestListKid|TestListBatch|TestListProgress)$' -count=1 -v) && rg -q '^--- PASS: TestListKid ' <<<"$out" && rg -q '^--- PASS: TestListBatch ' <<<"$out" && rg -q '^--- PASS: TestListProgress ' <<<"$out")` exits 0: the Kid filter, the query bound and the counts still hold.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run 'TestEveryRouteHasAGroup' -count=1)` exits 0: the API contract matches the new fields.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the module borders and the route table hold.
- [ ] `(rg -q 'hides rows' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && node design-system/scripts/check.mjs)` exits 0: the lesson and the page notes are written.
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
| Watchlist read and server state | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
