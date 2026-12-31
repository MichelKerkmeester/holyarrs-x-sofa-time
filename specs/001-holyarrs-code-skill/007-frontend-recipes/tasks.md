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

**Variables**: `S` is `sk-code--holyarrs`. `V` is the command `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md`.

**Task Format**: T### description of one task with its file path, then a Verify line with a command and its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the phase 002 scaffold exists (`sk-code--holyarrs/ROUTER.md`, `.skilled/skills/local-sk-code--holyarrs`). Verify: `test -f sk-code--holyarrs/ROUTER.md && test -L .skilled/skills/local-sk-code--holyarrs && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [x] T002 Confirm the frontend rules and counts (`app/frontend/src/lib/core/structure.test.ts`, `app/frontend/src/lib/core/i18n/messages/en`). Verify: `rg -n 'MAX_CORE_FILES|ROUTE_TEST_FOLDERS' app/frontend/src/lib/core/structure.test.ts | wc -l` prints `5`.
  Evidence: run from the repository root. Prints `5`, exit 0.
- [x] T003 Confirm the design system folder path and check command (`specs/context/decisions/review-notes.md`). Verify: `rg -n 'design-system/scripts/check.mjs' specs/context/decisions/review-notes.md` prints one line.
  Evidence: run from the repository root. Prints one line, line 22, exit 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the page recipe (`sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `rg -q 'structure-graph' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -q 'phone-audit' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -q 'messages/en' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && echo ok` prints `ok`.
  Evidence: not this worker's part. The other worker of this phase writes this file in their own copy. It is absent here, so this verify stays red in this copy.
- [ ] T005 Write the module recipe (`sk-code--holyarrs/references/recipes/frontend/add-a-module.md`). Verify: `rg -q 'index.ts' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && rg -q 'LAYER' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && rg -q 'routeModule' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [ ] T006 Write the messages recipe (`sk-code--holyarrs/references/recipes/frontend/add-messages.md`). Verify: `rg -q 'page-words.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && rg -q 'pack-lang.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && rg -q 'server-words.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [ ] T007 Write the state recipe (`sk-code--holyarrs/references/recipes/frontend/add-state.md`). Verify: `rg -q 'onSignedOut' sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -q 'SvelteSet' sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -q 'vi.fn' sk-code--holyarrs/references/recipes/frontend/add-state.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [x] T008 Write the token and right-to-left recipe (`sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md`). Verify: `rg -q 'tokens.css' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && rg -q 'noSidewaysScroll' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && rg -q 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && echo ok` prints `ok`.
  Evidence: file written with 14 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0. Every cited path and line range was opened and read at release 1.4.26.
- [x] T009 Write the shared UI part recipe (`sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'ui-usage' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -q 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
  Evidence: file written with 24 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0.
- [x] T010 Write the test recipe (`sk-code--holyarrs/references/recipes/frontend/add-test.md`). Verify: `rg -q 'testMatch' sk-code--holyarrs/references/recipes/frontend/add-test.md && rg -q 'axe' sk-code--holyarrs/references/recipes/frontend/add-test.md && rg -q 'test:e2e:phone-audit' sk-code--holyarrs/references/recipes/frontend/add-test.md && echo ok` prints `ok`.
  Evidence: file written with 20 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0.
- [x] T011 Check that no recipe was written for a single planned feature (`sk-code--holyarrs/`). Verify: `test -z "$(find sk-code--holyarrs -name 'feature-*')" && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [ ] T012 Add the joint update rule for a screen or shared rule change to the page, token and UI part recipes (`sk-code--holyarrs/references/recipes/frontend/add-a-page.md`, `change-token-or-rtl.md`, `add-ui-part.md`). Verify: `rg -l 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/add-a-page.md sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md sk-code--holyarrs/references/recipes/frontend/add-ui-part.md | wc -l` prints `3`.
  Evidence: this worker wrote the rule into `change-token-or-rtl.md` and `add-ui-part.md`. The verify prints `2` in this copy because `add-a-page.md` is the other worker's file and is absent here. The task stays open until both copies are merged.
- [x] T013 Route the new prompts in the skill router (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-a-page' sk-code--holyarrs/ROUTER.md && rg -q 'add-ui-part' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
  Evidence: one `FRONTEND_RECIPE` block added in one contiguous edit of 16 insertions and no deletions, because two other phases edit the same file at the same time. The block names all seven recipes. Verify prints `ok`, exit 0. The router version and the machine router pseudocode were left unchanged per the dispatch.
- [x] T014 Write the phase changelog (`sk-code--holyarrs/changelog/v0.1.5.0.md`). Verify: `test -f sk-code--holyarrs/changelog/v0.1.5.0.md && echo present` prints `present`.
  Evidence: file written. Verify prints `present`, exit 0.
- [ ] T022 Add the page states and the focus rule to the page recipe (`sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `rg -q 'loading' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -q 'focus' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T015 Check the skill contract frontmatter name and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
  Evidence: run from the repository root after the recipes were added. Prints `ok`, exit 0.
- [x] T016 Run the private surface probes after the recipes are added (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [ ] T017 Check the required frontend recipe terms (`sk-code--holyarrs/references/recipes/frontend`). Verify: `rg -n 'index.ts|messages/en|playwright|structure-graph' .skilled/skills/local-sk-code--holyarrs/references/recipes/frontend/*.md` finds all four terms.
  Evidence: three of the four terms are found in this copy (`messages/en`, `playwright`, `structure-graph`). `index.ts` sits in the other worker's recipes, which are absent here. The verify stays red in this copy until both copies are merged.
- [x] T018 Check the UI part recipe names the shared parts to reuse (`sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'Button' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -q 'Sheet' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [ ] T019 Check no temporary filler remains in the phase files (`specs/001-holyarrs-code-skill/007-frontend-recipes`). Verify: `rg -n 'TBD|TODO' specs/001-holyarrs-code-skill/007-frontend-recipes/spec.md specs/001-holyarrs-code-skill/007-frontend-recipes/plan.md specs/001-holyarrs-code-skill/007-frontend-recipes/tasks.md` prints no lines.
  Evidence: the verify cannot pass as written. It matches its own task text, because the literal string `TBD|TODO` stands inside the Verify command on the T019 line of `tasks.md`. The search finds no filler in `spec.md` or `plan.md`. The task text was left unchanged because the completion commands are the contract. This spec bug is reported to the owner.
- [x] T020 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`sk-code--holyarrs/references/recipes/frontend/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/frontend/*.md` prints no lines.
  Evidence: run from the repository root over the three files present in this copy. Prints no lines. All 58 tags also passed the line-range parser of goal criterion 1 with zero bad citations. The other worker's four files are absent here.
- [x] T021 Commit the change and push nothing (`sk-code--holyarrs/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: committed on this machine with `git add` of this worker's files only and `git commit -F`. Nothing pushed. Verify prints `ok`, exit 0 after the commit.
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
