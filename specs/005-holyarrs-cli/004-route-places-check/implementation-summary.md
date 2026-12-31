---
title: "Implementation Summary"
description: "Route places check is built. Every one of the 920 routes has one place, a closed route is refused with exit 4 before anything is sent, and check-release.sh prints the release, the API version and the count of each place."
trigger_phrases:
  - "route places check implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "005-holyarrs-cli/004-route-places-check"
    last_updated_at: "2026-12-30T18:48:00Z"
    last_updated_by: "dispatch"
    recent_action: "Built the phase and ran every completion criterion"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "build-004-route-places-check"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 004-route-places-check |
| **Completed** | 2026-12-30 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

Every one of the 920 lines of `route-groups.txt` now resolves to exactly one place. The place list stands in `fork/holyarrs-cli/route-places.txt` and is built into the program with `embed`. It holds 88 `api <module>` lines and 274 closed lines. Each closed line names the file and line of the check in the source that closes the route, in a comment. The counts are 666 `api`, 136 `closed:arr`, 39 `closed:browser`, 37 `closed:plugin`, 25 `closed:signin`, 10 `closed:ai` and 7 `closed:page`.

`places.go` reads the list. `placeOf` works out the place of a method and a path, where the path may be a real path or the pattern of a matched route. A closed line wins over an `api` module line, so an id can never open a closed route. HEAD follows GET. A closed pattern that ends in `/` and is not the root takes every path under it, the way the server mounts the old app API under `/sonarr/` and its siblings. The root pattern stays exact, so the start page never closes every route. A `{name...}` segment takes one or more segments. A route whose module no line names has no place.

`api` refuses a closed route twice. The first refusal stands on the decoded real path before the connection, so no request goes out at all, not even the route list read, and no preview, plan or dry run is sent. The second stands on the pattern of the matched route after the route list is read, and a closed place wins when the two differ. Both end with exit 4 and print the reason text of the place. `routes`, `route` and their JSON answers show the place next to the group and the care.

`group.go` now takes `knownModules` from the place list instead of a hardcoded map. The derived set equals the 135 modules of `route-groups.txt` exactly, so `TestGroupsMatchRouteGroups` and every test of care, groups and paths pass unchanged. The care gate is as strict as it was. A write in a module the list does not name still waits for a plan and a yes.

`commandroutes.go` holds one row per command and route. `TestCommandRoutes` checks that every row exists in `openapi.json` and has the place `api`.

`check-release.sh` runs `go vet` and the whole test suite, then prints the release from `VERSION`, the API version from `openapi.json`, the files the program is built with, and the count of each place resolved from `route-groups.txt`. It works from any folder, needs no network (`GOPROXY=off` and a stand-in server in the tests), changes nothing in Git, and fails with a clear text when a check fails.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/holyarrs-cli/route-places.txt` | Created | The place list: 88 module lines and 274 closed lines with source refs |
| `fork/holyarrs-cli/places.go` | Created | Embed, parse, `placeOf`, `fitPlace`, `modules`, `checkPlaces`, refusal texts |
| `fork/holyarrs-cli/commandroutes.go` | Created | One row per command and the routes it calls |
| `fork/holyarrs-cli/cmd_api.go` | Modified | Refuse a closed route on the real path and on the matched pattern |
| `fork/holyarrs-cli/cmd_routes.go` | Modified | Show the place in `routes`, `route` and the JSON answers |
| `fork/holyarrs-cli/group.go` | Modified | `knownModules` derived from the place list |
| `fork/holyarrs-cli/places_test.go` | Created | Every route, unknown module, closed route, command rows, place counts |
| `fork/holyarrs-cli/check-release.sh` | Created | The release check after a move to a newer release |
| `specs/005-holyarrs-cli/004-route-places-check/tasks.md` | Modified | Task marks and evidence |
| `specs/005-holyarrs-cli/004-route-places-check/implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`. Each task was verified with its own command before the next one started. The whole test run takes about 6 seconds. No server, browser or build was left running.

The closed lines were drawn from the source, not from the counts of the spec. Every one of the 56 different source refs in the place list was opened and read: the file exists, the line is inside the file, and the line holds the check that closes the route (`Via != "session"`, `Via != "plugin"`, `ArrSide`, `public(r)`, `ScopeMCP`, `RecentLocal` and the rest). The classification was then checked mechanically against all 920 lines with a replica of the matcher: the counts come out exactly as the completion criteria demand, every closed line resolves to its own class, and no operation of `openapi.json` fits a closed line by accident. The same replica checked that no call the existing tests send through `api` fits a closed line, so the new refusal cannot break an existing test.

The tests run against the stand-in server of the earlier phases on 127.0.0.1 with a free port. No test connected to a real server and no real key was used.

### Deviations and findings

1. **`GET /api/v1/my/calendar-feed` is open to a key in the source, but the spec counts it closed.** The plan and the research count it `closed:browser` and cite `app/backend/internal/accounts/calendar_link.go:40`. That line is `ownLink`, which guards only POST and DELETE. The GET handler `calendarLink` at `calendar_link.go:47` has no `Via` check and answers `{"on": ...}` to any caller that reaches it. `app/backend/internal/accounts/scopes_calendar.go:11` puts the route in `ReadRoutes` with the read scope, and `scopes_calendar.go:7` sets `NeedSignedIn`, which an API key holds. So a read-scope key gets an answer through the normal gate. The list now calls it open.
2. **REQ-004 says the release comes from `VERSION`, and no path is given.** There is no `app/backend/VERSION`. The only `VERSION` file in the repository stands at its root and holds `1.4.26`. `check-release.sh` reads that file.
3. **`server add` calls `GET /ping`, which has no row in `commandroutes.go`.** REQ-003 requires every row to exist in `openapi.json`, and `openapi.json` names only `/api/v1` paths. `GET /ping` is named in a comment in `commandroutes.go` instead of a row.
4. **`public()` in `app/backend/internal/accounts/middleware.go:190` answers some routes with no key at all, and the list counts them in both directions.** Six static files of the sign-in page (for example `GET /api/v1/public/custom.css`) are counted `api`, because a key may call them and the counts demand it. The sign-in and page routes are counted closed, as the research classifies them. This is a classification choice, not a source contradiction, except for the calendar feed under finding 1.
5. **The server refuses a key on 21 more routes that the counts call `api`.** `sessionOnly` in `app/backend/internal/plugins/routes.go:63` guards 19 plugin routes, and `app/backend/internal/plugins/hooks/pages.go:198` and `:305` guard the `call` and `play` routes of plugin pages. A real server answered each of them with 403. With finding 1 the counts are 646 `api` and 59 `closed:browser`, not 666 and 39. The owner agreed to correct the criterion and the list on 2026-12-30.
6. **Some open routes refuse a key for one field only.** Examples are the allowed host names and the trusted proxies in the sign-in settings, and playback watching of a media server. They stay `api`, because the rest of the route works with a key.
7. **A new route beside a closed line counted as known.** The review found that `POST /queue/x` ran without a yes, because a closed line names its module. A route now needs its own place to be known (`TestRouteWithoutPlaceIsUnknown`).
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| A closed line wins over an `api` module line, on the real path and on the matched pattern. | The phase instructions say an id can never open a closed route. A real path with an id must not read as open because its module is open. |
| The first refusal stands before the connection. | REQ-002 says a closed route sends nothing. Before the connection, not even the route list read goes out, and no preview, plan or dry run can be sent. |
| A closed pattern that ends in `/` takes every path under it, and the root pattern stays exact. | The server mounts the old app API under `/sonarr/`, `/radarr/` and `/lidarr/` as subtree patterns. The root line names the start page only, and treating it as a subtree would close every route. |
| A `{name...}` segment takes one or more segments in the place matcher. | `fitScore` in `spec.go` treats it as one segment. The place matcher is a refusal list, so it fits more paths rather than fewer and misses no closed route. |
| `knownModules` is derived from the place list. | One list is the single source of truth for modules and places. The derived set equals the modules of `route-groups.txt`, so the existing tests pass unchanged. |
| The place counts are printed by a test and not asserted. | The counts change with every release. `check-release.sh` prints them so the person reads what moved, and `TestEveryRouteHasAPlace` fails on any route without a place. |
| `check-release.sh` reads the `VERSION` file at the repository root. | It is the only `VERSION` file in the repository and holds the release. |
| The refusal text of each place is the text of the plan table, verbatim. | The plan fixes the words a person reads. |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

All commands ran from the repository root with bash.

| Check | Result |
|-------|--------|
| Goal criterion 1: `TestEveryRouteHasAPlace` and `TestUnknownModuleFails` pass | Exit 0 |
| Goal criterion 2: `TestClosedRoute` and `TestCommandRoutes` pass | Exit 0 |
| Goal criterion 3: `check-release.sh` prints all seven counts | Exit 0, prints `646 api`, `136 closed:arr`, `59 closed:browser`, `37 closed:plugin`, `25 closed:signin`, `10 closed:ai`, `7 closed:page` |
| Goal criterion 4: `rg -q '^closed:browser ' route-places.txt` | Exit 0, 59 lines |
| Goal criterion 5: `go vet ./... && go test ./... -count=1` | Exit 0, prints `ok` in about 6 seconds |
| Every Verify command of `tasks.md` (T001 to T010) | Exit 0, each prints `ok` or the expected number |
| `check-release.sh` from `/tmp` | Exit 0, same output |
| `check-release.sh` failure path (`GOFLAGS=-badflag`) | Exit 1, prints `check-release: go vet failed` |
| `git status --porcelain` before and after `check-release.sh` | Identical, the script changes nothing in Git |
| `gofmt -l` over `fork/holyarrs-cli` | Prints nothing |
| Comment hygiene (em dashes, prose semicolons, requirement and phase numbers, dates, names, machine paths, keys) over every new and changed file | No match |
| All 56 source refs in `route-places.txt` opened and read | Every file exists, every line holds the check that closes the route |
| Mechanical replica of the matcher over all 920 lines | Counts exact, no closed line resolves to another class, no `openapi.json` operation fits a closed line by accident |
| Mechanical check of every `api` call in the existing tests | None fits a closed line, so no existing test is broken by the refusal |
| Manual check on a real server | Done in the review, see tasks.md and deviations 5 to 7 |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **A closed class rests on a reading of the source.** 21 routes that refuse a key were missed at first and found in the trial on a real server. After a move to a newer release, try the open writes on a test server again.
2. **Some open routes refuse a key for one field only.** See deviation 6 above. The person then sees the text of the server.
3. **The second refusal in `cmd_api.go` (on the matched pattern) cannot fire with the current data.** The first refusal on the real path already catches every closed fit, because the two matchers agree on the current patterns. The second stands as a backstop for a future divergence between the matchers, as the phase instructions demand.
4. **`fitScore` in `spec.go` still treats a `{name...}` segment as one segment.** A real path under an open wildcard route, such as `GET /api/v1/public/theme-assets/{id}/{version}/{file...}` with a deep file path, ends with exit 5 although the route exists. This predates this phase and `spec.go` is not in its Files to Change list. Closed wildcard routes are refused before that point by the place matcher.
5. **The place counts are printed, not asserted.** A release move that changes a count shows in the output of `check-release.sh` for the person to read. Only a route without a place fails the tests.
<!-- /ANCHOR:limitations -->

---
