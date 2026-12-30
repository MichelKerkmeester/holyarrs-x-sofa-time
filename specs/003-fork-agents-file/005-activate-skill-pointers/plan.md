---
title: "Implementation Plan: Phase 5: Activate skill and design pointers"
description: "Replace the conditional code skill and design-system pointers in fork/AGENTS.md with live paths and check commands, then prove both paths and checks pass."
trigger_phrases:
  - "activate skill and design pointers plan"
  - "fork AGENTS pointer update plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: activate-skill-pointers

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown rule file and Bash checks |
| **Framework** | HolyArrs fork docs plus the code skill and design system from topics 001 and 002 |
| **Storage** | None |
| **Testing** | `test -f`, `rg`, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and `node design-system/scripts/check.mjs` |

### Overview
Edit the two pointer bullets in `fork/AGENTS.md`, with the wording of `spec.md`, and write the tool files again. Name the live skill folder and design-system folder that topics 001 and 002 built. Prove the result with the two file tests, two `rg` searches and both check commands.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `rg -n "local-sk-code--holyarrs" fork/AGENTS.md` and `rg -n "design-system/START.md" fork/AGENTS.md` each print at least one line
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Rule file pointer edit

### Key Components
- **`fork/AGENTS.md`**: holds the live code skill and design-system pointers for workers started in the repository root.
- **Private code skill**: `.skilled/skills/local-sk-code--holyarrs/SKILL.md` is the git-ignored link to the real folder `fork/sk-code--holyarrs/`.
- **Design system**: `design-system/START.md` is the start page, with its `Limits` section and its check at `design-system/scripts/check.mjs`.
- **`fork/write-tool-rules.cjs`**: Run after the edit, so both copies are current.

### Data Flow
A worker starts in the repository root and loads `fork/AGENTS.md` through the tool files of phase 002. The rule file sends a code change to `.skilled/skills/local-sk-code--holyarrs/SKILL.md`, to be updated in the same commit as the app, and a visible UI change to `design-system/START.md`.

**Data and API surface**
- Tables and columns: None. No table is created or changed.
- Route methods, request and answer fields: None. No route is added or changed.
- Permission, scope, part owner and Kid rule: None. No route or data access is added.
- Component names and message files: None. No Svelte component and no file under `app/frontend/src/lib/core/i18n/messages/` changes.
- Upstream files edited: None. `fork/AGENTS.md` is ours and HolyArrs has no `fork/` folder, so a move to a newer release replays it without a conflict. If repin reports a conflict in another file, `fork/repin.sh` aborts and prints `git rebase --onto <new> <old> sofa-time`. Solve the conflict by hand, run that command, then run the checks below again.
- Design system and code skill update: no screen or app rule changes in this phase, so no file in the design-system folder or the code skill changes. Their owners are `specs/001-holyarrs-code-skill/` and `specs/002-holyarrs-design-system/`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup reads `fork/AGENTS.md` and confirms both folders exist. Implementation replaces the conditional skill and design-system pointers in `fork/AGENTS.md`. Verification runs the file tests, `rg` searches, both check commands and the spec validator.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `test -f .skilled/skills/local-sk-code--holyarrs/SKILL.md && test -f fork/sk-code--holyarrs/SKILL.md && test -f design-system/START.md`. Then run `rg -n "local-sk-code--holyarrs" fork/AGENTS.md` and `rg -n "design-system/START.md" fork/AGENTS.md` and expect at least one line each. Run `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and `node design-system/scripts/check.mjs` and expect exit 0. Run `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` and expect exit 0. Run `git status --porcelain -- app docs deploy` and expect no lines.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/`, `specs/002-holyarrs-design-system/013-maintenance-release-gate/` and `../004-add-fork-rules/`. Bash, `rg` and Node are already present. No new package is needed.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: either live path is wrong or either check command fails after the edit. Run `git revert <sha>` for the commit that changes `fork/AGENTS.md`, then `node fork/write-tool-rules.cjs`. No app data, table, route or screen changes need undo.
<!-- /ANCHOR:rollback -->

---
