---
title: "Tasks: Watch page groups"
description: "Ordered tasks to add the Watch page recent and away groups, the most recent show header, the owner split control, tests, design system updates and code skill notes."
trigger_phrases:
  - "watch page groups tasks"
  - "up next recent and away tasks"
  - "phase 6 watch page groups tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: watch-page-groups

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

`R` is `.`, the root of the repository. `K` is `fork/sk-code--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command with its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the phase 3 and 4 Watch page files exist and the phase 6 components are absent (`app/frontend/src/routes/watch/+page.svelte`). Verify: `test -f app/frontend/src/routes/watch/+page.svelte && test -f app/frontend/src/lib/mediafiles/PosterCell.svelte && test -f app/frontend/src/lib/core/i18n/messages/en/watch.json` exits 0 and `ls app/frontend/src/lib/mediafiles/UpNextHero.svelte app/frontend/src/lib/mediafiles/SplitDaysControl.svelte 2>&1` reports both missing.
- [ ] T002 Confirm the phase 2 and 5 backend routes and the design system page doc exist (`app/backend/internal/mediaservers/routes_upnext.go`, `design-system/pages/watch/README.md`). Verify: `rg -n "settings/up-next|my/up-next" app/backend/internal/mediaservers/routes_upnext.go app/backend/internal/mediaservers/routes.go` prints at least two lines and `test -f design-system/pages/watch/README.md` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add `splitWatch`, `parseSplitDays` and `filterShows` beside the existing helpers using the phase 3 `UpNextShow` type (`app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `rg -n "export function splitWatch|export function parseSplitDays|export function filterShows" app/frontend/src/lib/mediafiles/watch-view.ts` prints three lines.
- [ ] T004 Add unit tests for recent, away, cutoff edge, missing date, invalid date, hero choice, hero kept in group, order, the 1 to 3650 parse check and the filter cases (`app/frontend/src/lib/mediafiles/watch-view.test.ts`). Verify: `(npm --prefix app/frontend run test -- watch-view.test.ts)` prints a pass and exits 0.
- [ ] T005 Create the header for the most recent show with backdrop, logo or name, next episode, episodes left, counts, server state, title link and the three snippets (`app/frontend/src/lib/mediafiles/UpNextHero.svelte`). Verify: `test -f app/frontend/src/lib/mediafiles/UpNextHero.svelte && rg -n "watch.hero" app/frontend/src/lib/mediafiles/UpNextHero.svelte` prints at least two lines.
- [ ] T006 Create the split control with a read-only line when `editable` is false and a number input and Save button when true (`app/frontend/src/lib/mediafiles/SplitDaysControl.svelte`). Verify: `rg -n "settings/up-next|parseSplitDays|watch.split.readOnly" app/frontend/src/lib/mediafiles/SplitDaysControl.svelte` prints at least three lines.
- [ ] T007 Add the group, hero, filter and split control keys to the English message file (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `rg -c '"watch\.(groups|hero|split|filter)\.' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints `24`.
- [ ] T008 Wire the hero, the heading link, "View all" and the groups of the desktop grid into the page, set days from `answer.days` with fallback 30 (`app/frontend/src/routes/watch/+page.svelte`). Verify: `rg -n "splitWatch|UpNextHero|watch/up-next|watch-group-recent|watch-group-away" app/frontend/src/routes/watch/+page.svelte` prints at least five lines.
- [ ] T009 Export the three components and three helpers through the module index (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n "UpNextHero|UpNextFilter|SplitDaysControl|splitWatch|parseSplitDays|filterShows" app/frontend/src/lib/mediafiles/index.ts` prints at least four lines.
- [ ] T010 Add the Playwright spec for groups, the Up next page with filter and search (also the no-match text and Clear filters), hero with aired count wording and unchanged after a refresh, owner save, refused value, failed save, member read-only, the phone back button and folded groups, at desktop and phone widths (`app/tests/upnext/watch-groups.spec.ts`). Verify: `rg -n "watch-group-recent|watch-group-away|watch-hero|watch-split-days" app/tests/upnext/watch-groups.spec.ts` prints at least four lines.
- [ ] T011 Update the design system page doc and capture its four fresh screenshots, then update the code skill state recipe and test reference in the same commit (`design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `fork/sk-code--holyarrs/recipes/frontend/add-state.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -n "Watching recently|Haven't watched" design-system/pages/watch/README.md` prints two lines, `ls design-system/pages/watch/screenshots/desktop-light.png design-system/pages/watch/screenshots/desktop-dark.png design-system/pages/watch/screenshots/phone-light.png design-system/pages/watch/screenshots/phone-dark.png` prints four paths, and `rg -n "splitWatch|watch-groups" fork/sk-code--holyarrs/recipes/frontend/add-state.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints lines in both files.
- [ ] T018 Create the filter part and the Up next page with sort, filter, groups, split days control and phone search (`app/frontend/src/lib/mediafiles/UpNextFilter.svelte`, `app/frontend/src/routes/watch/up-next/+page.svelte`, `lib/mediafiles/PosterCell.svelte`). Verify: `rg -n "UpNextFilter|SplitDaysControl|filterShows|setTopCrumbs" app/frontend/src/routes/watch/up-next/+page.svelte` prints at least four lines.
- [ ] T019 Give the new screen its part and audit it, and add its design system folder (`app/backend/internal/core/parts/table_screens.go`, `app/tests/whole-app/phone-audit.spec.ts`, `design-system/pages/watch/up-next/`, `design-system/pages/pages.json`). Verify: `rg -n '"/watch/up-next":' app/backend/internal/core/parts/table_screens.go` prints one line, `(go test ./app/backend/internal/core/parts)` exits 0 and `(node design-system/scripts/check.mjs)` prints `design check: ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the web type check and lint (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run check)` exits 0 and `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T013 Run the web unit tests and build (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run test)` exits 0 and `(npm --prefix app/frontend run build)` exits 0.
- [ ] T014 Run the watch e2e project (`app/tests/upnext/watch-groups.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] T015 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T020 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T016 Run the design system check (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` prints `design check: ok` and exits 0.
- [ ] T017 Run the skill contract check and the citation checker (`fork/sk-code--holyarrs`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The Watch page shows the hero and both groups from the saved days, the owner can save a new split, the `watch` e2e and phone audit pass, and `node design-system/scripts/check.mjs` prints `design check: ok`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-up-next/research/research.md`
- **Predecessor**: See `../005-split-days-setting/`
- **Successor**: See `../007-download-ask-and-panel/`
<!-- /ANCHOR:cross-refs -->

---
