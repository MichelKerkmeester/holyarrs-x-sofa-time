---
title: "Tasks: Phase 2: connect-and-read"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "connect and read tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: connect-and-read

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

- [x] T001 Confirm `fork/` is a plain folder of the repository that Git does not ignore (`fork/.gitignore`). Verify: `! test -e fork/.git && test -f fork/.gitignore && ! git check-ignore -q fork/README.md && echo ok` prints `ok`. Evidence: ran the command, it printed `ok`.
- [x] T002 Confirm the Go version (`go.mod`). Verify: `go version` prints `go1.27.5` or newer. Evidence: `go version` prints `go version go1.27.5 darwin/arm64`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Create the module, ignore file and build script (`fork/holyarrs-cli/build.sh`). Verify: `bash -n fork/holyarrs-cli/build.sh && echo ok` prints `ok`. Evidence: printed `ok`. The script builds four files into `dist/`.
- [x] T004 Write the command table, global flags, help and the refusal of a key argument (`fork/holyarrs-cli/main.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyOnCommandLine' -count=1)` prints `ok`. Evidence: prints `ok`. The refusal runs before any parsing, so nothing is sent.
- [x] T005 Write exit codes and the error printer (`fork/holyarrs-cli/exit.go`). Verify: `(cd fork/holyarrs-cli && go build ./...)` exits 0. Evidence: exits 0. Codes 0 to 10 stand in one const block, and `printError` is the only error writer.
- [x] T006 Write settings and the server list (`fork/holyarrs-cli/config.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfig' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T007 Write the keychain, file and prompt code (`fork/holyarrs-cli/key.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyStore' -count=1)` prints `ok`. Evidence: prints `ok`. The test puts a stand-in `security` first on the PATH and a guard in `TestMain` fails any call that reaches the real tool.
- [x] T008 Write the HTTP client without redirects (`fork/holyarrs-cli/client.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNoRedirect' -count=1)` prints `ok`. Evidence: prints `ok` and shows the second host got no request.
- [x] T009 Write the route list reader and path matching (`fork/holyarrs-cli/spec.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T010 Write tables, JSON, hidden fields and file answers (`fork/holyarrs-cli/output.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNoSecretsShown' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T011 Write the server commands (`fork/holyarrs-cli/cmd_server.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestServerAdd' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T012 Write status (`fork/holyarrs-cli/cmd_status.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestStatus' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T013 Write routes and route (`fork/holyarrs-cli/cmd_routes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T014 Write the read form of api (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestApiGet' -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T015 Write the stand-in server and the tests (`fork/holyarrs-cli/standin_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`. Evidence: prints `ok` in about 4 seconds. `connect_test.go` and `read_test.go` hold the tests.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T016 Run vet and all tests (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok`. Evidence: prints `ok`.
- [x] T017 Build the four files (`fork/holyarrs-cli/build.sh`). Verify: `bash fork/holyarrs-cli/build.sh && ls fork/holyarrs-cli/dist | wc -l` prints `4`. Evidence: prints `4`, and the darwin arm64 binary runs (`help` exits 0).
- [x] T018 Check by hand against a HolyArrs 1.4.26 test server with a read key (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli status` prints the name and role, and the key is in no output. Evidence: run on 2026-12-30 against the released image `holyarrs/holyarrs:1.4.26` in a throwaway container, with a made-up owner and a key of scope `read`. `server add`, `server list`, `status`, `routes` (767 routes), `route` and `api GET` answered, a wrong key and an unknown route were refused, and the key stood in no output. The run showed that `status` called a server with a failing check ok, which is repaired in `cmd_status.go` with `TestHealthText`.
- [x] T019 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`. Evidence: the phase is committed on the `lab` branch, nothing was pushed. The git skill of topic 004 is still being built, so the commit follows the commit rule of the phase instructions instead.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:phase-4 -->
## Phase 4: Repair round

A review compared the phase with the real tools and found thirteen points.
Each point got a test first, seen fail against the code of the phase, then
the repair, then the test seen pass. All commands ran from the repository
root. The new tests stand in `connect_test.go`, `read_test.go` and
`standin_test.go`.

- [x] R001 The keychain write used `create-generic-password`, which the real `security` does not have. The stand-in now knows only `add-generic-password`, `find-generic-password` and `delete-generic-password`, with the flags of the real tool, and answers every other command like the real one: `security: unknown command "<name>"` on standard error, exit 1. The write now sends `add-generic-password -U -s holyarrs-cli -a <name> -w <key>` through the standard input of `security -i`. Evidence: with the strict stand-in, the three keychain tests of T007 failed against the phase code with exactly that unknown-command answer. After the repair they pass. The real names were read from `security help` and `security help add-generic-password`. No real keychain item was created, read or deleted.
- [x] R002 `-U` updates an item, so the old item is no longer deleted first. A failed write leaves the old key in place. Evidence: the test `a failed keychain write leaves the old key in place` failed against the phase code (the old key was gone after a failed write, status could not read it) and passes now.
- [x] R003 After a keychain write the item is read back and compared. When it differs, the error says the key was not stored, without the key in the message. Evidence: the test `a keychain write that reads back different says the key was not stored` failed against the phase code (the add succeeded although the stand-in altered the stored value) and passes now.
- [x] R004 `server add --replace` removes the old key copy only after the new settings are saved. When the save fails, the old key is put back and still works. Evidence: the tests `replace removes the old key copy only after the settings are saved` and `a failed save leaves the old key in place and working` failed against the phase code (the old keychain item was left behind, and a failed save destroyed the old key) and pass now.
- [x] R005 `server add --replace` with a new address removes the route cache of that name. Evidence: the test `replace with a new address removes the route cache` failed against the phase code (the cache of the old address was still there) and passes now.
- [x] R006 `--key-file <path>` refuses a path that exists and does not hold a HolyArrs key (one line in the key pattern). `server remove` leaves such a file and says so. Evidence: the tests `a key file path that holds no key is refused` and `remove leaves a file that holds no key` failed against the phase code (the file was overwritten, and remove deleted it) and pass now. The companion test `a key file path that holds a key is overwritten` passes before and after, it guards the refusal against being too broad.
- [x] R007 Key files and `--out` files are written through a new temporary file with mode 0600 in the same folder, then renamed. Evidence: the tests `a key file is written through a new file and a rename` and `an out file is written through a new file and a rename` failed against the phase code (a hard link saw the write happen in place) and pass now.
- [x] R008 `routes` and `route` fall back to the last good copy only when the server could not be reached or answered 5xx, and say on standard error that the list is an old copy. A refused key ends with exit 3, a 403 with exit 4. Evidence: the four new tests in `TestRoutes` failed against the phase code (a 401 and a 403 fell back to the old copy with exit 0, and the fallback gave no note) and pass now.
- [x] R009 An error answer without an `error` field is parsed as JSON and its secret fields are hidden before it is printed. The same holds for `--out` when a JSON body arrives with a text type. Evidence: the two new tests in `TestNoSecretsShown` failed against the phase code (the token value `tok-999` was printed and saved) and pass now.
- [x] R010 `api HEAD` prints the status and the headers Content-Type, Content-Length, Last-Modified and ETag when present, as JSON with `--json`. Evidence: the two HEAD tests in `TestApiGet` failed against the phase code (an empty line, and the answer that the server did not answer with JSON) and pass now.
- [x] R011 JSON answers are decoded with `UseNumber`, so an integer above 2^53 keeps its value, and printed with `SetEscapeHTML(false)`. Evidence: the tests `a big integer keeps its exact value` and `json output keeps html characters unescaped` failed against the phase code (9007199254740993 became 9007199254740992, and `<` was escaped) and pass now.
- [x] R012 Control characters are removed from plain text output and errors, except newline and tab, and all of them from table cells. Evidence: the three tests `plain text output loses control characters`, `table cells lose all control characters` and `error text loses control characters` failed against the phase code (the escape character reached the output) and pass now.
- [x] R013 A stop signal during the hidden prompt restores the terminal echo and exits 2, on SIGINT and SIGTERM. Evidence: the test `a stop signal restores the echo and exits 2` did not build against the phase code (`undefined: watchStopSignals`), because no signal handling existed. After the repair it passes. The watch is unit tested with an injected signal channel. The echo restore on a real terminal is not covered by an automated test, it needs a terminal.
<!-- /ANCHOR:phase-4 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`.
- [x] No `[B]` blocked tasks remaining.
- [x] Manual verification passed, see T018.
- [x] The program reads a released HolyArrs and no key shows anywhere, see T018.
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
