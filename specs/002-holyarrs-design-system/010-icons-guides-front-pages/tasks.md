---
title: "Tasks: Phase 10: icons-guides-front-pages"
description: "Task Format: T### Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "icons guides front pages tasks"
  - "holyarrs icon check tasks"
  - "design system guides tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: icons-guides-front-pages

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

`D` is `design-system`. `S` is `fork/sk-code--holyarrs`. Run commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the icon source has 93 paths and the design-system scripts and token inputs exist (`app/frontend/src/lib/ui/Icon.svelte`, `$D/scripts/check.mjs`, `$D/tokens/tokens.json`). Verify: `(node -e "const t=require('node:fs').readFileSync('app/frontend/src/lib/ui/Icon.svelte','utf8');const m=t.match(/const paths = \{([\s\S]*?)\} as const/).at(1);console.log(m.split('\n').filter((l)=>/^\s{2}\w+:/.test(l)).length)" && test -f design-system/scripts/check.mjs && test -f design-system/tokens/tokens.json)` prints 93 and exits 0.
- [ ] T002 Confirm the shape check, component-pages check and driver are clean before edits (`$D/scripts`). Verify: `(node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs && node design-system/scripts/check.mjs)` exits 0.
- [ ] T003 Confirm the source facts the guides cite are present (`app/frontend/src/lib/core/tokens.css`, `app/frontend/src/app.css`, `app/frontend/src/lib/accounts/theme-apply.ts`, `app/frontend/src/lib/accounts/themes/schema.json`). Verify: `rg -n 'const FLAGS|maxBytes|--dur-instant|data-controls' app/frontend/src/lib/accounts/theme-apply.ts app/frontend/src/lib/accounts/themes/schema.json app/frontend/src/lib/core/tokens.css` prints at least four lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the read-only icon checker (`$D/scripts/check-icons.mjs`). Verify: `node --check $D/scripts/check-icons.mjs` exits 0.
- [ ] T005 Create the icon checker test fixtures (`$D/scripts/test_check_icons.mjs`). Verify: `(node --test design-system/scripts/test_check_icons.mjs)` exits 0.
- [ ] T006 Create the icon list with all 93 names inside the markers (`$D/assets/icons.md`). Verify: `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok` and exits 0.
- [ ] T007 Write the visual language guide (`$D/guides/visual-language.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/visual-language.md)` prints `issues 0` and exits 0.
- [ ] T008 Write the controls guide (`$D/guides/controls.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/controls.md)` prints `issues 0` and exits 0.
- [ ] T009 Write the sizes and zoom guide (`$D/guides/sizes-and-zoom.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/sizes-and-zoom.md)` prints `issues 0` and exits 0.
- [ ] T010 Fill the design front page with the nine required headings (`$D/DESIGN.md`). Verify: `rg -n '^## (Tokens|Pick a token|Colour ledger|Type scale|Shape and space|Motion|Layout|Theme rules|Related)$' $D/DESIGN.md | wc -l` prints 9, and `(node design-system/scripts/check-readme-shape.mjs design-system/DESIGN.md)` exits 0.
- [ ] T011 Fill the start page with the three headings and the change-a-thing table (`$D/START.md`). Verify: `rg -n '^## (Change a thing|Commands|Limits)$' $D/START.md | wc -l` prints 3, and `(node design-system/scripts/check-readme-shape.mjs design-system/START.md)` exits 0.
- [ ] T012 Add the check-icons row to the scripts index (`$D/scripts/README.md`). Verify: `rg -n 'check-icons.mjs' $D/scripts/README.md | wc -l` prints 1.
- [ ] T013 Add the three guide rows to the guides index (`$D/guides/README.md`). Verify: `rg -n 'visual-language.md|controls.md|sizes-and-zoom.md' $D/guides/README.md | wc -l` prints 3.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the full checklist command set (`$D/scripts`). Verify: `(node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs && node design-system/scripts/check-icons.mjs && node design-system/scripts/check.mjs)` exits 0 and prints `icons 93 ok`.
- [ ] T015 Confirm the icon check reports every required name and flip rule (`$D/assets/icons.md`). Verify: `rg -n 'chevronLeft|chevronRight|contrast|label' $D/assets/icons.md` prints at least four lines.
- [ ] T016 Confirm no screen or rule changes. If one did change, update `$D` and `$S` in the same change, with both in one commit (`$D/START.md`, `$S/SKILL.md`). Verify: `test -f $D/START.md && test -f $S/SKILL.md && (node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Confirm no upstream file changed outside `design-system/` (`app/frontend/src/lib/ui/Icon.svelte`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [ ] T019 Add the six rows of `plan.md` to `START.md` and the question and toast rules to the controls guide (`$D/START.md`, `$D/guides/controls.md`). Verify: `rg -q 'ask\.svelte\.ts' $D/START.md && rg -q 'toasts\.svelte\.ts' $D/START.md && (node design-system/scripts/check-readme-shape.mjs)` exits 0.
- [ ] T018 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add icons, guides and front pages`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok`, its `node --test` suite exits 0 and all docs checks exit 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../009-part-docs-organisms/`
- **Token export and guide**: `../003-token-export-and-guide/`
- **Manifest**: `../004-manifest-and-part-pages/`
- **Shape check and driver**: `../007-shape-words-and-driver/`
- **Later guides and driver order**: `../012-page-docs-settings/`, `../013-maintenance-release-gate/`
- **Code skill**: `../../../001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---
