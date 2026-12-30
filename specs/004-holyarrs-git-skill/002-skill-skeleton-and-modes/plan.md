---
title: "Implementation Plan: Skill skeleton and modes"
description: "Create the skill root, the mode and preflight scripts and a test harness on local bare repositories."
trigger_phrases:
  - "skill skeleton and modes plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: skill-skeleton-and-modes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|---|---|
| **Language/Stack** | Markdown, JSON and Bash that also runs on Bash 3.2 |
| **Framework** | None |
| **Storage** | None |
| **Testing** | Shell tests on temporary bare repositories |

### Overview
Write the skill root and two read-only scripts. Prove each answer on stand-in repositories. Write the ignore rules in `specs/` and `fork/` and the script that checks them.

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
Standalone skill with small read-only scripts

### Key Components
- **`scripts/lib.sh`**: reading remotes, branch and settings, and the `STOP:` and `ASK:` forms.
- **`scripts/mode.sh`**: the mode table of `spec.md`.
- **`scripts/preflight.sh`**: the stop table of `spec.md`.
- **`scripts/check-ignored.sh`**: the probes of `assets/ignore-probes.tsv` and the tracked files.
- **`tests/lib.sh`**: the stand-in remotes. A remote is recognised by the end of its path, so a local bare repository counts.

### Data Flow
A request reaches the skill. It runs `mode.sh`, then `preflight.sh`. On `ASK` or `STOP` it says the line and waits.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `bash fork/sk-git--holyarrs/tests/run-all.sh`. It prints `PASS` for each test file and exits 0. No test reaches the network.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `ssh-keygen` for the throwaway test key, `rg`. No package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit. Remove the link `.skilled/skills/local-sk-git--holyarrs`. The ignore rules are in the same commit. No file of HolyArrs is edited.
<!-- /ANCHOR:rollback -->

---

