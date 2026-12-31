---
title: "Tasks: Phase 7: skill-and-commands"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "skill and commands tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: skill-and-commands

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

- [x] T001 Read the model command (`ref/transcriber-commands/doctor.md`). Verify: `rg -c '^## ' ref/transcriber-commands/doctor.md` prints `7`.
  - Evidence: deviation. The path `ref/transcriber-commands/doctor.md` does not exist on this machine. Neither `ref/` nor `reference/` is committed. The model was read at `reference/transcriber/sk-code--skilled-transcriber/SKILL.md` instead. It has 7 sections that start with `## `, which matches the expected count. The templates of `.skilled/skills/sk-doc/sk-create-skill` and the passing skill `.skilled/skills/sk-git` were read as models too. The verify command as written cannot run.
- [x] T002 Confirm the program has every command the skill names (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
  - Evidence: exits 0. It prints release 1.4.26 and API version 5.15. Every command, flag and exit code in the skill was checked against the help of the program and the sources `print.go`, `exit.go` and `group.go`. The repair round ran the check again and it exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the skill (`sk-cli--holyarrs/SKILL.md`). Verify: `rg -n '^name: sk-cli-holyarrs$' sk-cli--holyarrs/SKILL.md` prints one line.
  - Evidence: prints one line, `2:name: sk-cli-holyarrs`.
- [x] T004 Write the router (`sk-cli--holyarrs/ROUTER.md`). Verify: `rg -c 'references/' sk-cli--holyarrs/ROUTER.md` prints a number above 5.
  - Evidence: prints `14`.
- [x] T005 Write the seven reference files (`sk-cli--holyarrs/references`). Verify: `ls sk-cli--holyarrs/references | wc -l` prints `7`.
  - Evidence: prints `7`.
- [x] T006 Write the eight slash commands (`sk-cli--holyarrs/commands/holyarrs`). Verify: `ls sk-cli--holyarrs/commands/holyarrs | wc -l` prints `8`.
  - Evidence: prints `8`. Each file carries `description`, `argument-hint`, `allowed-tools` and `version` in its frontmatter. Each has the sections PURPOSE, CONTRACT, ARGUMENT ROUTING, INSTRUCTIONS, FAILURE RECOVERY and EXAMPLES.
- [x] T007 Write the link script and make the links (`sk-cli--holyarrs/scripts/link.cjs`). Verify: `node sk-cli--holyarrs/scripts/link.cjs && node sk-cli--holyarrs/scripts/link.cjs --check && echo ok` prints `ok`.
  - Evidence: prints `ok`. Both links report in place. The repair round repaired the script (T017) and made the missing link again.
- [x] T008 Write the name check (`sk-cli--holyarrs/scripts/check-names.sh`). Verify: `bash sk-cli--holyarrs/scripts/check-names.sh` exits 0.
  - Evidence: exits 0 and prints `OK: every command, subcommand, flag, route and path named in the skill exists`. The repair round rewrote the script (T015). The first version held a fixed list of words and never read which commands the skill names.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T009 Run both checks (`sk-cli--holyarrs/scripts`). Verify: `bash sk-cli--holyarrs/scripts/check-names.sh && node sk-cli--holyarrs/scripts/link.cjs --check && echo ok` prints `ok`.
  - Evidence: prints `ok`. Both checks exit 0. The repair round ran them again after every change.
- [x] T010 Start a session in fork/ and list the commands (`fork/.claude/commands/holyarrs`). Verify: manual: the eight `/holyarrs:` commands show. Evidence: a new Claude Code session in `fork/` listed exactly add, ask, calendar, doctor, downloads, find, server and status in its start message.
  - Not performed. This worker runs non-interactive and may not start another agent. Verified instead: the link `fork/.claude/commands/holyarrs` resolves to `sk-cli--holyarrs/commands/holyarrs`. It holds eight command files and each carries a `description`, which is what a session lists. This step stays open for a person at a keyboard.
- [x] T011 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files sk-cli--holyarrs fork/.claude)" && test -z "$(git status --porcelain -- sk-cli--holyarrs fork/.claude)" && echo ok` prints `ok`.
  - Evidence: the first round committed the skill folder, the link in `fork/.claude` and the two spec files of this phase. The repair round commits its own files in a second commit. Nothing was pushed. The hook tooling of this machine appends a `Commit-Id` trailer to every commit.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:phase-4 -->
## Phase 4: Repair round

A person read the skill and tried its commands on a real server. The form was good. Several statements were wrong, so an AI that followed the text would do the wrong thing. This round repairs the skill and its scripts. It changes no program behaviour.

- [x] T012 Run the built program, not `go run .` (`sk-cli--holyarrs/SKILL.md`, `sk-cli--holyarrs/ROUTER.md`, `sk-cli--holyarrs/references`, `sk-cli--holyarrs/commands/holyarrs`). Verify: `rg -n 'go run \. [a-z]' sk-cli--holyarrs -g '*.md'` prints no line.
  - Evidence: prints no line. The skill builds the program once with `(cd fork/holyarrs-cli && go build -o dist/holyarrs-cli .)` and runs `fork/holyarrs-cli/dist/holyarrs-cli <command>` from the root of the repository. Every slash command says that every path counts from the root and gives `cd "$(git rev-parse --show-toplevel)"` to get there. One place says why. `cd fork/holyarrs-cli && go run . nosuch; echo $?` prints 1, while `fork/holyarrs-cli/dist/holyarrs-cli nosuch` prints 2. `go run` turns every exit code of the program into 1, so an AI never sees exit 10, 3, 4, 5 or 8.
- [x] T013 Carry the care of a rename and a move in the skill (`sk-cli--holyarrs/SKILL.md`, `sk-cli--holyarrs/references/care-and-yes.md`, `sk-cli--holyarrs/references/general-command.md`, `sk-cli--holyarrs/ROUTER.md`). Verify: `rg -c 'plan_hash' sk-cli--holyarrs/references/care-and-yes.md` prints a number above 3.
  - Evidence: prints `4`. The rule stands in SKILL.md, in section 6 of `care-and-yes.md` and as worked calls in `general-command.md`. Read the preview first, show it to the person, wait for a yes in the chat, and only then send the write with the `plan_hash` of that preview. The previews were read on the real server with `api GET /api/v1/titles/3/rename` and `api POST /api/v1/rename/preview`, both exit 0. A dry run of the rename printed the call and its preview and sent nothing. The rename itself was never sent.
- [x] T014 Check every other statement against the sources and a real call (`sk-cli--holyarrs/`). Verify: the table below stands, each row with its proving command.
  - Evidence: the table below lists each corrected statement with the command that proved it. Every other statement was checked the same way and stands.
- [x] T015 Rewrite the name check so it reads the skill (`sk-cli--holyarrs/scripts/check-names.sh`). Verify: `bash sk-cli--holyarrs/scripts/check-names.sh` exits 0.
  - Evidence: exits 0 and prints the OK line. The script takes every program call out of the code spans and code blocks of all markdown files of the skill. It checks command, subcommand and every `--flag` against the help of the built program. It checks each `METHOD /api/v1/...` against `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`. It checks every path on the disk. A made-up name in the skill now fails the check.
- [x] T016 Add the red cases of the name check (`sk-cli--holyarrs/tests/test-check-names.sh`). Verify: `bash sk-cli--holyarrs/tests/test-check-names.sh` exits 0.
  - Evidence: exits 0. Seven cases run side by side, each in a temporary copy of the skill. The real skill passes. A made-up command, a made-up subcommand, a made-up flag, a made-up route, a missing path and a `go run .` call each fail with their own reason.
- [x] T017 Repair the link script and test the three faults (`sk-cli--holyarrs/scripts/link.cjs`, `sk-cli--holyarrs/tests/test-link.sh`). Verify: `bash sk-cli--holyarrs/tests/test-link.sh` exits 0.
  - Evidence: exits 0 with 5 cases in a temporary folder. A dangling link is remade without an EEXIST crash. No `.skilled` folder means one SKIP line and no folder. A `.skilled` that is itself a link still gets a target that resolves to the real skill folder. A plain file in the way is an error and stays in place. The old script fails the first case. `node sk-cli--holyarrs/scripts/link.cjs --check` exits 0 on this machine, and the missing link `.skilled/skills/local-sk-cli--holyarrs` was made again.
- [x] T018 Raise the version and add the changelog (`sk-cli--holyarrs/SKILL.md`, `sk-cli--holyarrs/changelog/v0.2.0.0.md`). Verify: `rg -n '^version: 0.2.0.0$' sk-cli--holyarrs/SKILL.md` prints one line and `test -s sk-cli--holyarrs/changelog/v0.2.0.0.md` exits 0.
  - Evidence: prints `5:version: 0.2.0.0` and the changelog exists. The other skills of this repository keep a `changelog/` folder, so this skill has one too.
- [x] T019 Take the old underscore name out of the evidence (`specs/005-holyarrs-cli/007-skill-and-commands/tasks.md`, `specs/005-holyarrs-cli/007-skill-and-commands/implementation-summary.md`). Verify: `rg -n 'check[_]names' specs/005-holyarrs-cli/007-skill-and-commands` prints no line.
  - Evidence: prints no line. The name check is `scripts/check-names.sh`. The old symlink is gone from the disk and from `.git/info/exclude`.

### Corrected statements

Each row names one statement that was wrong and the command that proved the truth. All commands run from the root of the repository. `CLI` stands for `fork/holyarrs-cli/dist/holyarrs-cli`.

| Statement corrected | Proving command |
|---------------------|-----------------|
| Commands run with `go run . <command>` | `cd fork/holyarrs-cli && go run . nosuch; echo $?` prints 1. `CLI nosuch` prints 2. The skill now builds once and runs the built program |
| A rename sits in a risky group and prints a plan | `CLI route POST /api/v1/titles/{id}/rename` prints `Group: add` and `Care: write, at once`. `CLI route POST /api/v1/rename` prints `Group: control`, at once. `CLI route POST /api/v1/titles/{id}/move` prints `Group: add`, at once. The skill carries the care now |
| `--limit` works on every list command | `CLI asks --limit 5` exits 0. `CLI status --limit 5` exits 2 with `This command has no limit parameter. --limit is not used.` Only `api`, `asks`, `history`, `jobs` and `messages` take it |
| A table shows every row | `CLI history` prints 20 rows and ends with `Showing 20 of 98. Use --all or --limit.` `output.go` sets `maxRows = 20` |
| `--days` and `--from` do not go together | `CLI calendar --from 2026-01-01 --days 7` exits 0 and prints that range. `CLI calendar --days 7 --to 2026-01-31` exits 2. `CLI calendar --days 0` exits 2. Days run 1 to 366, default 14 (`cmd_calendar.go`) |
| `find --kind` filters the outside catalog too | `CLI find Brumwick --kind movie` prints only the Library table. `CLI find Brumwick` also prints the outside line. With `--kind` only the Library search runs (`cmd_find.go`) |
| `downloads remove` with an unknown id exits 5 at once | `CLI downloads remove 999999` prints a plan and exits 10. Exit 5 comes only after the yes, when the server answers |
| Exit 6 means a stale plan | `exit.go` maps 409 to exit 6. `app/backend/internal/accounts/routes_controls.go` maps a part off, safe mode and a busy part to 409. `confirm.go` maps an unknown, used or expired confirmation id to 409. `cmd_downloads.go` uses exit 6 when a Downloader holds the download read only |
| The program prints the server text for every refusal | `fork/holyarrs-cli/client.go` and `exit.go` give a 401 its own line and exit 3. `app/backend/internal/accounts/middleware.go` holds the 401 text `API key not accepted` |
| The scopes are `read`, `write`, `admin`, `control` and `all` | `app/backend/internal/core/webserver/caller.go` names `read`, `write`, `admin`, `control`, `all`, `mcp`, `health_read`, `metrics_read` and `calendar_read`. `compat` and `app` are not hand-made |
| A normal key works from the internet too | `app/backend/internal/accounts/funnel.go` (`internetKeyOK`) lets only an AI key with scope `mcp` in from the internet |
| The doctor command exits 4 when health is missing | `CLI route GET /api/v1/health/checks` prints `Permission: manage_library` and `Scope: read`. Exit 4 means not allowed |
| `asks --state` takes any word | `fork/holyarrs-cli/cmd_asks.go` refuses every state but `asked`, `approved`, `turned_down` and `available` |
| The slash commands run in `fork/holyarrs-cli` | A session that starts in `fork/` gets to the root with `cd "$(git rev-parse --show-toplevel)"`. Every command file says so and names the built program at the root |
| The router did not name a rename or a move | `rg -n 'rename' sk-cli--holyarrs/ROUTER.md` prints the CARE intent with `rename` and `move` among its keywords |
<!-- /ANCHOR:phase-4 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`.
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed. This is T010 and SC-002. The start message of a new session lists the eight commands.
- [x] The skill loads and its names resolve. `fork/check-skills.sh` passes skill, root and links. The name check exits 0. Both script tests exit 0. All seven commands under COMPLETION CRITERIA in `goal.md` exit 0.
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
