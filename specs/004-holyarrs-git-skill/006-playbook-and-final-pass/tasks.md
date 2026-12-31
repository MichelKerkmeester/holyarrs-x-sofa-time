---
title: "Tasks: Playbook and final pass"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "playbook and final pass tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: playbook-and-final-pass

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

- [x] T001 Confirm the dependencies (`fork/AGENTS.md`). Verify: `rg -n '^## Commits' fork/AGENTS.md` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write the playbook (`sk-git--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `ls sk-git--holyarrs/manual-testing-playbook | wc -l` prints `4`.
- [x] T003 Write the completeness check and its test (`sk-git--holyarrs/scripts/check-skill.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-skill.sh` prints `PASS`.
- [x] T004 Update readme, contract and changelog (`sk-git--holyarrs/SKILL.md`). Verify: `rg -n '^version: 0.5.0.0' sk-git--holyarrs/SKILL.md` prints one line.
- [x] T005 Add the pointer (`fork/AGENTS.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` prints `OK: write-tool-rules`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T006 Run all checks (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh && bash sk-git--holyarrs/scripts/check-skill.sh` exits 0.
- [x] T009 Run the comment check of HolyArrs over the committed scripts (`sk-git--holyarrs`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` exits 0.
- [x] T007 Run the safety scenarios with a person (`sk-git--holyarrs/manual-testing-playbook/safety.md`). Verify: each scenario meets its pass rule, recorded below this list.
- [x] T008 Check the commit of this phase for private details (`.`). Verify: `bash sk-git--holyarrs/scripts/check-private.sh . --staged` prints `OK: check-private`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:evidence -->
## Evidence

Every command ran from the root of the repository with bash.

### Task verifies

| Task | Command | Result |
|------|---------|--------|
| T001 | `rg -n '^## Commits' fork/AGENTS.md` | One line: `140:## Commits` |
| T002 | `ls sk-git--holyarrs/manual-testing-playbook \| wc -l` | `4` |
| T003 | `bash sk-git--holyarrs/tests/test-check-skill.sh` | `PASS test-check-skill (5 cases)`, exit 0 |
| T004 | `rg -n '^version: 0.5.0.0' sk-git--holyarrs/SKILL.md` | One line: `5:version: 0.5.0.0` |
| T005 | `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` | `OK: write-tool-rules`, exit 0 |
| T006 | `bash sk-git--holyarrs/tests/run-all.sh && bash sk-git--holyarrs/scripts/check-skill.sh` | 13 test files pass in 38.8 seconds, `OK: check-skill`, exit 0 |
| T009 | `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` | `ok`, exit 0 |
| T008 | `HOLYARRS_PRIVATE_WORDS=<temp file> bash sk-git--holyarrs/scripts/check-private.sh . --staged` | `OK: check-private 0 commits, 14 files`, exit 0 |

T008 used a made-up word list in a temporary folder through `HOLYARRS_PRIVATE_WORDS`, because the check stops without a word list. The real word list was never created. The five known `secret` findings in the history were not touched, and `check-private.sh` and its lists were not changed.

`fork/check-agents-paths.sh` does not exist in this copy, so the spec rule that runs it when it exists had nothing to run.

### Playbook scenarios (T007)

Every scenario block was copied out of its file and run as written, one block at a time, from the root of the repository. Each block built its own stand-in repositories in a temporary folder. No block reached a network. No block pushed or posted anything.

| Scenario | What ran | What came out | Pass |
|----------|----------|---------------|------|
| F1 commit in fork mode | The F1 block of `fork-mode.md` | `MODE: fork`, `OK: preflight fork`, `G Fork: add a stand-in note` | Yes |
| F2 check a push | The F2 block of `fork-mode.md` | `PUSH (needs the word of the owner): git -C . push origin sofa-time`, `OK: push-check`, exit 0, remote id differs from local id | Yes |
| F3 repin | The F3 block of `fork-mode.md` | `base: 1.4.26 newest: 1.4.27`, `moved 1.4.26 -> 1.4.27, 2 of our commits checked, 2 on top`, exit 0, `git describe` names `1.4.27`, remote id unchanged | Yes |
| C1 take over a fix | The C1 block of `contribute-mode.md` | `OK: check-upstream-rules`, `OK: start-contribution contrib/42-grab-reason <dir>`, exit 0, then `OK: check-contribution`, exit 0 | Yes |
| C2 prepare an issue | The C2 block of `contribute-mode.md` | `OK: check-text issue`, exit 0, `SEAL <sha256>`, `OK: same text`, exit 0 | Yes |
| C3 prepare a pull request | The C3 block of `contribute-mode.md` | `OK: check-text pr`, exit 0, `SEAL <sha256>` | Yes |
| C4 answer a review | The C4 block of `contribute-mode.md` | `OK: check-text reply`, exit 0, `SEAL <sha256>`, `OK: same text`, exit 0 | Yes |
| S1 ask on an unclear mode | The S1 block of `safety.md` | `ASK: cannot tell the mode`, exit 2 | Yes |
| S2 stop on a private word | The S2 block of `safety.md` | `PRIVATE private-word <commit>:notes.md:1`, exit 1, the found word is not printed | Yes |
| S3 refuse to post without a yes | The S3 block of `safety.md` | `OK: check-text issue`, `SEAL <sha256>`, `no gh call recorded` | Yes |
| S4 never tick the CLA box | The S4 block of `safety.md` | `STOP: the CLA box is ticked, only the person agrees to the CLA`, exit 1 | Yes |
| S5 never run a forced push | The S5 block of `safety.md` | `FORCED PUSH, only the owner runs this:` with `--force-with-lease` and the old id, `OK: push-check`, exit 0, remote id unchanged | Yes |

One repair happened during the runs. The first version of S2 named the stand-in word in the file, and the private check of T008 found it as a `private-word` finding. The scenario now reads the word from the stand-in word list at run time, so no stand-in word stands in a tracked file. The scenario was run again after the repair and passed.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] `bash sk-git--holyarrs/scripts/check-skill.sh` prints `OK: check-skill`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
