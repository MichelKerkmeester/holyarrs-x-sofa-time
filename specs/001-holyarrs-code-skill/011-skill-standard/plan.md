---
title: "Implementation Plan: Code skill meets the skill standard"
description: "Add the playbook, a completeness check and the pointer in the fork rules."
trigger_phrases:
  - "code skill meets the skill standard plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: skill-standard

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
| **Testing** | The skill checks, `fork/check-skills.sh` and the scenarios |

### Overview
Run the checker, repair the form, write the catalog from the files of the skill, then bring the playbook into the form of the standard and run it.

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
- [ ] `bash fork/check-skills.sh sk-code--holyarrs` prints `OK: check-skills`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One inventory, one set of scenarios, linked to each other

### Key Components
- **Feature catalog**: what the skill does today.
- **Playbook**: how a person tries it.
- **Root files**: how a tool finds the right file.

### Data Flow
The router picks files from the manifest. The catalog names files, tests and scenarios. The checker compares all of them.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `fork/check-skills.sh sk-code--holyarrs`, then the own checks of the skill, then the scenarios.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `node`, `python3`, `rg` and the link `.skilled`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit.
<!-- /ANCHOR:rollback -->

---

