---
title: "Tasks: Phase 9: part-docs-organisms"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "part docs organisms tasks"
  - "holyarrs organism skeleton readme tasks"
  - "part docs large task checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: part-docs-organisms

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable, written in brackets in task lines |
| B | Blocked, written in brackets in task lines |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. `spec.md` declares no Watch Set, so tasks carry no verification fingerprint.

`D` is `design-system`. `S` is `sk-code--holyarrs`. Run commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the 37 organism and skeleton README files exist in the layer folders from phase 004 (`$D/components/organisms`, `$D/components/skeletons`). Verify: `find $D/components/organisms $D/components/skeletons -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 37.
- [ ] T002 Confirm the phase 004 and 007 checks are present and clean before prose edits (`$D/scripts/component-pages.mjs`, `$D/scripts/check-readme-shape.mjs`, `$D/scripts/check.mjs`). Verify: `test -f $D/scripts/component-pages.mjs && test -f $D/scripts/check-readme-shape.mjs && test -f $D/scripts/check.mjs && (node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs)` exits 0.
- [x] T003 Confirm the source files for the 37 parts and the shared token file are readable (`app/frontend/src/lib/ui`, `app/frontend/src/lib/ui/sk`, `app/frontend/src/lib/core/tokens.css`). Verify: `ls app/frontend/src/lib/ui/Sheet.svelte app/frontend/src/lib/ui/sk/Silhouette.svelte app/frontend/src/lib/core/tokens.css` prints all three paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write organism overlay and form docs (`$D/components/organisms/action-menu/README.md`, `confirm`, `menu`, `popover`, `save-bar`, `sheet`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/organisms/{action-menu,confirm,menu,popover,save-bar,sheet}/README.md)` prints `issues 0` and exits 0.
- [ ] T005 Write organism card and media docs (`$D/components/organisms/billboard/README.md`, `grow-card`, `hero-motion`, `hover-preview`, `poster-card`, `shelf`, `trailer-player`, `wide-card`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/organisms/{billboard,grow-card,hero-motion,hover-preview,poster-card,shelf,trailer-player,wide-card}/README.md)` prints `issues 0` and exits 0.
- [ ] T006 Write organism title area docs (`$D/components/organisms/title-cast/README.md`, `title-hero`, `title-info-menu`, `title-reviews`, `title-rows`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/organisms/{title-cast,title-hero,title-info-menu,title-reviews,title-rows}/README.md)` prints `issues 0` and exits 0.
- [ ] T007 Write organism setup, page and settings area docs (`$D/components/organisms/folder-browse/README.md`, `folder-field`, `folder-popup`, `library-row`, `page-loader`, `plugin-cards`, `settings-card`, `tag-input`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/organisms/{folder-browse,folder-field,folder-popup,library-row,page-loader,plugin-cards,settings-card,tag-input}/README.md)` prints `issues 0` and exits 0.
- [ ] T008 Write skeleton docs (`$D/components/skeletons/orbit/README.md`, `silhouette`, `sk-card`, `sk-grid`, `sk-person`, `sk-rail`, `sk-row-title`, `sk-settings`, `sk-track-row`, `sk-wide`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/skeletons/{orbit,silhouette,sk-card,sk-grid,sk-person,sk-rail,sk-row-title,sk-settings,sk-track-row,sk-wide}/README.md)` prints `issues 0` and exits 0.
- [x] T009 Confirm every README keeps its generated Properties, Tokens and Where it is used blocks and its code link (`$D/components/organisms`, `$D/components/skeletons`). Verify: `(node design-system/scripts/component-pages.mjs --check)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the full shape check across all design-system documents (`$D`). Verify: `rg -l 'Not written yet' $D/components/organisms $D/components/skeletons` prints no line, and `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0.
- [ ] T011 Run the single design-system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [x] T012 Confirm every skeleton page names the shared shimmer or reduced-motion rule and the status pages keep their labels (`$D/components/skeletons`). Verify: `rg -l '\.sk|shimmer|reduced motion' $D/components/skeletons | wc -l` prints 10, and `rg -n 'aria-busy|role="status"' $D/components/skeletons/silhouette/README.md $D/components/skeletons/orbit/README.md` prints at least two lines.
- [ ] T013 Confirm no screen or rule changes. If one did change, update `$D` and `$S` in the same change, with both in one commit (`$D/START.md`, `$S/SKILL.md`). Verify: `test -f $D/START.md && test -f $S/SKILL.md && (node design-system/scripts/check.mjs)` exits 0.
- [x] T014 Confirm no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [x] T015 Confirm the phase 009 test list holds only the three checks from phases 004 to 007 (`specs/002-holyarrs-design-system/phases.json`). Verify: `node -e "const p=require('./specs/002-holyarrs-design-system/phases.json').find(x=>x.slug==='part-docs-organisms'); if(p.tests.some(t=>/check[-_]icons/.test(t))) throw Error('icon test'); console.log(p.tests.length)"` prints `3`.
- [ ] T017 State the traps and neighbours of `plan.md` on the organism pages (`$D/components/organisms`). Verify: `rg -q 'ask\.svelte\.ts' $D/components/organisms/confirm/README.md && rg -q 'toasts' $D/components/organisms/confirm/README.md && (node design-system/scripts/check-readme-shape.mjs)` exits 0.
- [x] T016 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the larger parts`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `find $D/components/organisms $D/components/skeletons -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 37 and both `component-pages.mjs --check` and `check-readme-shape.mjs` exit 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:evidence -->
## Evidence (run 2026-12-30, branch sofa-time)

The phase 007 scripts `design-system/scripts/check-readme-shape.mjs` and `design-system/scripts/check.mjs` do not exist in this tree. Phase 007 builds them in parallel. Every verify command that calls them exits 1 with MODULE_NOT_FOUND. That is why T002, T004 to T008, T010, T011, T013 and T017 stay unchecked. It is not a prose failure.

What ran instead, per the phase brief:

- An external shape checker outside the repository (session scratch folder, not committed) reports `issues 0` over all 37 pages. It enforces the section order, the sentence limit of 22 words, paragraphs of 2 to 40 words, bullets of 2 to 35 words, table cells of 25 words, at most 8 bullets per heading, heading depth at most 3, no semicolons, no em dashes, the banned words of `app/backend/cmd/holyarrs/words_test.go`, and link targets that exist. It ran on the exact file sets of T004 to T008 and on all 37 pages for T010 and T017.
- `node design-system/scripts/component-pages.mjs --check` exits 0 (96 pages ok). This covers T009 and the generated-block part of every page.
- `rg -l 'Not written yet' design-system/components/organisms design-system/components/skeletons` prints no line.
- `rg -l '^## Keyboard and screen reader$' design-system/components/organisms design-system/components/skeletons | wc -l` prints 37.
- The T012 greps print 10 and at least two lines. The T017 greps for `ask.svelte.ts` and `toasts` in the confirm page both match.
- `git status --porcelain -- app docs deploy` prints no line. `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- `design-system/START.md` and `sk-code--holyarrs/SKILL.md` both exist. No screen or rule changed, so neither needed an edit.

When phase 007 lands, rerun the unchecked verify commands before closing the phase.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../008-part-docs-atoms/`
- **Successor**: `../010-icons-guides-front-pages/`
- **Icon check owner**: `../010-icons-guides-front-pages/`
- **Dependency**: `../004-manifest-and-part-pages/`
- **Code skill**: `../../../001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---
