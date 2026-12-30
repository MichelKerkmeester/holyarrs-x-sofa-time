---
title: "Feature Specification: Skill skeleton and modes"
description: "Create fork/sk-git--holyarrs with its router, the choice between the fork and contribute mode, a preflight and test repositories on this machine."
trigger_phrases:
  - "skill skeleton and modes"
  - "git skill phase 2"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: skill-skeleton-and-modes

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 2 of 6 |
| **Predecessor** | 001-research-holyarrs-git-skill |
| **Successor** | 003-private-details-check |
| **Handoff Criteria** | `test-mode.sh`, `test-preflight.sh` and `test-check-ignored.sh` pass, and `check-ignored.sh` prints `OK: check-ignored`. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the HolyArrs Git skill specification.

**Scope Boundary**: The skill root, the link, the ignore rules in `fork/` and `specs/`, the two entry scripts, the ignore check and the test harness. No private check, no mode recipes.

**Dependencies**:
- `../001-research-holyarrs-git-skill/research/research.md` holds the design.
- `003/skeleton-and-discovery` creates `fork/AGENTS.md` and `fork/README.md`. This phase starts after it.
- The general `sk-git` skill owns worktrees, conventional commits, finishing and push permission. This skill repeats none of it.

**Deliverables**:
- `fork/sk-git--holyarrs/` with `SKILL.md`, `ROUTER.md`, `README.md`, `graph-metadata.json` and a changelog, linked at `.skilled/skills/local-sk-git--holyarrs`.
- `scripts/mode.sh` and `scripts/preflight.sh`.
- A test harness with stand-in remotes.
- `specs/.gitignore` and `fork/.gitignore` that follow decision 139, and `scripts/check-ignored.sh`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
No skill says how work is committed and pushed, or keeps work for HolyArrs apart from work for our fork. Code, tools and specs stand in one public repository (decision 139), so one forgotten ignore rule publishes a private file, and one rule of a personal ignore file leaves the specs out without a word.

### Purpose
One skill root that knows which mode it is in before it does anything, with tests that never reach a real remote.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls -d fork/.git fork/sk-git--holyarrs .skilled/skills/local-sk-git--holyarrs
ls: .skilled/skills/local-sk-git--holyarrs: No such file or directory
ls: fork/.git: No such file or directory
ls: fork/sk-git--holyarrs: No such file or directory
$ rg -n '^/?(specs|fork|local|ref)' .gitignore
(no match: the ignore file of HolyArrs names none of our folders)
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create the skill root. `SKILL.md` has `name: sk-git-holyarrs`, version `0.1.0.0`, the sections of a standalone skill and a `./ROUTER.md` link. It names the two modes, says that they never mix, and lists what `sk-git` owns. The name differs from the folder on purpose (decision 13).
- `graph-metadata.json` has `family: sk-util`, like `sk-git`, with trigger words for HolyArrs Git work.
- `mode.sh <repo-dir> <fork|contribute|unknown>` prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2. It reads the remotes, the branch and the goal and changes nothing.
- `preflight.sh <repo-dir> <fork|contribute>` prints `OK: preflight <mode>` or one `STOP: <reason>` line with exit 1. It reads settings only and never sets them.
- `tests/lib.sh` builds a temporary folder with a bare `HolyArrs/HolyArrs.git` that has a release tag, a bare `owner/holyarrs-x-sofa-time.git`, a work clone on `sofa-time` with a commit of ours in `fork/` and `specs/`, a throwaway SSH signing key, a made-up private word list, its own `HOME` and `GIT_CONFIG_GLOBAL`, and a stand-in `gh` that records its calls. So no machine hook, account or network is used.
- Write `specs/.gitignore` and add to `fork/.gitignore`. They ignore `specs/z_personal/`, `*.out`, `*.log`, the pictures of the Mobbin library and of other apps under `specs/context/` (the notes may go) and every `context/inspiration/` folder. No ignore file of HolyArrs is edited. Folders of one machine at the root, such as `local/`, `ref/` and `.skilled/`, are named in `.git/info/exclude`. There `!/specs/` also stands when a personal ignore file names `/specs`.
- `check-ignored.sh <repo-dir>` reads `assets/ignore-probes.tsv`. Each row is `keep` or `ignore` and a path. A `keep` path that git ignores, an `ignore` path that git does not ignore and a tracked file that matches an ignore rule of `specs/.gitignore` or `fork/.gitignore` each print one `STOP:` line with exit 1. It lists every ignored file under `fork/`, `specs/` and `design-system/` with `IGNORED:` for the owner to read, then prints `OK: check-ignored`.
- No script of the skill names an AI tool, and no comment in one holds a date, a `#` number or an em dash, because `TestCommentHygiene` of HolyArrs reads every tracked `.sh` file. Names that a script needs stand in files under `assets/`.

### Out of Scope
- The private check - phase 003.
- Recipes and fork work - phase 004. Contributions - phase 005.
- Making any repository on GitHub, adding a remote, a signing key or a push - the owner does these.
- Any file of HolyArrs.
- A change to `.skilled` other than the git-ignored link.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/sk-git--holyarrs/SKILL.md` | Create | Contract, the two modes, rules that never change, link to the router |
| `fork/sk-git--holyarrs/ROUTER.md` | Create | Intent map for the jobs and the modes |
| `fork/sk-git--holyarrs/README.md` | Create | What it is and how to run the checks |
| `fork/sk-git--holyarrs/graph-metadata.json` | Create | Identity for the skill advisor |
| `fork/sk-git--holyarrs/changelog/v0.1.0.0.md` | Create | First notes |
| `fork/sk-git--holyarrs/scripts/lib.sh` | Create | Shared functions: stop messages, remote and branch reading |
| `fork/sk-git--holyarrs/scripts/mode.sh` | Create | Pick the mode or ask |
| `fork/sk-git--holyarrs/scripts/preflight.sh` | Create | Checks before any work |
| `fork/sk-git--holyarrs/tests/lib.sh` | Create | Stand-in repositories |
| `fork/sk-git--holyarrs/tests/run-all.sh` | Create | Run every `test-*.sh` |
| `fork/sk-git--holyarrs/tests/test-mode.sh` | Create | Mode cases |
| `fork/sk-git--holyarrs/tests/test-preflight.sh` | Create | Stop cases |
| `.skilled/skills/local-sk-git--holyarrs` | Create | Git-ignored link to the skill |
| `specs/.gitignore` | Create or modify | Ignore private places under `specs/` |
| `fork/.gitignore` | Modify | Ignore private places under `fork/` |
| `fork/sk-git--holyarrs/scripts/check-ignored.sh` | Create | Check what git ignores before the first publication |
| `fork/sk-git--holyarrs/assets/ignore-probes.tsv` | Create | Paths that must be kept or ignored |
| `fork/sk-git--holyarrs/tests/test-check-ignored.sh` | Create | Ignore cases |

### Mode rules

| Case | Answer |
|---|---|
| Goal `contribute`, the repository has `upstream` pointing at `HolyArrs/HolyArrs`, branch `contrib/*` or a clean tree | `MODE: contribute` |
| Goal `fork`, branch is not `contrib/*` | `MODE: fork` |
| Goal `unknown`, branch `contrib/*` | `MODE: contribute` |
| Goal `unknown`, branch `sofa-time` | `MODE: fork` |
| Goal and branch disagree | `ASK: the goal is <goal> but the branch is <branch>` |
| Goal `contribute` and no `upstream` of HolyArrs | `ASK: this repository has no upstream of HolyArrs` |
| Anything else, or an unknown remote | `ASK: cannot tell the mode` |

### Preflight stops

| `STOP:` reason | When |
|---|---|
| `no upstream remote, only the owner adds it` | No remote `upstream` (decision 94) |
| `push to upstream is not switched off` | `git remote get-url --push upstream` is not `DISABLED` |
| `origin is not our public fork` | `origin` is set and does not end in `/holyarrs-x-sofa-time` |
| `commit signing is not set up` | `commit.gpgsign` is not true or `user.signingkey` is empty. The message names both settings |
| `commit address is not a noreply address` | `user.email` does not end in `@users.noreply.github.com` |
| `specs/ is ignored` | Goal `fork` and `git check-ignore -q specs/README.md` succeeds. The message names the line `!/specs/` for `.git/info/exclude` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | The skill root and its link exist, and the contract names both modes and the router. | `test -f fork/sk-git--holyarrs/SKILL.md && test -L .skilled/skills/local-sk-git--holyarrs && rg -q '^name: sk-git-holyarrs$' fork/sk-git--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-git--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-002 | `mode.sh` answers every row of the mode rules and never changes the repository. | `bash fork/sk-git--holyarrs/tests/test-mode.sh` exits 0 and prints `PASS`. It compares `git for-each-ref` and the config before and after. |
| REQ-003 | `preflight.sh` stops for each reason of the table and passes on a complete stand-in clone. | `bash fork/sk-git--holyarrs/tests/test-preflight.sh` exits 0 with one case per row and one passing case. |
| REQ-004 | The tests use local bare repositories only and ignore the settings of the machine. | `rg -n 'https?://|git@' fork/sk-git--holyarrs/tests` prints nothing, and `rg -n 'GIT_CONFIG_GLOBAL' fork/sk-git--holyarrs/tests/lib.sh` prints a line. |
| REQ-005 | Git keeps our tools and specs and ignores the private places, and `check-ignored.sh` says so. | `bash fork/sk-git--holyarrs/tests/test-check-ignored.sh` prints `PASS` with a case for each `STOP:`, and `bash fork/sk-git--holyarrs/scripts/check-ignored.sh .` prints `OK: check-ignored`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-006 | The phase stops when `fork/.git` exists, because `fork/` is no repository of its own (decision 139). | `test ! -e fork/.git` exits 0 before the first file is written. |
| REQ-007 | The skill repeats no rule of `sk-git` and points to it. | `rg -n 'sk-git/SKILL.md' fork/sk-git--holyarrs/SKILL.md` prints one line. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0.
- **SC-002**: `git status --porcelain -- app docs deploy` prints nothing.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | `003/skeleton-and-discovery` | `fork/AGENTS.md` does not exist | Wait for it. |
| Risk | `fork/` is a repository of its own on this machine | The one repository cannot track `fork/` | Stop and ask the owner (shared decision 139). |
| Risk | A missing ignore rule, or a private file committed before the rules stood | It could be published | Nothing is pushed here. `check-ignored.sh` reads the tracked files, and phase 003 checks every push. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block this phase.
<!-- /ANCHOR:questions -->

---

