---
title: "Tasks: Phase 13: maintenance-release-gate"
description: "Ordered tasks to add version and release checks, the planned-list gate, maintenance guides and the release baseline step."
trigger_phrases:
  - "maintenance release gate tasks"
  - "design system release checks checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 13: maintenance-release-gate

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the baseline version file and pin (`design-system/version.json`). Verify: `cat VERSION` prints `1.4.26`.
- [ ] T002 Confirm the check scripts exist (`design-system/scripts/check.mjs`). Verify: `ls design-system/scripts/check.mjs design-system/scripts/build-manifest.mjs design-system/scripts/check-pages.mjs` prints three paths.
- [ ] T003 Confirm the planned-list files exist (`design-system/planned.json`). Verify: `ls design-system/planned.json design-system/planned.md` prints two paths.
- [ ] T004 Confirm the earlier screenshot and icon checks exist (`design-system/scripts/capture-screenshots.mjs`, `design-system/scripts/check-icons.mjs`). Verify: `ls design-system/scripts/capture-screenshots.mjs design-system/scripts/check-icons.mjs` prints two paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Set `holyarrsVersion` and `sourceCommit` in `design-system/version.json` (`design-system/version.json`). Verify: `rg -n '"holyarrsVersion": "1.4.26"' design-system/version.json` prints one line.
- [ ] T006 Write the version check and exported helper (`design-system/scripts/check-version.mjs`). Verify: `node design-system/scripts/check-version.mjs` prints `version ok 1.4.26`.
- [ ] T007 Write version and planned-gate tests with mismatch and leak fixtures (`design-system/scripts/test_check_version.mjs`). Verify: `node --test design-system/scripts/test_check_version.mjs` exits 0.
- [ ] T008 Write the release diff report script (`design-system/scripts/release-diff.mjs`). Verify: `node design-system/scripts/release-diff.mjs 1.4.23..1.4.26` prints `tokens:` and exits 0.
- [ ] T009 Write the release diff fixture test for a renamed token, prop and route (`design-system/scripts/test_release_diff.mjs`). Verify: `node --test design-system/scripts/test_release_diff.mjs` exits 0.
- [ ] T010 Add the planned-id gate and `planned.md` sync check and apply path to the manifest script (`design-system/scripts/build-manifest.mjs`). Verify: `node design-system/scripts/build-manifest.mjs --check` exits 0.
- [ ] T011 Add the planned-id gate to the page coverage script (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` exits 0.
- [ ] T012 Add the version check at the start of the ordered driver and keep the existing steps including `capture-screenshots.mjs --check` (`design-system/scripts/check.mjs`). Verify: `rg -n 'check-version|tokens-export|build-manifest|component-pages|capture-screenshots|component-links|check-pages|check-readme-shape' design-system/scripts/check.mjs` prints eight lines in that order.
- [ ] T013 Normalize the planned entries and regenerate the planned table (`design-system/planned.json`, `design-system/planned.md`). Verify: `node -p "Array.isArray(require('./design-system/planned.json').parts)"` prints `true`.
- [ ] T014 Write the same-commit maintenance guide (`design-system/guides/keeping-it-true.md`). Verify: `rg -n 'same commit' design-system/guides/keeping-it-true.md` prints at least one line.
- [ ] T015 Write the release move and baseline guide (`design-system/guides/releases.md`). Verify: `rg -n 'release-diff.mjs' design-system/guides/releases.md` prints at least one line and so does `rg -n 'Release baseline step' design-system/guides/releases.md`.
- [ ] T016 Link the maintenance guides and state the version on the front pages (`design-system/README.md`, `design-system/START.md`). Verify: `rg -n 'keeping-it-true.md' design-system/README.md design-system/START.md` prints at least one line for each file.
- [ ] T017 Insert `check-icons.mjs` at the end of the ordered driver (`design-system/scripts/check.mjs`). Verify: `rg -n 'check-icons\\.mjs' design-system/scripts/check.mjs` prints one line and `node design-system/scripts/check.mjs` exits 0.
- [ ] T018 Update the design system folder and the code skill in the same change, one commit, when a shared rule changes (`fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`). Verify: `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run both maintenance test files (`design-system/scripts/test_check_version.mjs`, `design-system/scripts/test_release_diff.mjs`). Verify: `node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs` exits 0.
- [ ] T020 Run the version check (`design-system/scripts/check-version.mjs`). Verify: `node design-system/scripts/check-version.mjs` prints `version ok 1.4.26`.
- [ ] T021 Run the release diff across the baseline tags (`design-system/scripts/release-diff.mjs`). Verify: `node design-system/scripts/release-diff.mjs 1.4.23..1.4.26` prints `routes:` and exits 0.
- [ ] T022 Run the full design system driver (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0 and `rg -n 'check-version|tokens-export|build-manifest|component-pages|capture-screenshots|component-links|check-pages|check-readme-shape|check-icons' design-system/scripts/check.mjs` lists nine steps in that order.
- [ ] T023 Confirm no upstream file changed (`app`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [ ] T024 Run the stale picture inspection (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --older` exits 0.
- [ ] T026 Add the two-candidate case to the diff test and keep one planned-id check (`design-system/scripts/test_release_diff.mjs`, `check-pages.mjs`). Verify: `node --test design-system/scripts/test_release_diff.mjs` exits 0 and `rg -l 'planned id leaked' design-system/scripts --glob '*.mjs' --glob '!test_*'` prints one path.
- [ ] T027 Write the `Refresh step` of `plan.md` with its exact commands into the maintenance guide and link it from the start page (`design-system/guides/keeping-it-true.md`, `design-system/START.md`). Verify: `rg -n 'capture-screenshots.mjs --apply' design-system/guides/keeping-it-true.md` and `rg -n 'Refresh step' design-system/START.md` each print at least one line.
- [ ] T025 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the release gate`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `node design-system/scripts/check.mjs` exits 0 with the version pin, release diff, planned gate and both guides in place.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../012-page-docs-settings/spec.md`
- **Driver phase**: See `../007-shape-words-and-driver/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
