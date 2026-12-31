---
title: "Implementation Plan: Phase 4: Five design variants per component"
description: "One list of unique components, ten lanes of designers, one look by the lead, then the choice of the owner."
trigger_phrases:
  - "component variants plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: Five design variants per component

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY
### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5, CSS with design tokens |
| **Framework** | SvelteKit, the mockup tool in `../001-graph/design/preview/` |
| **Storage** | None |
| **Testing** | The mockup tool, a search for raw values, a look at every picture |

### Overview
Many proposals share a component, so the work starts from one list of 58 unique components. Each lane designs the components of one area. The lead looks at the five forms side by side and sends back what is weak. The owner compares them on the approval page and chooses.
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
- [ ] Every picture looked at by the lead
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE
### Pattern
One props type per component, five replaceable parts

### Key Components
- **Variant**: one Svelte file that takes the shared props
- **Part page**: shows one variant alone with its states
- **Page switch**: puts a variant in its real place

### Data Flow
The present mockup gives the page and the data. The page hands the same props to any variant, so the choice changes one import.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES
Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY
The mockup tool fails a state when the page throws, does not get still or calls an address outside the machine. A search finds raw values. The lead compares the five pictures of a component beside each other.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES
The demo server of the mockups and the accepted mockups of phase 1.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN
Delete the `variant-*` folder of a component. Nothing in `app/` depends on it.
<!-- /ANCHOR:rollback -->

---
