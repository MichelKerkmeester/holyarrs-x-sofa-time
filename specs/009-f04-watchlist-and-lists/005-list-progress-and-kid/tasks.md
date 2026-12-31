---
title: "Tasks: Progress counts and Kid filter"
description: "Ordered tasks to add viewer progress and Kid filtering to the personal list routes, wire KidAllowed and the show source, regenerate OpenAPI, update the recipe and verify the phase."
trigger_phrases:
  - "list progress and kid tasks"
  - "list counts watched tasks"
  - "kid filter lists tasks"
  - "phase 5 watchlist lists tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Progress counts and Kid filter

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.

Shell variables: `R` is `.`, the root of the repository. `S` is `sk-code--holyarrs`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 3 and 4 list files exist (`app/backend/internal/requests/routes_my_lists.go`, `store_lists.go`, `app/backend/internal/accounts/scopes_lists.go`, `app/backend/internal/core/parts/table_fork.go`). Verify: `test -f app/backend/internal/requests/routes_my_lists.go && test -f app/backend/internal/requests/store_lists.go && test -f app/backend/internal/accounts/scopes_lists.go && test -f app/backend/internal/core/parts/table_fork.go && echo ok` prints `ok`.
- [ ] T002 Confirm feature 1 play routes and the exported read for many titles at once exist (`app/backend/internal/mediaservers/routes_plays.go`, `app/backend/internal/mediaservers/store_plays.go`, `app/backend/internal/mediaservers/plays_merge.go`). Verify: `test -f app/backend/internal/mediaservers/routes_plays.go && test -f app/backend/internal/mediaservers/store_plays.go && rg -q 'POST /api/v1/my/plays' app/backend/internal/mediaservers/routes_plays.go && rg -n '^func [A-Z]' app/backend/internal/mediaservers/plays_merge.go && echo present` prints `present`.
- [ ] T003 Confirm the design system folder and the general Kid recipe exist (`design-system`, `sk-code--holyarrs/references/recipes/add-a-kid-check.md`). Verify: `test -d design-system && test -f sk-code--holyarrs/references/recipes/add-a-kid-check.md && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the progress types and counting helpers (`app/backend/internal/requests/lists_progress.go`). Verify: `rg -n 'func (countMovie|countShow|sumList|listProgress)' app/backend/internal/requests/lists_progress.go` prints four lines.
- [ ] T005 Add the adapter `readMergedPlays` that calls `mediaservers.MergeListPlays` once per request with the keys of all lists in the answer, per shared decisions section 6.8 (`app/backend/internal/requests/lists_progress.go`). Verify: `rg -n 'mediaservers\.MergeListPlays' app/backend/internal/requests/lists_progress.go` prints one line.
- [ ] T006 Add the list item read to `store_lists.go` and the exported batched title and episode readers to the owning `mediafiles` module (`app/backend/internal/requests/store_lists.go`, `app/backend/internal/mediafiles/store_list_reads.go`). `store_lists.go` names only the three list tables. Verify: `rg -n 'func ListTitleFacts|func ListEpisodeFacts' app/backend/internal/mediafiles/store_list_reads.go` prints two lines and `rg -n 'FROM (titles|items|parts|slots|files)|JOIN (titles|items|parts|slots|files)' app/backend/internal/requests/store_lists.go` prints no line.
- [ ] T007 Return `watched`, `total`, `items_count`, `history_off` and item progress fields from the list handlers (`app/backend/internal/requests/routes_my_lists.go`). Verify: `rg -n 'history_off|seen_episodes|aired_episodes|listProgress' app/backend/internal/requests/routes_my_lists.go` prints at least four lines.
- [ ] T008 Add the Kid filter to list reads using `mediafiles.ListTitleFacts` and `KidAllowed`, and hide above-limit or unrated items before totals (`app/backend/internal/requests/lists_progress.go`, `routes_my_lists.go`). Verify: `rg -n 'KidAllowed|KidMax|ListTitleFacts|visibleItems|metadata\.AboveLimit' app/backend/internal/requests/lists_progress.go app/backend/internal/requests/routes_my_lists.go` prints at least four lines.
- [ ] T009 Refuse Kid adds above the limit with 403 `metadata.AboveLimit`, answer 404 for hidden delete and for-title targets, and add the Kid filter to `visibleItemIDs` so an order save keeps hidden rows (`app/backend/internal/requests/routes_my_lists.go`). Verify: `rg -n 'StatusForbidden|AboveLimit|StatusNotFound' app/backend/internal/requests/routes_my_lists.go` prints at least three lines.
- [ ] T010 Add `KidAllowed` and `ShowSource` fields to `ListHandlers` and wire them in the router (`app/backend/internal/requests/routes_my_lists.go`, `app/backend/cmd/holyarrs/router.go`). Verify: `rg -n 'KidAllowed: a\.kidAllowed|ShowSource: a\.shows\.ShowSource' app/backend/cmd/holyarrs/router.go` prints two lines.
- [ ] T011 Create the progress and Kid tests for counts, a show with fewer files than aired episodes, episode order, history off, shared viewers, removed titles, Kid reads and writes, the 500-item query bound and the same bound for 10 lists (`app/backend/internal/requests/lists_progress_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestListProgress|TestListAnswerFields|TestListKid' -count=1)` prints `ok` and exits 0.
- [ ] T012 Regenerate the OpenAPI document from the handlers (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(cd app/backend/cmd/holyarrs && go test -run TestOpenAPIGenerated -update .)` exits 0 and `rg -n 'history_off|seen_episodes|aired_episodes' app/backend/cmd/holyarrs/openapi.json` prints at least three lines.
- [ ] T013 Add the lesson on filtering before counting, the 403 on an add and the plays export to the general Kid recipe (`sk-code--holyarrs/references/recipes/add-a-kid-check.md`). Verify: `rg -n 'before counting' sk-code--holyarrs/references/recipes/add-a-kid-check.md` prints at least one line.
- [ ] T014 Confirm no screen, message or design system file changed because this phase has no screen or shared UI rule (`design-system`, `app/frontend`). Verify: `git diff --name-only -- app/frontend app/backend/internal/core/parts/table_screens.go` prints nothing.
- [ ] T020 Let the CLI show the watched and total counts of lists and titles where `lists` prints them and let its test know it (shared decision 136) (`fork/holyarrs-cli/cmd_lists.go`, `fork/holyarrs-cli/features_test.go`, `sk-cli--holyarrs/references/commands.md`). Verify: `(cd fork/holyarrs-cli && go test ./...)` exits 0 and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the request package tests (`app/backend/internal/requests`). Verify: `(go test ./app/backend/internal/requests/...)` prints `ok` and exits 0.
- [ ] T016 Run the targeted command tests for OpenAPI, hidden routes and part owners (`app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok` and exits 0.
- [ ] T017 Run the structure check with its tag and the route table test (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` prints `ok` and exits 0.
- [ ] T018 Run vet on the changed package (`app/backend/internal/requests`). Verify: `(go vet ./app/backend/internal/requests/...)` prints no output and exits 0.
- [ ] T019 Check the route table file did not change because no route was added (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `git diff --name-only -- app/backend/tools/structurecheck/testdata/route-table.txt` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/requests/... ./app/backend/cmd/holyarrs/... && go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and list answers return viewer progress and Kid filtered counts
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../004-list-items-api/spec.md`
- **Next phase**: See `../006-lists-and-list-page/spec.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---
