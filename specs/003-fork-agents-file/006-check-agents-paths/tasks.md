---
title: "Tasks: Phase 6: Check AGENTS paths and finish"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "check agents paths tasks"
  - "fork consistency check tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: check-agents-paths

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable, written in brackets in task lines |
| B | Blocked, written in brackets in task lines |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. `spec.md` declares no Watch Set, so tasks carry no verification fingerprint.

`R` is `fork/AGENTS.md`. `C` is `fork/check-agents-paths.sh`. `W` is `fork/README.md`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the live skill, design-system and discovery files exist (`$R`, `$W`, `.skilled/skills/local-sk-code--holyarrs/SKILL.md`). Verify: `test -f fork/AGENTS.md && test -f fork/README.md && test -f CLAUDE.md && test -f AGENTS.override.md && test -f opencode.json && test -f .vibe/hooks.toml && test -f fork/write-tool-rules.cjs && test -f design-system/START.md && test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md` exits 0.
- [ ] T002 Confirm the code of HolyArrs has no open change before the check is written (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing.
- [ ] T003 List the path and command lines in `$R` that the script must cover (`$R`). Verify: `rg -n "fork/|app/|docs/|design-system" fork/AGENTS.md` prints the path lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create `$C` as a Bash script with `set -euo pipefail`, `ROOT` from its own path, an optional rules file argument, `FAIL:` lines and `OK: check-agents-paths`, then make it executable. Verify: `bash -n fork/check-agents-paths.sh && test -x fork/check-agents-paths.sh` exits 0.
- [ ] T005 Add the fixed live path checks and the `command -v` tool checks to `$C`. Verify: `rg -n -e "local-sk-code--holyarrs" -e "design-system/START.md" -e "command -v" fork/check-agents-paths.sh` prints lines for all three.
- [ ] T006 Add backticked path parsing with the known top folders and the planned list, Markdown link parsing, fenced command parsing, the tool file check and the open change check to `$C`. Verify: `rg -n -e "status --porcelain -- app docs deploy" -e "write-tool-rules.cjs" -e "migrations/fork" -e "table_fork.go" -e "FAIL:" -e "OK: check-agents-paths" fork/check-agents-paths.sh` prints lines for all six.
- [ ] T019 Add the npm script, make target and file argument checks of `plan.md` to `$C`. Verify: `rg -n -e "package.json" -e "Makefile" fork/check-agents-paths.sh` prints lines for both.
- [ ] T007 Add the run step `bash fork/check-agents-paths.sh` to the repin steps in `$R`. Verify: `rg -n "check-agents-paths.sh" fork/AGENTS.md` prints at least one line.
- [ ] T008 Add a pointer to `bash check-agents-paths.sh` in the Repin section of `$W`. Verify: `rg -n "check-agents-paths.sh" fork/README.md` prints one line.
- [ ] T017 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
- [ ] T009 Confirm no screen or app rule changes and no file in `design-system/` or `fork/sk-code--holyarrs/` changes (`$C`). Verify: `git status --porcelain -- design-system fork/sk-code--holyarrs app docs deploy` prints nothing and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the check on the real rule file (`$C`). Verify: `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths` and exits 0.
- [ ] T011 Test a broken backticked path with a temporary rules file (`$C`). Verify: ``tmp=$(mktemp) && printf '`docs/dev/removed.md`\n' > "$tmp"; out=$(bash fork/check-agents-paths.sh "$tmp"); test $? -eq 1 && printf '%s\n' "$out" | grep -q '^FAIL:.*docs/dev/removed.md' && rm "$tmp"`` exits 0.
- [ ] T012 Test a missing command with a temporary rules file (`$C`). Verify: ``tmp=$(mktemp) && printf '```sh\ndefinitely-not-a-command-xyz --flag\n```\n' > "$tmp"; out=$(bash fork/check-agents-paths.sh "$tmp"); test $? -eq 1 && printf '%s\n' "$out" | grep -q '^FAIL:.*definitely-not-a-command-xyz' && rm "$tmp"`` exits 0.
- [ ] T020 Test a renamed npm script, make target and Go folder with temporary rules files (`$C`). Verify: a fenced block with `npm --prefix app/frontend run no-such-script`, then `make no-such-target`, then `go test ./app/backend/tools/gone`, each gives exit 1 and a `FAIL:` line that names the missing item.
- [ ] T013 Confirm the script is read-only and names no AI tool (`$C`). Verify: `bash fork/check-agents-paths.sh && git status --porcelain -- app docs deploy` prints `OK: check-agents-paths` and no status lines, and `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0 after the commit of T018.
- [ ] T014 Confirm the repin status command still works (`fork/repin.sh`). Verify: `bash fork/repin.sh status` prints the base line, the newest release and our commit count. Without `upstream` say so and stop.
- [ ] T018 Commit the script, both documents and the two copies (`$C`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
- [ ] T015 Confirm both docs name the script (`$R`, `$W`). Verify: `rg -n "check-agents-paths.sh" fork/AGENTS.md fork/README.md` prints at least one line for each file.
- [ ] T016 Run the spec validator for this child folder (`spec.md`). Verify: `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/003-fork-agents-file/006-check-agents-paths --strict` prints `RESULT: PASSED`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths`, a broken path or missing command fails with `FAIL:` and no file of HolyArrs changed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../005-activate-skill-pointers/`
- **Code skill**: `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`
- **Design system**: `specs/002-holyarrs-design-system/013-maintenance-release-gate/`
<!-- /ANCHOR:cross-refs -->

---
