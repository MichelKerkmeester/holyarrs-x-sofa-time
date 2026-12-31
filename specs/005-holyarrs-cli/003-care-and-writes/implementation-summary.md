---
title: "Implementation Summary"
description: "Care and writes is built. holyarrs-cli sends every method, groups decide what runs at once and what needs a plan and a yes, with dry run, confirm, job waiting, paging, uploads and private answer files."
trigger_phrases:
  - "care and writes implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "005-holyarrs-cli/003-care-and-writes"
    last_updated_at: "2026-12-30T16:32:14Z"
    last_updated_by: "dispatch"
    recent_action: "Built the phase and ran every completion criterion"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "build-003-care-and-writes"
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
| **Spec Folder** | 003-care-and-writes |
| **Completed** | 2026-12-30 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

The general command `api` now sends GET, HEAD, POST, PUT, PATCH and DELETE. One gate in `care.go` decides what happens with every call, so no command can skip it. The groups are ported line by line from `app/backend/internal/ai/mcpkeys/groups.go` of release 1.4.26, and `TestGroupsMatchRouteGroups` compares all 920 lines of `route-groups.txt` against them, both ways, including the list of known modules.

Writes of the groups see, add and control run at once. Writes of delete, settings, approve, plugins and admin, and any write whose route the program does not know, print a plan and end with exit 10. Nothing that changes anything is sent before the yes. The plan id is a hash of server, method, path, query, body, preview and reveal file. It works once, for 10 minutes, and the plan file is claimed by a rename before the write is sent, so a failed write is never sent again with the same id and two runs that start at the same time cannot both win. A changed body, preview, query or server voids the id and shows a new plan. The plan file holds only the hash and the end time, never a body.

Every GET and HEAD runs at once in every group, with secret fields hidden (shared decision 129). A GET with `--reveal-to` in a risky group, or on a route the program does not know, still needs the plan and the yes. `--dry-run` shows method, path, group, scope, query, body, the content type when it is not JSON, the files of `--reveal-to` and `--out`, and the server preview where one exists, and sends no change for any group. A body with a non-empty password, current, new, key, token, secret, apikey or api_key field at the top level is refused in `--body` and read from `--body-file` instead. A nested non-empty password, token, secret, apikey or api_key is refused too. The words current, new and key stay a top-level check. Plans and dry runs show those fields as `(hidden)`.

A 202 answer with a confirm id is answered only by a call that came with a matching `--yes`. Without a yes the text of the server prints, a plan is stored and shown, and the run ends with exit 10. A later `--yes` with that id works, also for a route that the groups call free. The answer carries the original body with `{"confirm": "<id>"}` added, and a body that is not a JSON object is refused with exit 1 before any second call. `--wait` polls `GET /api/v1/jobs/{id}` for every id of `job_id` or `job_ids` after 1, 2 and then every 5 seconds until done, failed or cancelled. A failed job ends with exit 1, the time limit with exit 9, and a 403 on the job with the queued text and exit 0. `--limit` sets the limit of a route that has one. `--all` pages with offset while the answer has a total, stops at 10000 rows and says so, and is refused with exit 2 for every method but GET. `--upload` sends a file with `--content-type`, and a 413 shows the server text. `--reveal-to` writes the full answer, secrets included, to a new file with mode 0600, and the file and its folder are checked before anything is sent. The same holds for the folder of `--out` on a write. `routes` and `route` show the group and whether the call needs a yes. The group comes from the pattern of the matched route and from the real path, and the stricter of the two wins. A path with `#`, a backslash, a control character, an empty, `.` or `..` segment, an unneeded percent escape or an escape that decodes to `/` is refused with exit 2 before anything is sent, and matching and grouping use the decoded segments. A 404 of a route that stands in the route list shows the text of the server, and a 404 without a JSON error keeps the no such route message. The preview of a move is the result of the job its 202 answer queues, read with GET only for at most 30 seconds, because the job id is new on every call.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/holyarrs-cli/group.go` | Created | Groups, overrides and path rules ported from `groups.go`, the known module list, and `routeGroup` |
| `fork/holyarrs-cli/care.go` | Created | The one gate: run, plan or refuse by group, secret bodies, the send with confirm |
| `fork/holyarrs-cli/plan.go` | Created | Plan id, plan store, previews, yes, dry run |
| `fork/holyarrs-cli/confirm.go` | Created | The 202 `confirm` second call |
| `fork/holyarrs-cli/jobs.go` | Created | `--wait` and the wait limit |
| `fork/holyarrs-cli/lists.go` | Created | `--limit` and `--all` |
| `fork/holyarrs-cli/cmd_api.go` | Modified | Every method, `--body`, `--body-file`, `--upload`, `--content-type` |
| `fork/holyarrs-cli/cmd_routes.go` | Modified | Group and care in `routes` and `route` |
| `fork/holyarrs-cli/main.go` | Modified | `--dry-run`, `--yes`, `--wait`, `--timeout`, `--limit`, `--all`, `--reveal-to` |
| `fork/holyarrs-cli/output.go` | Modified | `--reveal-to` writes the full answer to a new file with mode 0600 |
| `fork/holyarrs-cli/standin_test.go` | Modified | Routes of every group, a confirm control, jobs, a paged list, recorded request bodies |
| `fork/holyarrs-cli/group_test.go` | Created | All 920 lines of `route-groups.txt` against `groupFor` |
| `fork/holyarrs-cli/care_test.go` | Created | Plan, yes, dry run, confirm, secret body, reads and reveal tests |
| `fork/holyarrs-cli/jobs_test.go` | Created | Waiting and paging tests |
| `fork/holyarrs-cli/read_test.go` | Modified | Three subtests updated, see the deviation below |
| `fork/holyarrs-cli/client.go` | Modified | One function sends requests, and a 404 of a known route shows the server text (repair round) |
| `fork/holyarrs-cli/spec.go` | Modified | Dead `readScope` removed, gofmt (repair round) |
| `fork/holyarrs-cli/config.go` | Modified | gofmt only (repair round) |
| `specs/005-holyarrs-cli/003-care-and-writes/tasks.md` | Modified | Task marks and evidence |
| `specs/005-holyarrs-cli/003-care-and-writes/implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`. Each task was verified with its own command before the next one started. The whole test run takes about 5 seconds. No server, browser or build was left running.

The tests run against a stand-in server on 127.0.0.1 with a free port. It serves an invented route list, checks keys, scopes and permissions the way the real server does, and records every request with its body and content type, so a test can prove what a call sent and that a refused call sent nothing. The stand-in was read against the real routes before it was written: the 202 confirm of `webserver.Confirmed`, the job answer of `jobs.Job` with its Go field names, the apply-false previews, the rename and tidy hashes, the collection review token, the avatar 413 text, and `ScopesCover` of `caller.go`. It refuses what the real server refuses, including the control scope that even `all` does not cover. No test connected to a real server and no real key was used. Every key in the tests is invented and starts with `hak_`.

### Deviation from the Files to Change list

Three subtests in `fork/holyarrs-cli/read_test.go` asserted the limits of phase 002 that this phase removes by requirement, and `read_test.go` is not in the Files to Change list of this spec. The completion criteria demand a green full suite, and no implementation can satisfy both the old subtests and REQ-002 and REQ-010, so the subtests were updated to the behavior this spec requires:

1. `other methods send nothing and end with exit 2` expected POST, PUT, DELETE and PATCH to be refused with exit 2. REQ-002 requires writes of the add group to run at once. The subtest now proves that POST `/api/v1/titles` is sent, that the server refuses the read-only key with exit 4, and that a method the route list does not name sends nothing and ends with exit 5.
2. `a route with another scope sends nothing and ends with exit 2` expected a GET on an admin-scope route to be refused client-side. REQ-010 requires every GET to run at once in every group. The subtest now proves the read is sent and the server judges the key.
3. `a scope the key lacks ends with exit 4 and the server text` used the calendar feed, which the phase 002 stand-in refused for a read key. The real `ScopesCover` lets the read scope cover the feed scopes, so the stand-in now mirrors the real rule and the subtest uses the admin scope, which a read key truly lacks on the real server too.

The phase 002 client-side scope limiter `readScope` in `spec.go` was unused after this phase. The repair round removed it and added `spec.go` to the Files to Change list of `spec.md`, together with `client.go` and `config.go`, which the round changed beside the list.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| A route is known only when the path rules give it a group and its module is in the release list. Anything else takes the stricter answer and shows the group as unknown. | The phase instructions say the stricter answer wins when a route is unknown or its group is unclear. A route of a newer release waits for a yes until the list is updated. |
| The plan id hashes server, method, path, query, body, preview and reveal file, each with its length. | REQ-003 names server, method, path, query, body and preview. The reveal file is added so a yes for one file never works for another. Lengths keep parts from blurring into each other. |
| The plan file holds only the hash and the end time, and is claimed by a rename before the write is sent. | The plan must never hold a body. Claiming it first means a failed or timed out write is never sent again with the same id, and only one of two runs that start at the same time can win. A rename is used because on this machine two concurrent removes of one file can both report success, which a test measured. |
| A preview of an apply-false route forces `apply` false, even when the body asked for true. | A preview must change nothing by construction, whatever the body says. |
| Only the listed previews are sent, each as a GET, a read-like POST, or the same write with apply false. | The spec risk table names this mitigation. No other call goes out before the yes. |
| The job answer is read case-insensitively. | The real job record serializes with Go field names (`State`, `Error`) while the route schema writes them lowercase. Both are accepted. |
| `--timeout` limits the wait only when it was given explicitly. Otherwise the wait limit is 10 minutes. | The spec names a time limit for the wait and a default of 10 minutes, and `--timeout` is the call timeout of phase 002. One flag serves both only when the person set it. |
| The stand-in mirrors `ScopesCover` of the real server: read covers the two feed scopes, and all covers everything but control, mcp, compat and app. | A stand-in that accepts more than the real thing hides faults, and one that refuses more encodes behavior the real server does not have. The phase 002 stand-in did the latter for the feed scopes. |
| Job ids are answered as JSON numbers, like the real routes answer them. | The real rescan and feed-check answers carry numbers. The reader accepts numbers, strings and floats. |
| A non-JSON body in a plan or dry run shows as cleaned text, capped at 4000 characters. | An upload body is binary. It must not put control characters on the terminal or flood it. |
| `--reveal-to` refuses an existing file and writes through a new temporary file with mode 0600 and a rename. | The person chose the path now. An existing file may hold something else, and a wider mode must never be readable while the write runs. |
| `--dry-run` and `--yes` together are refused with exit 2. | One run cannot both show a plan and run it. |
| Tests run one after another, not in parallel. | They set process-wide environment variables and move the plan clock. Parallel tests would share that state. |
| The group comes from the pattern of the matched route and from the real path, and the stricter of the two wins. Unknown is the strictest. | An id can look like a route ending, as `search` looks like `/search`. The pattern says what the route is, the path says what was asked. Both must agree before a write runs at once (repair round). |
| A path is validated and decoded before anything is sent, and matching and grouping use the decoded segments. | The server decodes `%64elete` to `delete` and never sees what stands behind `#`. A path that reads differently here and there must be refused, not sent (repair round). |
| Only a call that came with a matching `--yes` answers a 202 confirm question. | The question itself changes nothing on the server. Answering it without a yes would run a write nobody agreed to (repair round). |
| The preview of a move is the result of the job its 202 answer queues, read with GET only for at most 30 seconds. | The real route answers 202 with a new job id on every call, so the answer itself can never be the preview. The job result holds no id and no times, so two previews of the same call come out equal (repair round). |
| A 404 of a route that stands in the route list shows the text of the server. A 404 without a JSON error keeps the no such route message. | On the real server the first is a missing title or a wrong id, answered by `webserver.Fail` with a JSON error. The second is the plain text of the server mux for a path it does not hold (repair round). |
| Every spelling of `apply` and `confirm` is removed from a body before the program sets the name. | The server reads these names without looking at capitals, so a second spelling could win. The old code was safe on the real Go server only because Go writes map keys sorted, which put the lowercase name last (repair round). |
| `--body` refuses a nested non-empty `password`, `token`, `secret`, `apikey` or `api_key`. `current`, `new` and `key` stay a top-level check. | A nested secret reads the same in a shell history as a top-level one. The three other words name ordinary fields in nested objects (repair round). |
| `--all` is refused for every method but GET, and `--reveal-to` and the folder of `--out` are checked before anything is sent. | `--all` would send a write again for every page. An output file that exists or a folder that cannot be written must be known before the write runs, not after (repair round). |
<!-- /ANCHOR:decisions -->

### Preview stability, read in the real source

The repair round read every preview route of the release to find values that change on each call.

- `POST /api/v1/titles/{id}/move` with `apply` false answers 202 with `{"job_id": <new number>, "dry_run": true}` (`app/backend/internal/discover/title_routes.go`). The job id is new on every call. The job result holds `{"dry_run": true, "plans": ..., "files": ...}` with no id and no times (`app/backend/internal/library/move.go`). This was the only preview with a value that changes on each call, and the program now reads the job result as the preview.
- `POST /api/v1/titles/{id}/delete` and `POST /api/v1/titles/delete` with `apply` false answer 200 with a remove plan (`app/backend/internal/library/routes_organise.go`, `delete.go`). No time fields, no random values. Deterministic for the same data.
- The rename previews answer 200 with `{"steps", "plan_hash"}`, and the hash is a sha256 over the steps and the naming settings (`app/backend/internal/library/rename.go`). Deterministic.
- The tidy preview answers 200 with a plan whose hash is a sha256 over the from and to paths (`app/backend/internal/library/tidy.go`). Deterministic for the same disk and data.
- The disk check answers 200 with a report of counts and file lists (`app/backend/internal/library/check_disk.go`). No time fields. Deterministic for the same disk and data.
- The collection remove preview answers 200 with a review whose `review_token` is a sha256 over the collection id, source id, members, selection, choice and plans, with the selection and plans sorted (`app/backend/internal/movies/collections.go`). It is not random and does not change on each call by itself. It changes only when the underlying data changes, which is its purpose: the write refuses a stale token.

---

<!-- ANCHOR:verification -->
## Verification

All commands ran from the repository root with bash.

| Check | Result |
|-------|--------|
| Goal criterion 1: `TestGroupsMatchRouteGroups` passes | Exit 0, rerun in the repair round |
| Goal criterion 2: `TestPlanSendsNoChange`, `TestPlanID` pass | Exit 0, rerun in the repair round |
| Goal criterion 3: `TestDryRun`, `TestSecretBody` pass | Exit 0, rerun in the repair round |
| Goal criterion 4: `TestReadsRunAtOnce` passes | Exit 0, rerun in the repair round |
| Goal criterion 5: `TestConfirm`, `TestWait` pass | Exit 0, rerun in the repair round |
| Goal criterion 6: `TestPaging`, `TestUploadAndReveal` pass | Exit 0, rerun in the repair round |
| Goal criterion 7: `go vet ./... && go test ./... -count=1` | Exit 0, rerun in the repair round, prints `ok` in about 6 seconds |
| Every Verify command of `tasks.md` (T001 to T012, T015) | Exit 0, each prints `ok` or the expected lines |
| Repair round tests R01 to R12, each written first and seen fail | Exit 0 after the repair. The red lines are quoted in `tasks.md` |
| Full suite with `go test ./... -count=1 -race` | Exit 0, rerun in the repair round, prints `ok` in about 8 seconds |
| `gofmt -l` over `fork/holyarrs-cli` | Prints nothing, after gofmt ran over every file in the repair round |
| Comment hygiene patterns (roadmap numbers, dates, names, em dashes, AI tool names) over every changed Go file | No match, rechecked in the repair round |
| Manual check on a test server (T013, SC-002) | Passed on 2026-12-30 against `holyarrs/holyarrs:1.4.26` with made-up data, see T013 in `tasks.md` |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Moving files needs no yes.** HolyArrs puts the move of a title in its add group, and this program follows the groups of HolyArrs. `--dry-run` shows the plan of a move first.
2. **Three subtests of `read_test.go` were updated although the file is not in the Files to Change list.** The spec requires the behavior that removes what they asserted, and the completion criteria require a green suite. The deviation is written out above so the owner can amend the spec or revert the subtests.
3. **The job answer is read case-insensitively.** The real server emits Go field names and the schema writes lowercase. If a future release changes the shape again, the reader may need a new case.
4. **The confirm second call is final whatever it answers.** One round only. A 409 on the second call ends with exit 6 and the server text, and the program does not ask again by itself.
5. **The wait limit and the call timeout share `--timeout` only when it was set.** Without it the wait limit is 10 minutes and the call timeout stays 60 seconds.
6. **No file line limit could be verified.** The phase instructions mention a file size limit, but no spec file or repo rule states a number. `standin_test.go` grew past 800 lines with the new routes. It was not split, because the Files to Change list names only `standin_test.go` for the stand-in.
7. **The plan claim uses a rename, not a remove.** On this machine, two concurrent removes of one file can both report success. A small program measured it, and a remove based claim made the race test flake. The rename claim won every run of the test. The rename is correct on any filesystem, so it stays.
8. **The stand-in reads `apply` and `confirm` without looking at capitals, with an exact match first and the last spelling in sorted order on a tie.** A decoded JSON object holds no document order, and the real server reads document order with the last key winning. Bodies the program builds carry one spelling since the repair round, so the tie rule is only reached by hand written test bodies.
9. **The review premise that `--yes` could never run a move could not be reproduced.** `route-groups.txt` line 746 puts `POST /api/v1/titles/{id}/move` in the free add group, and `TestGroupsMatchRouteGroups` enforces that line. A free write never gets a stored plan, so the move preview is reachable through `--dry-run` today. The unstable preview was real there and is fixed. The trial on a real server showed the plan of a move with `--dry-run` and then ran the move.
<!-- /ANCHOR:limitations -->

---
