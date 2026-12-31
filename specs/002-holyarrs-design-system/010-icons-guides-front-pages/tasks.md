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

`D` is `design-system`. `S` is `sk-code--holyarrs`. Run commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the icon source has 93 paths and the design-system scripts and token inputs exist (`app/frontend/src/lib/ui/Icon.svelte`, `$D/scripts/check.mjs`, `$D/tokens/tokens.json`). Verify: `(node -e "const t=require('node:fs').readFileSync('app/frontend/src/lib/ui/Icon.svelte','utf8');const m=t.match(/const paths = \{([\s\S]*?)\} as const/).at(1);console.log(m.split('\n').filter((l)=>/^\s{2}\w+:/.test(l)).length)" && test -f design-system/scripts/check.mjs && test -f design-system/tokens/tokens.json)` prints 93 and exits 0.
- [ ] T002 Confirm the shape check, component-pages check and driver are clean before edits (`$D/scripts`). Verify: `(node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs && node design-system/scripts/check.mjs)` exits 0.
- [x] T003 Confirm the source facts the guides cite are present (`app/frontend/src/lib/core/tokens.css`, `app/frontend/src/app.css`, `app/frontend/src/lib/accounts/theme-apply.ts`, `app/frontend/src/lib/accounts/themes/schema.json`). Verify: `rg -n 'const FLAGS|maxBytes|--dur-instant|data-controls' app/frontend/src/lib/accounts/theme-apply.ts app/frontend/src/lib/accounts/themes/schema.json app/frontend/src/lib/core/tokens.css` prints at least four lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T004 Create the read-only icon checker (`$D/scripts/check-icons.mjs`). Verify: `node --check $D/scripts/check-icons.mjs` exits 0.
- [x] T005 Create the icon checker test fixtures (`$D/scripts/test_check_icons.mjs`). Verify: `(node --test design-system/scripts/test_check_icons.mjs)` exits 0.
- [x] T006 Create the icon list with all 93 names inside the markers (`$D/assets/icons.md`). Verify: `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok` and exits 0.
- [ ] T007 Write the visual language guide (`$D/guides/visual-language.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/visual-language.md)` prints `issues 0` and exits 0.
- [ ] T008 Write the controls guide (`$D/guides/controls.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/controls.md)` prints `issues 0` and exits 0.
- [ ] T009 Write the sizes and zoom guide (`$D/guides/sizes-and-zoom.md`). Verify: `(node design-system/scripts/check-readme-shape.mjs design-system/guides/sizes-and-zoom.md)` prints `issues 0` and exits 0.
- [ ] T010 Fill the design front page with the nine required headings (`$D/DESIGN.md`). Verify: `rg -n '^## (Tokens|Pick a token|Colour ledger|Type scale|Shape and space|Motion|Layout|Theme rules|Related)$' $D/DESIGN.md | wc -l` prints 9, and `(node design-system/scripts/check-readme-shape.mjs design-system/DESIGN.md)` exits 0.
- [ ] T011 Fill the start page with the three headings and the change-a-thing table (`$D/START.md`). Verify: `rg -n '^## (Change a thing|Commands|Limits)$' $D/START.md | wc -l` prints 3, and `(node design-system/scripts/check-readme-shape.mjs design-system/START.md)` exits 0.
- [x] T012 Add the check-icons row to the scripts index (`$D/scripts/README.md`). Verify: `rg -n 'check-icons.mjs' $D/scripts/README.md | wc -l` prints 1.
- [x] T013 Add the three guide rows to the guides index (`$D/guides/README.md`). Verify: `rg -n 'visual-language.md|controls.md|sizes-and-zoom.md' $D/guides/README.md | wc -l` prints 3.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the full checklist command set (`$D/scripts`). Verify: `(node design-system/scripts/component-pages.mjs --check && node design-system/scripts/check-readme-shape.mjs && node design-system/scripts/check-icons.mjs && node design-system/scripts/check.mjs)` exits 0 and prints `icons 93 ok`.
- [x] T015 Confirm the icon check reports every required name and flip rule (`$D/assets/icons.md`). Verify: `rg -n 'chevronLeft|chevronRight|contrast|label' $D/assets/icons.md` prints at least four lines.
- [ ] T016 Confirm no screen or rule changes. If one did change, update `$D` and `$S` in the same change, with both in one commit (`$D/START.md`, `$S/SKILL.md`). Verify: `test -f $D/START.md && test -f $S/SKILL.md && (node design-system/scripts/check.mjs)` exits 0.
- [x] T017 Confirm no upstream file changed outside `design-system/` (`app/frontend/src/lib/ui/Icon.svelte`). Verify: `git status --porcelain -- app docs deploy` prints no lines.
- [ ] T019 Add the six rows of `plan.md` to `START.md` and the question and toast rules to the controls guide (`$D/START.md`, `$D/guides/controls.md`). Verify: `rg -q 'ask\.svelte\.ts' $D/START.md && rg -q 'toasts\.svelte\.ts' $D/START.md && (node design-system/scripts/check-readme-shape.mjs)` exits 0.
- [x] T018 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add icons, guides and front pages`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence 2026-12-30: committed as `docs(design-system): add icons, guides and front pages` with no trailer, on branch `sofa-time`. The verify prints `ok` after the commit.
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

<!-- ANCHOR:evidence -->
## Evidence (run 2026-12-30, branch sofa-time)

The phase 007 scripts `design-system/scripts/check-readme-shape.mjs` and `design-system/scripts/check.mjs` do not exist in this tree. Phase 007 builds them in parallel, and no branch holds them yet. Every verify command that calls them exits 1 with MODULE_NOT_FOUND. That is why T001, T002, T007 to T011, T014, T016 and T019 stay unchecked. It is not a prose failure.

What ran instead, per the phase brief:

- An external shape checker outside the repository (session scratch folder, not committed) reports `issues 0` over the seven documents of this phase. It enforces the sentence limit of 22 words, paragraphs of 2 to 40 words, bullets of 2 to 35 words, table cells of 25 words, at most 8 bullets per heading, heading depth at most 3, no semicolons, no em dashes, the banned words of `app/backend/cmd/holyarrs/words_test.go`, and link targets that exist. It treats HTML comment lines as hand text, the strictest reading, so the icon list markers cannot fail when phase 007 lands.
- Every token name cited in the new documents exists in `design-system/tokens/tokens.json` (113 names checked by script). Every colour cited (52) has a row with a meaning and a not-use rule in the colour ledger of `design-system/DESIGN.md`.
- `node design-system/scripts/component-pages.mjs --check` exits 0 (96 pages ok).
- `node design-system/scripts/check-icons.mjs` prints `icons 93 ok` and exits 0, also when run from the `design-system` folder, and writes nothing.
- `node --test design-system/scripts/test_check_icons.mjs` runs 22 tests, 22 pass and 0 fail.
- The T012 and T013 greps print 1 and 3. The T015 grep prints 6 lines. The T019 greps for `ask.svelte.ts`, `toasts.svelte.ts` and `load-error` all match. The T010 and T011 heading counts print 9 and 3.
- `git status --porcelain -- app docs deploy` prints no line. `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- `design-system/START.md` and `sk-code--holyarrs/SKILL.md` both exist. No screen or rule changed, so neither the code skill nor any upstream file needed an edit.

Pre-existing faults outside this phase, seen by the external checker and left to their owning phases: `design-system/guides/tokens.md` holds five paragraphs over 40 words, and `design-system/scripts/README.md` holds two. The guides index also never listed `guides/tokens.md`.

When phase 007 lands, rerun the unchecked verify commands and criterion 6 of `goal.md` before closing the phase.
<!-- /ANCHOR:evidence -->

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
