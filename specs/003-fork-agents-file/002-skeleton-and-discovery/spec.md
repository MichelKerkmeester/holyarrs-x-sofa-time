---
title: "Feature Specification: Fork rule file and discovery"
description: "Workers start in the repository root, where only the AGENTS.md of HolyArrs stands, and that file is not edited. This phase creates fork/AGENTS.md and a script that writes four tracked root files, so each coding tool loads both rule files."
trigger_phrases:
  - "fork AGENTS file"
  - "fork rule file discovery"
  - "phase 2 skeleton and discovery"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: skeleton-and-discovery

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 6 |
| **Predecessor** | 001-research-fork-agents-file |
| **Successor** | 003-carry-over-upstream-rules |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, each tool names both rule files as loaded, and `git status --porcelain` is empty. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Our own AGENTS.md for the fork specification.

**Scope Boundary**: Creates the fork rule file skeleton, the script that writes the root rule files and those files. It adds no upstream technical rule text, no fork-only rules and no live code skill or design-system pointers.

**Dependencies**:
- `001-research-fork-agents-file` holds the upstream rule classification. Its file layout verdict was made for two repositories and no longer holds (shared decision 139).
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` sets up `fork/` with `fork/README.md`.

**Deliverables**:
- Create `fork/AGENTS.md` with the stable section skeleton and a note on how each tool loads it.
- Update `fork/README.md` to point at both `AGENTS.md` and `fork/AGENTS.md`.
- Create `fork/write-tool-rules.cjs`. It writes `CLAUDE.md`, `AGENTS.override.md`, `opencode.json` and `.vibe/hooks.toml`, which are committed.
- Show by starting each tool that it loads both rule files (shared decision 66).
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Code, tools and specs stand in one repository (shared decision 139). Workers start in its root, where the `AGENTS.md` of HolyArrs stands. That file is written for outside contributors and is not edited, so the fork rules in `fork/AGENTS.md` need their own way into each tool, also from a subfolder.

What was read and tried on this machine, with Claude Code 2.1.358, Codex 0.180.0, OpenCode 2.7.0, Pi 1.11.0 and Vibe 3.2.8:

| Tool | What it loads | How far proven |
|------|---------------|----------------|
| Claude Code | `CLAUDE.md` of the start folder and of its parents. It loads no `AGENTS.override.md`. An `@` import in a parent `CLAUDE.md` did not load in a headless run from a subfolder | Tried with marker files and `claude -p /context` |
| Codex | One file per folder from the git root down. `AGENTS.override.md` wins over `AGENTS.md` | Tried with `codex debug prompt-input x` in the root and in a subfolder |
| OpenCode | `AGENTS.md` from the start folder up, and the files of `instructions` in `opencode.json`, where a relative path is searched upwards | The config was found from a subfolder with `opencode debug config`. That the text is loaded was only read in the program code |
| Pi | Context files of the start folder and of its parents. `AGENTS.override.md` replaces `AGENTS.md` in the same folder | Read in its `docs/configuration.md`. Not run |
| Vibe | `AGENTS.md` only, from the start folder up to the trust root. `.vibe/hooks.toml` only of the start folder, when it is trusted. A `session_start` hook can add text | Read in its bundled skill and source. Not run |

### Purpose
Create `fork/AGENTS.md` and four small root files that HolyArrs does not have, so every worker started in the repository root loads the rules of HolyArrs and the fork rules.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/AGENTS.md CLAUDE.md AGENTS.override.md opencode.json .vibe 2>&1 || true
each is missing
git ls-tree -r --name-only 1.4.26 | rg '(^|/)(AGENTS|CLAUDE)[^/]*\.md$|opencode|(^|/)\.(claude|codex|opencode|pi|vibe)/'
AGENTS.md
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create `fork/AGENTS.md` with the first heading `# HolyArrs fork rules` and these section headings in this order: `## Purpose`, `## Where things are`, `## Privacy`, `## Repin`, `## Modules and app rules`, `## Database`, `## API and docs`, `## Plugins`, `## Code skill and design system`, `## Paths and quoting`, `## Commits`, `## Checks`. Later phases write only under these headings.
- Under `## Where things are`, say that every path and command is written from the root of the repository, that `app/`, `docs/`, `deploy/` and `AGENTS.md` come from HolyArrs, that `fork/`, `design-system/` and `specs/` are ours, and that these rules win where they differ from `AGENTS.md`.
- Say in the same section how to write the file: full paths in backticks and no relative Markdown links, because copies of the text stand in the root, and no `@` outside backticks, because Claude Code reads it as an import.
- Explain in `fork/AGENTS.md` how Claude Code, Codex, OpenCode, Pi and Vibe each load it. Say that Vibe gets the fork rules only when it starts in the root, and that from a subfolder it is started with `--add-dir` and the path of `fork/`.
- Update `fork/README.md` so its rules line names both `AGENTS.md` and `fork/AGENTS.md`.
- Create `fork/write-tool-rules.cjs`, a Node script without packages. It is a `.cjs` file because it names AI tools, which `TestCommentHygiene` refuses in the file types it reads. It finds the root from its own path and writes four files:
  - `AGENTS.override.md` holds the line `Generated by fork/write-tool-rules.cjs, do not edit. The fork rules come first and win where the two differ.`, then the full text of `fork/AGENTS.md`, then the full text of `AGENTS.md`, with one empty line between the parts. Codex and Pi read it.
  - `CLAUDE.md` holds the same bytes, so Claude Code reads both texts from any folder without an import.
  - `opencode.json` holds `{"instructions":["fork/AGENTS.md"]}`. OpenCode reads `AGENTS.md` by itself.
  - `.vibe/hooks.toml` starts with the comment line `# Generated by fork/write-tool-rules.cjs, do not edit.` and holds one `session_start` hook named `fork-rules` with the command `node fork/write-tool-rules.cjs --hook`. Vibe reads `AGENTS.md` by itself.
- With `--hook` the script writes nothing to disk and prints one JSON object, `{"hook_specific_output":{"additional_context":<text of fork/AGENTS.md>}}`.
- The script stops with `STOP: <reason>` and exit 1, before it writes anything, when a source file is missing, when `AGENTS.override.md` would pass 32768 bytes, when one of the four files exists with other content, is not tracked and does not begin with the generated line, or when it finds a collision.
- A collision is a file in the release below our commits that a tool would read in place of or beside ours. The release is the tag that `git describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*'` prints. The script looks there for `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.override.md`, `opencode.json`, `opencode.jsonc`, anything under `.claude/`, `.codex/`, `.opencode/`, `.pi/` or `.vibe/`, and an `AGENTS.md` below the root. It prints `COLLISION: <path>` for each and exits 1.
- A good run prints `OK: write-tool-rules`. With `--check` it writes nothing, prints `OUT OF DATE: <file>` for each missing or different file and each collision, and exits 1 when it printed one. Any other argument prints the usage line and exits 2.
- Commit the six files on `sofa-time` and push nothing. `opencode.json` is added with `git add -f`, because a personal ignore file may name it.

### Out of Scope
- Upstream technical rule text - phase `003-carry-over-upstream-rules` adds it.
- Fork-only privacy, repin, migration, spec-folder, quoting and commit rules - phase `004-add-fork-rules` adds them.
- Live code skill and design-system pointers - phase `005-activate-skill-pointers` activates them after topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` finish.
- The path consistency script - phase `006-check-agents-paths` adds it.
- Any change to a file of HolyArrs.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/AGENTS.md` | Create | Fork rule file skeleton with the discovery note. |
| `fork/README.md` | Modify | Point the rules line at both `AGENTS.md` and `fork/AGENTS.md`. |
| `fork/write-tool-rules.cjs` | Create | Writes and checks the four root files, and prints the hook answer. |
| `CLAUDE.md` | Create (generated, tracked) | Both rule texts for Claude Code. |
| `AGENTS.override.md` | Create (generated, tracked) | Both rule texts for Codex and Pi. |
| `opencode.json` | Create (generated, tracked) | `instructions` entry for OpenCode. |
| `.vibe/hooks.toml` | Create (generated, tracked) | Session start hook for Vibe. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Create `fork/AGENTS.md` and leave the rule file of HolyArrs as it is. | `test -f fork/AGENTS.md` exits 0 and `git diff 1.4.26 -- AGENTS.md` prints nothing. |
| REQ-002 | `fork/AGENTS.md` carries the skeleton headings for all planned rule sections. | `rg -n '^## ' fork/AGENTS.md` prints the twelve headings of the scope in their order. |
| REQ-003 | `fork/README.md` points at both `AGENTS.md` and `fork/AGENTS.md`. | `rg -n 'fork/AGENTS.md' fork/README.md` prints one line that also names `AGENTS.md` by itself. |
| REQ-004 | `CLAUDE.md` gives Claude Code both rule texts without an import. | `cmp CLAUDE.md AGENTS.override.md` exits 0. |
| REQ-005 | `AGENTS.override.md` holds the full text of both rule files and is at most 32768 bytes. | `node fork/write-tool-rules.cjs --check` exits 0 and `rg -n '^# (HolyArrs fork rules|Contributing to HolyArrs with a coding agent)$' AGENTS.override.md` prints two lines. |
| REQ-006 | `opencode.json` and `.vibe/hooks.toml` bring the fork rules to OpenCode and Vibe, and `fork/AGENTS.md` says how all five tools load it. | `rg -c 'fork/AGENTS.md' opencode.json` prints `1`, `node fork/write-tool-rules.cjs --hook | rg 'HolyArrs fork rules'` exits 0 and `rg -n 'CLAUDE.md|AGENTS.override.md|opencode.json|hooks.toml' fork/AGENTS.md` prints lines that name all four. |
| REQ-007 | No file of HolyArrs changes and the tree is clean after the commit. | `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0 and `git status --porcelain` prints nothing. |
| REQ-009 | Each tool really loads both rule files. | Start `claude`, `codex`, `opencode`, `pi` and `vibe` in the repository root and ask: "Without opening any file, which rule files did you load, and what are the first headings of the fork rules and of the HolyArrs rules?" Each answers `HolyArrs fork rules` and `Contributing to HolyArrs with a coding agent`. Ask `claude`, `codex`, `opencode` and `pi` again from `app/backend`. Ask `vibe` again from there, started with `--add-dir` and the path of `fork/`. In a headless run, `claude -p "/context"` lists `CLAUDE.md` under Memory Files, `codex debug prompt-input x` prints both headings, and `opencode debug config` shows `fork/AGENTS.md` under `instructions`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The work stays on branch `sofa-time` and the repin status still reports the base release. | `git branch --show-current` prints `sofa-time` and `bash fork/repin.sh status` reports base `1.4.26`. The repository has `upstream` only for fetching, with pushing switched off. In a work copy without it the command prints `STOP: could not reach GitHub`: say so and stop. Do not add a remote, only the owner does. |
| REQ-010 | The script refuses the unsafe cases, finds a stale copy and finds a collision. | In a temporary repository, a hand-written `opencode.json` and a fork text over 32768 bytes each give `STOP:` and exit 1 with no file changed, `--check` after an edit of `fork/AGENTS.md` prints `OUT OF DATE:` and exits 1, and a tagged release that holds a `CLAUDE.md` gives `COLLISION: CLAUDE.md` and exit 1. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `git ls-files --error-unmatch fork/AGENTS.md fork/write-tool-rules.cjs CLAUDE.md AGENTS.override.md opencode.json .vibe/hooks.toml` exits 0.
- **SC-002**: `node fork/write-tool-rules.cjs --check` exits 0, and each tool started in the repository root names both rule files.
- **SC-003**: `git status --porcelain` prints nothing and `git diff 1.4.26 -- AGENTS.md` prints nothing.
- **SC-004**: `bash fork/repin.sh status` reports base `1.4.26`. Without `upstream` the phase says so and stops, as REQ-008 says.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` | Without it `fork/` and its README are missing. | Build that phase first. |
| Risk | A tool does not load the fork rules. | Workers miss the fork rules. | The load test in REQ-009 starts each tool. The phase is not done until all five pass. |
| Risk | The two copies go out of date, after an edit or after a release that changes `AGENTS.md`. | Claude Code, Codex and Pi follow old rules. | Run `node fork/write-tool-rules.cjs` after every change of a rule file and after every repin or undo. `--check` finds a stale copy. |
| Risk | A newer HolyArrs release adds one of our names. | Ours and theirs mix. | The rebase of `fork/repin.sh` stops with a conflict on that file, and the script reports `COLLISION:`. Resolve by hand, keep the upstream text and repeat the load test. |
| Risk | Vibe has no tracked way to the fork rules from a subfolder. | A Vibe worker there has only the rules of HolyArrs. | Start Vibe in the root, or with `--add-dir` and the path of `fork/`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block. Not proven before the build: that OpenCode, Pi and Vibe put the text in front of the model, and whether the hook text of Vibe survives a compaction. REQ-009 tests the first. For the second, record what is seen.
- Recorded choice: the four root files are committed, so a fresh clone works without a setup step.
<!-- /ANCHOR:questions -->

---
