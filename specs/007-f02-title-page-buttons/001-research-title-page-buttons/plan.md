---
title: "Implementation Plan: Phase 1: research-title-page-buttons"
description: "Five research rounds on Mark watched, lists and Download on every title page, then a check of the claims against the code."
trigger_phrases:
  - "research title page buttons plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 1: research-title-page-buttons

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend and Svelte 5 frontend, read only |
| **Framework** | The deep research workflow of the spec tools |
| **Storage** | Markdown and JSON files in `research/` |
| **Testing** | `verify-iteration.cjs` per round and a review of the claims |

### Overview
One DeepSeek flash high researcher, five rounds, study release 1.4.22. Each round writes its findings to a file. A review opens the cited files again before the build phases are written.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [x] Problem statement clear and scope documented
- [x] Success criteria measurable
- [x] Dependencies identified

### Definition of Done
- [x] All acceptance criteria met
- [x] `verify-iteration.cjs` exits 0 for every round
- [x] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Research rounds with state in files

### Key Components
- **Researchers**: read the code and write findings, and cannot write outside the lab folder
- **Review**: opens the cited files and corrects wrong claims

### Data Flow
The source and the concept page go in, findings per round come out, and `research/research.md` joins them into build phases.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `verify-iteration.cjs` after each round. It must exit 0. Then compare each main claim with the cited file.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

The HolyArrs 1.4.22 source, the concept page and the OpenCode Go allowance.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Delete the `research/` folder of this phase. Nothing else changes.
<!-- /ANCHOR:rollback -->

---

