---
title: "Feature Specification: Phase 6: Check AGENTS paths and finish"
description: "fork/AGENTS.md names paths, commands and links that follow HolyArrs 1.4.26. A repin can rename docs or paths, and nothing proves those names still resolve or that the code of HolyArrs has no open change. A small script gives one pass or fail answer after every repin."
trigger_phrases:
  - "check agents paths script"
  - "verify fork AGENTS paths after repin"
  - "fork consistency check"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: check-agents-paths

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 6 of 6 |
| **Predecessor** | 005-activate-skill-pointers |
| **Successor** | None |
| **Handoff Criteria** | `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths`, a broken path fails it, and `fork/AGENTS.md` and `fork/README.md` name the script. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Our own AGENTS.md for the fork specification.

**Scope Boundary**: Add the read-only check `fork/check-agents-paths.sh` and point `fork/AGENTS.md` and `fork/README.md` at it. No file of HolyArrs changes. The script never edits a file and never fetches from the network.

**Dependencies**:
- `../005-activate-skill-pointers/`
- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`
- `specs/002-holyarrs-design-system/013-maintenance-release-gate/`

**Deliverables**:
- `fork/check-agents-paths.sh`, a read-only Bash check that exits 0 with `OK: check-agents-paths` or exits 1 with `FAIL:` lines
- A `bash fork/check-agents-paths.sh` step in `fork/AGENTS.md`
- A pointer to `bash check-agents-paths.sh` in the Repin section of `fork/README.md`
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`fork/AGENTS.md` names paths, docs, commands and links tied to HolyArrs 1.4.26. A move to a newer release can rename a doc, move a script or leave open changes in the code of HolyArrs. Nothing checks those names after a repin. A worker finds a stale rule only by stepping on it.

### Purpose
One read-only command proves after every repin that every path, command and link named by `fork/AGENTS.md` resolves and that the code of HolyArrs has no open change.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork
README.md
repin.sh
test -e fork/check-agents-paths.sh && echo present || echo missing
missing
rg -n 'check-agents-paths' fork/README.md || echo 'no match'
no match
test -z "$(git status --porcelain -- app docs deploy)" && echo clean
clean
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `fork/check-agents-paths.sh`, a Bash script that finds the repository root from its own path and runs from any folder. It accepts an optional rules file path as its first argument and defaults to `fork/AGENTS.md`.
- Check required live files and folders, that the tool files are current, backticked path tokens that start with a known top folder, Markdown link targets relative to `fork/`, the commands in fenced code blocks with their npm script, make target and file arguments, and a clean `git status --porcelain -- app docs deploy`. It names no AI tool, because `TestCommentHygiene` reads `.sh` files, so it names none of the root files of phase 002 and leaves them to `fork/write-tool-rules.cjs --check`.
- Print `OK: check-agents-paths` and exit 0 on success. Print one `FAIL: <item>` line per problem and exit 1 on failure. It goes on after a failure, so one run names every problem. A first argument that is not a readable file prints the usage line and exits 2.
- Add the script command to `fork/AGENTS.md` and a pointer to it in `fork/README.md`.

### Out of Scope
- Repairing stale paths - the worker fixes the rule file or the script after the script names them.
- Building or editing the code skill and design system - owned by topics 001 and 002.
- Running `fork/repin.sh`, `git fetch` or any network call - the script is read-only and local.
- App tables, routes, screens, permissions, scopes, part owners, Kid rules, components and message files - none change.
- Editing any file - the script only reads them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/check-agents-paths.sh` | Create | Read-only path, link, command and clean-tree check |
| `fork/AGENTS.md` | Modify | Add `bash fork/check-agents-paths.sh` to the repin or checks steps |
| `fork/README.md` | Modify | Add `bash check-agents-paths.sh` to the Repin section |
| `CLAUDE.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs`. |
| `AGENTS.override.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `fork/check-agents-paths.sh` exists, is executable, has valid Bash syntax and names no AI tool. | `test -x fork/check-agents-paths.sh && bash -n fork/check-agents-paths.sh && go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0. |
| REQ-002 | The script checks required live files, the tool files, backticked path tokens, Markdown links, command tools and that the code of HolyArrs has no open change. It prints `OK: check-agents-paths` and exits 0 when all pass, also on the rules file that phases 003 to 005 produce. | `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths` and exits 0. |
| REQ-003 | A backticked path token in the rules file that does not resolve makes the script print a `FAIL:` line and exit 1. | With a temp rules file holding a missing `docs/dev/removed.md` token, `bash fork/check-agents-paths.sh "$tmp"` exits 1 and prints a line starting `FAIL:`. |
| REQ-004 | `fork/AGENTS.md` and `fork/README.md` both name the script. | `rg -n "check-agents-paths.sh" fork/AGENTS.md fork/README.md` prints at least one line for each file. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | A renamed npm script, make target or file named by a fenced command fails the check, so a repin cannot leave a dead command behind a tool that still exists. | With temp rules files holding `npm --prefix app/frontend run no-such-script`, `make no-such-target` and `go test ./app/backend/tools/gone` in fenced blocks, each run exits 1 and its `FAIL:` line names the missing item. |
| REQ-005 | A command named in a fenced code block of the rules file that is not on PATH makes the script exit 1 with a `FAIL:` line. | With a temp rules file holding a fenced block with `definitely-not-a-command-xyz`, `bash fork/check-agents-paths.sh "$tmp"` exits 1 and prints a line starting `FAIL:`. |
| REQ-006 | The script is read-only and leaves every file as it was. | `bash fork/check-agents-paths.sh && git status --porcelain -- app docs deploy` prints `OK: check-agents-paths` and no status lines. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths` and exits 0.
- **SC-002**: A temp rules file with a missing path, command, npm script or make target makes the script print `FAIL:` with its name and exit 1.
- **SC-003**: `bash fork/repin.sh status` prints the base (without `upstream` say so and stop), and `git status --porcelain -- app docs deploy` prints nothing.
- **SC-004**: `rg -n "check-agents-paths.sh" fork/AGENTS.md fork/README.md` prints lines in both files.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`, `specs/002-holyarrs-design-system/013-maintenance-release-gate/` and `../005-activate-skill-pointers/` | A missing or moved skill link or design-system start page makes the check fail | Wait for those phases, read the final paths, and let the failure print the one missing path. |
| Risk | The parser treats a module name, a short file name or a planned folder in backticks as a missing path | Medium | Only check tokens that start with `fork/`, `app/`, `docs/`, `deploy/`, `.skilled/`, `specs/` or `design-system/`. Keep a short list of planned paths. Run the script on the real `fork/AGENTS.md` before commit. |
| Risk | A newer HolyArrs release renames a doc or folder named by the rule file | Medium | Run `bash fork/check-agents-paths.sh` after every repin and fix every `FAIL:` line in the same piece of work as the move. The fix is committed on `sofa-time`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None. Recorded choice: the script is plain Bash plus `git`, with no new package. It takes an optional rules file path so tests can use a temporary copy without editing `fork/AGENTS.md`. A backticked token that does not start with a known top folder is not checked.
<!-- /ANCHOR:questions -->

---
