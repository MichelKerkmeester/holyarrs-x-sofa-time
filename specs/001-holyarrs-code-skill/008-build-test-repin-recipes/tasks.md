---
title: "Tasks: Phase 8: build-test-repin-recipes"
description: "Ordered tasks to write four build, test and repin recipes, route them from the skill router and verify the phase."
trigger_phrases:
  - "build test repin recipes tasks"
  - "holyarrs build test repin recipes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: build-test-repin-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Mark | Meaning |
|------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the phase 005 build and test references exist (`sk-code--holyarrs/references/build-and-run.md`). Verify: `test -f sk-code--holyarrs/references/build-and-run.md && test -f sk-code--holyarrs/references/testing.md && echo ok` prints `ok`.
- [x] T002 Read the upstream build and phone commands before writing recipes (`app/frontend/package.json`). Verify: `rg -n '"build"|"test:e2e:phone-audit"' app/frontend/package.json` prints the lines at 9 and 16.
- [x] T003 Read the repin script rules before writing the move recipe (`fork/repin.sh`). Verify: `rg -n 'BRANCH=|rebase --abort|refs/repin' fork/repin.sh` prints the branch, abort and ref lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T004 Write the strings recipe with message files, cleanup scripts and server lines (`sk-code--holyarrs/references/recipes/add-strings.md`). Verify: `rg -q 'server-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'page-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && echo ok` prints `ok`.
- [x] T005 Write the page and test recipe with route map, browser project, phone audit and accessibility checks (`sk-code--holyarrs/references/recipes/add-a-page-and-test.md`). Verify: `rg -q 'phone-audit.spec.ts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'testMatch' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && echo ok` prints `ok`.
- [x] T006 Add the sync rule so a screen or rule change updates `design-system/` and this code skill in the same piece of work and runs `node design-system/scripts/check.mjs` (`sk-code--holyarrs/references/recipes/add-a-page-and-test.md`). Verify: `rg -q 'design-system/' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && echo ok` prints `ok`.
- [x] T007 Write the held-back feature recipe with switch constants, registry, flag check and default-off test (`sk-code--holyarrs/references/recipes/add-a-held-back-feature.md`). Verify: `rg -q 'held_features.go' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'HOLYARRS_FLAGS' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && echo ok` prints `ok`.
- [x] T008 Write the release move recipe with repin rules, abort, migration check and generated-file refresh (`sk-code--holyarrs/references/recipes/move-to-a-newer-release.md`). Verify: `rg -q 'repin.sh' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -q 'rebase --abort' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && echo ok` prints `ok`.
- [x] T009 Add the four recipe intents and resources to the router and set version `1.0.6.0` (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-strings.md' sk-code--holyarrs/ROUTER.md && rg -q 'move-to-a-newer-release.md' sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.6.0$' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [x] T010 Write the changelog entry for version `0.1.6.0` (`sk-code--holyarrs/changelog/v0.1.6.0.md`). Verify: `rg -q '0.1.6.0' sk-code--holyarrs/changelog/v0.1.6.0.md && echo ok` prints `ok`.
- [x] T018 Add the web side of a switch and the `upstream` remote to their recipes (`sk-code--holyarrs/references/recipes/`). Verify: `rg -q 'session.held' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'upstream' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T011 Check the skill contract frontmatter name and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T012 Run the private surface probes after the recipes are added (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [x] T013 Run the recipe search from the phase tests (`sk-code--holyarrs/references/recipes/*.md`). Verify: `rg -n "server-words|page-words|held_features|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` exits 0 and prints matching lines from all four recipe files.
- [x] T014 Check that the new skill docs have no em dash and point to the word checks (`sk-code--holyarrs/references/recipes/*.md`). Verify: `! rg -q '\x{2014}' sk-code--holyarrs/references/recipes/add-strings.md sk-code--holyarrs/references/recipes/add-a-page-and-test.md sk-code--holyarrs/references/recipes/add-a-held-back-feature.md sk-code--holyarrs/references/recipes/move-to-a-newer-release.md sk-code--holyarrs/ROUTER.md sk-code--holyarrs/changelog/v0.1.6.0.md && rg -q 'check-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && echo clean` prints `clean`.
- [x] T015 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
- [x] T016 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`sk-code--holyarrs/references/recipes/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md` prints no lines.
- [x] T017 Commit the change and push nothing (`sk-code--holyarrs/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [x] Skill contract check, private surface probes and recipe search pass with all four recipes present
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Previous phase**: See `../005-build-test-repin-references/spec.md`
- **Next phase**: See `../009-checklists-templates-playbook/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---

<!-- ANCHOR:evidence -->
## Verification Evidence

All commands ran from the repository root with bash. Every Verify command in this file printed its expected output and exited 0.

| Task | Result |
|------|--------|
| T001 | `ok` |
| T002 | lines 9 and 16 of `app/frontend/package.json` |
| T003 | branch, abort and ref lines of `fork/repin.sh` |
| T004 to T010, T018 | `ok` each |
| T011 | `ok` |
| T012 | `ok` (surface probe prints `HOLYARRS`, label probe prints `HOLYARRS`) |
| T013 | matching lines from all four recipes |
| T014 | `clean` |
| T015 | `clean` |
| T016 | no lines (every recipe carries a source tag) |
| T017 | see the phase commit |

All seven COMPLETION CRITERIA commands in `goal.md` exited 0. The citation check parsed 117 source tags. Every cited file exists and every cited line range was read before it was written.

Deviations from the plan, found by reading the source:

- The plan cites `fork/repin.sh` lines that are off by one to five lines. The recipes cite the real lines, which match `references/repin-and-release-moves.md`.
- The plan names `app/backend/internal/core/parts/table_fork.go` as the fork parts file. That file does not exist at release 1.4.26. The recipes cite `table_screens.go` for the screen owner rows and state that a fork-owned row goes in a new file of the parts package, because `table.go` stands at the 800-line cap.
- The plan cites `app/frontend/src/structure-graph.ts:79-108` for `ROUTES`. The table stands at lines 79 to 103. The recipe cites 79-103.
- `design-system/` does not exist in this repository yet. The page recipe names the folder and the command as fixed by the design system topic, with the citation the review notes give.
<!-- /ANCHOR:evidence -->

---
