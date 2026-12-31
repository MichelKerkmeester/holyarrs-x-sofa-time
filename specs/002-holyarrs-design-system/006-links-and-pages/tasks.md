---
title: "Tasks: Phase 6: Folder links and route coverage"
description: "Ordered tasks to add the folder link check, the route coverage check, the 89 page folders and the part code symlinks."
trigger_phrases:
  - "links and pages tasks"
  - "holyarrs page folders checklist"
  - "phase 6 links and pages tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: Folder links and route coverage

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the route counts (`app/frontend/src/routes`). Verify: `echo "$(find app/frontend/src/routes -name '+page.svelte' | wc -l | tr -d ' ') $(find app/frontend/src/routes/settings -name '+page.svelte' | wc -l | tr -d ' ') $(find app/frontend/src/routes -name '+page.ts' | wc -l | tr -d ' ')"` prints `89 42 8`.
- [ ] T002 Confirm the picture manifest has the 91 part galleries of phase 014 and the 356 page pictures of phase 005 (`design-system/pictures.json`). Verify: `node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='part').length, p.pictures.filter(x=>x.kind==='page').length)"` prints `91 356`.
  Evidence: the verify command prints `0 356`. The 91 part galleries belong to phase 014, which runs at the same time and is not joined in this copy. The 356 page pictures of phase 005 are all there. This task turns green after the join.
- [x] T003 Confirm the part manifest has 91 components (`design-system/components.json`). Verify: `node -e "const c=require('./design-system/components.json'); console.log(c.components.length)"` prints `91`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T004 Write the route coverage check with `--write` and `--root` (`design-system/scripts/check-pages.mjs`). Verify: `node --check design-system/scripts/check-pages.mjs && echo ok` prints `ok`.
- [x] T005 Write the route coverage tests for missing, stale, duplicate and unmatched patterns (`design-system/scripts/test_check_pages.mjs`). Verify: `node --test design-system/scripts/test_check_pages.mjs` exits 0.
- [x] T006 Write the folder link check with `--check`, `--apply`, `--older` and `--root` (`design-system/scripts/component-links.mjs`). Verify: `node --check design-system/scripts/component-links.mjs && echo ok` prints `ok`.
- [x] T007 Write the folder link tests for real files, symlinks, generated READMEs, bare folders, orphan pictures and older pictures (`design-system/scripts/test_component_links.mjs`). Verify: `node --test design-system/scripts/test_component_links.mjs` exits 0.
- [x] T008 Fill `pages.json` with the 89 route entries with folder, name, route and code and screenshot patterns (`design-system/pages/pages.json`). Verify: `node -e "console.log(require('./design-system/pages/pages.json').pages.length)"` prints `89`.
- [x] T009 Create the 89 page folders, page skeleton READMEs, generated code and screenshot READMEs, page code symlinks and part code symlinks (`design-system/pages/<route>/README.md`, `code/README.md`, `screenshots/README.md`, `code/<file>`, `design-system/components/<layer>/<part>/<part>.svelte`). Verify: `find design-system/pages -mindepth 2 -name README.md -not -path '*/code/*' -not -path '*/screenshots/*' | wc -l | tr -d ' '` prints `89`, and `find design-system/components -type l -name '*.svelte' | wc -l | tr -d ' '` prints `91`.
- [x] T010 Write the page folder guide and generated page list, and document the link, route and older checks (`design-system/pages/README.md`, `design-system/scripts/README.md`). Verify: `rg -n 'component-links\\.mjs' design-system/scripts/README.md` prints at least one line.
- [x] T011 Update the design system folder and the code skill when a screen or folder rule changes (`design-system/scripts/README.md`, `sk-code--holyarrs/references/generated-files.md`). Verify: `rg -n 'component-links' design-system/scripts/README.md sk-code--holyarrs/references/generated-files.md` prints at least one line for each file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T012 Run both Node test files (`design-system/scripts/test_component_links.mjs`, `design-system/scripts/test_check_pages.mjs`). Verify: `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs` exits 0.
- [ ] T013 Run the folder link check (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --check` prints `links ok` and exits 0.
  Evidence: the check exits 1 with exactly 91 lines, each one a missing part gallery picture of phase 014, and nothing else. The check is not weakened. It prints `links ok` and exits 0 after the join.
- [x] T014 Run the route coverage check (`design-system/scripts/check-pages.mjs`). Verify: `node design-system/scripts/check-pages.mjs` prints `routes 89 pages 89 ok` and exits 0.
- [x] T015 Run the older picture list (`design-system/scripts/component-links.mjs`). Verify: `node design-system/scripts/component-links.mjs --older` prints `no older pictures` and exits 0.
- [x] T016 Prove no existing upstream file changed (`app/backend`, `app/frontend`, `docs/dev`). Verify: `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`.
- [x] T018 Add the tests for kept names, kept real files and direct-only code links (`design-system/scripts/test_check_pages.mjs`, `test_component_links.mjs`). Verify: `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs` exits 0, and `test ! -e 'design-system/pages/settings/code/account' && echo ok` prints `ok`.
- [x] T017 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add folder links and route coverage`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: one commit on branch `sofa-time` with the design system files, the code skill pointer and this packet. The title follows the dispatched rule `type(scope): summary`. Nothing was pushed. The verify command prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] All 89 page folders and 91 part folders hold their real READMEs, pictures and code links, and the folder and route checks exit 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../014-part-gallery-pictures/spec.md`
- **Successor phase**: See `../007-shape-words-and-driver/spec.md`
- **Research**: See `../001-research-holyarrs-design-system/research/research.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---
