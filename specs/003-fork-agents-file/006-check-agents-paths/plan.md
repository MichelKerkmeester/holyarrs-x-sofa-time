---
title: "Implementation Plan: Phase 6: Check AGENTS paths and finish"
description: "Add fork/check-agents-paths.sh as a read-only Bash check for required live paths, backticked path tokens, Markdown links, command tools and no open change in the code of HolyArrs, then name it in fork/AGENTS.md and fork/README.md."
trigger_phrases:
  - "check agents paths plan"
  - "fork consistency check plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: check-agents-paths

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Bash script with git and standard command tools |
| **Framework** | HolyArrs fork scripts beside `fork/repin.sh` |
| **Storage** | None |
| **Testing** | `bash -n`, `bash fork/check-agents-paths.sh`, temporary rules files and `bash fork/repin.sh status` |

### Overview
Add `fork/check-agents-paths.sh` beside `fork/repin.sh`. It reads `fork/AGENTS.md`, checks required live paths, backticked path tokens, Markdown links, command tools and open changes in the code of HolyArrs. Name the command in `fork/AGENTS.md` and `fork/README.md`. Prove it with the script on the real rule file, two temp failure cases and the spec validator.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `bash fork/check-agents-paths.sh` prints `OK: check-agents-paths`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Single read-only check script

### Key Components
- **`fork/check-agents-paths.sh`**: Bash that also runs on the Bash 3.2 of macOS and needs no `rg`. It resolves the repository root from its own path, accepts an optional rules file argument, prints `OK: check-agents-paths` or `FAIL: <item>` lines, and exits 1 on any failure.
- **`fork/AGENTS.md`**: tells a worker to run `bash fork/check-agents-paths.sh` after a repin.
- **`fork/README.md`**: tells a worker to run `bash check-agents-paths.sh` after a repin.

### Data Flow
The script runs from any folder. It sets `ROOT` to the parent of `fork/`, sets `RULES` to the first argument or `$ROOT/fork/AGENTS.md`, checks a fixed list of live paths, reads `$RULES`, checks backticked path tokens, Markdown link targets and command tools, runs `node "$ROOT/fork/write-tool-rules.cjs" --check`, then runs `git -C "$ROOT" status --porcelain -- app docs deploy`. It prints one result line or one `FAIL:` line per problem and writes no file.

**Script rules**
- Required live paths, only those the rule text may not name in full: `fork/AGENTS.md`, `fork/README.md`, `fork/repin.sh`, `fork/write-tool-rules.cjs`, `AGENTS.md`, `design-system/START.md`, `design-system/scripts/check.mjs`, `.skilled/skills/local-sk-code--holyarrs/SKILL.md` and `fork/sk-code--holyarrs/SKILL.md`. The four root files of phase 002 are not listed, because some of their names are AI tool names and `TestCommentHygiene` reads `.sh` files. `write-tool-rules.cjs --check` covers them. Every other path is checked where the rule file names it, so no second list can go stale.
- Backticked path tokens: read every token between single backticks in `$RULES`. Keep only tokens that start with `fork/`, `app/`, `docs/`, `deploy/`, `.skilled/`, `specs/` or `design-system/`. So names like `core/outbound`, `routes.go`, `index.ts`, `events/`, `openapi.json` and `migrations/fork/` are not checked. Skip tokens with spaces, `$`, `*`, `<` or `>`. Strip a trailing `:NN` or `:NN-NN` line suffix. Skip the planned paths, a list in the script that starts with `app/backend/internal/core/database/migrations/fork` and `app/backend/internal/core/parts/table_fork.go`, which feature 1 creates, and also with `specs/z_personal`, `fork/sk-git--holyarrs` and `fork/holyarrs-cli/check-release.sh`, which are private or come with later topics. Resolve under `$ROOT`, and fail when the path does not exist. Quote every path in the script, because names hold parentheses.
- Markdown links: read `[text](target)` entries in `$RULES`. Skip `http://`, `https://`, `mailto:` and `#` targets. Strip a `#fragment` suffix. Resolve relative to `$ROOT/fork` and fail when the target does not exist.
- Command tools: read fenced code blocks in `$RULES`. Skip blank lines and lines whose first non-space character is `#`. Strip a leading `(` and leading `NAME=value` words. Take the first word of what is left. Skip it when it contains a `/`, as in `./repin.sh`. Require `command -v` to find every other first word.
- Command targets, read from the same lines and resolved in `$ROOT`: for `npm ... run <name>`, `app/frontend/package.json` holds `"<name>":` in its `scripts` block. For `make <target>`, `Makefile` holds a line starting `<target>:`. A word that starts with `./`, `../`, `app/`, `fork/` or `design-system/` names a file or folder that exists, except `./...`. Stop reading a line at `<`, so `--project=<area>` is not checked.
- Tool files: run `node "$ROOT/fork/write-tool-rules.cjs" --check`. A non-zero exit is one `FAIL:` line.
- Code of HolyArrs: run `git -C "$ROOT" status --porcelain -- app docs deploy`. Any output is one `FAIL:` line. Open changes in `specs/` or `fork/` do not fail the check.
- Exit: print `OK: check-agents-paths` and exit 0 when there are no failures. Print every `FAIL: <detail>` line and exit 1 otherwise.

**Data and API surface**
- Tables and columns: None. No table is created or changed.
- Route methods, request and answer fields: None. No route is added or changed.
- Permission, scope, part owner and Kid rule: None. No route or data access is added.
- Component names and message files: None. No Svelte component and no file under `app/frontend/src/lib/core/i18n/messages/` changes.
- Upstream files edited: None. The `fork/` files are ours and HolyArrs has no `fork/` folder, so a move to a newer release replays them without a conflict. If repin reports a conflict, `fork/repin.sh` aborts and prints `git rebase --onto <new> <old> sofa-time`. Solve the conflict by hand, run that command, then run `node fork/write-tool-rules.cjs` and `bash fork/check-agents-paths.sh` and fix every stale path it names.
- Design system and code skill update: no screen or app rule changes in this phase, so no file in the design-system folder or the code skill changes. The script only reads their paths. Their owners are `specs/001-holyarrs-code-skill/` and `specs/002-holyarrs-design-system/`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the live files exist and the code of HolyArrs has no open change. Implementation writes `fork/check-agents-paths.sh` and adds its command to `fork/AGENTS.md` and `fork/README.md`. Verification runs the script on the real rule file, runs two temp failure cases, checks `bash fork/repin.sh status` and runs the spec validator.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `bash fork/check-agents-paths.sh` and expect `OK: check-agents-paths` with exit 0. Run it with a temp rules file holding a missing path token and expect a `FAIL:` line with exit 1. Run it with a temp rules file holding a fenced block with `definitely-not-a-command-xyz` and expect a `FAIL:` line with exit 1. Do the same for the three cases of REQ-007. Each case checks both the exit status 1 and that the `FAIL:` line names the missing item, because the tool file and open change checks can print `FAIL:` too. Run the script once from another folder, such as `app/backend`. Run `node fork/write-tool-rules.cjs` after the two documentation edits. Run `bash fork/repin.sh status` and `git status --porcelain -- app docs deploy`, expect the base line from repin and no status lines. In a work copy without `upstream` repin stops: say so and stop.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`../005-activate-skill-pointers/`, `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/`. Bash, `git`, `rg` and standard macOS tools are already present. No new package is needed.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the script reports a false failure on the real `fork/AGENTS.md`, or a check reads or changes a file it should not. Run `git revert <sha>` for the phase commit, then `node fork/write-tool-rules.cjs`. No app data, table, route or screen changes need undo.
<!-- /ANCHOR:rollback -->

---
