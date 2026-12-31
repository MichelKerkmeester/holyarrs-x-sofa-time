---
title: "Implementation Plan: Phase 5: The approved parts in the design system"
description: "Give each approved part a folder with a README, pictures and a link to its code."
trigger_phrases:
  - "design system library plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: The approved parts in the design system

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:summary -->
## 1. SUMMARY
### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5, CSS with design tokens, Node scripts |
| **Framework** | SvelteKit, the scripts of `design-system/` |
| **Storage** | None |
| **Testing** | The shape check of the design system documents |

### Overview
Each approved part gets a folder in `approved-designs/components/`, in the layout of the folders for the released parts. The code stays in `approved-designs/source/`, and the folder links to it. The next folder comes after the next yes of the owner.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES
### Definition of Ready
- [x] Problem statement clear and scope documented
- [x] Success criteria measurable
- [x] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Every new picture looked at by the lead
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE
### Pattern
One folder per part, by layer

### Key Components
- **Layer folder**: a README that lists its parts with their pictures
- **Part folder**: a README, pictures in dark and light, and a link to the approved code

### Data Flow
Approval in phase 4, then the approved source, then the folder in the library, and at last the app when a feature phase builds the page.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES
Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY
The shape check reads every README and follows its links. Every picture is looked at before the commit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES
The approvals of phase 4 and the demo server of the mockups.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN
Delete `approved-designs/components/`. No live page depends on it.
<!-- /ANCHOR:rollback -->

---
