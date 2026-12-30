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

- [ ] T001 Confirm `fork/` is a plain folder of the repository that Git does not ignore (`fork/.gitignore`). Verify: `! test -e fork/.git && test -f fork/.gitignore && ! git check-ignore -q fork/README.md && echo ok` prints `ok`.
- [ ] T002 Confirm the Go version (`go.mod`). Verify: `go version` prints `go1.27.5` or newer.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the module, ignore file and build script (`fork/holyarrs-cli/build.sh`). Verify: `bash -n fork/holyarrs-cli/build.sh && echo ok` prints `ok`.
- [ ] T004 Write the command table, global flags, help and the refusal of a key argument (`fork/holyarrs-cli/main.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyOnCommandLine' -count=1)` prints `ok`.
- [ ] T005 Write exit codes and the error printer (`fork/holyarrs-cli/exit.go`). Verify: `(cd fork/holyarrs-cli && go build ./...)` exits 0.
- [ ] T006 Write settings and the server list (`fork/holyarrs-cli/config.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestConfig' -count=1)` prints `ok`.
- [ ] T007 Write the keychain, file and prompt code (`fork/holyarrs-cli/key.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestKeyStore' -count=1)` prints `ok`.
- [ ] T008 Write the HTTP client without redirects (`fork/holyarrs-cli/client.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNoRedirect' -count=1)` prints `ok`.
- [ ] T009 Write the route list reader and path matching (`fork/holyarrs-cli/spec.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`.
- [ ] T010 Write tables, JSON, hidden fields and file answers (`fork/holyarrs-cli/output.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestNoSecretsShown' -count=1)` prints `ok`.
- [ ] T011 Write the server commands (`fork/holyarrs-cli/cmd_server.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestServerAdd' -count=1)` prints `ok`.
- [ ] T012 Write status (`fork/holyarrs-cli/cmd_status.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestStatus' -count=1)` prints `ok`.
- [ ] T013 Write routes and route (`fork/holyarrs-cli/cmd_routes.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestRoutes' -count=1)` prints `ok`.
- [ ] T014 Write the read form of api (`fork/holyarrs-cli/cmd_api.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -run 'TestApiGet' -count=1)` prints `ok`.
- [ ] T015 Write the stand-in server and the tests (`fork/holyarrs-cli/standin_test.go`). Verify: `(cd fork/holyarrs-cli && go test ./... -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Run vet and all tests (`fork/holyarrs-cli/`). Verify: `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` prints `ok`.
- [ ] T017 Build the four files (`fork/holyarrs-cli/build.sh`). Verify: `bash fork/holyarrs-cli/build.sh && ls fork/holyarrs-cli/dist | wc -l` prints `4`.
- [ ] T018 Check by hand against a HolyArrs 1.4.26 test server with a read key (`fork/holyarrs-cli/dist`). Verify: `holyarrs-cli status` prints the name and role, and the key is in no output.
- [ ] T019 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/holyarrs-cli)" && test -z "$(git status --porcelain -- fork/holyarrs-cli)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The program reads a released HolyArrs and no key shows anywhere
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
