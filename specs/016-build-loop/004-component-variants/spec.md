---
title: "Feature Specification: Phase 4: Five design variants per component"
description: "Five reusable forms for each new component of the ten features, so the owner can choose one before anything is built."
trigger_phrases:
  - "component variants"
  - "five design variants"
  - "phase 4 component variants"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: Five design variants per component

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA
| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | In Progress |
| **Created** | 2026-12-31 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 4 of 5 |
| **Predecessor** | 003-repair-review-findings |
| **Successor** | 005-design-system-library |
| **Handoff Criteria** | The owner chose a form for every component |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context
This is **Phase 4** of the build loop.

**Scope Boundary**: the forms of the new components. What a feature does stays as its own spec says.

**Dependencies**:
- The 60 mockup proposals of `../001-graph/design/`

**Deliverables**:
- Five variants per component with pictures, and the choice of the owner
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE
### Problem Statement
The 60 proposals show one form per screen. The owner wants to compare forms before a component is built, and the same component stands in up to six proposals.

### Purpose
The owner chooses the form of each new component from five clearly different designs that can replace each other in the app.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
60 proposals use 58 different new components
text-wrap is set by hand on 32 lines in 23 files of the app
With one base rule, 6 of 131 texts of more than one line break better, and none of 32 page views changes its size
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE
### In Scope
- Five variants for each of the 58 components, with one shared props type per component
- Pictures of each variant alone and on its page, on phone and desktop, in light and dark
- A test whether a prompt written for one component gives better designs than one common order
- A proposal for one base rule for text wrapping
- A second pass by a stronger designer, stopped by the owner on 2026-12-31 after 13 components
- One icon set for the whole app, Phosphor, by decision 149
- A round per component with the owner: HolyArrs today, the best form so far and a new design based on Apple TV and other streaming apps. The finished components are looked at again too

### Out of Scope
- Building a feature - the choice of the owner comes first
- The base rule for text wrapping in `app/` - it waits for its own yes

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `specs/016-build-loop/001-graph/design/variant-*/` | Create | Source, states and pictures of the five variants of one component |
| `specs/016-build-loop/001-graph/design/preview/` | Modify | Pictures of one part, of a whole page, and several states in one run |
| `specs/016-build-loop/001-graph/design/status.md` | Create | Every mockup with its folder and state |
| `app/frontend/src/lib/ui/Icon.svelte` | Modify | The shapes of Phosphor |
| `app/frontend/px-to-rem.ts` | Create | The build gives every size in rem |
| `design-system/scripts/px-to-rem.mjs` | Create | Rewrites and checks our own files |
| `app/frontend/src/` | Modify | Loose drawings replaced by the shared icon part |
| `design-system/guides/library-parts.md` | Create | Map from library part to our part, with the meaning of each colour |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The five variants of a component share one props type | Each `variant-*/src/app/lib/variants/*/` holds `types.ts` and `A.svelte` to `E.svelte`, and one page shows all five by a switch |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-002 | A variant uses design tokens only | A search for raw colours, font sizes and gaps in the variants finds nothing |
| REQ-003 | The five variants differ in form and not only in colour | The lead looks at all five side by side before the owner sees them |
| REQ-004 | Text wraps well | All text uses `balance`, except text a person types and code |
| REQ-005 | Each component is shown as three | The page shows HolyArrs today, the best form so far and the new design, or says that HolyArrs has nothing like it |
| REQ-006 | The new design rests on streaming apps | Each one names its reference pictures and what it takes from them |
| REQ-008 | The new design shows the whole page | Its pictures run from the top to the end of the page, on desktop and phone |
| REQ-009 | Every icon is from Phosphor, except logos and shapes without an equal | `design-system/assets/icons.md` names the Phosphor name of every icon, and its check passes |
| REQ-010 | Every size is in rem, except line widths and corners | `node design-system/scripts/px-to-rem.mjs --check` on the mockup and on `tokens.css` finds nothing, and the pages look the same at the normal text size |
| REQ-007 | The form rules of shared decision 147 hold | The picture tool reports no MISFIT in the new design, and desktop pictures are 1650 by 1050 |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA
- **SC-001**: All 58 components were gone through with the owner, one at a time
- **SC-002**: The owner chose one form per component, and the choices stand in `../001-graph/design/decisions.json`
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES
| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Dependency | The demo server of the mockups | Without it no picture can be taken | It runs until the choices are made |
| Risk | 58 choices are a lot for one person | The build waits | Each component names one advised form with its reason |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS
- Which form does the owner choose per component?
- May the base rule for text wrapping go into `app/` as its first own change after the groundwork?
<!-- /ANCHOR:questions -->

---
