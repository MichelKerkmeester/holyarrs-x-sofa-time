---
title: "Tasks: Phase 5: Save and share image"
description: "Ordered tasks to add the Wrapped image model, PNG canvas export, Save and Share controls, message keys, Playwright checks, design-system Viewing activity page update and code skill reference update."
trigger_phrases:
  - "save and share image tasks"
  - "wrapped card png export checklist"
  - "phase 5 save and share image tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: Save and share image

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. Build and e2e tasks need a path without spaces because `precompress.mjs` and `server-words.mjs` read an encoded path. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T018 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the Wrapped card, Viewing activity page and month Playwright spec exist from phases 003 and 004 (`app/frontend/src/lib/mediaservers/WrappedCard.svelte`, `app/frontend/src/lib/mediaservers/ViewingActivity.svelte`, `app/tests/mediaservers/month.spec.ts`). Verify: `ls app/frontend/src/lib/mediaservers/WrappedCard.svelte app/frontend/src/lib/mediaservers/ViewingActivity.svelte app/tests/mediaservers/month.spec.ts` prints three paths.
- [ ] T002 Confirm the message file and module index exist from phases 002 and 003 (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`, `app/frontend/src/lib/mediaservers/index.ts`). Verify: `test -s app/frontend/src/lib/core/i18n/messages/en/mediaservers.json && test -s app/frontend/src/lib/mediaservers/index.ts && echo present` prints `present`.
- [ ] T003 Confirm the repository path has no space for the web build. Verify: `pwd | grep -c ' ' | tr -d ' '` prints `0`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the image module with `toWrappedImageModel`, `wrappedFilename`, `supportsFileShare`, `drawWrappedImage`, `renderWrappedPng` and the whitelisted types (`app/frontend/src/lib/mediaservers/wrapped-image.ts`). Verify: `rg -n 'export function toWrappedImageModel' app/frontend/src/lib/mediaservers/wrapped-image.ts` prints one line.
- [ ] T005 Write the node tests for model whitelist, poisoned source, filenames, share capability states, drawing calls and fake canvas PNG (`app/frontend/src/lib/mediaservers/wrapped-image.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts` exits 0.
- [ ] T006 Write `WrappedActions.svelte` with Save image, conditional Share image, error alert and `Button` part (`app/frontend/src/lib/mediaservers/WrappedActions.svelte`). Verify: `rg -n 'data-testid="wrapped-save"' app/frontend/src/lib/mediaservers/WrappedActions.svelte` prints one line.
- [ ] T007 Export `WrappedActions` and the image helpers and types from the module index (`app/frontend/src/lib/mediaservers/index.ts`). Verify: `rg -n 'WrappedActions' app/frontend/src/lib/mediaservers/index.ts` prints one line.
- [ ] T008 Add the six button, message and footer keys (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`). Verify: `rg -c 'mediaservers.month.wrapped.actions.' app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` prints `6`.
- [ ] T009 Pass `WrappedActions` into the Wrapped view (`app/frontend/src/lib/mediaservers/ViewingActivity.svelte`). Verify: `rg -n 'WrappedActions' app/frontend/src/lib/mediaservers/ViewingActivity.svelte` prints at least one line.
- [ ] T010 Extend the month Playwright spec with Save download PNG signature, the saved message, Share stub states, user activation at the share call, a cancelled share, a picture that fails, axe, phone width and right to left checks (`app/tests/mediaservers/month.spec.ts`). Verify: `rg -n 'wrapped-save' app/tests/mediaservers/month.spec.ts` prints one line.
- [ ] T011 Update the design-system Viewing activity page doc, screenshots and `pictures.json`, and the frontend traps reference of the code skill (`design-system/pages/viewing-activity/README.md`, `design-system/pages/viewing-activity/screenshots/`, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`). Verify: `rg -l "Save image" design-system/pages/viewing-activity/README.md fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md | wc -l | tr -d ' '` prints `2`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the image unit tests (`wrapped-image.test.ts`). Verify: `npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts` exits 0.
- [ ] T013 Run the full frontend test, type check and lint (`app/frontend`). Verify: `npm --prefix app/frontend run test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint` exits 0.
- [ ] T014 Build the web app and run the month Playwright project (`app/tests/mediaservers/month.spec.ts`). Verify: `npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month` exits 0.
- [ ] T017 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T015 Run the design-system check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T016 Run the skill citation and wording check (`fork/sk-code--holyarrs` linked at `.skilled/skills/local-sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- [ ] T019 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Save image downloads a valid `wrapped-YYYY-MM.png`, Share image appears only where the browser allows files, the image shows the card and no server name, host or origin, and the `month` Playwright project, design-system check and skill citation check pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../004-wrapped-card/spec.md`
- **Successor phase**: See `../006-stored-month-summaries/spec.md`
- **Month API**: See `../002-month-read-api/spec.md`
- **Month screen**: See `../003-your-month-screen/spec.md`
- **Research**: See `../001-research-activity-and-wrapped/research/research.md`
- **Concept**: See `../../context/holyarrs/concept/feature-09.md`
- **Design system**: See `../../002-holyarrs-design-system/spec.md`
- **Code skill**: See `../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
