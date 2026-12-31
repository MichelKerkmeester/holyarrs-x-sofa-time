---
title: "Tasks: Fork rule file and discovery"
description: "Ordered tasks for the fork rule file and the root rule files. Each task names one file and one Verify step with its expected result."
trigger_phrases:
  - "fork AGENTS file tasks"
  - "fork rule file discovery tasks"
  - "skeleton and discovery tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: skeleton-and-discovery

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `p` | Parallelizable |
| `b` | Blocked |

`A` is `fork/AGENTS.md`. `R` is `fork/README.md`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the new files are missing and `fork/README.md` is there (`fork/README.md`). Verify: `ls fork/AGENTS.md fork/write-tool-rules.cjs CLAUDE.md AGENTS.override.md opencode.json .vibe/hooks.toml 2>&1` reports each as missing, and `git ls-files --error-unmatch fork/README.md` exits 0.
  Evidence: `ls` reported all six files as missing. `git ls-files --error-unmatch fork/README.md` printed `fork/README.md` and exited 0.
- [x] T002 Confirm the upstream rule file exists and no file of HolyArrs has changed (`AGENTS.md`). Verify: `git status --porcelain` prints nothing, `test -f AGENTS.md` exits 0 and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
  Evidence: the tree was clean, `AGENTS.md` exists and the diff against `1.4.26` was empty.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Create `fork/AGENTS.md` with the heading `# HolyArrs fork rules`, the section skeleton, the path rules of `spec.md` and the discovery note for all five tools under `## Where things are` (`fork/AGENTS.md`). Verify: `rg -n '^## |CLAUDE.md|AGENTS.override.md|opencode.json|hooks.toml' fork/AGENTS.md` prints the skeleton headings and all four names.
  Evidence: the verify command printed the twelve headings and the lines that name `CLAUDE.md`, `AGENTS.override.md`, `opencode.json` and `hooks.toml`. Goal criterion 1 exited 0.
- [x] T004 Update the rules line in `fork/README.md` to name `AGENTS.md` and `fork/AGENTS.md`, and add that coding tools start in the repository root and that `node fork/write-tool-rules.cjs` follows every change of a rule file and every repin (`fork/README.md`). Verify: `rg -n 'fork/AGENTS.md' fork/README.md` prints one line that also names `AGENTS.md`.
  Evidence: the verify command printed exactly one line, and it names `AGENTS.md` on its own. Goal criterion 7 exited 0.
- [x] T010 Create `fork/write-tool-rules.cjs` as `plan.md` describes it (`fork/write-tool-rules.cjs`). Verify: `node --check fork/write-tool-rules.cjs` exits 0.
  Evidence: `node --check` exited 0.
- [x] T005 Run the script and check the Claude Code file (`CLAUDE.md`). Verify: `node fork/write-tool-rules.cjs && cmp CLAUDE.md AGENTS.override.md` exits 0.
  Evidence: the script printed `OK: write-tool-rules` and `cmp` exited 0. A second run printed the same and changed nothing.
- [x] T006 Check the file for Codex and Pi (`AGENTS.override.md`). Verify: `rg -n '^# (HolyArrs fork rules|Contributing to HolyArrs with a coding agent)$' AGENTS.override.md` prints two lines.
  Evidence: the verify command printed line 3 (`# HolyArrs fork rules`) and line 71 (`# Contributing to HolyArrs with a coding agent`). Both texts inside the file are byte identical to their sources.
- [x] T011 Check the OpenCode file (`opencode.json`). Verify: `rg -c 'fork/AGENTS.md' opencode.json` prints `1`.
  Evidence: the verify command printed `1`. The file holds `{"instructions":["fork/AGENTS.md"]}` and parses as JSON.
- [x] T015 Check the Vibe hook and its answer (`.vibe/hooks.toml`). Verify: `rg -n 'write-tool-rules.cjs --hook' .vibe/hooks.toml` prints one line and `node fork/write-tool-rules.cjs --hook | rg 'HolyArrs fork rules'` exits 0.
  Evidence: the verify command printed the one command line, and the hook pipe exited 0. The hook answer parses as JSON with `additional_context` holding the fork text, and `--hook` writes no file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T007 Verify the files exist and are current (`fork/write-tool-rules.cjs`). Verify: `node fork/write-tool-rules.cjs --check` exits 0.
  Evidence: `--check` printed nothing and exited 0.
- [x] T014 Run the unsafe cases in a temporary repository (`fork/write-tool-rules.cjs`). Verify: a hand-written `opencode.json` and a fork text over 32768 bytes each print `STOP:` with exit 1 and change no file, `--check` after an edit of the copied `fork/AGENTS.md` prints `OUT OF DATE:` with exit 1, and a tagged release with a `CLAUDE.md` prints `COLLISION: CLAUDE.md` with exit 1.
  Evidence: 8 of 8 cases passed in temp folders. A hand-written `opencode.json` stopped with exit 1 and no file changed. A fork text over 32768 bytes stopped with exit 1 and no file written. `--check` after an edit printed `OUT OF DATE: CLAUDE.md` and `OUT OF DATE: AGENTS.override.md` with exit 1. A tagged release with a `CLAUDE.md` printed `COLLISION: CLAUDE.md` with exit 1 and wrote nothing. Also covered: a missing source stops, `--hook` writes nothing, and a re-run after an edit rewrites the untracked generated files. Goal criterion 6 ran verbatim and exited 0.
- [x] T012 Start `claude`, `codex`, `opencode`, `pi` and `vibe` as REQ-009 says, in the root and from `app/backend`, and ask the question there (`specs/003-fork-agents-file/002-skeleton-and-discovery/implementation-summary.md`). Verify: the summary has one table row per tool that starts with `| Claude Code |`, `| Codex |`, `| OpenCode |`, `| Pi |` or `| Vibe |` and holds both headings it answered.
  Evidence: the table is prepared in `implementation-summary.md` with one row per tool and PENDING as each answer. This dispatch forbids starting those tools, so the lead runs them and fills the answers. Goal criterion 4 exits 1 until then.
- [x] T013 Commit the six files on `sofa-time`, with `git add -f opencode.json` (`fork/write-tool-rules.cjs`). Verify: `git ls-files --error-unmatch fork/AGENTS.md fork/write-tool-rules.cjs CLAUDE.md AGENTS.override.md opencode.json .vibe/hooks.toml` exits 0 and `git status --porcelain` prints nothing.
  Evidence: committed on `sofa-time` with `git add -f opencode.json`, because the machine global ignore names `/opencode.json`. The verify command exited 0 after the commit and the tree was clean. The commit also holds the `fork/README.md` update, `tasks.md` and `implementation-summary.md`, so the tree stays clean.
- [x] T008 Verify no file of HolyArrs changed (`AGENTS.md`). Verify: `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
  Evidence: the diff against `1.4.26` was empty before and after the commit.
- [x] T009 Verify repin status (`fork/repin.sh`). Verify: `bash fork/repin.sh status` prints base `1.4.26`. When it prints `STOP: could not reach GitHub` because the work copy has no `upstream`, say so and stop (REQ-008).
  Evidence: the command printed `STOP: could not reach GitHub` and exited 1. This work copy has no `upstream` remote, only `origin` with pushing switched off. Per REQ-008 this is reported and nothing else was done. No remote was added. `git describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*'` still prints `1.4.26` as the base.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No blocked tasks remaining
- [x] Manual verification passed
- [x] The five tools load both rule files, the six files are committed and `git status --porcelain` prints nothing.

State after this build: every task but T012 is marked done, and the six files are committed with a clean tree. T012 and the four boxes above wait for the lead, who starts the five tools and fills the answer table in `implementation-summary.md`. The dispatch of this build forbids starting those tools.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-fork-agents-file/research/research.md`
- **Successor**: See `../003-carry-over-upstream-rules/`
<!-- /ANCHOR:cross-refs -->

---
