---
title: "Implementation Summary"
description: "Skill skeleton and modes: built and committed. The mode and preflight scripts answer every row of their tables on stand-in repositories, and all seven goal criteria exit 0."
trigger_phrases:
  - "skill skeleton and modes implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "004-holyarrs-git-skill/002-skill-skeleton-and-modes"
    last_updated_at: "2026-12-30T05:40:32Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-002-skill-skeleton-and-modes"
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
| **Spec Folder** | 002-skill-skeleton-and-modes |
| **Completed** | Built and committed on `sofa-time`. All seven goal criteria exit 0 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

The skill `sk-git--holyarrs` exists with its contract, router, readme, graph metadata and first changelog entry, linked at `.skilled/skills/local-sk-git--holyarrs`. The `name` in `SKILL.md` is `sk-git-holyarrs` and differs from the folder on purpose, as decision 13 does for the code skill.

`scripts/mode.sh <repo-dir> <goal>` prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2. It reads the remotes, the branch and the goal and changes nothing. `scripts/preflight.sh <repo-dir> <mode>` prints `OK: preflight <mode>` with exit 0, or one `STOP: <reason>` line with exit 1. It reads settings only and never sets them. `scripts/check-ignored.sh <repo-dir>` reads `assets/ignore-probes.tsv`, stops on a keep path that git ignores, an ignore path that git does not ignore, or a tracked file that matches a positive pattern of `specs/.gitignore` or `fork/.gitignore`, then lists ignored files under `fork/`, `specs/` and `design-system/` with `IGNORED:` and prints `OK: check-ignored`.

`tests/lib.sh` builds stand-in repositories in a temporary folder: a bare `HolyArrs/HolyArrs.git` with the tag `1.4.26`, a bare `owner/skilled_app_holyarrs-x-sofatime.git`, a work clone on `sofa-time` with a commit of ours in `fork/` and `specs/`, a throwaway SSH signing key, a made-up private word list, its own `HOME` and `GIT_CONFIG_GLOBAL`, and a stand-in `gh` that records its calls. No test reaches a network and no test names a real remote.

The ignore rules stand in `specs/.gitignore` and `fork/.gitignore`, which gained `*.out` and `*.log`. The folders of one machine stand in `.git/info/exclude`, which gained `/local` and `/ref`. No ignore file of HolyArrs was edited.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `sk-git--holyarrs/SKILL.md` | Created | Contract, the two modes, the rules, the router link |
| `sk-git--holyarrs/ROUTER.md` | Created | Intent map for the jobs and the modes |
| `sk-git--holyarrs/README.md` | Created | What the skill is and how to run the checks |
| `sk-git--holyarrs/graph-metadata.json` | Created | Identity with `family: sk-util` and trigger words |
| `sk-git--holyarrs/changelog/v0.1.0.0.md` | Created | First release notes |
| `sk-git--holyarrs/scripts/lib.sh` | Created | Shared functions and the names the scripts need |
| `sk-git--holyarrs/scripts/mode.sh` | Created | Picks the mode or asks |
| `sk-git--holyarrs/scripts/preflight.sh` | Created | The stops before any work |
| `sk-git--holyarrs/scripts/check-ignored.sh` | Created | The probe, tracked file and listing checks |
| `sk-git--holyarrs/assets/ignore-probes.tsv` | Created | Paths that must be kept or ignored |
| `sk-git--holyarrs/tests/lib.sh` | Created | Stand-in repositories with their own settings |
| `sk-git--holyarrs/tests/run-all.sh` | Created | Runs every `test-*.sh` |
| `sk-git--holyarrs/tests/test-mode.sh` | Created | Ten mode cases |
| `sk-git--holyarrs/tests/test-preflight.sh` | Created | Ten preflight cases |
| `sk-git--holyarrs/tests/test-check-ignored.sh` | Created | Five ignore cases |
| `.skilled/skills/local-sk-git--holyarrs` | Created | Git-ignored symlink to the skill, not committed |
| `specs/.gitignore` | Modified | Added `*.out` and `*.log` |
| `fork/.gitignore` | Modified | Added `*.out` and `*.log` |
| `.git/info/exclude` | Modified | Added `/local` and `/ref`, machine-local and not tracked |
| `tasks.md` | Modified | Task marks and evidence |
| `implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`, and each Verify command ran after its task. Every refusal was tested for real on stand-in repositories in the system temp folder, never against a real remote and never in this clone. Each test case builds its own world with its own `HOME` and `GIT_CONFIG_GLOBAL`, and the temporary folders are removed on exit. The scripts were also run once against this clone to confirm they only read: `mode.sh` answered `ASK: cannot tell the mode` because the `origin` here is a local path, `preflight.sh` answered `STOP: no upstream remote, only the owner adds it`, and the repository was unchanged afterwards. Nothing was pushed, fetched or rebased, and the work stayed on `sofa-time`.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| `.git/info/exclude` gained `/local` and `/ref`, although the Files to Change table does not name it | Goal decision D4 and the scope text of `spec.md` name `.git/info/exclude` as the place for folders of one machine, and the Verify command of T003 cannot pass without `/local`. The root `.gitignore` of HolyArrs may not be edited. The file is not tracked, so no HolyArrs file changes |
| An unknown remote overrides the goal rows of the mode table | The row "anything else, or an unknown remote" must fire somewhere, and every other combination is already covered by the other rows. A remote that is neither HolyArrs nor our fork means the repository cannot be placed, so the script asks. This reading is an interpretation and the owner can amend it |
| A detached HEAD answers `ASK: cannot tell the mode` | The mode table speaks of branches only. A detached head matches no row, so the "anything else" row applies |
| Goal `contribute` with an `upstream` that points somewhere else answers `ASK: this repository has no upstream of HolyArrs` | Row 6 reads on an upstream of HolyArrs, not on the remote name. The more specific message wins over the unknown remote row |
| The stand-in work clone carries no `specs/README.md` | Plain `git check-ignore` skips tracked files, so the preflight stop for an ignored `specs/` can only fire on a path that git does not track. The clone keeps our commit in `fork/` and `specs/` without that one file, which lets the stop fire for real |
| The tracked file check uses `--no-index` and skips negation patterns | Plain `git check-ignore` never reports tracked files, and `-v` prints negation patterns too. Only a positive pattern of `specs/.gitignore` or `fork/.gitignore` that wins is a stop |
| Test files print `PASS` only on their last line | The goal criteria pipe the tests to `rg -q PASS` under `pipefail`. An earlier `PASS` line would let `rg` close the pipe while the test still writes, and the pipe would fail with SIGPIPE. Case lines say `ok`, failures say `FAIL` |
| The build commits of `tests/lib.sh` run with `-c commit.gpgsign=false` | A case profile that sets `commit.gpgsign` must not break the world build. The first run showed a broken world in the no-key case, because the seed commit failed to sign. `build_world` now also asserts that the work clone holds the `sofa-time` branch and our commit, so a broken world fails the test instead of passing on an empty clone |
| The names the scripts need stand as constants in `scripts/lib.sh`, not in a separate asset file | The spec sentence "names that a script needs stand in files under `assets/`" sits in the bullet about `TestCommentHygiene`, so it was read as: no name that the hygiene test bans may stand in a `.sh` file. No script needs such a name. The Files to Change table lists only `assets/ignore-probes.tsv`. This reading is an interpretation and the owner can amend it |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| Verify commands of T001 to T014 | All pass. Evidence stands in `tasks.md` |
| Goal criterion 1, mode test under `pipefail` | Exit 0 |
| Goal criterion 2, preflight test under `pipefail` | Exit 0 |
| Goal criterion 3, skill, link, name, router link, `sk-git` pointer | Exit 0 |
| Goal criterion 4, no `fork/.git`, ignore test, `check-ignored.sh .` | Exit 0, prints `OK: check-ignored` |
| Goal criterion 5, `tests/lib.sh`, `GIT_CONFIG_GLOBAL`, no real remote | Exit 0 |
| Goal criterion 6, `run-all.sh` | Exit 0, `PASS` for all three test files |
| Goal criterion 7, no HolyArrs change | Exit 0, before and after the commit |
| Mode cases | 10 of 10 pass, each with refs and config compared before and after |
| Preflight cases | 10 of 10 pass, every stop produced by a real stand-in repository |
| Ignore cases | 5 of 5 pass, including the `IGNORED:` listing |
| Comment hygiene rules on the new `.sh` files | Checked with `rg` for the patterns of `TestCommentHygiene`: no roadmap number, no date, no em dash, no person name, no AI tool name on any line. The Go test itself was not run |
| Bash version | All runs on bash 3.2.57, the bash of this machine. Bash 5 is not installed here, so it was not run |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Bash 5 was not run.** Only bash 3.2.57 exists on this machine. The scripts avoid bash 4 features, but that is a reason, not a proof.
2. **The Go hygiene test was not run.** Its rules were checked with `rg` equivalents over the new `.sh` files. The lead can run `go test -tags structure ./app/backend/tools/structurecheck` after the commit.
3. **The unknown remote row is an interpretation.** The mode table does not say which rows it overrides. The choice stands in Key Decisions and the owner can amend it.
4. **The preflight stop for an ignored `specs/` cannot fire where `specs/README.md` is tracked.** Plain `git check-ignore` skips tracked files, and this clone tracks that file. The spec defines the check exactly this way, so the script follows it, but the owner should know the stop only fires in clones where the file is untracked.
5. **`.git/info/exclude` is machine-local.** A fresh clone of the fork needs the same `/local`, `/ref` and `!/specs/` lines on the machine that works on it. They are not committed, by design.
6. **The spec folder holds a `scratch/` folder that this phase did not touch.** It was already there and stays as it is.
<!-- /ANCHOR:limitations -->

---

