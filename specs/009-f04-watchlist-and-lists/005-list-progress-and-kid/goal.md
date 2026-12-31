---
title: "Goal: Progress counts and Kid filter"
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
    packet_pointer: "009-f04-watchlist-and-lists/005-list-progress-and-kid"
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
# Goal: Progress counts and Kid filter

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every list answer says how much the viewer has watched, and a Kid account sees and adds only titles within its limit.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Counts are the viewer's own, from own and synced plays through the export of `mediaservers` (shared decision 6.8). Own plays count with watch history off. |
| D2 | A show is watched only when every aired episode outside specials is watched, never by its files (shared decision 8.103). |
| D3 | For a Kid, hidden and unrated titles are removed before counting. Such an add answers 403. |
| D4 | One request uses at most 12 SQL queries, for any number of lists and items. |
| D5 | No table, route, screen or message key is added. Next episode and server state belong to phase 009. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; (go test ./app/backend/internal/requests -run 'TestListKid' -count=1 -v | rg -q '^--- PASS: TestListKid')` exits 0: a Kid never sees or adds a title above the limit.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestListProgress|TestListAnswerFields)$' -count=1 -v) && rg -q '^--- PASS: TestListProgress ' <<<"$out" && rg -q '^--- PASS: TestListAnswerFields ' <<<"$out")` exits 0: counts are right per viewer, also for 500 items and with history off.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run 'TestEveryRouteHasAGroup' -count=1)` exits 0: the API contract matches the new answer fields.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the module borders and the route table hold.
- [ ] `rg -q 'before counting' sk-code--holyarrs/references/recipes/add-a-kid-check.md` exits 0: the lesson is in the Kid recipe.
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
| Progress counts and Kid filter | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->
