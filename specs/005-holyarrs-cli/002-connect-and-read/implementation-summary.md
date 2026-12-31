---
title: "Implementation Summary"
description: "Connect and read is built. holyarrs-cli adds a server with a hidden key, shows status, lists routes and calls read routes, proven against a stand-in server."
trigger_phrases:
  - "connect and read implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "005-holyarrs-cli/002-connect-and-read"
    last_updated_at: "2026-12-30T05:28:49Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-002-connect-and-read"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 002-connect-and-read |
| **Completed** | 2026-12-30, plus the repair round R001 to R013. |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

The module `fork/holyarrs-cli/` now builds `holyarrs-cli`, a Go program with only the standard library. It adds a server with a hidden key, shows who the key is, lists and describes the routes of that server, and calls every read route. It works against the route list the server publishes itself, so a released HolyArrs needs no fork feature.

The key never stands on a command line. On macOS it goes into the keychain through the standard input of `security -i`, with the command `add-generic-password -U` that the real tool has. The write updates an existing item, so a failed write leaves the old key in place, and the item is read back after the write. Everywhere else, or with `--key-file`, it goes into a file with mode 0600. A file that group or others can read is refused. A `--key-file` path that exists and holds no HolyArrs key is refused, and `server remove` leaves such a file in place. The client follows no redirect, so the key never travels to another host. Every output hides secret fields and key texts, including error texts, file answers and the route cache. Error bodies are parsed as JSON before they are printed, so a secret field cannot show in an error. Key files and `--out` files are written through a new temporary file and a rename. `server add --replace` removes the old key copy only after the new settings are saved, puts the old key back when the save fails, and removes the route cache when the address changes. `routes` and `route` fall back to the last good copy only when the server could not be reached or answered 5xx, and say so on standard error. `api HEAD` prints the status and the answer headers. JSON numbers keep their exact value and print without HTML escapes. Control characters are removed from plain text output, errors and table cells. A stop signal during the hidden prompt restores the terminal echo and exits 2.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/holyarrs-cli/go.mod` | Created | Module `holyarrs-cli`, Go 1.27.5, no requirements |
| `fork/holyarrs-cli/.gitignore` | Created | Ignores `dist/` |
| `fork/holyarrs-cli/build.sh` | Created | Builds four files for darwin and linux on arm64 and amd64 |
| `fork/holyarrs-cli/main.go` | Created | Arguments, global flags, command table, help, key argument refused |
| `fork/holyarrs-cli/exit.go` | Created | Exit codes 0 to 10 and the one error printer |
| `fork/holyarrs-cli/config.go` | Created | Settings folder and `servers.json` |
| `fork/holyarrs-cli/key.go` | Created | Keychain through `security`, key file, hidden prompt |
| `fork/holyarrs-cli/client.go` | Created | HTTP with `X-Api-Key`, no redirects, time limits, status to exit code |
| `fork/holyarrs-cli/spec.go` | Created | Fetch, cache and match `openapi.json` |
| `fork/holyarrs-cli/output.go` | Created | Tables, `--json`, hidden secret fields, `--out` for files |
| `fork/holyarrs-cli/cmd_server.go` | Created | `server add\|list\|use\|remove` |
| `fork/holyarrs-cli/cmd_status.go` | Created | `status` |
| `fork/holyarrs-cli/cmd_routes.go` | Created | `routes` and `route` |
| `fork/holyarrs-cli/cmd_api.go` | Created | `api GET\|HEAD <path>` |
| `fork/holyarrs-cli/standin_test.go` | Created | Stand-in server with an invented `openapi.json` that records every request |
| `fork/holyarrs-cli/connect_test.go` | Created | Server, key, config and redirect tests |
| `fork/holyarrs-cli/read_test.go` | Created | Status, routes, api and output tests |
| `specs/005-holyarrs-cli/002-connect-and-read/tasks.md` | Modified | Task marks and evidence |
| `specs/005-holyarrs-cli/002-connect-and-read/implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`. Each task was verified with its own command before the next one started. The whole test run takes about 4 seconds. No server, browser or build was left running.

The tests run against a stand-in server on 127.0.0.1 with a free port. It serves an invented route list and records every request, so a test can prove that a refused call sent nothing. A stand-in `security` script sits first on the PATH. It knows only `add-generic-password`, `find-generic-password` and `delete-generic-password` with the flags of the real tool, and answers every other command like the real one. It records its arguments and standard input. A guard in `TestMain` fails any call that would reach the real keychain tool. No test touched the real keychain and no test connected to a real server.

A review round followed the first build. It found thirteen points, listed as R001 to R013 in `tasks.md`. Each point got a test that was seen fail against the code of the phase, then the repair, then the test seen pass. The whole suite, including the new tests, passes with the race detector on.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| `--key-file` takes an optional path. Without a path the key goes to `<settings>/keys/<name>`. The key still comes from the hidden prompt or standard input, and the program writes it with mode 0600. The server entry names the file. | The plan shows `[--key-file <path>]` while REQ-002 says the key is in `<settings>/keys/<name>` with `--key-file`. This reading satisfies both sentences and the open question that the server entry names the file. |
| A malformed key is refused before any network call. | REQ-001 says a bad key saves nothing. Refusing before the first call also sends nothing, which is safer. |
| `GET /ping` during `server add` goes out without the key. The key goes out only on `GET /api/v1/auth/me`, after the address answered like a HolyArrs. | The spec names both checks but not which one carries the key. This order exposes the key less. |
| A key file is refused when group or others hold a read bit. | D2 and REQ-002 say "group or others can read". The check reads exactly those bits. |
| Answers are capped at 16 MiB in memory, also with `--out`. A larger answer ends with a clear error. | The task asks for a test with a huge body. A cap keeps a malicious server from filling memory. The spec names no number. |
| `--out` hides secret fields in JSON answers and scrubs key texts in text answers. A binary answer that holds a key text is not written. | REQ-006 names output files. Hiding happens once in `output.go`, for every writer. |
| The route cache is scrubbed of key texts before it is written. Field names stay as they are. | REQ-006 names cache files. Hiding fields would break the list, because routes name parameters like `key`. |
| `HEAD` reads the data of the `GET` operation. | The route list of a real HolyArrs names no `HEAD` operations. The server answers `HEAD` like `GET` without the body. |
| Key texts are scrubbed wherever the pattern `hak_[A-Za-z0-9_-]+` occurs, not only at the start of a text. | The server scrubs the same shape from its own logs. A feed address holds the key after `?key=`, not at the start. |
| Tests run one after another, not in parallel. | They set process-wide environment variables (`HOLYARRS_CLI_CONFIG`, `PATH`). Parallel tests would share that state. |
| An HTTP status the table does not name ends with exit 1 and the server's own text. | The research table names 401, 403, 404, 409 and 429. The rest needs one safe default. |
| The keychain write sends `add-generic-password -U` through `security -i` and reads the item back. | The real `security` has no `create-generic-password`. `-U` updates an existing item, so a failed write leaves the old key in place. The read-back proves the key was stored. |
| `server add --replace` reads the old key before the new write, and puts it back when the save of the settings fails. | A failed save must leave the old key in place and working, also when the key stayed at the same place and the write replaced it. |
| The old key copy is removed only after the new settings are saved, and only when the key moved. | Removing it earlier would destroy the old key when the save fails. |
| `--key-file` refuses an existing file that does not hold one line in the key pattern. `server remove` leaves such a file. | The flag must never overwrite or delete a file that is not a HolyArrs key file. |
| Key files and `--out` files are written through a new temporary file with mode 0600 and a rename. | An existing file with a wider mode must not be readable while the write runs. |
| The stale route list is used only when the server could not be reached or answered 5xx, with a note on standard error. | A refused key must end with exit 3 and a 403 with exit 4, not with an old copy. |
| `api HEAD` prints the status and the headers Content-Type, Content-Length, Last-Modified and ETag. With `--out` it ends with exit 2. | A HEAD answer has no body. The review named the headers, not `--out`, so the combination is refused with a clear text instead of writing an empty file. |
| JSON is decoded with `UseNumber` and encoded with `SetEscapeHTML(false)`. | An integer above 2^53 must keep its value, and `<` must not come out as an escape. |
| Control characters are removed from plain text output and errors, except newline and tab, and all of them from table cells. | Server text must not steer the terminal or break a table. |
| The hidden prompt watches SIGINT and SIGTERM, restores the echo and exits 2. | A stop during the hidden read would leave the terminal without echo. |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

All commands ran from the repository root with bash.

| Check | Result |
|-------|--------|
| Goal criterion: `TestKeyStore`, `TestKeyOnCommandLine`, `TestNoRedirect`, `TestNoSecretsShown` pass | Exit 0 |
| Goal criterion: `TestServerAdd`, `TestApiGet` pass | Exit 0 |
| Goal criterion: `TestRoutes`, `TestStatus` pass | Exit 0 |
| Goal criterion: `go.mod` exists and has no `require` line | Exit 0 |
| Goal criterion: `build.sh` makes four files and Git ignores `dist` | Exit 0 |
| Goal criterion: `go vet ./... && go test ./... -count=1` | Exit 0, prints `ok` in about 4 seconds |
| `go test ./app/backend/tools/structurecheck -run 'TestCommentHygiene' -count=1` | Exit 0 |
| `go test -tags structure ./app/backend/tools/structurecheck -count=1` | Exit 0 |
| The darwin arm64 binary runs (`help`, and a key argument refused with exit 2) | Exit 0 and exit 2 as expected |
| Repair round: every new test failed against the code of the phase, then passed after its repair. See R001 to R013 in `tasks.md` | Red and green seen per point |
| Repair round: full suite with `go test ./... -count=1 -race` | Exit 0, prints `ok` |
| Manual check against a released HolyArrs (T018) | Pass on 2026-12-30 against the image `holyarrs/holyarrs:1.4.26` in a throwaway container |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **One run against a released HolyArrs.** The trial of T018 used an empty server with a key of scope `read`. A server with a filled library was not tried.
2. **Answers cap at 16 MiB.** A larger answer ends with an error, also with `--out`. A later phase can stream large answers to a file.
3. **The hidden prompt is covered only in part by an automated test.** The watch that restores the echo on a stop signal is unit tested with an injected signal channel. The echo itself needs a terminal, so the tested path remains the piped standard input. The prompt turns echo off with `stty` and refuses to read the key when that fails.
4. **The keychain was tested only against the stand-in `security`.** The real keychain was never touched, by design. The stand-in now knows the commands and flags of the real tool and answers unknown commands like the real one, whose answers were read from `security help`. The behavior of `security -i` on a real Mac is still worth one manual check.
5. **`--key-file` is an interpretation.** The spec sentences conflict on whether the flag takes a path. The reading is written in the decisions table above.
6. **Tests run sequentially.** They set process-wide environment variables. The run still takes about 4 seconds.
7. **A failed save cannot always restore the old key.** When the old key could not be read before the replace, the restore is skipped. This needs an unreadable key store that is still writable, which is rare.
<!-- /ANCHOR:limitations -->

---
