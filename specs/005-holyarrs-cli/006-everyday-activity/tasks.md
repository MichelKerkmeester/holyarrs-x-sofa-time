---
title: "Tasks: Phase 6: everyday-activity"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "everyday activity tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: everyday-activity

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

- [x] T001 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write downloads (`fork/holyarrs-cli/cmd_downloads.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestDownloads' -count=1)` prints `ok`.
- [x] T003 Write calendar (`fork/holyarrs-cli/cmd_calendar.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCalendar' -count=1)` prints `ok`.
- [x] T004 Write history and watched (`fork/holyarrs-cli/cmd_history.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestHistory|TestWatched' -count=1)` prints `ok`.
- [x] T005 Write messages (`fork/holyarrs-cli/cmd_messages.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestMessages' -count=1)` prints `ok`.
- [x] T006 Write jobs (`fork/holyarrs-cli/cmd_jobs.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1)` prints `ok`.
- [x] T007 Write health (`fork/holyarrs-cli/cmd_health.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1)` prints `ok`.
- [x] T008 Add the commands to the table, help and route rows (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T009 Run all tests and the release check (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./...) && bash fork/holyarrs-cli/check-release.sh` exits 0.
- [x] T010 Check the read commands on a test server (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli downloads` exits 0.
- [x] T011 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:repair-round -->
## Repair Round

A review tried the phase on a real HolyArrs 1.4.26 and found 9 defects. Each
was fixed with a red test first, then the fix. All present tests stay green.
A person found one further fault after that round and asked for one repair,
which is R10 below. The evidence of each fix is in `implementation-summary.md`.

- [x] R01 A row that comes straight from a Downloader shows an empty id, and
  `downloads pause 0` and `downloads remove 0` are refused in words with exit
  5 before any call is sent. (`fork/holyarrs-cli/cmd_downloads.go`,
  `fork/holyarrs-cli/downloads_test.go`)
- [x] R02 `downloads --limit` is refused with exit 2, because the route limits
  old rows only and never the queue the command shows.
  (`fork/holyarrs-cli/cmd_downloads.go`, `fork/holyarrs-cli/downloads_test.go`,
  `fork/holyarrs-cli/standin_test.go`)
- [x] R03 "HolyArrs may not change this download." ends with exit 6 on the
  error output, for pause and for remove. With `--json` it is one JSON error
  object. (`fork/holyarrs-cli/cmd_downloads.go`,
  `fork/holyarrs-cli/downloads_test.go`)
- [x] R04 Codes stand as plain words in history, calendar and health: the word
  of the English message catalogue where it has one, else the code with its
  underscores as spaces. `--json` stays unchanged. Jobs already printed words.
  (`fork/holyarrs-cli/cmd_history.go`, `fork/holyarrs-cli/cmd_calendar.go`,
  `fork/holyarrs-cli/cmd_health.go`, `fork/holyarrs-cli/cmd_jobs.go`,
  `fork/holyarrs-cli/activity_test.go`, `fork/holyarrs-cli/health_test.go`)
- [x] R05 `history --kind <k>` with an empty answer says the kind may not
  exist, because the server takes any kind and answers no list of known ones.
  The stand-in fixture now uses the real stored kind `download_sent`.
  (`fork/holyarrs-cli/cmd_history.go`, `fork/holyarrs-cli/standin_test.go`,
  `fork/holyarrs-cli/activity_test.go`)
- [x] R06 The sentences that name the fields a table does not show are removed
  from `health` and `jobs`. The pointer `Run jobs <id> to see one whole
  record.` stays. (`fork/holyarrs-cli/cmd_health.go`,
  `fork/holyarrs-cli/cmd_jobs.go`, `fork/holyarrs-cli/health_test.go`)
- [x] R07 `health --disks` says `unknown` because the server answers -1 on a
  system its free space call does not read. The reason is now documented in
  the code, and the test proves real sizes print when the server has them.
  (`fork/holyarrs-cli/cmd_health.go`, `fork/holyarrs-cli/health_test.go`)
- [x] R08 `bytesText` reads like the HolyArrs pages: 1024 bytes to a unit, one
  decimal below 10 and none from 10 up. Comment, code and test agree that
  1500000000 reads as 1.4 GB. (`fork/holyarrs-cli/cmd_downloads.go`,
  `fork/holyarrs-cli/downloads_test.go`, `fork/holyarrs-cli/health_test.go`)
- [x] R09 No line of `history` is longer than 200 characters. The widest
  column gives way first and every cut is marked. History has no id column,
  so no id is cut. (`fork/holyarrs-cli/cmd_history.go`,
  `fork/holyarrs-cli/activity_test.go`)
- [x] R10 `printTable` cut every table at 20 rows, so `history --all`,
  `history --limit 50`, `asks --all` and every other list still showed 20
  rows while the person asked for more. With `--all` or `--limit` a table
  now shows every row that came. Without them the short table keeps 20
  rows, and its last line says how many there are and names the flags, in
  the same words as `lists.go`. A display cut and a cut of the server never
  print two count lines: the table line names the total of the answer when
  the answer says it, and the gate prints no second line beside it. A
  `--json` answer is unchanged. Red test first: `TestListTables` in
  `fork/holyarrs-cli/lists_test.go`, one table-driven test with 45 row
  answers per list command. (`fork/holyarrs-cli/output.go`,
  `fork/holyarrs-cli/lists.go`, `fork/holyarrs-cli/care.go`,
  `fork/holyarrs-cli/main.go`, `fork/holyarrs-cli/cmd_downloads.go`,
  `fork/holyarrs-cli/cmd_api.go`, `fork/holyarrs-cli/cmd_history.go`,
  `fork/holyarrs-cli/lists_test.go`, `fork/holyarrs-cli/standin_test.go`)
<!-- /ANCHOR:repair-round -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed
- [x] The daily questions have one command each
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
