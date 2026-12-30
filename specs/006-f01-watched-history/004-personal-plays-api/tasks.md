---
title: "Tasks: Phase 4: personal-plays-api"
description: "Task Format: T### with optional P or B marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "personal plays api tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: personal-plays-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 3 store functions exist (`app/backend/internal/mediaservers/store_plays.go`). Verify: `rg -n 'func (addOwnPlay|deleteOwnPlay|playsForKey|hiddenForKey|saveHiddenPlay|resolvePlayTitle)' app/backend/internal/mediaservers/store_plays.go` prints six lines.
- [ ] T002 Confirm the new route file does not exist yet (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(test ! -e app/backend/internal/mediaservers/routes_plays.go && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add permission and read scope entries for the four routes (`app/backend/internal/accounts/scopes_plays.go`). Verify: `rg -n 'my/plays|my/unwatched|my/watched/\{kind\}/\{key\}' app/backend/internal/accounts/scopes_plays.go` prints five lines.
- [ ] T004 Add the four routes as Media part owners in this topic's own `init()` (`app/backend/internal/core/parts/table_fork.go`), so `core/parts/table.go` is not edited. Verify: `rg -n '"((POST|DELETE) /api/v1/my/plays|GET /api/v1/my/watched/\{kind\}/\{key\}|PUT /api/v1/my/unwatched)' app/backend/internal/core/parts/table_fork.go` prints four lines.
- [ ] T005 Create the four handlers with validation, date checks and Kid filter (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go build ./app/backend/internal/mediaservers)` exits 0.
- [ ] T006 Register the play routes before the vault guard (`app/backend/internal/mediaservers/routes.go`). Verify: `rg -n 'playRoutes' app/backend/internal/mediaservers/routes.go` prints one line.
- [ ] T007 Add the four routes to the plugin closed list (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n '"(POST|DELETE|GET|PUT) /api/v1/my/(plays|watched/\{kind\}/\{key\}|unwatched)' app/backend/internal/accounts/plugin_scopes.json | tail -4` prints four lines.
- [ ] T008 Add route tests for add, delete, read, hide, validation, person isolation, vault-free registration and Kid filter (`app/backend/internal/mediaservers/routes_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestMyPlays|TestMyWatchedKey|TestMyUnwatched|TestPersonalPlayRoutes' -v)` prints `PASS` for each named test.
- [ ] T017 Take `import_run_id` on the POST with the `OwnsImportRun` check, give it in the read answer and test both (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMyPlaysImportRun -count=1)` prints `ok`.
- [ ] T018 Add the key form check, the one access helper and the linked-title read, with their tests (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestMyPlaysKeyForm|TestMyPlaysKidFilter' -count=1)` prints `ok`.
- [ ] T019 Guard the same tick twice in the POST handler, inside one write, and test it (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMyPlaysSameTickTwice)` prints `ok`.
- [ ] T009 Regenerate `openapi.json` and fill summaries, descriptions, answers and operation ids for the four operations (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` prints `ok`.
- [ ] T010 Regenerate the route table snapshot with the structure check update flag (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` prints `ok`.
- [ ] T011 Regenerate the API routes document from the snapshot (`docs/dev/api-routes.md`). Verify: `(go test ./app/backend/tools/apidoc)` prints `ok`.
- [ ] T020 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T021 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T022 Take `date_unknown` on the POST and answer `""` for a play without a date, with `TestMyPlaysDateUnknown` (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMyPlaysDateUnknown -count=1)` exits 0. Rollback: revert the phase commit.
- [ ] T023 Add the CLI part: the route places, `watched mark|unmark|show|remove` with `/holyarrs:watched`, the reference, the catalog entry, scenario HA-010 and their tests (`fork/holyarrs-cli/route-places.txt`, `fork/holyarrs-cli/cmd_marks.go`, `fork/holyarrs-cli/cmd_history.go`, `fork/holyarrs-cli/group.go`, `fork/holyarrs-cli/commandroutes.go`, `fork/holyarrs-cli/main.go`, `fork/holyarrs-cli/standin_test.go`, `fork/holyarrs-cli/marks_test.go`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/sk-cli--holyarrs/commands/holyarrs/watched.md`, `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md`, `fork/sk-cli--holyarrs/feature-catalog/mine/watched-and-up-next.md`, `fork/sk-cli--holyarrs/manual-testing-playbook/library/mark-watched.md`, `fork/sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestMarks|TestFeatureMissing' -count=1)` prints `ok` and `rg -l 'my/plays' fork/sk-cli--holyarrs` prints at least one file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run mediaservers tests. Verify: `(go test ./app/backend/internal/mediaservers/...)` prints `ok`.
- [ ] T013 Run accounts tests including permission, scope and plugin closed checks. Verify: `(go test ./app/backend/internal/accounts/...)` prints `ok`.
- [ ] T014 Run the OpenAPI and hidden route checks. Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok`.
- [ ] T015 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T016 Check the four route table rows. Verify: `rg -n '^(POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|GET /api/v1/my/watched/\{kind\}/\{key\}|PUT /api/v1/my/unwatched) auth=signed_in scope=(write|read) assurance=false part=media$' app/backend/tools/structurecheck/testdata/route-table.txt` prints four lines.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Four personal routes pass their tests, the route table and OpenAPI snapshots match, and the structure check passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Previous phase**: See `../003-plays-and-hidden-tables/spec.md`
<!-- /ANCHOR:cross-refs -->

---
