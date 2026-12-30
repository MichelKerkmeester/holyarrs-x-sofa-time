---
title: "Tasks: Poster grid view"
description: "Ordered tasks to add PosterCell, saved view helpers and tests, the Watch view switch and grid render, message keys, the grid browser spec, design system pictures and code skill state rules."
trigger_phrases:
  - "poster grid view tasks"
  - "phase 4 poster grid view checklist"
  - "watch poster cards tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: poster-grid-view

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every Verify command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T017 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the Watch page and helper from phase 3 exist (`app/frontend/src/routes/watch/+page.svelte`, `app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `ls app/frontend/src/routes/watch/+page.svelte app/frontend/src/lib/mediafiles/watch-view.ts` prints two paths.
- [ ] T002 Confirm `watch.view` is already in the view name union (`app/frontend/src/lib/core/views.svelte.ts`). Verify: `rg -n "'watch.view'" app/frontend/src/lib/core/views.svelte.ts` prints one line.
- [ ] T003 Confirm the Watch design system page and code skill files exist (`design-system/pages/watch/README.md`, `fork/sk-code--holyarrs`). Verify: `ls design-system/pages/watch/README.md fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md fork/sk-code--holyarrs/references/frontend/state-and-runes.md` prints three paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add `WatchView`, `watchViewKey`, `defaultView`, `viewFromAddress`, `readView`, `saveView` and `startView` to the Watch helper, save picks through `views.set('watch.view', value)` as `pickView` does in `calendar-scroll.svelte.ts:331`, and add `watch.view` to `viewNames` with its test (`app/frontend/src/lib/mediafiles/watch-view.ts`, `app/backend/internal/accounts/saved_views.go`, `app/backend/internal/accounts/saved_views_test.go`). Verify: `rg -n 'export type WatchView|export function readView|export function saveView|export function startView|views.set' app/frontend/src/lib/mediafiles/watch-view.ts` prints at least five lines and `(go test ./app/backend/internal/accounts -run TestMyViews)` exits 0.
- [ ] T005 Add Vitest tests for view address, account saved pick over session, session fallback, save and default list (`app/frontend/src/lib/mediafiles/watch-view.test.ts`). Verify: `(cd app/frontend && npx vitest run src/lib/mediafiles/watch-view.test.ts)` exits 0.
- [ ] T006 Create the poster card part with poster and progress line, name, next episode code, episodes left, progress bar with aired count wording, server state and the short phone form (`app/frontend/src/lib/mediafiles/PosterCell.svelte`). Verify: `rg -n 'ProgressBar|watch\.progress|stateKey' app/frontend/src/lib/mediafiles/PosterCell.svelte` prints at least three lines.
- [ ] T007 Add the grid and list view switch, one icon button below 768 px, and render `PosterCell` in grid mode on the Watch page (`app/frontend/src/routes/watch/+page.svelte`). Verify: `rg -n 'PosterCell|UpNextRow|views\\.set\\(.watch\\.view' app/frontend/src/routes/watch/+page.svelte` prints at least three lines.
- [ ] T008 Export `PosterCell`, the `WatchView` type and the view helpers from the mediafiles module (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n 'PosterCell' app/frontend/src/lib/mediafiles/index.ts` prints one line.
- [ ] T009 Add view switch and card words, including the aired count wording, to the Watch message file (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `rg -n 'watch.viewLabel|watch.viewList|watch.viewGrid|watch.cardNext' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints at least four lines.
- [ ] T010 Create the Watch grid browser spec for cards, view switch, saved pick on reload and in a second browser context, phone width, one tab stop per card with its accessible name, and right to left (`app/tests/upnext/watch-grid.spec.ts`). Verify: `ls app/tests/upnext/watch-grid.spec.ts` prints the path.
- [ ] T011 Update the design system Watch page doc and pictures and the code skill part and state references in the same commit (`design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`). Verify: `rg -n 'watch.view' design-system/pages/watch/README.md fork/sk-code--holyarrs/references/frontend/state-and-runes.md` prints at least two lines, `find design-system/pages/watch/screenshots -type f | wc -l` prints `4`, and `rg -n 'PosterCell' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md` prints one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the frontend checks, lint, unit tests and build (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- [ ] T013 Run the Watch browser project for both list and grid specs (`app/frontend/playwright.config.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] T014 Run the phone audit with the grid screen (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T016 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T015 Run the design system check and the code skill checks (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs)` exits 0, `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0, and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T018 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `watch-grid.spec.ts` passes, the `watch.view` pick survives reload and a second browser context, and `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../003-watch-page-list-view/spec.md`
- **Successor phase**: See `../005-split-days-setting/spec.md`
- **Later groups phase**: See `../006-watch-page-groups/spec.md`
- **Later actions phase**: See `../007-download-ask-and-panel/spec.md`
- **Code skill topic**: See `../../001-holyarrs-code-skill/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---
