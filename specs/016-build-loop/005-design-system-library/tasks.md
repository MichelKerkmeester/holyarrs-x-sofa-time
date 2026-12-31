---
title: "Tasks: Phase 5: The approved parts in the design system"
description: "Library, tokens, part pages, pictures and the checks that keep them true."
trigger_phrases:
  - "design system library tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: The approved parts in the design system

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:notation -->
## Task Notation
| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup
- [x] T001 Keep the approved Watch page 1:1 (`design-system/approved/watch-page/`). Verify: `shasum -a 256 -c SHA256SUMS` in that folder names no failure.
- [ ] T002 Move the approved parts, `controls.css` and `tokens.css` into the library (`design-system/library/`). Verify: the mockup of the large card holds no copy of them.
- [ ] T003 Lay the library under every mockup (`specs/016-build-loop/001-graph/design/preview/shoot.mjs`). Verify: the pictures of the Watch page equal those from before the move.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [ ] T004 Check the library for sizes, colours, icons, copies and live use (`design-system/scripts/check-library.mjs`). Verify: one planted fault per rule fails, and the clean tree passes.
- [ ] T005 Export the approved tokens (`design-system/scripts/tokens-export.mjs`). Verify: `--check` passes for both token files.
- [ ] T006 Describe the approved palette and the control values (`design-system/DESIGN.md`, `design-system/guides/`). Verify: each new token has a meaning, and words reach a contrast of 4.5 to 1.
- [ ] T007 Add the approved look to the page of each part, and a page for `ControlGroup` (`design-system/components/`). Verify: 12 pages show it in light and dark.
- [ ] T008 Let the build step reach inline styles (`app/frontend/px-to-rem.ts`). Verify: the 21 sizes come out in rem and pages look the same.
- [ ] T009 Draw PillButton, Chip and FilterChips on the new base and show them to the owner (`specs/016-build-loop/001-graph/design/`). Verify: the owner says yes.
- [ ] T010 Bring the large card of the Watch page into the library (`design-system/library/`). Verify: its part page shows it on desktop and phone.
- [ ] T011 Tell a builder to take parts from the library (`sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `fork/check-skills.sh` passes.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [ ] T012 Take the stale pictures of the design system again (`design-system/pictures.json`). Verify: `node design-system/scripts/check.mjs` prints `design check: ok`.
- [ ] T013 Prove that no live page changed (`app/frontend/src/`). Verify: `git diff --stat 2a75168ad -- app/frontend/src` names only `Icon.svelte`, its two callers `TitleHero.svelte` and `LibraryPoster.svelte` with the renamed prop, and the test of the build step.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria
- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] The design check is green
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References
- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Mockups**: See `../001-graph/design/README.md`
<!-- /ANCHOR:cross-refs -->
