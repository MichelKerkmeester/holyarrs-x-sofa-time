---
title: "Implementation Plan: Fork mode"
description: "Write the fork rules and recipes and three read-only checks, proven on stand-in remotes and a stand-in gh."
trigger_phrases:
  - "fork mode plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: fork-mode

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
| **Testing** | Shell tests with bare repositories and a stand-in gh |

### Overview
Each job is one recipe. Each risk is one check that prints and never acts.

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
Check, print, owner runs

### Key Components
- **Recipes**: one per job.
- **`push-check.sh`**: the gate before a push.
- **Workflow and settings checks**: compare reality with the lists.

### Data Flow
Commit on the machine. `push-check.sh`. The owner says the word, or runs a forced push. The machine hook asks for `SPECKIT_ALLOW_REMOTE_PUSH`, which is set for that one command only: the branch name to create a branch, `1` for an update.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run the four tests. The stand-in `gh` answers from files and records each call. Then run `check-workflows.sh .` once on the real clone, which only reads.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `python3 -I` to read JSON answers, a stand-in `gh` in tests. The real `gh` only when the owner runs the live checks.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit. Nothing on GitHub was changed by this phase.
<!-- /ANCHOR:rollback -->

---

