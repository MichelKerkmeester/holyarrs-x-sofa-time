---
title: "Tasks: Phase 1: research-holyarrs-cli"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "research holyarrs cli tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 1: research-holyarrs-cli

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

- [x] T001 Read the shared decisions and the example skill (`ref/transcriber-cli`). Verify: `ls ref/transcriber-cli` prints `SKILL.md` among others.
- [x] T002 Count the routes of the source (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `wc -l < app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` prints `919`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write how access and answers work (`specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md`). Verify: `rg -c '^## ' specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md` prints `9`.
- [x] T004 Write the jobs of a person and what a key cannot do (`specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md`). Verify: `rg -n 'closed:browser' specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md` prints at least one line.
- [x] T005 Write the design and the build phases (`specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md`). Verify: `rg -n '009-fork-feature-commands' specs/005-holyarrs-cli/001-research-holyarrs-cli/research/research.md` prints at least one line.
- [x] T006 Write the phase list (`specs/005-holyarrs-cli/phases.json`). Verify: `python3 -I -c "import json;print(len(json.load(open('specs/005-holyarrs-cli/phases.json'))))"` prints `8`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T007 Check that every phase has its folder (`specs/005-holyarrs-cli`). Verify: `ls -d specs/005-holyarrs-cli/0*/ | wc -l` prints `9`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---



