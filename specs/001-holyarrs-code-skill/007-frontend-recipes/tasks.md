---
title: "Tasks: Phase 7: frontend-recipes"
description: "Write frontend recipes for pages, modules, messages, state, tokens and right-to-left rules, shared parts and tests, then route and validate them."
trigger_phrases:
  - "holyarrs frontend recipes tasks"
  - "holyarrs add a page module messages tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: frontend-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker, written before the task id when a task can run beside others |
| `B` | Blocked marker, written before the task id when a task waits on another |

**Variables**: `S` is `fork/sk-code--holyarrs`. `V` is the command `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md`.

**Task Format**: T### description of one task with its file path, then a Verify line with a command and its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 002 scaffold exists (`fork/sk-code--holyarrs/ROUTER.md`, `.skilled/skills/local-sk-code--holyarrs`). Verify: `test -f fork/sk-code--holyarrs/ROUTER.md && test -L .skilled/skills/local-sk-code--holyarrs && echo ok` prints `ok`.
- [ ] T002 Confirm the frontend rules and counts (`app/frontend/src/lib/core/structure.test.ts`, `app/frontend/src/lib/core/i18n/messages/en`). Verify: `rg -n 'MAX_CORE_FILES|ROUTE_TEST_FOLDERS' app/frontend/src/lib/core/structure.test.ts | wc -l` prints `5`.
- [ ] T003 Confirm the design system folder path and check command (`specs/context/decisions/review-notes.md`). Verify: `rg -n 'design-system/scripts/check.mjs' specs/context/decisions/review-notes.md` prints one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the page recipe (`fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`). Verify: `rg -q 'structure-graph' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && rg -q 'phone-audit' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && rg -q 'messages/en' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && echo ok` prints `ok`.
- [ ] T005 Write the module recipe (`fork/sk-code--holyarrs/recipes/frontend/add-a-module.md`). Verify: `rg -q 'index.ts' fork/sk-code--holyarrs/recipes/frontend/add-a-module.md && rg -q 'LAYER' fork/sk-code--holyarrs/recipes/frontend/add-a-module.md && rg -q 'routeModule' fork/sk-code--holyarrs/recipes/frontend/add-a-module.md && echo ok` prints `ok`.
- [ ] T006 Write the messages recipe (`fork/sk-code--holyarrs/recipes/frontend/add-messages.md`). Verify: `rg -q 'page-words.mjs' fork/sk-code--holyarrs/recipes/frontend/add-messages.md && rg -q 'pack-lang.mjs' fork/sk-code--holyarrs/recipes/frontend/add-messages.md && rg -q 'server-words.mjs' fork/sk-code--holyarrs/recipes/frontend/add-messages.md && echo ok` prints `ok`.
- [ ] T007 Write the state recipe (`fork/sk-code--holyarrs/recipes/frontend/add-state.md`). Verify: `rg -q 'onSignedOut' fork/sk-code--holyarrs/recipes/frontend/add-state.md && rg -q 'SvelteSet' fork/sk-code--holyarrs/recipes/frontend/add-state.md && rg -q 'vi.fn' fork/sk-code--holyarrs/recipes/frontend/add-state.md && echo ok` prints `ok`.
- [ ] T008 Write the token and right-to-left recipe (`fork/sk-code--holyarrs/recipes/frontend/change-token-or-rtl.md`). Verify: `rg -q 'tokens.css' fork/sk-code--holyarrs/recipes/frontend/change-token-or-rtl.md && rg -q 'noSidewaysScroll' fork/sk-code--holyarrs/recipes/frontend/change-token-or-rtl.md && rg -q 'design-system/scripts/check.mjs' fork/sk-code--holyarrs/recipes/frontend/change-token-or-rtl.md && echo ok` prints `ok`.
- [ ] T009 Write the shared UI part recipe (`fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'ui-usage' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md && rg -q 'design-system/scripts/check.mjs' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
- [ ] T010 Write the test recipe (`fork/sk-code--holyarrs/recipes/frontend/add-test.md`). Verify: `rg -q 'testMatch' fork/sk-code--holyarrs/recipes/frontend/add-test.md && rg -q 'axe' fork/sk-code--holyarrs/recipes/frontend/add-test.md && rg -q 'test:e2e:phone-audit' fork/sk-code--holyarrs/recipes/frontend/add-test.md && echo ok` prints `ok`.
- [ ] T011 Check that no recipe was written for a single planned feature (`fork/sk-code--holyarrs/`). Verify: `test -z "$(find fork/sk-code--holyarrs -name 'feature-*')" && echo ok` prints `ok`.
- [ ] T012 Add the joint update rule for a screen or shared rule change to the page, token and UI part recipes (`fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `change-token-or-rtl.md`, `add-ui-part.md`). Verify: `rg -l 'design-system/scripts/check.mjs' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md fork/sk-code--holyarrs/recipes/frontend/change-token-or-rtl.md fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md | wc -l` prints `3`.
- [ ] T013 Route the new prompts in the skill router (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-a-page' fork/sk-code--holyarrs/ROUTER.md && rg -q 'add-ui-part' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T014 Write the phase changelog (`fork/sk-code--holyarrs/changelog/v0.1.5.0.md`). Verify: `test -f fork/sk-code--holyarrs/changelog/v0.1.5.0.md && echo present` prints `present`.
- [ ] T022 Add the page states and the focus rule to the page recipe (`fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`). Verify: `rg -q 'loading' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && rg -q 'focus' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Check the skill contract frontmatter name and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T016 Run the private surface probes after the recipes are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T017 Check the required frontend recipe terms (`fork/sk-code--holyarrs/recipes/frontend`). Verify: `rg -n 'index.ts|messages/en|playwright|structure-graph' .skilled/skills/local-sk-code--holyarrs/recipes/frontend/*.md` finds all four terms.
- [ ] T018 Check the UI part recipe names the shared parts to reuse (`fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'Button' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md && rg -q 'Sheet' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
- [ ] T019 Check no temporary filler remains in the phase files (`specs/001-holyarrs-code-skill/007-frontend-recipes`). Verify: `rg -n 'TBD|TODO' specs/001-holyarrs-code-skill/007-frontend-recipes/spec.md specs/001-holyarrs-code-skill/007-frontend-recipes/plan.md specs/001-holyarrs-code-skill/007-frontend-recipes/tasks.md` prints no lines.
- [ ] T020 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`fork/sk-code--holyarrs/recipes/frontend/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/recipes/frontend/*.md` prints no lines.
- [ ] T021 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The skill contract check passes and the private surface probes detect `HOLYARRS`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---
