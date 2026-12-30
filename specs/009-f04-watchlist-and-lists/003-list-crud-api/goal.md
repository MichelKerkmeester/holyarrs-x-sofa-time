---
title: "Goal: List CRUD and sharing API"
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
    packet_pointer: "009-f04-watchlist-and-lists/003-list-crud-api"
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
# Goal: List CRUD and sharing API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Signed in people can create, read, rename, delete and share their lists, and each person has a Watchlist from the first read.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The Watchlist is made at the first read of the lists (shared decision 7.49). Renaming or deleting it answers 400. |
| D2 | An unknown or unshared list answers 404. A picked viewer gets 403 on rename, cover, delete and sharing. |
| D3 | Only active adults can be picked, never the owner. A Kid who sends any id gets 403. The sharing body is the only place that takes a user id. |
| D4 | A name has at most 80 code points and two lists may have the same name (shared decisions 8.114 and 128). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -qF 'HandleFunc("GET /api/v1/my/lists"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("POST /api/v1/my/lists"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("GET /api/v1/my/lists/{id}"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("PUT /api/v1/my/lists/{id}"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("DELETE /api/v1/my/lists/{id}"' app/backend/internal/requests/routes_my_lists.go && rg -qF 'HandleFunc("PUT /api/v1/my/lists/{id}/sharing"' app/backend/internal/requests/routes_my_lists.go)` exits 0: the six list routes are registered.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestWatchlistMadeAtFirstRead|TestImportedList)$' -count=1 -v) && rg -q '^--- PASS: TestWatchlistMadeAtFirstRead ' <<<"$out" && rg -q '^--- PASS: TestImportedList ' <<<"$out")` exits 0: a new person gets one Watchlist, and an imported list is an ordinary list.
- [ ] `(n=$(rg -o 'func (Test\w+)' -r '$1' app/backend/internal/requests/routes_my_lists_test.go | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/requests -run "^($n)$" -count=1)` exits 0: the route tests for owner, viewer, stranger and sharing pass.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run 'TestEveryRouteHasAGroup' -count=1)` exits 0: every route is documented, has a part and a key group, and is closed for plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the route table and the module borders hold.
- [ ] `rg -q 'my/lists' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new routes.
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
| List CRUD and sharing API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->
