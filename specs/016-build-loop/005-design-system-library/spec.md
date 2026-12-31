---
title: "Feature Specification: Phase 5: The approved parts in the design system"
description: "The parts the owner approved get one home in the design system, with tokens, pages and pictures, before a live page uses them."
trigger_phrases:
  - "design system library"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: The approved parts in the design system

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
| **Phase** | 5 of 5 |
| **Predecessor** | 004-component-variants |
| **Successor** | None |
| **Handoff Criteria** | Every approved part has a page, pictures and tokens in the design system, and no live page uses it |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context
This is **Phase 5** of the build loop.

**Scope Boundary**: the design system and the mockups. A live page changes only when its own feature phase builds it.

**Dependencies**:
- The approvals of `../004-component-variants/`

**Deliverables**:
- `design-system/library/` with the approved parts and their tokens, and a page with pictures for each part
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE
### Problem Statement
The approved parts stand inside one mockup. Each next mockup would need its own copy, so the copies would drift apart. The design system still shows the released parts and the released colours only.

### Purpose
One home for the approved parts and tokens. Every mockup draws from it, and a feature phase later moves the same files into the app.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
12 files of lib/ui are redrawn or new, plus controls.css and a changed tokens.css
Only the mockup of the large card holds them
PillButton, Chip and FilterChips still have the released form
All 504 pictures in the design system are stale, because the icons changed
21 inline styles in 14 templates of HolyArrs still have px sizes, the build step does not reach them
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE
### In Scope
- A library folder with the approved parts at the same paths as in the app
- The approved palette and control values as part of the token export
- The approved look on the page of each part, with pictures in light and dark
- The mockup tool lays the library under every mockup, so no mockup keeps a copy
- Rem for every size and Phosphor Bold for every icon, checked by a script
- The three parts that still have the old form, after a yes of the owner on their mockup

### Out of Scope
- Using the parts in a live page - each feature phase does that for its own page
- Parts the owner did not approve yet - they join after their round in phase 4

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/library/` | Create | The approved parts, `controls.css` and `tokens.css` |
| `design-system/scripts/check-library.mjs` | Create | Sizes, colours, icons and the border to live pages |
| `design-system/scripts/tokens-export.mjs` | Modify | Exports the approved tokens beside the released ones |
| `design-system/components/` | Modify | The approved look on each part page |
| `design-system/DESIGN.md`, `design-system/guides/` | Modify | The approved palette, control values and rules |
| `design-system/pictures.json` | Modify | New pictures with the bold icons |
| `specs/016-build-loop/001-graph/design/preview/shoot.mjs` | Modify | Lays the library under a mockup |
| `app/frontend/px-to-rem.ts` | Modify | Reaches inline styles too |
| `sk-code--holyarrs/` | Modify | Tells a builder to take a part from the library |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The approved design does not change by the move | The Watch page drawn from the library equals its approved pictures |
| REQ-002 | No live page uses the library | Nothing in `app/frontend/src` imports from it, and `app/frontend/src` differs from commit 2a75168ad only in the icon drawings and in the renamed prop of `TitleHero.svelte` and `LibraryPoster.svelte` |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-003 | One home per part | No mockup made after the approval holds a copy of a library file |
| REQ-004 | The token system holds the approved values | The export names each new or changed token with its light and dark value, and `DESIGN.md` gives each colour a meaning |
| REQ-005 | Every size is in rem, except line widths and corners | `check-library.mjs` finds none, and the built pages have none in inline styles |
| REQ-006 | Every icon is Phosphor in the bold weight | `check-library.mjs` finds no loose drawing and no weight prop |
| REQ-007 | Each approved part is documented | Its page shows the approved look with pictures in light and dark, its props and its tokens |
| REQ-008 | The design check is green | `node design-system/scripts/check.mjs` prints `design check: ok` |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA
- **SC-001**: A designer or builder finds each approved part in one place, with its page, pictures and tokens
- **SC-002**: The app looks and works as before this phase
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES
| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | The library drifts from the released parts at an update of HolyArrs | A move into the app loses a repair | The library check names each part whose released file changed since it was drawn |
| Risk | Two looks on one part page confuse a reader | Wrong look in a page | The page says which look is live and which one is approved |
| Dependency | The demo server of the mockups | Without it no picture can be taken | `mockserver.sh` starts it |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS
- Do the redrawn PillButton, Chip and FilterChips get a yes?
<!-- /ANCHOR:questions -->

---
