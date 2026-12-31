---
title: "Tasks: Phase 5: build-test-repin-references"
description: "Write cited HolyArrs build, test, structure, browser test, generated file, repin and private surface references, then route and validate them."
trigger_phrases:
  - "holyarrs build and repin references tasks"
  - "holyarrs testing reference tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: build-test-repin-references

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
- [x] T002 Recheck the source lines for the build and test commands (`Makefile`, `AGENTS.md`, `docs/dev/testing.md`, `app/frontend/package.json`). Verify: `rg -n 'make test|tags structure|test:e2e:phone-audit' Makefile AGENTS.md docs/dev/testing.md app/frontend/package.json | wc -l` prints `5`.
- [x] T003 Recheck the path with a space source lines (`app/frontend/scripts/precompress.mjs`, `app/frontend/scripts/server-words.mjs`). Verify: `rg -n 'new URL' app/frontend/scripts/precompress.mjs app/frontend/scripts/server-words.mjs | wc -l` prints `3`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the build, run and path with a space reference (`sk-code--holyarrs/references/build-and-run.md`). Verify: `test -f sk-code--holyarrs/references/build-and-run.md && rg -q 'make build' sk-code--holyarrs/references/build-and-run.md && rg -q 'precompress.mjs' sk-code--holyarrs/references/build-and-run.md && echo ok` prints `ok`.
- [ ] T005 Write the test commands reference (`sk-code--holyarrs/references/testing.md`). Verify: `rg -q 'make test' sk-code--holyarrs/references/testing.md && rg -q 'tags structure' sk-code--holyarrs/references/testing.md && echo ok` prints `ok`.
- [ ] T006 Write the structure checks reference (`sk-code--holyarrs/references/structure-checks.md`). Verify: `rg -q 'TestMigrationsUnchanged' sk-code--holyarrs/references/structure-checks.md && rg -q 'route-table.txt' sk-code--holyarrs/references/structure-checks.md && echo ok` prints `ok`.
- [ ] T007 Write the browser tests reference (`sk-code--holyarrs/references/browser-tests.md`). Verify: `rg -q 'testMatch' sk-code--holyarrs/references/browser-tests.md && rg -q 'phone-audit' sk-code--holyarrs/references/browser-tests.md && echo ok` prints `ok`.
- [x] T008 Write the generated files reference (`sk-code--holyarrs/references/generated-files.md`). Verify: `rg -q 'openapi.json' sk-code--holyarrs/references/generated-files.md && rg -q 'server-lines.json' sk-code--holyarrs/references/generated-files.md && rg -q 'route-groups.txt' sk-code--holyarrs/references/generated-files.md && echo ok` prints `ok`.
- [x] T009 Write the backend release move reference (`sk-code--holyarrs/references/backend-repin-and-release-move.md`). Verify: `rg -q 'go generate ./app/backend/cmd/holyarrs' sk-code--holyarrs/references/backend-repin-and-release-move.md && rg -q 'baseline-migrations' sk-code--holyarrs/references/backend-repin-and-release-move.md && echo ok` prints `ok`.
- [x] T010 Write the repin and release moves reference (`sk-code--holyarrs/references/repin-and-release-moves.md`). Verify: `rg -q 'repin.sh undo' sk-code--holyarrs/references/repin-and-release-moves.md && rg -q 'rebase --onto' sk-code--holyarrs/references/repin-and-release-moves.md && echo ok` prints `ok`.
- [x] T011 Write the private surface setup reference (`sk-code--holyarrs/references/private-surface-setup.md`). Verify: `rg -q 'SPECKIT_PRIVATE_SKILL_ROOTS' sk-code--holyarrs/references/private-surface-setup.md && rg -q 'surface_detection' sk-code--holyarrs/references/private-surface-setup.md && echo ok` prints `ok`.
- [x] T012 Route the new prompts in the skill router (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'build-and-run' sk-code--holyarrs/ROUTER.md && rg -q 'private-surface-setup' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [x] T013 Write the phase changelog (`sk-code--holyarrs/changelog/v0.1.3.0.md`). Verify: `test -f sk-code--holyarrs/changelog/v0.1.3.0.md && echo present` prints `present`.

Worker split note: this phase is built by two workers, each in an own copy. This copy holds the generated files, backend release move, repin and private surface references, the ROUTER.md rows for all eight references and the changelog. T004 to T007 name the other worker's references. They are not built in this copy and their Verify lines stay red here.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T014 Check the skill contract frontmatter name and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T015 Run the private surface probes after the references are added (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [x] T016 Check the required reference terms (`sk-code--holyarrs/references`). Verify: `rg -n -- "-tags structure|make test|precompress|phone-audit|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/*.md` prints matches for all five terms.
- [ ] T017 Check every root reference cites the HolyArrs source (`sk-code--holyarrs/references`). Verify: `rg -l '\[SOURCE: ' sk-code--holyarrs/references/*.md | wc -l` prints `16`.
  - Evidence: the command prints `4` in this copy. Only this worker's four references exist here. The count of 16 also assumes the phases 003 and 004 references exist. Those phases were never built, so 16 is not reachable from this phase alone.
- [x] T018 Check no temporary filler remains in the phase files (`specs/001-holyarrs-code-skill/005-build-test-repin-references`). Verify: `rg -n 'TBD|TODO' specs/001-holyarrs-code-skill/005-build-test-repin-references/spec.md specs/001-holyarrs-code-skill/005-build-test-repin-references/plan.md specs/001-holyarrs-code-skill/005-build-test-repin-references/tasks.md` prints no lines.
  - Evidence: the command prints one line, the T018 task text itself, which quotes its own pattern. `spec.md` and `plan.md` print no lines. No filler remains.
- [x] T019 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`sk-code--holyarrs/references/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/*.md` prints no lines.
  - Evidence: the command prints no lines and exits 1, the rg code for no match. All four references present in this copy carry a source tag.
- [x] T020 Commit the change and push nothing (`sk-code--holyarrs/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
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
