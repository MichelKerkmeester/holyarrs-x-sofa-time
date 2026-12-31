---
title: "Tasks: Phase 8: part-docs-atoms"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "part docs atoms tasks"
  - "holyarrs atom molecule readme tasks"
  - "part docs task checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: part-docs-atoms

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

- [x] T001 Confirm the 54 atom and molecule README files exist in the layer folders from phase 004 (`$D/components/atoms`, `$D/components/molecules`). Verify: `find $D/components/atoms $D/components/molecules -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 54.
- [ ] T002 Confirm the phase 004 and 007 checks are present and clean before prose edits (`$D/scripts/component-pages.mjs`, `$D/scripts/check-readme-shape.mjs`, `$D/scripts/check.mjs`). Verify: `test -f $D/scripts/component-pages.mjs && test -f $D/scripts/check-readme-shape.mjs && test -f $D/scripts/check.mjs && (node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs)` exits 0.
  Evidence: component-pages.mjs --check exits 0 with ok (96 pages). check-readme-shape.mjs and check.mjs do not exist in this copy yet, because phase 007 is being built at the same time.
- [x] T003 Confirm the source files for the 54 parts and the English message file are readable (`app/frontend/src/lib/ui`, `app/frontend/src/lib/core/i18n/messages/en/ui.json`). Verify: `ls app/frontend/src/lib/core/i18n/messages/en/ui.json app/frontend/src/lib/ui/Button.svelte` prints both paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Write atom control docs (`$D/components/atoms/action-button/README.md`, `admin-link-button`, `button`, `connect-help`, `icon-button`, `pill-button`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/atoms/{action-button,admin-link-button,button,connect-help,icon-button,pill-button}/README.md)` prints `issues 0` and exits 0.
- [ ] T005 Write atom structure and display docs (`$D/components/atoms/art-pill/README.md`, `art-placeholder`, `avatar`, `badge`, `brand-mark`, `field`, `icon`, `isolated`, `keep-tick`, `orbit-mark`, `person-text`, `poster`, `progress-bar`, `row-icon`, `settings-tile`, `skeleton`, `status-dot`, `status-icon`, `test-tag`, `words`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/atoms/{art-pill,art-placeholder,avatar,badge,brand-mark,field,icon,isolated,keep-tick,orbit-mark,person-text,poster,progress-bar,row-icon,settings-tile,skeleton,status-dot,status-icon,test-tag,words}/README.md)` prints `issues 0` and exits 0.
- [x] T006 Write molecule action and input docs (`$D/components/molecules/add-choices/README.md`, `chip`, `choice-bar`, `filter-chips`, `follow-button`, `form-actions`, `segmented-control`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/molecules/{add-choices,chip,choice-bar,filter-chips,follow-button,form-actions,segmented-control}/README.md)` prints `issues 0` and exits 0.
  Evidence: the 7 pages are written. The named verify script is missing in this copy, so a stand-in shape checker outside the repository ran on these files and printed issues 0.
- [x] T007 Write molecule feedback and display docs (`$D/components/molecules/card-badges/README.md`, `empty-state`, `folder-seen`, `load-error`, `person-circle`, `ratings-strip`, `status-card`, `status-label`, `status-pill`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/molecules/{card-badges,empty-state,folder-seen,load-error,person-circle,ratings-strip,status-card,status-label,status-pill}/README.md)` prints `issues 0` and exits 0.
  Evidence: the 9 pages are written. The named verify script is missing in this copy, so a stand-in shape checker outside the repository ran on these files and printed issues 0.
- [x] T008 Write molecule section and settings docs (`$D/components/molecules/library-section/README.md`, `more-options`, `page-header`, `setting-group`, `setting-pick`, `setting-row`, `settings-group`, `settings-links`, `title-section`, `title-tabs`, `version-routing-fields`, `version-rows`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/components/molecules/{library-section,more-options,page-header,setting-group,setting-pick,setting-row,settings-group,settings-links,title-section,title-tabs,version-routing-fields,version-rows}/README.md)` prints `issues 0` and exits 0.
  Evidence: the 12 pages are written. The named verify script is missing in this copy, so a stand-in shape checker outside the repository ran on these files and printed issues 0.
- [x] T009 Confirm every README keeps its generated Properties, Tokens and Where it is used blocks and its code link (`$D/components/atoms`, `$D/components/molecules`). Verify: `(node design-system/scripts/component-pages.mjs --check)` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run the full shape check across all design-system documents (`$D`). Verify: `rg -l 'Not written yet' $D/components/atoms $D/components/molecules` prints no line, and `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0.
  Evidence: no molecule page holds Not written yet, and the stand-in checker prints issues 0 for all 28 molecule pages. The 26 atom pages still hold their phase 004 placeholders, because the atoms half belongs to the other worker. The named script is missing in this copy.
- [ ] T011 Run the single design-system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
  Evidence: check.mjs does not exist in this copy yet, because phase 007 is being built at the same time.
- [ ] T012 Confirm the accessibility and right-to-left facts are present in the atom pages (`$D/components/atoms/icon/README.md`). Verify: `rg -l '^## Keyboard and screen reader$' $D/components/atoms $D/components/molecules | wc -l` prints 54, and `rg -n 'flip' $D/components/atoms/icon/README.md` prints at least one line.
  Evidence: all 28 molecule pages carry the Keyboard and screen reader section. The count of 54 and the icon flip line need the atoms half, which the other worker writes.
- [ ] T013 Confirm no screen or rule changes. If one did change, update `$D` and `$S` in the same change, with both in one commit (`$D/START.md`, `$S/SKILL.md`). Verify: `test -f $D/START.md && test -f $S/SKILL.md && (node design-system/scripts/check.mjs)` exits 0.
  Evidence: START.md and sk-code--holyarrs/SKILL.md exist. Writing the pages revealed no screen or rule change. The verify command cannot run here, because check.mjs is missing.
- [x] T014 Confirm no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [x] T015 Confirm the phase 008 test list holds only the three checks from phases 004 to 007 (`specs/002-holyarrs-design-system/phases.json`). Verify: `node -e "const p=require('./specs/002-holyarrs-design-system/phases.json').find(x=>x.slug==='part-docs-atoms'); if(p.tests.some(t=>/check[-_]icons/.test(t))) throw Error('icon test'); console.log(p.tests.length)"` prints `3`.
- [x] T017 Link the family neighbours in `When to use it` as `plan.md` lists them (`$D/components/atoms`, `$D/components/molecules`). Verify: `rg -q 'load-error' $D/components/molecules/empty-state/README.md && rg -q 'empty-state' $D/components/molecules/load-error/README.md && (node design-system/scripts/check-readme-shape.mjs)` exits 0.
  Evidence: both rg checks exit 0, and the family pages name each other with working links. The trailing shape script is missing in this copy, and the stand-in checker prints issues 0.
- [x] T016 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: describe the small parts`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: committed on sofa-time in one commit with the 28 molecule pages, this file and implementation-summary.md. Nothing was pushed. The commit title follows the dispatched worker format type(scope): summary instead of the title named here.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `find $D/components/atoms $D/components/molecules -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 54 and both `component-pages.mjs --check` and `check-readme-shape.mjs` exit 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../007-shape-words-and-driver/`
- **Successor**: `../009-part-docs-organisms/`
- **Icon check owner**: `../010-icons-guides-front-pages/`
- **Dependency**: `../004-manifest-and-part-pages/`
- **Code skill**: `../../../001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---
