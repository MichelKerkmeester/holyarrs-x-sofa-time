---
title: "Tasks: Phase 5: Activate skill and design pointers"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "activate skill and design pointers tasks"
  - "fork AGENTS pointer update tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: activate-skill-pointers

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable, written in brackets in task lines |
| B | Blocked, written in brackets in task lines |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. `spec.md` declares no Watch Set, so tasks carry no verification fingerprint.

`R` is `fork/AGENTS.md`. `S` is `.skilled/skills/local-sk-code--holyarrs`. `D` is `design-system`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the live skill and design-system entry files exist (`$S/SKILL.md`, `$D/START.md`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && test -f fork/sk-code--holyarrs/SKILL.md && test -f design-system/START.md` exits 0.
- [ ] T002 Confirm `fork/AGENTS.md` exists and names the code skill and design system (`$R`). Verify: `rg -n "skill|design system" fork/AGENTS.md` prints at least two lines.
- [ ] T003 Confirm the tool files of phase 002 are current (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs --check` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Replace the conditional code skill pointer in `$R` with the live link `.skilled/skills/local-sk-code--holyarrs/SKILL.md`, the real folder `fork/sk-code--holyarrs/`, the `SPECKIT_PRIVATE_SKILL_ROOTS` note, the check command `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and the rule to change the skill in the same commit as the app. Verify: `rg -n "local-sk-code--holyarrs/SKILL.md|check-citations.cjs|SPECKIT_PRIVATE_SKILL_ROOTS|same commit" fork/AGENTS.md` prints every term.
- [ ] T005 Replace the conditional design-system pointer in `$R` with `design-system/START.md`, the same-commit update rule, the check command `node design-system/scripts/check.mjs` and a line that sends the reader to the `Limits` section of `START.md`. Verify: `rg -n "design-system/START.md|design-system/scripts/check.mjs|Limits" fork/AGENTS.md` prints at least three lines.
- [ ] T006 Remove conditional and future-folder wording for the skill and design system from `$R` and keep the note on the tool files. Verify: `! rg -n "conditional|future private skill|future design-system|not built yet|until .* built" fork/AGENTS.md` exits 0.
- [ ] T007 Confirm no screen or app rule changes, so no file in `design-system/` or `fork/sk-code--holyarrs/` changes (`$R`). Verify: `node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Run both live-path checks and both check commands (`$R`). Verify: `test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && test -f design-system/START.md && node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T009 Confirm the live pointer lines in `$R` match REQ-001 and REQ-002. Verify: `rg -n "local-sk-code--holyarrs|design-system/START.md" fork/AGENTS.md` prints at least two lines.
- [ ] T010 Confirm no file of HolyArrs changed (`$R`). Verify: `git status --porcelain -- app docs deploy` prints nothing.
- [ ] T011 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
- [ ] T012 Run the spec validator for this child folder (`spec.md`). Verify: `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/003-fork-agents-file/005-activate-skill-pointers --strict` prints `RESULT: PASSED`.
- [ ] T013 Commit the rule file and its two copies (`$R`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `rg -n "local-sk-code--holyarrs|design-system/START.md" fork/AGENTS.md` prints lines for both live paths, both check commands exit 0 and no file of HolyArrs changed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Code skill**: `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`
- **Design system**: `specs/002-holyarrs-design-system/013-maintenance-release-gate/`
- **Predecessor**: `../004-add-fork-rules/`
- **Successor**: `../006-check-agents-paths/`
<!-- /ANCHOR:cross-refs -->

---
