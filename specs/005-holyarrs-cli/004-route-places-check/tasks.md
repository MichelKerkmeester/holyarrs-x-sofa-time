---
title: "Tasks: Phase 4: route-places-check"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "route places check tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: route-places-check

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the counts of the source (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `wc -l < app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` prints `920`. Evidence: ran the command, it printed 920. The file holds 767 lines under /api/v1 and 153 outside it.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write the place list with the source line of each closed route (`fork/holyarrs-cli/route-places.txt`). Verify: `rg -c '^closed:browser ' fork/holyarrs-cli/route-places.txt` prints a number above 0. Evidence: prints 59. The file holds 88 api module lines and 274 closed lines, and each closed line names the file and line of the check that closes it. All 56 different refs were opened and read in the source, and each line holds the check. One finding: GET /api/v1/my/calendar-feed is open to a read key in the source, see the implementation summary.
- [x] T003 Write the reader and the refusal texts (`fork/holyarrs-cli/places.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute' -count=1)` prints `ok`. Evidence: prints `ok`. The list is built in with embed. A closed line wins over a module line, HEAD follows GET, a pattern that ends in / takes the paths under it, and {name...} takes one or more segments.
- [x] T004 Write the command route table with the rows of status, routes and server (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`. Evidence: prints `ok`. All eight rows exist in openapi.json and have the place api. GET /ping has no row because openapi.json names only /api/v1 paths, and a comment names it instead.
- [x] T005 Refuse closed routes in api and show the place in route (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute|TestRoutes' -count=1)` prints `ok`. Evidence: prints `ok`. `api` refuses on the decoded real path before the connection, so no request goes out at all, and on the matched pattern after the route list is read, with the closed place winning. Eight closed cases end with exit 4 and the reason text, and an open route still goes out. `routes`, `route` and the JSON answers show the place.
- [x] T006 Test every route (`fork/holyarrs-cli/places_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestEveryRouteHasAPlace' -count=1)` prints `ok`. Evidence: prints `ok`. All 920 lines resolve to one place, and every closed line names a route of the file and a source line. `knownModules` in group.go now derives from the place list and equals the 135 modules of the file, so TestGroupsMatchRouteGroups and every test of care, groups and paths pass unchanged. A mechanical replica of the matcher over all 920 lines gave the exact counts and no false fit on any openapi.json operation.
- [x] T007 Write the release check (`fork/holyarrs-cli/check-release.sh`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0. Evidence: exits 0 and prints the release 1.4.26 from the VERSION file at the repository root, the API version 5.15, the files and the seven counts. It also exits 0 when run from /tmp, fails with exit 1 and the text `check-release: go vet failed` when go fails, runs with GOPROXY=off so it needs no network, and leaves `git status --porcelain` unchanged.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T008 Run the release check (`fork/holyarrs-cli/check-release.sh`). Verify: `bash fork/holyarrs-cli/check-release.sh` prints `646 api` and exits 0. Evidence: exits 0 and prints all seven counts: 646 api, 136 closed:arr, 59 closed:browser, 37 closed:plugin, 25 closed:signin, 10 closed:ai, 7 closed:page. The counts are resolved from route-groups.txt by TestPlaceCounts, not read from the spec.
- [x] T009 Prove the check fails on an unknown module (`fork/holyarrs-cli/places_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestUnknownModuleFails' -count=1)` prints `ok`. Evidence: prints `ok`. A list that names only the titles module fails on GET /api/v1/watched/9 and POST /api/v1/watched with both route names in the message, and the real list gives no place to GET /api/v1/never-heard-of/1. There is no default place.
- [x] T010 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`. Evidence: prints `ok` after the commit. The phase is committed on this machine and nothing was pushed.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed on a throwaway HolyArrs 1.4.26 server with a key of all scopes. 111 closed and 283 open GET routes were called directly, and every open write route was called with an empty body. Ten closed calls through the program ended with exit 4 and nothing was sent, and two open calls answered. The server refuses 21 routes that the counts of the plan call open, and answers one that they call closed. See the implementation summary.
- [x] Every one of the 920 routes has one place. Evidence: TestEveryRouteHasAPlace passes, and a mechanical replica of the matcher over all 920 lines gave the exact counts.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Research**: See `../001-research-holyarrs-cli/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`, decision 116
<!-- /ANCHOR:cross-refs -->

---
