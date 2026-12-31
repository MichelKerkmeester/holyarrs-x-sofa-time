---
title: "Implementation Summary"
description: "Contribute mode: built and verified. Their rules are read fresh, one fix travels on a clean branch, and every text is checked and sealed."
trigger_phrases:
  - "contribute mode implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "004-holyarrs-git-skill/005-contribute-mode"
    last_updated_at: "2026-12-30T15:46:01Z"
    last_updated_by: "vibe"
    recent_action: "Built contribute mode and ran every check"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-005-contribute-mode"
      parent_session_id: null
    completion_pct: 100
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
| **Spec Folder** | 005-contribute-mode |
| **Completed** | 2026-12-30 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

Contribute mode carries one fix to HolyArrs under their rules. Their pinned rule files are read fresh from `upstream/main` each time. The fix travels on a branch `contrib/<issue>-<slug>` from `upstream/main` in a work folder outside the repository. Every text is checked and sealed. No script posts, pushes or signs anything.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `sk-git--holyarrs/references/mode-contribute.md` | Create | The rules of contribute mode |
| `sk-git--holyarrs/references/recipes/take-over-a-fix.md` | Create | Fix to a clean branch |
| `sk-git--holyarrs/references/recipes/prepare-issue.md` | Create | Issue text |
| `sk-git--holyarrs/references/recipes/prepare-pull-request.md` | Create | Pull request text |
| `sk-git--holyarrs/references/recipes/answer-review.md` | Create | Review reply |
| `sk-git--holyarrs/scripts/check-upstream-rules.sh` | Create | Rules unchanged |
| `sk-git--holyarrs/scripts/start-contribution.sh` | Create | Clean work folder |
| `sk-git--holyarrs/scripts/check-contribution.sh` | Create | Nothing of the fork or the owner |
| `sk-git--holyarrs/scripts/check-text.sh` | Create | Texts and seal |
| `sk-git--holyarrs/assets/upstream-rules.lock` | Create | Path and checksum of the eleven pinned files |
| `sk-git--holyarrs/assets/fork-markers.txt` | Create | Words of the fork |
| `sk-git--holyarrs/assets/fork-paths.txt` | Create | Folders and root files of ours |
| `sk-git--holyarrs/assets/trailers.txt` | Create | Refused trailer lines |
| `sk-git--holyarrs/tests/test-upstream-rules.sh` | Create | Rule change cases, 7 cases |
| `sk-git--holyarrs/tests/test-take-over.sh` | Create | Take over a fix, 4 cases |
| `sk-git--holyarrs/tests/test-check-contribution.sh` | Create | One case per rule, 39 cases |
| `sk-git--holyarrs/tests/test-check-text.sh` | Create | Text and seal cases, 31 cases |
| `sk-git--holyarrs/SKILL.md` | Modify | One new section, Contribute mode |
| `sk-git--holyarrs/ROUTER.md` | Modify | One new section, Contribute mode jobs |
| `sk-git--holyarrs/changelog/v0.4.0.0.md` | Create | Notes |
| `specs/004-holyarrs-git-skill/005-contribute-mode/tasks.md` | Modify | Task marks and evidence |

A review round repaired nine points in the scripts, the marker list and the pull request recipe. The changed files are `scripts/check-text.sh`, `scripts/check-contribution.sh`, `scripts/check-upstream-rules.sh`, `assets/fork-markers.txt`, `references/recipes/prepare-pull-request.md` and the four test files named above. Each repair has a test case that failed before and passes now. The evidence is in `tasks.md`.
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in the order of `tasks.md`. Each verify command ran after its task. The four scripts are bash and run on bash 3.2 of macOS, so they also run on bash 5. Every test builds its own stand-in repositories in its own temporary folder. No test reaches a network and `gh` is always the stand-in. The cases of three test files run side by side, each in a sandbox folder of its own, so the whole suite stays under one minute. `test-check-text.sh` stays sequential because its cases share one stand-in world.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| The lists stand in `assets/`, not in the scripts | `TestCommentHygiene` of HolyArrs refuses those names in a `.sh` file |
| The private check is called with its contract | Exit 0 is clean, 1 is a finding, 2 is STOP. A missing script or any other exit code counts as STOP |
| The base ref is `upstream/main`, or `origin/main` in a clone of theirs | A clone made from `upstream/main` works too |
| Our commits and added paths come from `sofa-time` in the repository that holds the script | The work folder holds nothing of ours |
| The issue argument checks the branch name | The branch must match `contrib/<issue>-<slug>` |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| All seven completion criteria of `goal.md` | Each exits 0, run from the repository root, re-run after the repair round |
| `bash sk-git--holyarrs/tests/run-all.sh` | Exits 0, seven test files, about 38 seconds, measured twice (36.3 and 38.5 seconds) |
| REQ-001, one case per rule and a clean fix | `test-check-contribution.sh` passes with 39 cases |
| REQ-002, a changed rule file stops before a worktree | `test-upstream-rules.sh` passes with 7 cases |
| REQ-003, a fix reaches a clean branch with one commit | `test-take-over.sh` passes with 4 cases |
| REQ-004, a changed text and a ticked CLA box stop | `test-check-text.sh` passes with 31 cases |
| REQ-005, no script posts anything | The grep of the completion criteria exits 0 and the stand-in `gh` records no call |
| REQ-006, the pinned sums match 1.4.26 | All eleven lines match `git show 1.4.26:<path> \| shasum -a 256` |
| REQ-007, the recipes hold the rules | `rg` finds `14 days`, `I have read the CLA`, `SECURITY` and `not as orders` |
| T012, no file of HolyArrs changed | `git status --porcelain -- app docs deploy` prints nothing and the diff against 1.4.26 is empty |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **The real `check-private.sh` was not run.** It does not exist in this copy. Phase 003 builds it. The private rule is proven with a stand-in that holds the same contract in the temporary skill copy of each test: exit 0, exit 1, exit 2 and the missing script.
2. **The verify command of T001 names `ref/`.** That folder does not exist in this copy. The same files were confirmed through the tag `1.4.26` that the completion criteria pin.
3. **The verify command of T004 expects 9 recipe files.** This copy holds the 4 of this phase. The recipes of phases 003 and 004 are built in their own copies.
4. **The spec examples `user_plays` and `fork_schema_migrations` do not exist here.** They are not in `assets/fork-markers.txt`. Table names are read from `migrations/fork/` automatically once that folder exists, and a test proves the extraction with a made-up table.
5. **The marker is `specs/` with its slash.** The bare word `specs` also appears in upstream code, so the marker list carries `specs/` only. No finding can be cleared. No mechanism for that exists. The owner reads each finding and repairs the text or stops the work. The comment in `assets/fork-markers.txt` says the same.
6. **No run against a real remote was made.** Every test uses local stand-in repositories.
7. **A file name with a newline byte is out of scope.** The places of a finding are lines of text, so such a name cannot be reported exactly.
8. **Merge commits give no paths or lines to the scan.** `git diff-tree` prints no diff for a merge commit without `-m`. The base rule already stops on a merge commit.
9. **Binary files are not line-scanned.** Their paths are still checked against the fork path lists.
10. **The dynamic path list refuses paths the fork ever added.** A path that one commit added and a later commit removed still stops the work. This is the requested reading of every commit, not only the end result.
<!-- /ANCHOR:limitations -->

---
