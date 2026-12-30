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

- [ ] T001 Confirm the phase 005 build and test references exist (`fork/sk-code--holyarrs/references/build-and-run.md`). Verify: `test -f fork/sk-code--holyarrs/references/build-and-run.md && test -f fork/sk-code--holyarrs/references/testing.md && echo ok` prints `ok`.
- [ ] T002 Read the upstream build and phone commands before writing recipes (`app/frontend/package.json`). Verify: `rg -n '"build"|"test:e2e:phone-audit"' app/frontend/package.json` prints the lines at 9 and 16.
- [ ] T003 Read the repin script rules before writing the move recipe (`fork/repin.sh`). Verify: `rg -n 'BRANCH=|rebase --abort|refs/repin' fork/repin.sh` prints the branch, abort and ref lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write the strings recipe with message files, cleanup scripts and server lines (`fork/sk-code--holyarrs/recipes/add-strings.md`). Verify: `rg -q 'server-words.mjs' fork/sk-code--holyarrs/recipes/add-strings.md && rg -q 'page-words.mjs' fork/sk-code--holyarrs/recipes/add-strings.md && echo ok` prints `ok`.
- [ ] T005 Write the page and test recipe with route map, browser project, phone audit and accessibility checks (`fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`). Verify: `rg -q 'phone-audit.spec.ts' fork/sk-code--holyarrs/recipes/add-a-page-and-test.md && rg -q 'testMatch' fork/sk-code--holyarrs/recipes/add-a-page-and-test.md && echo ok` prints `ok`.
- [ ] T006 Add the sync rule so a screen or rule change updates `design-system/` and this code skill in the same piece of work and runs `node design-system/scripts/check.mjs` (`fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`). Verify: `rg -q 'design-system/' fork/sk-code--holyarrs/recipes/add-a-page-and-test.md && rg -q 'design-system/scripts/check.mjs' fork/sk-code--holyarrs/recipes/add-a-page-and-test.md && echo ok` prints `ok`.
- [ ] T007 Write the held-back feature recipe with switch constants, registry, flag check and default-off test (`fork/sk-code--holyarrs/recipes/add-a-held-back-feature.md`). Verify: `rg -q 'held_features.go' fork/sk-code--holyarrs/recipes/add-a-held-back-feature.md && rg -q 'HOLYARRS_FLAGS' fork/sk-code--holyarrs/recipes/add-a-held-back-feature.md && echo ok` prints `ok`.
- [ ] T008 Write the release move recipe with repin rules, abort, migration check and generated-file refresh (`fork/sk-code--holyarrs/recipes/move-to-a-newer-release.md`). Verify: `rg -q 'repin.sh' fork/sk-code--holyarrs/recipes/move-to-a-newer-release.md && rg -q 'rebase --abort' fork/sk-code--holyarrs/recipes/move-to-a-newer-release.md && echo ok` prints `ok`.
- [ ] T009 Add the four recipe intents and resources to the router and set version `1.0.6.0` (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'add-strings.md' fork/sk-code--holyarrs/ROUTER.md && rg -q 'move-to-a-newer-release.md' fork/sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.6.0$' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T010 Write the changelog entry for version `0.1.6.0` (`fork/sk-code--holyarrs/changelog/v0.1.6.0.md`). Verify: `rg -q '0.1.6.0' fork/sk-code--holyarrs/changelog/v0.1.6.0.md && echo ok` prints `ok`.
- [ ] T018 Add the web side of a switch and the `upstream` remote to their recipes (`fork/sk-code--holyarrs/recipes/`). Verify: `rg -q 'session.held' fork/sk-code--holyarrs/recipes/add-a-held-back-feature.md && rg -q 'upstream' fork/sk-code--holyarrs/recipes/move-to-a-newer-release.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Check the skill contract frontmatter name and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T012 Run the private surface probes after the recipes are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T013 Run the recipe search from the phase tests (`fork/sk-code--holyarrs/recipes/*.md`). Verify: `rg -n "server-words|page-words|held_features|repin.sh" .skilled/skills/local-sk-code--holyarrs/recipes/*.md` exits 0 and prints matching lines from all four recipe files.
- [ ] T014 Check that the new skill docs have no em dash and point to the word checks (`fork/sk-code--holyarrs/recipes/*.md`). Verify: `! rg -q '\x{2014}' fork/sk-code--holyarrs/recipes/add-strings.md fork/sk-code--holyarrs/recipes/add-a-page-and-test.md fork/sk-code--holyarrs/recipes/add-a-held-back-feature.md fork/sk-code--holyarrs/recipes/move-to-a-newer-release.md fork/sk-code--holyarrs/ROUTER.md fork/sk-code--holyarrs/changelog/v0.1.6.0.md && rg -q 'check-words.mjs' fork/sk-code--holyarrs/recipes/add-strings.md && echo clean` prints `clean`.
- [ ] T015 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
- [ ] T016 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`fork/sk-code--holyarrs/recipes/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/recipes/*.md` prints no lines.
- [ ] T017 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Skill contract check, private surface probes and recipe search pass with all four recipes present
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
