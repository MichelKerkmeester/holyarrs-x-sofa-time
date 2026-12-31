---
title: "Tasks: Phase 14: part-gallery-pictures"
description: "Ordered tasks to build the part preview, its fixtures and the 91 gallery pictures."
trigger_phrases:
  - "part gallery pictures tasks"
  - "phase 14 part gallery pictures tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 14: part-gallery-pictures

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Every command runs from the root of the repository. `spec.md` declares no Watch Set.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the phase 5 pictures are current (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 356 ok`.
- [x] T002 Confirm the part manifest (`design-system/components.json`). Verify: `node -e "console.log(require('./design-system/components.json').components.length)"` prints `91`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the three `$app` stubs (`design-system/preview/stubs/app-navigation.ts`, `app-state.ts`, `app-paths.ts`). Verify: `ls design-system/preview/stubs | wc -l | tr -d ' '` prints `3`.
- [x] T004 Write the preview server, page and mount file (`design-system/scripts/part-preview.mjs`, `preview/index.html`, `preview/main.ts`). Verify: `node --check design-system/scripts/part-preview.mjs && echo ok` prints `ok`.
- [x] T005 [P] Write the atom fixtures (`design-system/preview/fixtures/atoms.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer atoms` prints `parts 26 fixtures 26`.
- [x] T006 [P] Write the molecule fixtures (`design-system/preview/fixtures/molecules.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer molecules` prints `parts 28 fixtures 28`.
- [x] T007 [P] Write the organism fixtures, with sample answers for server calls (`design-system/preview/fixtures/organisms.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer organisms` prints `parts 27 fixtures 27`.
- [x] T008 [P] Write the skeleton fixtures (`design-system/preview/fixtures/skeletons.ts`). Verify: `node design-system/scripts/part-preview.mjs --list --layer skeletons` prints `parts 10 fixtures 10`.
- [x] T009 Add part galleries, `--parts` and part names for `--only` (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --only Button && node design-system/scripts/capture-screenshots.mjs --only Button --check` ends with `pictures 1 ok`.
- [x] T010 Write the preview tests and add the part cases, with a missing and an unknown entry, to the capture tests (`design-system/scripts/test_part_preview.mjs`, `test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [x] T011 Capture all 91 galleries (`design-system/components/<layer>/<part>/<gallery>.png`, `design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --parts && node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='part').length, p.pictures.length)"` ends with `91 447`.
- [x] T012 Document the preview, fixture rule and gallery layout (`design-system/scripts/README.md`, `sk-code--holyarrs/references/browser-tests.md`). Verify: `rg -l 'part-preview' design-system/scripts/README.md sk-code--holyarrs/references/browser-tests.md | wc -l | tr -d ' '` prints `2`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T013 Run the coverage list (`design-system/scripts/part-preview.mjs`). Verify: `node design-system/scripts/part-preview.mjs --list` prints `parts 91 fixtures 91`.
- [x] T014 Run the full hash check (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 447 ok`.
- [x] T015 Look at all 91 galleries once and fix any fixture that shows a cropped, empty or unstyled part (`design-system/components`). Verify: `find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' '` prints `91`, and `implementation-summary.md` records the look.
- [x] T016 Confirm no app file changed (`app`). Verify: `git status --porcelain -- app` prints no line.
- [x] T017 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add pictures of all parts`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:phase-4 -->
## Phase 4: Repair round

- [x] T018 Give each of the four views a label, keep every part clear of the view edges, and give both views of a row the same height filled with the page colour of its mode (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --only Button` ends with `pictures 447 ok`, and the Button gallery shows the labels `Desktop, light`, `Phone, light`, `Desktop, dark`, `Phone, dark`.
- [x] T019 Crop each shot to the drawn box with 24px around it, counting shadows, focus rings and bare text, and grow the window when a part is taller than it (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --only GrowCard` ends with `pictures 447 ok`.
- [x] T020 Add the per-view checks `faint`, `edge` and `small` with a fixture `allow` that carries a reason, each proven by a test that fails without the check (`design-system/scripts/capture-screenshots.mjs`, `design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [x] T021 Repair the fixtures that showed nothing or the wrong thing, and fill the variant grids the props define (`design-system/preview/fixtures/atoms.ts`, `molecules.ts`, `organisms.ts`, `skeletons.ts`, `design-system/preview/main.ts`, `design-system/preview/index.html`). Verify: `node design-system/scripts/part-preview.mjs --list` prints `parts 91 fixtures 91`.
- [x] T022 Move the preview cache out of the repository root into the test scratch folder (`design-system/scripts/part-preview.mjs`). Verify: `test ! -d .vite && echo ok` prints `ok`.
- [x] T023 Document the fixture fields, the gallery layout and the per-view checks (`design-system/scripts/README.md`). Verify: `grep -c 'Desktop, light' design-system/scripts/README.md` prints `1`.
- [x] T024 Recapture all 91 galleries, look at every picture at full size and record one line per picture (`design-system/components`, `design-system/pictures.json`, `implementation-summary.md`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 447 ok`, and `grep -cE '^- [A-Z][a-zA-Z]+:' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` prints `91`.
- [x] T025 Commit the repair on branch `sofa-time`, with no trailer and no push. Verify: `test "$(git branch --show-current)" = "sofa-time" && test -z "$(git status --porcelain -- app docs deploy)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-4 -->

---

<!-- ANCHOR:phase-5 -->
## Phase 5: States tables (atoms)

- [x] T026 Derive the states and variant values a part's own code shows, and fail the check on one that neither its picture lists nor its fixture excuses (`design-system/scripts/capture-screenshots.mjs`, `design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0, with the red test proven first.
- [x] T027 Render the labelled states table from the fixture and capture it next to the gallery, with a sidecar that records the rows, the props and the cell rectangles (`design-system/preview/states.ts`, `design-system/preview/main.ts`, `design-system/preview/index.html`, `design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply --parts --only Button` ends with `pictures 447 ok`.
- [x] T028 Fail a state cell that equals its rest cell pixel for pixel, proven by a red test first (`design-system/scripts/capture-screenshots.mjs`, `design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [x] T029 Report a part of another layer as still to do without failing the check, and fail it only with `--strict` (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `still to do` lines, and `node design-system/scripts/capture-screenshots.mjs --check --strict` exits 1.
- [x] T030 Write the states fixtures of all 26 atoms, with the IconButton and PersonText repairs and real public titles and people stored as local art (`design-system/preview/fixtures/atoms.ts`, `design-system/preview/art/`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `states 15 ok`.
- [x] T031 List each states picture on its part page with a sentence that names the states it shows (`design-system/components/atoms/*/README.md`, `design-system/pictures.json`). Verify: `node design-system/scripts/check-readme-shape.mjs design-system/components/atoms` exits 0.
- [x] T032 Document the form with one worked example for the next layers (`design-system/preview/README.md`, `design-system/scripts/README.md`). Verify: `node design-system/scripts/check-readme-shape.mjs design-system/preview/README.md` exits 0.
- [x] T033 Look at every states picture at full size and record one line per picture (`specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md`). Verify: `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- [x] T034 Run the seven completion criteria of `goal.md` and commit the atoms work on branch `sofa-time`, with no trailer and no push. Verify: each command under COMPLETION CRITERIA in `goal.md` exits 0.
<!-- /ANCHOR:phase-5 -->

---

<!-- ANCHOR:phase-6 -->
## Phase 6: States tables (molecules and skeletons)

- [x] T035 Write the states fixtures of all 28 molecules and 10 skeletons, with the FilterChips and VersionRows repairs and real public titles and people stored as local art (`design-system/preview/fixtures/molecules.ts`, `design-system/preview/fixtures/skeletons.ts`, `design-system/preview/art/`). Verify: `node design-system/scripts/part-preview.mjs --list` prints `parts 91 fixtures 91`.
- [x] T036 Capture the states table of every part of both layers whose code shows a state or a variant axis (`design-system/states/molecules/`, `design-system/states/skeletons/`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `states 39 ok`.
- [x] T037 List each states picture on its part page with a sentence that names the states it shows (`design-system/components/molecules/*/README.md`, `design-system/components/skeletons/*/README.md`). Verify: `node design-system/scripts/check-readme-shape.mjs design-system/components/molecules design-system/components/skeletons` exits 0 with no faults.
- [x] T038 Look at every states picture and every changed gallery at full size and record one line per picture (`specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md`). Verify: `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- [x] T039 Run the seven completion criteria of `goal.md` and commit the molecules and skeletons work on branch `sofa-time`, with no trailer and no push. Verify: each command under COMPLETION CRITERIA in `goal.md` exits 0.
<!-- /ANCHOR:phase-6 -->

---

<!-- ANCHOR:phase-7 -->
## Phase 7: States tables (organisms)

- [x] T040 Write the states fixtures of the 27 organisms, with overlay panels shown through real pseudo states on desktop and real public titles and people stored as local art (`design-system/preview/fixtures/organisms.ts`, `design-system/preview/art/`). Verify: `node design-system/scripts/part-preview.mjs --list --layer organisms` prints `parts 27 fixtures 27`.
- [x] T041 Capture the 18 organism states tables and recapture the 27 galleries (`design-system/states/organisms/`, `design-system/components/organisms/`, `design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` exits 0 and prints `states 33 ok` and `pictures 447 ok`.
- [x] T042 Prove both state checks red, in the shared tests and once end to end on an organism part, then restore every file the proof touched (`design-system/scripts/test_capture_screenshots.mjs`, `design-system/components.json`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [x] T043 Repair the fixtures a person named: Billboard filled with art, facts, description and buttons, FolderBrowse and FolderPopup with six folders, LibraryRow with its counts and bar, TagInput with three tags, ActionMenu on the drawn backdrop, HeroMotion with a real backdrop (`design-system/preview/fixtures/organisms.ts`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` exits 0.
- [x] T044 Look at all 27 organism galleries and all 18 states pictures at full size and record one line per picture (`specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md`). Verify: `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0.
- [x] T045 List each states picture on its part page with a sentence that names the states it shows (`design-system/components/organisms/*/README.md`). Verify: `node design-system/scripts/check-readme-shape.mjs design-system/components/organisms` exits 0.
- [x] T046 Run the seven completion criteria of `goal.md` and commit the organisms work, with no trailer and no push. Verify: each command under COMPLETION CRITERIA in `goal.md` exits 0.
<!-- /ANCHOR:phase-7 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed
- [x] All 91 part folders hold their gallery, and `--check` prints `pictures 447 ok`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor phase**: See `../005-capture-screenshots/spec.md`
- **Next phase**: See `../006-links-and-pages/spec.md`
<!-- /ANCHOR:cross-refs -->

---
