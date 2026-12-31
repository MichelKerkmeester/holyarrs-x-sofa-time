---
title: "Goal: List items and order API"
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
    packet_pointer: "009-f04-watchlist-and-lists/004-list-items-api"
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
# Goal: List items and order API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** People can add, remove and reorder titles in a list and ask which lists hold a title, by API and by CLI.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A picked viewer may add and do nothing else to a list (shared decision 7.50). |
| D2 | A new item answers 201. A title already on the list answers 200 with the stored row. |
| D3 | An order save takes exactly the item ids the caller can see. Hidden rows keep their places (shared decision 7.51). |
| D4 | `import_run_id` is saved only when the run belongs to the owner who adds (shared decision 7.77). A picked viewer's value is ignored. |
| D5 | `lists remove` and `lists delete` in the CLI show a plan and wait for a yes (shared decision 116). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -qF 'HandleFunc("GET /api/v1/my/lists/for-title"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("POST /api/v1/my/lists/{id}/items"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("DELETE /api/v1/my/lists/{id}/items/{itemId}"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("PUT /api/v1/my/lists/{id}/order"' app/backend/internal/requests/routes_my_lists.go)` exits 0: the four item routes are registered.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestWatchlistMadeByForTitle)$' -count=1 -v) && rg -q '^--- PASS: TestWatchlistMadeByForTitle ' <<<"$out")` exits 0: the membership read makes a missing Watchlist.
- [ ] `(n=$(rg -o 'func (Test\w+)' -r '$1' app/backend/internal/requests/routes_my_lists_test.go | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/requests -run "^($n)$" -count=1)` exits 0: rights, duplicate adds, removal, order and import tags pass their tests.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run 'TestEveryRouteHasAGroup' -count=1)` exits 0: every route is documented, has a part and a key group, and is closed for plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the route table and the module borders hold.
- [ ] `set -o pipefail; (cd fork/holyarrs-cli && go test ./... -run 'TestLists' -count=1 -v | rg -q '^--- PASS: TestLists')` exits 0: the list commands work in the CLI.
- [ ] `bash fork/holyarrs-cli/check-release.sh && bash sk-cli--holyarrs/scripts/check-names.sh` exits 0: the CLI and its skill agree on routes and names.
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
| List items and order API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
<!-- /ANCHOR:log -->
