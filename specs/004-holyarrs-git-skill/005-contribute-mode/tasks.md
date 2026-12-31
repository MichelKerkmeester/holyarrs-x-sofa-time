---
title: "Tasks: Contribute mode"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "contribute mode tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: contribute-mode

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

`S` is `sk-git--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the rule files of the reference copy (`ref/.github/CONTRIBUTING.md`). Verify: `test -f ref/.github/CONTRIBUTING.md && rg -n "Refs #" ref/.github/PULL_REQUEST_TEMPLATE.md` prints a line.
- [x] T002 Confirm the earlier tests (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the mode rules (`sk-git--holyarrs/references/mode-contribute.md`). Verify: `rg -n '14 days' sk-git--holyarrs/references/mode-contribute.md` prints a line.
- [x] T004 Write the four recipes (`sk-git--holyarrs/references/recipes/prepare-pull-request.md`). Verify: `ls sk-git--holyarrs/references/recipes | wc -l` prints `9`.
- [x] T005 Write the rules check and lock (`sk-git--holyarrs/scripts/check-upstream-rules.sh`). Verify: `bash sk-git--holyarrs/tests/test-upstream-rules.sh` prints `PASS`.
- [x] T006 Write the start script (`sk-git--holyarrs/scripts/start-contribution.sh`). Verify: `bash sk-git--holyarrs/tests/test-take-over.sh` prints `PASS`.
- [x] T007 Write the contribution check and markers (`sk-git--holyarrs/scripts/check-contribution.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-contribution.sh` prints `PASS`.
- [x] T008 Write the text check (`sk-git--holyarrs/scripts/check-text.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-text.sh` prints `PASS`.
- [x] T009 Route the jobs and note the change (`sk-git--holyarrs/ROUTER.md`). Verify: `rg -n 'take-over-a-fix|prepare-issue|prepare-pull-request|answer-review' sk-git--holyarrs/ROUTER.md` prints four or more lines and `test -f sk-git--holyarrs/changelog/v0.4.0.0.md` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T010 Run all tests (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
- [x] T011 Compare the pinned sums with the release (`sk-git--holyarrs/assets/upstream-rules.lock`). Verify: the command of REQ-006 matches for each line.
- [x] T012 Confirm that no file of HolyArrs changed (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] `bash sk-git--holyarrs/tests/run-all.sh` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:evidence -->
## Evidence

Every command ran from the root of the repository.

- T001: the verify command as written cannot run in this copy, because `ref/` does not exist here. The same files were confirmed through the tag that the completion criteria pin: `git show 1.4.26:.github/CONTRIBUTING.md` exists and `git show 1.4.26:.github/PULL_REQUEST_TEMPLATE.md | rg -n "Refs #"` prints `1:Refs #`.
- T002: `bash sk-git--holyarrs/tests/run-all.sh` exited 0 before this phase changed anything. Three test files passed.
- T003: `rg -n '14 days' sk-git--holyarrs/references/mode-contribute.md` prints line 74.
- T004: `ls sk-git--holyarrs/references/recipes | wc -l` prints `4` in this copy, not `9`. The recipes of phases 003 and 004 do not exist in this copy. The count reaches 9 when they land: 1 from phase 003, 4 from phase 004 and the 4 of this phase.
- T005: `bash sk-git--holyarrs/tests/test-upstream-rules.sh` prints `PASS test-upstream-rules (7 cases)`. The seventh case is `lock-no-newline` from the repair round.
- T006: `bash sk-git--holyarrs/tests/test-take-over.sh` prints `PASS test-take-over (4 cases)`.
- T007: `bash sk-git--holyarrs/tests/test-check-contribution.sh` prints `PASS test-check-contribution (39 cases)`. The first build had 21 cases. The repair round added 18 cases. Sixteen failed against the script of the first build and pass now: `text-no-newline`, `fork-path-added-removed`, `fork-path-rename`, `fork-path-removed-history`, `marker-plusplus`, `marker-space-name`, `fork-path-quote`, `fork-path-tab`, `fork-path-nonascii`, `stop-merges`, `stop-ours-revlist`, `stop-awk`, `stop-sort`, `stop-gitlog-author`, `private-quiet` and `title-recipe`. Two are guards that passed before and after: `marker-atat` and `fork-path-space`.
- T008: `bash sk-git--holyarrs/tests/test-check-text.sh` prints `PASS test-check-text (31 cases)`. The first build had 15 cases. The repair round added 16 cases. Fourteen failed against the script of the first build and pass now: `pr-ticked-star`, `pr-ticked-numbered`, `pr-ticked-indented`, `pr-ticked-spaces`, `issue-ticked`, `issue-cla-sentence`, `reply-ticked`, `reply-cla-sentence`, `reply-cla-sentence-case`, `pr-cla-sentence-spaces`, `private-quiet`, `stop-awk`, `issue-specs-bare` and `markers-file`. Two are guards that passed before and after: `issue-cla-unticked` and `issue-specs-slash`. The `while read` guards of point 2 in `check-text.sh` are hardening. That script reads no text file line by line, its marker scan is awk, so no case can fail there.
- T009: `rg -n 'take-over-a-fix|prepare-issue|prepare-pull-request|answer-review' sk-git--holyarrs/ROUTER.md` prints 4 lines and `sk-git--holyarrs/changelog/v0.4.0.0.md` exists.
- T010: `bash sk-git--holyarrs/tests/run-all.sh` exits 0. Seven test files pass in about 38 seconds, measured twice after the repair round (36.3 and 38.5 seconds). The cases of `test-check-contribution.sh`, `test-upstream-rules.sh` and `test-take-over.sh` run side by side, each in a sandbox folder of its own. `test-check-text.sh` stays sequential because its cases share one stand-in world.
- T011: each of the eleven lines of `assets/upstream-rules.lock` equals `git show 1.4.26:<path> | shasum -a 256`.
- T012: `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.

Deviations:

- The real `scripts/check-private.sh` does not exist in this copy. Phase 003 builds it. The private rule is proven with a stand-in that holds the same contract in the temporary skill copy of each test. No verify line ran against the real script.
- `assets/fork-markers.txt` holds the words that exist in this repository. The spec examples `user_plays` and `fork_schema_migrations` do not exist here. Table names are read from `migrations/fork/` automatically once that folder exists, and the tests prove that with a made-up table.

Repair round:

A review found nine points. Each point got a new test case that failed against the script of the first build, then a repair, then a pass. The before results were collected with a survey copy of each test file where `fail()` prints instead of exiting. The after results are the passing runs above.

1. CLA box and sentence in all three kinds. Before: the cases `issue-ticked`, `issue-cla-sentence`, `reply-ticked`, `reply-cla-sentence`, `reply-cla-sentence-case`, `pr-ticked-star`, `pr-ticked-numbered`, `pr-ticked-indented`, `pr-ticked-spaces` and `pr-cla-sentence-spaces` all printed `OK: check-text` with exit 0. After: all refuse with a finding.
2. Last line without a newline. Before: `text-no-newline` and `lock-no-newline` passed with exit 0. After: both stop. Every `while read` loop in the scripts now has a `|| [ -n "$var" ]` guard. `start-contribution.sh` holds no such loop, so it needed no change.
3. Paths of every commit. Before: `fork-path-added-removed`, `fork-path-rename` and `fork-path-removed-history` passed with exit 0. After: all stop with a fork path finding. The check reads the paths of each commit with `-z` lists, the old and the new name of a rename and removed files.
4. Patch text that looks like a header. Before: `marker-plusplus` passed with exit 0 and `marker-space-name` reported a wrong place. After: both stop with the right place. The scanner counts the lines of each hunk from its `@@` header and reads one file per commit, so no commit separator stands in a text.
5. File names with spaces, quotes, tabs and non-ASCII letters. Before: `fork-path-quote`, `fork-path-tab`, `fork-path-nonascii` passed with exit 0. After: all stop with the right path. Lists use `-z`, git reads with `-c core.quotePath=false`, and every diff call carries `--no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/`.
6. A failing list command. Before: `stop-merges`, `stop-ours-revlist`, `stop-awk`, `stop-sort` passed with exit 0 and `stop-gitlog-author` exited 1 with a wrong finding. After: all five stop with exit 2.
7. A private check that exits 1 without a `PRIVATE ` line. Before: `private-quiet` passed with exit 0. After: it prints the output and records a finding.
8. The pull request title. Before: the greps of `title-recipe` found nothing. After: the recipe says the title is exactly the title of the one commit and shows `git -C <dir> log -1 --format=%s`.
9. The marker `specs` and the clearing comment. Before: the case `issue-specs-bare` failed because the check stopped on the bare word with exit 1, and `markers-file` failed three assertions. After: the marker is `specs/` with its slash, the bare word `specs` in a text gives no finding, and the comment says that no finding can be cleared.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

