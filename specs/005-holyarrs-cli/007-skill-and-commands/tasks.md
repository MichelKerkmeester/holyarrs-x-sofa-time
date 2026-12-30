---
title: "Tasks: Phase 7: skill-and-commands"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "skill and commands tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: skill-and-commands

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Read the model command (`ref/transcriber-commands/doctor.md`). Verify: `rg -c '^## ' ref/transcriber-commands/doctor.md` prints `7`.
- [ ] T002 Confirm the program has every command the skill names (`fork/holyarrs-cli/`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the skill (`fork/sk-cli--holyarrs/SKILL.md`). Verify: `rg -n '^name: sk-cli-holyarrs$' fork/sk-cli--holyarrs/SKILL.md` prints one line.
- [ ] T004 Write the router (`fork/sk-cli--holyarrs/ROUTER.md`). Verify: `rg -c 'references/' fork/sk-cli--holyarrs/ROUTER.md` prints a number above 5.
- [ ] T005 Write the seven reference files (`fork/sk-cli--holyarrs/references`). Verify: `ls fork/sk-cli--holyarrs/references | wc -l` prints `7`.
- [ ] T006 Write the eight slash commands (`fork/sk-cli--holyarrs/commands/holyarrs`). Verify: `ls fork/sk-cli--holyarrs/commands/holyarrs | wc -l` prints `8`.
- [ ] T007 Write the link script and make the links (`fork/sk-cli--holyarrs/scripts/link.cjs`). Verify: `node fork/sk-cli--holyarrs/scripts/link.cjs && node fork/sk-cli--holyarrs/scripts/link.cjs --check && echo ok` prints `ok`.
- [ ] T008 Write the name check (`fork/sk-cli--holyarrs/scripts/check_names.sh`). Verify: `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run both checks (`fork/sk-cli--holyarrs/scripts`). Verify: `bash fork/sk-cli--holyarrs/scripts/check_names.sh && node fork/sk-cli--holyarrs/scripts/link.cjs --check && echo ok` prints `ok`.
- [ ] T010 Start a session in fork/ and list the commands (`fork/.claude/commands/holyarrs`). Verify: manual: the eight `/holyarrs:` commands show.
- [ ] T011 Commit the files of this phase with the git skill and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/sk-cli--holyarrs fork/.claude)" && test -z "$(git status --porcelain -- fork/sk-cli--holyarrs fork/.claude)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The skill loads and its names resolve
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Research**: See `../001-research-holyarrs-cli/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`, decision 116
<!-- /ANCHOR:cross-refs -->

---
