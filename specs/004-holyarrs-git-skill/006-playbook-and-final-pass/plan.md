---
title: "Implementation Plan: Playbook and final pass"
description: "Add the playbook, a completeness check and the pointer in the fork rules."
trigger_phrases:
  - "playbook and final pass plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: playbook-and-final-pass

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
| **Testing** | The skill tests, the completeness check and three playbook files |

### Overview
Describe the behaviour as scenarios, check that nothing is missing, point the fork rules at the skill.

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
- [ ] `bash fork/sk-git--holyarrs/scripts/check-skill.sh` prints `OK: check-skill`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Scenarios plus a completeness check

### Key Components
- **Playbook**: behaviour with a person.
- **`check-skill.sh`**: nothing missing.
- **Pointer**: one line in `fork/AGENTS.md`.

### Data Flow
A tool in the repository root reads the fork rules, finds the pointer and loads the skill.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `run-all.sh`, then `check-skill.sh`, then the safety scenarios with a person on stand-in repositories.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `rg`. `fork/write-tool-rules.cjs` of topic 003.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit. Then run `node fork/write-tool-rules.cjs` so the tool files follow.
<!-- /ANCHOR:rollback -->

---

