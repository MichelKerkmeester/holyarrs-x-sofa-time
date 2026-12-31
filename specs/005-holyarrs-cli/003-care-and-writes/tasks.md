---
title: "Tasks: Phase 3: care-and-writes"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "care and writes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: care-and-writes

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

- [x] T001 Read the rules to port (`app/backend/internal/ai/mcpkeys/groups.go`). Verify: `rg -n 'var (overrides|roots|adminPrefixes|controlPrefixes|settingsPrefixes|deleteWords)' app/backend/internal/ai/mcpkeys/groups.go` prints six lines. Evidence: ran the command, it printed six lines (overrides:61, roots:121, adminPrefixes:131, controlPrefixes:139, settingsPrefixes:146, deleteWords:156).
- [x] T002 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`. Evidence: prints `ok` in about 4 seconds before any phase 003 change.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Port the groups and write the line by line test (`fork/holyarrs-cli/group.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups' -count=1)` prints `ok`. Evidence: prints `ok`. The test reads `../../app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, fails when the file is missing, and compares all 920 lines both ways, including the known module list.
- [x] T004 Write the gate and the secret body rule (`fork/holyarrs-cli/care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestSecretBody' -count=1)` prints `ok`. Evidence: prints `ok`. All eight secret field names are refused in `--body` with exit 2 and no request, empty values pass, `--body-file` and `--body-file -` send the body, and a plan shows the fields as `(hidden)`.
- [x] T005 Write plan, previews, yes and dry run (`fork/holyarrs-cli/plan.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPlan|TestDryRun' -count=1)` prints `ok`. Evidence: prints `ok`. The id is a hash of server, method, path, query, body, preview and reveal file, works once, expires after 10 minutes, and a changed body, preview or server voids it with a new plan and exit 10. The plan file is removed before the write is sent, so a failed write is never sent again with the same id.
- [x] T006 Write the second confirm call (`fork/holyarrs-cli/confirm.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfirm' -count=1)` prints `ok`. Evidence: prints `ok`. The stand-in restart control mirrors `webserver.Confirmed`: first call 202 with a new id bound to method and path, second call with the id executes, unknown id 409. The test proves the second call carries `{"confirm":"confirm-1"}` and the change happens exactly once.
- [x] T007 Write job waiting (`fork/holyarrs-cli/jobs.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestWait' -count=1)` prints `ok`. Evidence: prints `ok`. Done, failed (exit 1 with the error text), cancelled, 403 on the job (queued text, exit 0), the time limit (exit 9 with the check command), and every id of `job_ids` are covered. The stand-in answers job ids as JSON numbers and job fields with Go field names, like the real server.
- [x] T008 Write paging (`fork/holyarrs-cli/lists.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPaging' -count=1)` prints `ok`. Evidence: prints `ok`. `--limit` sets the query only on a route that names the parameter, `--all` pages with offset until the total, stops at 10000 rows with the note, and a route without paging says so and prints what came.
- [x] T009 Open every method in api, with upload and reveal (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestUploadAndReveal' -count=1)` prints `ok`. Evidence: prints `ok`. The upload waits for the yes in its group, sends the file bytes with the given content type, a 413 shows the server text, and `--reveal-to` writes the full answer with secrets to a new file with mode 0600 and refuses an existing file.
- [x] T010 Show group and yes in route (`fork/holyarrs-cli/cmd_routes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`. Evidence: prints `ok`. The table and the JSON carry Group and Care, and `route` prints both. Care says `read, at once (reveal needs a yes)` for reads in the risky groups and on unknown routes.
- [x] T011 Add the flags (`fork/holyarrs-cli/main.go`). Verify: `(cd fork/holyarrs-cli && go build ./...)` exits 0. Evidence: exits 0. `--dry-run`, `--yes`, `--wait`, `--timeout`, `--limit`, `--all` and `--reveal-to` parse in both forms, and the help names them.
- [x] T015 Run every read at once and keep the plan for a reveal (`fork/holyarrs-cli/care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestReadsRunAtOnce' -count=1)` prints `ok`. Evidence: prints `ok`. GET and HEAD run at once in the settings, admin, plugins and see groups with secret fields hidden. A reveal in a risky group or on an unknown route prints the plan and exit 10, and the yes writes the file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T012 Run vet and all tests (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok`. Evidence: prints `ok` in about 5 seconds, and the full suite also passes with `-race`.
- [x] T013 Check by hand on a test server with a key of scope all (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli api DELETE /api/v1/hidden/<id>` prints a plan and exit 10, and the entry is still there. Evidence: run on 2026-12-30 against the released image `holyarrs/holyarrs:1.4.26` with made-up data. The DELETE printed a plan with exit 10 and the entry was still listed. With `--yes` it ran and the entry was gone. The same run proved: `PUT /api/v1/schedules/search` asks, `DELETE /api/v1/users/1?media=1` shows its query, a server confirm question is answered only after a yes, a used plan id is refused, a move shows its real plan in a dry run and a delete preview stays the same between two calls.
- [x] T014 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`. Evidence: prints `ok`. The phase is committed on this machine, nothing was pushed. The commit task mark itself rides in a second small commit, because the first commit already held the code.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:repair-round -->
## Repair Round

A review read the code and ran it against a real HolyArrs 1.4.26. Thirteen points were open. Every behavior point was written as a test first, seen fail against the code of the first round, then repaired. The red line of each test is the evidence. R13 changes no behavior, so the vet and the full suite are its proof.

- [x] R01 The group comes from the pattern of the matched route and from the real path, and the stricter wins (`fork/holyarrs-cli/group.go`, `care.go`, `cmd_routes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestGroupFromPatternAndPath|TestCareGroup' -count=1)` prints `ok`. Red evidence: `care_test.go:218: code = 0, want 10` and `care_test.go:266: out = "...Group: control\nCare: write, at once\n"`. The id `search` looked like the ending `/search` and lowered the care.
- [x] R02 A path is refused before anything is sent when it holds `#`, a backslash, a control character, an empty, `.` or `..` segment, an unneeded percent escape or an escape that decodes to `/` (`fork/holyarrs-cli/cmd_api.go`, `cmd_routes.go`). Match and group on the decoded segments. Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPathReadAlike' -count=1)` prints `ok`. Red evidence: the test did not compile (`undefined: decodePath`), and the probes showed a fragment silently dropped (`code=0`, a different path sent), an empty segment answered `code=5`, and an escaped id `code=10` with no change.
- [x] R03 `sendCall` no longer answers a 202 confirm by itself (`fork/holyarrs-cli/care.go`, `confirm.go`, `plan.go`). Only a call with a matching `--yes` answers it. Without a yes the server text prints, a plan is stored and shown, exit 10. Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfirmNeedsYes' -count=1)` prints `ok`. Red evidence: `care_test.go:1086: code = 0, want 10`.
- [x] R04 `withConfirm` refuses a body that is not a JSON object, exit 1, and sends no second call (`fork/holyarrs-cli/confirm.go`, `care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfirmKeepsBody|TestWithConfirmBody' -count=1)` prints `ok`. Red evidence: `care_test.go:1163: code = 0, want 1`.
- [x] R05 `--all` is refused with exit 2 for every method but GET, before anything is sent (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestAllNeverRepeatsWrite' -count=1)` prints `ok`. Red evidence: POST ran and recorded a change, DELETE ended `code = 10`, PATCH `code = 5`, HEAD `code = 0` with a request out.
- [x] R06 The plan and the dry run show the query with secret values hidden, the content type when it is not JSON, and the files of `--reveal-to` and `--out` (`fork/holyarrs-cli/plan.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPlanShowsWholeCall' -count=1)` prints `ok`. Red evidence: `care_test.go:1283` (content type missing), `:1308` (out file missing), `:1321` (reveal file missing), and the query subtests.
- [x] R07 `--reveal-to` is checked before anything is sent, and its folder must be writable. The same holds for the folder of `--out` on a write (`fork/holyarrs-cli/output.go`, `cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestOutputCheckedBeforeSend' -count=1)` prints `ok`. Red evidence: `care_test.go:1347: the read was sent although the reveal file exists`, `:1361: code = 1, want 2`, `:1380: code = 1, want 2`.
- [x] R08 A plan is claimed in one step that only one process can win, and nothing is sent when the claim fails (`fork/holyarrs-cli/plan.go`). The claim is a rename, because on this machine two concurrent removes of one file can both report success. Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestPlanClaimedOnce|TestClaimPlanFails' -count=1)` prints `ok`. Red evidence: `care_test.go:1442: runs that ran the write = 2, want exactly 1`.
- [x] R09 The preview of a move is the result of the job the 202 answer queues, read with GET only for at most 30 seconds. Job ids and times stay out. A failed or never ending job says so and makes no plan (`fork/holyarrs-cli/plan.go`, `standin_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestMovePreviewReadsJob' -count=1)` prints `ok`. Red evidence: `care_test.go:1557: the job result is missing in out = "Dry run: POST /api/v1/titles/9/move on home.\nGroup: add. Scope: write.\nBody: {\"apply\":true,\"library_folder_id\":2}\nPreview:\n{\n  \"dry_run\": true,\n  \"job_id\": 1\n}\nDry run: nothing was sent that changes anything.\n"`, `:1594: two previews differ` (job id 1 against 2), `:1605: code = 0, want 1`. The other previews were read in the real source: delete, bulk delete, rename, tidy, disk check and the collection review token are deterministic for the same data. The move job id is the only value that changes on every call. The premise that `--yes` could never run a move could not be reproduced: `route-groups.txt` line 746 puts the move in the free add group, so its preview is reachable through `--dry-run` today.
- [x] R10 A 404 of a route that stands in the route list shows the server text, exit 5 stays. A 404 without a JSON error keeps the no such route message (`fork/holyarrs-cli/client.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNotFoundShowsServerText' -count=1)` prints `ok`. Red evidence: `care_test.go:1672: err = "This server has no such route. Try: holyarrs-cli routes <words>\n"` and `:1687` the same.
- [x] R11 `withApplyFalse` and `withConfirm` remove every spelling of `apply` and `confirm` before they set the name (`fork/holyarrs-cli/plan.go`, `confirm.go`). The stand-in reads both names without looking at capitals, like the real server (`fork/holyarrs-cli/standin_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestApplyAndConfirmSpellings' -count=1)` prints `ok`. Red evidence: `care_test.go:1730: key "Apply" reads true, want false`, `:1755: key "CONFIRM" reads stale, want new-id`, `:1784: key "APPLY" reads true, want false`, `:1826: key "Confirm" reads , want the new id`, `:1850: changes = 0, want 1`.
- [x] R12 `--body` also refuses a nested non-empty `password`, `token`, `secret`, `apikey` or `api_key`. The words `current`, `new` and `key` stay a top-level check (`fork/holyarrs-cli/care.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNestedSecretBody' -count=1)` prints `ok`. Red evidence: `care_test.go:1877: body {"nested":{"token":"x"}}: code = 0, want 2`, and the same for six more nested bodies, each with a request out.
- [x] R13 The dead `readScope` in `spec.go` is removed, `doBody` moved into `client.go` where `do` calls it, so one function sends requests, and gofmt ran over every file (`fork/holyarrs-cli/spec.go`, `client.go`, `care.go`, `config.go`). The Files to Change list of `spec.md` gained the three files that were changed beside it. Verify: `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok` and `gofmt -l .` prints nothing. Red evidence: none, this point changes no behavior.
<!-- /ANCHOR:repair-round -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`. T014 is marked after the commit. The repair round tasks R01 to R13 are marked with their red evidence above.
- [x] No `[B]` blocked tasks remaining. No task carries `[B]`. 
- [x] Manual verification passed. See T013.
- [x] No risky call runs without its plan id and the 920 lines match. Both are proven by the tests against the stand-in server (`TestPlanSendsNoChange`, `TestPlanID`, `TestGroupsMatchRouteGroups`). One deviation is recorded in `implementation-summary.md`: three subtests in `read_test.go` asserted the limits of phase 002 that this phase removes by requirement, and `read_test.go` is not in the Files to Change list. They were updated to the behavior this spec requires, because the completion criteria demand a green full suite.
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
