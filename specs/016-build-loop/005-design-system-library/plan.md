---
title: "Implementation Plan: Phase 5: The approved parts in the design system"
description: "Move the approved parts into a library folder, export their tokens, document them and draw every mockup from there."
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
| **Testing** | `node --test`, the design check, pictures compared pixel by pixel |

### Overview
The approved files move to `design-system/library/` at the paths they will have in the app. The mockup tool lays the library over its copy of the app first and the mockup on top. The part pages and the token export read the same folder. A feature phase later copies a file into the app, and the library copy goes away with it.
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
One source per part, laid over a copy of the app

### Key Components
- **Library**: approved parts, `controls.css` and `tokens.css` at app paths
- **Mockup tool**: app copy, then library, then mockup
- **Part page**: the live look and the approved look, each with its pictures
- **Library check**: sizes, colours, icons, copies and the border to live pages

### Data Flow
Approval in phase 4, then the library, then mockups and part pages, and at last the app when a feature phase builds the page. `design-system/approved/` stays as it was on the day of the yes.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES
Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY
The Watch page is drawn again from the library and compared with the pictures from before the move. The library check is proven by one planted fault per rule. The web tests run once on the finished tree, because only the build step changes under `app/`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES
The approvals of phase 4 and the demo server of the mockups.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN
Delete `design-system/library/` and take the overlay line out of the mockup tool. No live page depends on it.
<!-- /ANCHOR:rollback -->

---
