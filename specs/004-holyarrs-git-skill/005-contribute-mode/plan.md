---
title: "Implementation Plan: Contribute mode"
description: "Write the contribute rules and recipes and four scripts, proven on a stand-in upstream."
trigger_phrases:
  - "contribute mode plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: contribute-mode

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|---|---|
| **Language/Stack** | Markdown and Bash |
| **Framework** | None |
| **Storage** | None |
| **Testing** | Shell tests with a stand-in upstream and gh |

### Overview
Read their rules fresh, build a clean branch, check it and each text, and hand every posting step to the owner or to a yes.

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
- [ ] `bash fork/sk-git--holyarrs/tests/run-all.sh` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Clean room branch with a sealed text

### Key Components
- **Rules check**: pinned sums.
- **Contribution check**: the table of `spec.md`.
- **Text check**: rules and seal.

### Data Flow
Rules check, issue text, clean worktree, cherry-pick without commit, new commit, HolyArrs tests, contribution check, text check, seal, yes of the owner, push of the branch, pull request.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run the four tests and `run-all.sh`. The stand-in upstream carries made-up copies of the rule files.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `shasum`, the stand-in `gh` of phase 004. No package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit. A test worktree lives in a temporary folder and is removed by the test.
<!-- /ANCHOR:rollback -->

---

