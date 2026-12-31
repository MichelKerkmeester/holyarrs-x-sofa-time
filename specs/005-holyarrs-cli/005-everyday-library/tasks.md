---
title: "Tasks: Phase 5: everyday-library"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "everyday library tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: everyday-library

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

- [x] T001 Read the add body fields (`app/backend/cmd/holyarrs/openapi.json`). Verify: `rg -n '"Add(Title|Show|Artist)": \{' app/backend/cmd/holyarrs/openapi.json` prints three lines.
- [x] T002 Confirm the earlier phase passes (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write find (`fork/holyarrs-cli/cmd_find.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestFind' -count=1)` prints `ok`.
- [x] T004 Write library and title (`fork/holyarrs-cli/cmd_library.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestLibrary' -count=1)` prints `ok`.
- [x] T005 Write add and ask with lookup choices (`fork/holyarrs-cli/cmd_add.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestAdd|TestAsk$' -count=1)` prints `ok`.
- [x] T006 Write the request commands (`fork/holyarrs-cli/cmd_asks.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestAsks' -count=1)` prints `ok`.
- [x] T007 Write search now (`fork/holyarrs-cli/cmd_search.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestSearchNow' -count=1)` prints `ok`.
- [x] T008 Write delete with the server plan (`fork/holyarrs-cli/cmd_delete.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestDelete' -count=1)` prints `ok`.
- [x] T009 Add the commands to the table, help and route rows (`fork/holyarrs-cli/commandroutes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T010 Run all tests and the release check (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./...) && bash fork/holyarrs-cli/check-release.sh` exits 0.
- [x] T011 Walk through find, add, search and delete on a real HolyArrs server. The review round does this. Verify: `holyarrs-cli delete <id>` prints a plan and exit 10 and the title is still there. Evidence: done in the review on a throwaway HolyArrs 1.4.26 server. A movie was found, added, listed, searched, previewed and deleted after the yes. A changed option voided the plan. The search could only answer that no indexer is set up.
- [x] T012 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:repair-round -->
## Repair Round

A review tried the phase on a real HolyArrs 1.4.26 and found 14 defects. Each
was fixed with a red test first, then the fix. All present tests stay green.

- [x] R01 An argument is an id only when it starts with a prefix the route of
  that kind takes. Everything else is a name and is looked up. The same rule
  holds for `ask`. (`fork/holyarrs-cli/cmd_add.go`)
- [x] R02 The commands print the short texts of the plan table instead of raw
  JSON. Added, Asked, Joined, Weekly limit, Approved, Turned down, Nothing
  waiting, Searching, Deleted and the delete plan sentence. `--json` stays the
  server JSON. (`fork/holyarrs-cli/print.go`)
- [x] R03 `library` prints a table with id, name, kind, year and state.
  (`fork/holyarrs-cli/print.go`)
- [x] R04 `asks` prints a table with id, name, kind, seasons, state, who asked
  and when. (`fork/holyarrs-cli/print.go`)
- [x] R05 `find` prints two tables, one for Library hits and one for outside
  titles. `--json` prints one object with both answers. No Library title shows
  twice. (`fork/holyarrs-cli/cmd_find.go`, `fork/holyarrs-cli/print.go`)
- [x] R06 `title` shows name, year, kind, folder, state and each version.
  A deleted title shows the `removed` state. (`fork/holyarrs-cli/print.go`)
- [x] R07 A flag the kind does not take is refused with exit 2. `--seasons`
  and `--new-seasons` check their values. (`fork/holyarrs-cli/cmd_add.go`)
- [x] R08 A year of 0 is left out everywhere. (`fork/holyarrs-cli/print.go`)
- [x] R09 One match says "Found one match. Run:". Results already in the
  Library are named before the list. At most 10 choices are listed.
  (`fork/holyarrs-cli/cmd_add.go`)
- [x] R10 `add` by name with `--json` prints an object with `choices` and
  `in_library`. (`fork/holyarrs-cli/cmd_add.go`)
- [x] R11 `gateRead`, `gateWrite` and `api` use one gate helper `gateCheck`.
  (`fork/holyarrs-cli/care.go`, `fork/holyarrs-cli/cmd_find.go`,
  `fork/holyarrs-cli/cmd_api.go`)
- [x] R12 The stand-in answers of add, ask, asks, library, title, find,
  search-now and delete match the real server shapes and refusal texts.
  (`fork/holyarrs-cli/standin_test.go`)
- [x] R13 The help lists the flags of `add` per kind. (`fork/holyarrs-cli/main.go`)
- [x] R14 `--wait` shows in the help line of `search-now`. The program waits
  for the job of the answer. (`fork/holyarrs-cli/main.go`,
  `fork/holyarrs-cli/cmd_search.go`)
<!-- /ANCHOR:repair-round -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]` except T011, which the review does on a real server
- [x] No `[B]` blocked tasks remaining
- [ ] Manual verification on a real server passed (T011, open)
- [x] The library jobs work with short commands and deletes wait for a yes
- [x] Repair round done: id prefixes, short texts, tables, flag refusal, one gate helper, real stand-in shapes, help texts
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
