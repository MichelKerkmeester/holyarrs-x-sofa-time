---
title: "Tasks: Phase 9: phone-bar-and-polish"
description: "Task Format: T### P? Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "phone bar and polish tasks"
  - "title page phone bar tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: phone-bar-and-polish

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

**Task Format**: `T### P? Description (file path). Verify: <command> prints <expected output>`. A checked task appends the verified commit and digest when a Watch Set is declared. This packet declares no Watch Set.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T027 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the earlier title page controls and `TitleHeroActions.svelte` exist (`app/frontend/src/lib/discover/`). Verify: `ls app/frontend/src/lib/discover/TitleHeroActions.svelte app/frontend/src/lib/discover/TitleDownloadButton.svelte app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte app/frontend/src/lib/discover/TitleWatchedButton.svelte app/frontend/src/lib/discover/TitleListButton.svelte app/frontend/src/lib/discover/TitleFavouriteButton.svelte` prints six paths.
- [ ] T002 Confirm the design system title page files and code skill files exist (`design-system/` and `fork/sk-code--holyarrs/`). Verify: `ls 'design-system/pages/title/[kind]/[tmdb]/README.md' design-system/pictures.json design-system/guides/controls.md fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` prints five paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the fixed phone bar with anchor observation, two past states, Download snippet, secondary control capsules and the `.ui-shell` `data-title-phone-bar` attribute set on mount and removed on destroy (`app/frontend/src/lib/discover/TitlePhoneBar.svelte`). Verify: `rg -n 'data-testid="title-phone-bar"|IntersectionObserver|data-title-actions|data-title-phone-bar' app/frontend/src/lib/discover/TitlePhoneBar.svelte` prints lines naming the bar test id, the observer, the default anchor and the shell attribute.
- [ ] T004 Add unit tests for phone bar visibility, before and after scroll states, callbacks, 44px targets and the shell attribute set and removed (`app/frontend/src/lib/discover/TitlePhoneBar.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitlePhoneBar.test.ts)` exits 0 and prints `Test Files  1 passed`.
- [ ] T005 Add the hero action row anchor without changing layout (`app/frontend/src/lib/ui/TitleHero.svelte`). Verify: `rg -n 'data-title-actions' app/frontend/src/lib/ui/TitleHero.svelte` prints one line.
- [ ] T006 Render the phone bar from the hero actions with the same Download, watched, lists and favourite props and the title key (`app/frontend/src/lib/discover/TitleHeroActions.svelte`). Verify: `rg -n 'TitlePhoneBar|titleKey' app/frontend/src/lib/discover/TitleHeroActions.svelte` prints three lines: import, mount and titleKey prop.
- [ ] T007 Add `TitleSidePanel.svelte` with its test (Where to watch, cast and crew with phone tabs, related links) and reserve room for the phone bar (`app/frontend/src/lib/discover/TitleSidePanel.svelte`, `app/frontend/src/lib/discover/TitleSidePanel.test.ts`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `rg -n 'title-where' app/frontend/src/lib/discover/TitleSidePanel.svelte` prints a line and `(npm --prefix app/frontend run test -- src/lib/discover/TitleSidePanel.test.ts)` exits 0.
- [ ] T008 Hide the main phone tab bar only while a title phone bar is present, using the shell `data-title-phone-bar` attribute and a plain phone rule that targets TabBar's `.ui-tabbar` with no `:has` selector (`app/frontend/src/routes/(frame)/AppShell.svelte`). Verify: `rg -n 'data-title-phone-bar|ui-tabbar' app/frontend/src/routes/'(frame)'/AppShell.svelte` prints at least two lines naming the attribute and the tab bar class, and `(npm --prefix app/frontend run test -- src/routes/'(frame)'/topbar-state.test.ts)` exits 0, and `! rg -q ':has\(' app/frontend/src/routes/'(frame)'/AppShell.svelte` exits 0.
- [ ] T009 Add the phone bar label and Where to watch heading messages (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -n '"discover\.phoneBar\.label"|"discover\.titlePage\.whereToWatch"' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints two lines.
- [ ] T010 Export `TitlePhoneBar` from the discover module (`app/frontend/src/lib/discover/index.ts`). Verify: `rg -n 'TitlePhoneBar' app/frontend/src/lib/discover/index.ts` prints one line.
- [ ] T024 Add the percentage and fill to the show Download button (`app/frontend/src/lib/discover/TitleDownloadButton.svelte`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitleDownloadButton.test.ts)` exits 0.
- [ ] T025 Give `TitleWatchedButton` its compact form, hide the hero row's first action on phone while the bar is there, and move toasts above the bar (`app/frontend/src/lib/discover/TitleWatchedButton.svelte`, `app/frontend/src/lib/discover/TitleHeroActions.svelte`, `app/frontend/src/routes/(frame)/ToastList.svelte`). Verify: `rg -n 'data-title-phone-bar' app/frontend/src/routes/'(frame)'/ToastList.svelte` prints a line and the `titlebuttons` spec sees one Download at 390 width and a toast that does not overlap the bar.
- [ ] T011 Extend the title page button e2e spec with the phone bar before and after scroll, Where to watch plain names, state mirror, light and dark, RTL and axe (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `rg -n 'title-phone-bar|title-where|axe' app/tests/discover/title-page-buttons.spec.ts` prints lines naming the bar, Where to watch and axe.
- [ ] T012 Add a title page phone audit with a fake metadata answer and update the not audited reason (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n 'title-phone-bar|title-where|metadata' app/tests/whole-app/phone-audit.spec.ts` prints lines naming the bar, Where to watch and the metadata fixture.
- [ ] T013 Update the design system title page README, screenshots, pictures manifest, controls guide, code skill recipe and `ui-tokens-rtl-a11y.md` in the same commit (`design-system/pages/title/[kind]/[tmdb]/README.md`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'TitlePhoneBar|whereToWatch' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md)` exits 0 and prints lines in both skill files.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Verify REQ-001 phone bar states, tab bar replacement and touch targets (`app/frontend/src/lib/discover/TitlePhoneBar.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/discover/TitlePhoneBar.test.ts)` exits 0 and prints `Test Files  1 passed` with the before and after scroll cases.
- [ ] T015 Verify REQ-002 phone bar actions mirror the hero controls (`app/tests/discover/title-page-buttons.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0 and prints passed title page tests.
- [ ] T016 Verify REQ-003 Where to watch plain service names (`app/frontend/src/lib/discover/TitleSidePanel.svelte`). Verify: `rg -n 'title-where|streaming|\.name' app/frontend/src/lib/discover/TitleSidePanel.svelte` prints at least three lines and no line includes an image in the Where to watch block.
- [ ] T017 Verify REQ-004 light, dark, phone, RTL and accessibility checks (`app/tests/whole-app/a11y.spec.ts`, `app/tests/whole-app/phone.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=a11y && npm --prefix app/frontend run e2e -- --project=phone)` exits 0 and prints passed tests.
- [ ] T026 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T018 Verify REQ-005 design system and code skill sync (`design-system/guides/controls.md`, `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `(node design-system/scripts/check.mjs && rg -n '44|safe-area|RTL' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md)` exits 0 and prints lines naming the touch target, safe area and RTL rules.
- [ ] T019 Verify REQ-006 structure check with no route or table change (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- [ ] T020 Verify REQ-006 line cap (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `(wc -l app/frontend/src/lib/discover/TitlePage.svelte | awk '{print $1}')` prints a number below 800.
- [ ] T021 Verify REQ-007 build, type check, lint and unit suite (`app/frontend`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0 and prints `Test Files` passed.
- [ ] T022 Verify REQ-007 phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and prints passed phone audit tests.
- [ ] T023 Verify REQ-007 citation checker (`specs/007-f02-title-page-buttons/009-phone-bar-and-polish`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T028 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No B blocked tasks remaining
- [ ] Manual verification passed
- [ ] `TitlePhoneBar.test.ts`, `titlebuttons`, `phone`, `a11y`, `phone-audit`, `node design-system/scripts/check.mjs` and `go test -tags structure ./app/backend/tools/structurecheck` pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
