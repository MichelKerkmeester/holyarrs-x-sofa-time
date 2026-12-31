---
title: "Implementation Plan: Fork rule file and discovery"
description: "Create the fork rule file and a script that writes four tracked root files. Prove by starting each tool that it loads both rule files, with no file of HolyArrs changed."
trigger_phrases:
  - "fork AGENTS file plan"
  - "fork rule file discovery plan"
  - "skeleton and discovery plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: skeleton-and-discovery

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown, JSON, TOML and a Node script |
| **Framework** | None |
| **Storage** | None |
| **Testing** | `rg`, `git`, `node`, `bash fork/repin.sh status` and a load test in each tool |

### Overview
Create `fork/AGENTS.md` as the fork rule file skeleton and update `fork/README.md`. Add `fork/write-tool-rules.cjs`, which writes `CLAUDE.md`, `AGENTS.override.md`, `opencode.json` and `.vibe/hooks.toml`. Commit them with the script. Start each tool in the repository root and in a subfolder and ask which rules it loaded.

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
- [ ] `node fork/write-tool-rules.cjs --check` exits 0
- [ ] `git status --porcelain` prints nothing
- [ ] Claude Code, Codex, OpenCode, Pi and Vibe each name both rule files as loaded
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One hand-written rule file with generated, tracked root files

### Key Components
- **`fork/AGENTS.md`**: The only hand-written fork rule file. HolyArrs has no `fork/` folder, so a move to a newer release cannot collide with it.
- **`fork/README.md`**: Fork entry point. Its rules line names both `AGENTS.md` and `fork/AGENTS.md`.
- **`fork/write-tool-rules.cjs`**: Node with the built-in modules only. It finds the root from `__dirname`, so it runs from anywhere. It builds all four texts in memory, runs every stop check of `spec.md`, then writes each to a temporary file and renames it into place, so a failed run leaves the old files. `git ls-files` shows a tracked name. `git ls-tree -r --name-only <release>` gives the files to check for a collision.
- **`CLAUDE.md` and `AGENTS.override.md`**: the same bytes, the fork text and then the upstream text in full. No import is used, because one did not load from a subfolder in a headless run, and no symbolic link, so the files also work where links do not.
- **`opencode.json`**: `{"instructions":["fork/AGENTS.md"]}`. OpenCode searches a relative path upwards, and reads `AGENTS.md` by itself.
- **`.vibe/hooks.toml`**: one `session_start` hook that runs `node fork/write-tool-rules.cjs --hook`.

### Data Flow
A worker starts in the repository root. Claude Code loads `CLAUDE.md`. Codex and Pi load `AGENTS.override.md` in place of `AGENTS.md`. OpenCode loads `AGENTS.md` and the path in `opencode.json`. Vibe loads `AGENTS.md` and, in a trusted folder, the answer of the hook. No runtime data moves.

| Contract item | Value |
|---|---|
| Tables, columns and types | None. No table or column changes. |
| Route methods, request fields and answer fields | None. No route is added. |
| Permission, scope, part owner and Kid rule | None. No route exists, so no permission, scope, part owner or Kid rule changes. |
| Components and message files | None. No screen component and no file under `app/frontend/src/lib/core/i18n/messages/en/` changes. |
| Upstream files edited | None. The four files in the root are new names that release 1.4.26 does not have. |
| Conflict on a move to a newer release | None while HolyArrs has none of our names. If it adds one, the rebase stops and `--check` prints `COLLISION:`. Run the script after every repin, so the copy of the upstream rules stays current. |
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the missing files and that no file of HolyArrs has changed. Implementation creates `fork/AGENTS.md`, updates `fork/README.md`, adds the script and runs it. Verification runs the copy, unsafe case, clean-tree and load tests and commits.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `node fork/write-tool-rules.cjs --check` and expect exit 0. Run `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` and expect exit 0. Run the three checks of REQ-009 that need no model: `claude -p "/context"`, `codex debug prompt-input x` and `opencode debug config`, in the root and in `app/backend`. Then start all five tools and ask the question of REQ-009. A search with `rg` is no proof of loading. Run `bash fork/repin.sh status` as REQ-008 says: without `upstream` say so and stop. For REQ-010, make a folder with `mktemp -d`, start a git repository in it, put `fork/write-tool-rules.cjs`, a short `fork/AGENTS.md` and a short `AGENTS.md` there, tag it `1.0.0` and run the unsafe cases there. Never make them in the real clone.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`git`, `node`, `rg` and `bash`. Existing `fork/repin.sh`. Claude Code, Codex, OpenCode, Pi and Vibe for the load test. `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for `fork/`. No Go or npm package is needed.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a tool does not load the rules and no change of the script repairs it, or the phase commit fails its checks. Run `git revert <sha>` for the phase commit, which also removes the four root files. No file of HolyArrs is edited.
<!-- /ANCHOR:rollback -->

---
