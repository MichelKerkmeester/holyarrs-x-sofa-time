---
title: "Tasks: Phase 4: wrapped-card"
description: "Ordered tasks for the Wrapped card, from summary helpers and the card part to the page mount, messages, browser tests, design system docs and recipe."
trigger_phrases:
  - "wrapped card tasks"
  - "month summary card tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: wrapped-card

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

**Task Format**: `T###`, optional `P`, description, `(file path)` and `Verify: <command>` with its expected output. This phase declares no Watch Set, so no commit tag is appended to a task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T019 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the block and state exist (`app/frontend/src/lib/mediaservers/ViewingActivity.svelte`). Verify: `test -f app/frontend/src/lib/mediaservers/ViewingActivity.svelte && test -f app/frontend/src/lib/mediaservers/month.svelte.ts && echo present` prints `present`.
- [ ] T002 Confirm the brand mark part exists (`app/frontend/src/lib/ui/BrandMark.svelte`). Verify: `test -f app/frontend/src/lib/ui/BrandMark.svelte && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the Wrapped helpers to the month state (`app/frontend/src/lib/mediaservers/month.svelte.ts`). Verify: `rg -n 'wrappedHasData|busiestDayLabel' app/frontend/src/lib/mediaservers/month.svelte.ts` prints two export lines.
- [ ] T004 Create the Wrapped view with artwork, three numbers, three tiles, five pages and close (`app/frontend/src/lib/mediaservers/WrappedCard.svelte`). Verify: `rg -n 'BrandMark|mostWatched|busiestDay|topGenre|backdrop' app/frontend/src/lib/mediaservers/WrappedCard.svelte` prints at least five lines.
- [ ] T005 Export `WrappedCard` and the helpers from the module boundary (`app/frontend/src/lib/mediaservers/index.ts`). Verify: `rg -n 'WrappedCard' app/frontend/src/lib/mediaservers/index.ts` prints one export line.
- [ ] T006 Add the Open button and the line for the running month (`app/frontend/src/lib/mediaservers/ViewingActivity.svelte`). Verify: `rg -n 'WrappedCard|wrappedHasData|wrapped\.later' app/frontend/src/lib/mediaservers/ViewingActivity.svelte` prints at least three lines.
- [ ] T007 Add the English keys under `mediaservers.month.wrapped` (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`). Verify: `node -e "console.log(['mediaservers.month.wrapped.title','mediaservers.month.wrapped.open','mediaservers.month.wrapped.mostWatched','mediaservers.month.noTitle','mediaservers.month.wrapped.counted'].every(k=>typeof require('./app/frontend/src/lib/core/i18n/messages/en/mediaservers.json')[k]==='string'))"` prints `true`.
- [ ] T008 Add the Wrapped card browser cases for every element of the pictures, the five pages, fewer pages for missing facts, tap and arrow-key movement in both directions, the account without a display name, own picture addresses, no second request, missing title and genre, a show outside the Library, running and empty month, phone, light, dark, RTL, keyboard close and accessibility (`app/tests/mediaservers/month.spec.ts`). Verify: `rg -n "test\('.*Wrapped" app/tests/mediaservers/month.spec.ts` prints at least four matching test lines.
- [ ] T009 Update the design system page docs, refresh the four page screenshots and `pictures.json`, and add what the view teaches to the UI part recipe of the code skill: `design-system/pages/viewing-activity/README.md`, `design-system/pages/viewing-activity/screenshots/desktop-light.png`, `desktop-dark.png`, `phone-light.png`, `phone-dark.png`, `design-system/pictures.json` and `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md` (`design-system/` and `fork/sk-code--holyarrs/`). Verify: `(node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .)` exits 0 and prints `citations: ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the frontend unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T011 Run Svelte and TypeScript checks (`app/frontend`). Verify: `(npm --prefix app/frontend run check)` exits 0 with no warnings.
- [ ] T012 Run the frontend linter (`app/frontend`). Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T013 Build the web app and run the word check (`app/frontend`). Verify: `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- [ ] T014 Run the month browser tests including the Wrapped card cases (`app/tests/mediaservers/month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=month)` exits 0.
- [ ] T018 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T015 Check the design system folder (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T016 Run the skill citation and wording check (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- [ ] T017 Prove phase 005 is not added early (`app/frontend/src/lib/mediaservers/WrappedCard.svelte`). Verify: `rg -n 'canShare|toBlob' app/frontend/src/lib/mediaservers/WrappedCard.svelte` exits 1.
- [ ] T020 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
