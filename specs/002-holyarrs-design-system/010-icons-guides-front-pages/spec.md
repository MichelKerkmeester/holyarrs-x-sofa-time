---
title: "Feature Specification: Phase 10: icons-guides-front-pages"
description: "HolyArrs keeps 93 icon paths inline in Icon.svelte, but no check catches an unknown icon name or a missing icon row, and no guide explains the visual language, controls, sizes or theme rules. This phase adds the icon check, the icon list, three guides and the design system front pages."
trigger_phrases:
  - "icons guides front pages"
  - "phase 10 icons guides front pages"
  - "holyarrs icon check and design guides"
  - "design system front pages"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: icons-guides-front-pages

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 10 of 14 |
| **Predecessor** | 009-part-docs-organisms |
| **Successor** | 011-page-docs-main |
| **Handoff Criteria** | `check-icons.mjs` exits 0 with `icons 93 ok`, `DESIGN.md`, `START.md` and the three guides pass the shape check with no broken links, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Adds the icon check and its tests, the icon list, three guides and the `DESIGN.md` and `START.md` front pages. It does not edit app code, `Icon.svelte`, tokens, parts, generated marker blocks, page READMEs or later guides.

**Dependencies**:
- `specs/002-holyarrs-design-system/009-part-docs-organisms/` is the approved predecessor and completes the part pages.
- `specs/002-holyarrs-design-system/008-part-docs-atoms/` completes the small part pages. This phase waits for both, so the release gate of phase 013 covers them.
- `specs/002-holyarrs-design-system/003-token-export-and-guide/` creates `tokens/tokens.json`, `tokens/README.md` and `guides/tokens.md`.
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` creates `components.json` and the part folders.
- `specs/002-holyarrs-design-system/007-shape-words-and-driver/` creates `check-readme-shape.mjs` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` owns `fork/sk-code--holyarrs/`, which changes only if a screen or rule changes.

**Deliverables**:
- `scripts/check-icons.mjs` and `scripts/test_check_icons.mjs` to check literal icon names and the icon list against `Icon.svelte`.
- `assets/icons.md` listing all 93 icons with right-to-left and note columns.
- `guides/visual-language.md`, `guides/controls.md` and `guides/sizes-and-zoom.md`.
- Filled `DESIGN.md` and `START.md` front pages and their index rows.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs keeps 93 icon paths inline in `app/frontend/src/lib/ui/Icon.svelte` and uses them across the web app as literal props and object values. No check catches an unknown icon name, and no single list says which names exist, which ones flip in right-to-left text or how `contrast` draws. The visual rules also live across `tokens.css`, `theme-file.ts`, `theme-apply.ts`, `app.css` and the part sources. A builder who starts a new screen has no guide for colour, controls, sizes, zoom or theme rules, and no front page that says where to change a thing.

### Purpose
Make the icon set checkable against the code and give the fork one checked visual reference with `DESIGN.md` and `START.md` at the front.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls design-system 2>&1
ls: design-system: No such file or directory
$ ls design-system/assets/icons.md 2>&1
ls: design-system/assets/icons.md: No such file or directory
$ node -e "const t=require('node:fs').readFileSync('app/frontend/src/lib/ui/Icon.svelte','utf8');const m=t.match(/const paths = \{([\s\S]*?)\} as const/).at(1);console.log(m.split('\n').filter((l)=>/^\s{2}\w+:/.test(l)).length)"
93
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `design-system/scripts/check-icons.mjs` with a read-only default check and a `--check` flag. It reads the `paths` keys from `app/frontend/src/lib/ui/Icon.svelte`, scans literal icon names in `app/frontend/src`, and reads the index block in `design-system/assets/icons.md`. It prints `icons 93 ok` and exits 0 when all agree, or prints `<file>:<line>: unknown icon "<name>"`, missing and extra row faults plus `issues <N>` and exits 1. It accepts `--root <dir>` for tests and never writes a file.
- Add `design-system/scripts/test_check_icons.mjs` with `node:test` fixtures for valid and invalid literal forms, a clean doc, missing or extra doc rows, duplicate rows, broken markers and a read-only check.
- Add `design-system/assets/icons.md` with an intro, the `<!-- icons:start -->` and `<!-- icons:end -->` markers and a table with columns `Name`, `Flips in right-to-left` and `Notes`. It lists all 93 icon names once and states that `chevronLeft`, `chevronRight`, `arrow` and `back` flip, `contrast` draws a filled half path, and a `label` gives the icon the image role.
- Add `design-system/guides/visual-language.md` for the light, dark and system modes, the base and theme tokens, Geist type stack, shape and motion, theme file rules, schema limits, theme flags and the difference between theme `data-*` switches and state hooks.
- Add `design-system/guides/controls.md` for the shared controls and their real states: Button, IconButton, Chip, SegmentedControl, ChoiceBar, FilterChips, Field, `.input`, the switch, focus ring, disabled opacity, pointer-coarse sizes, press scaling and the classic controls block.
- Add `design-system/guides/sizes-and-zoom.md` for the type scale, 4px space grid, layout tokens, radii, small label sizes, phone breakpoint, browser zoom and the 16px phone field rule.
- Fill `design-system/DESIGN.md` with the headings `Tokens`, `Pick a token`, `Colour ledger`, `Type scale`, `Shape and space`, `Motion`, `Layout`, `Theme rules` and `Related`, and link the token export and token guide.
- Fill `design-system/START.md` with the headings `Change a thing`, `Commands` and `Limits`, a `I want to change | Open | Look with` table, the real check commands and the same-commit rule.
- Add one row for `check-icons.mjs` to `design-system/scripts/README.md` and one row each for the three new guides in `design-system/guides/README.md`.

### Out of Scope
- Adding, removing or changing any icon in `Icon.svelte` - the code stays as it is in HolyArrs 1.4.26.
- Editing `docs/dev`, `package.json`, `app/frontend/src` or any upstream file - topic 002 edits no upstream file.
- Later guides `guides/themes.md`, `guides/routes.md`, `guides/pictures.md`, `guides/keeping-it-true.md` and `guides/releases.md` - owned by phases 012 and 013.
- Page READMEs and their pictures - owned by phases 011 and 012.
- New tables, routes, permissions or app behaviour - this phase adds scripts and Markdown only.
- Wiring `check-icons.mjs` into the single driver - the driver is owned by phases 007 and 013. This phase gives the command in `START.md` and the scripts table.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/check-icons.mjs` | Create | Read-only icon name and icon list checker |
| `design-system/scripts/test_check_icons.mjs` | Create | Node test fixtures for the icon checker |
| `design-system/assets/icons.md` | Create | List of all 93 icon names with flip and note columns |
| `design-system/guides/visual-language.md` | Create | Visual language guide |
| `design-system/guides/controls.md` | Create | Shared controls guide |
| `design-system/guides/sizes-and-zoom.md` | Create | Sizes and zoom guide |
| `design-system/DESIGN.md` | Modify | Token tables, colour ledger, type, shape, motion, layout and theme rules |
| `design-system/START.md` | Modify | Change-a-thing table, commands and limits |
| `design-system/scripts/README.md` | Modify | Add the check-icons.mjs row, keep existing rows |
| `design-system/guides/README.md` | Modify | Add the three guide rows, keep existing rows |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `check-icons.mjs` parses the 93 keys from `Icon.svelte`, compares them with the index block in `assets/icons.md`, and reports unknown, missing and extra names with file and line. | `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok` and exits 0 on the clean tree. A fixture with an unknown name or a missing row exits 1 and prints its fault line. |
| REQ-002 | `test_check_icons.mjs` proves the clean check, every literal icon form, missing and extra doc rows, duplicate rows, broken markers and read-only behaviour. | `(node --test design-system/scripts/test_check_icons.mjs)` exits 0. |
| REQ-003 | `assets/icons.md` lists all 93 names once inside the markers, names the four flipping icons and explains the `contrast` fill and the `label` prop. | `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok`. `rg -n 'chevronLeft|chevronRight|contrast|label' design-system/assets/icons.md` prints at least four lines. |
| REQ-004 | The three guides describe only code facts that exist in `tokens.css`, `app.css`, `motion.ts`, `theme-file.ts`, `theme-apply.ts`, `themes/schema.json` and the cited part sources, with valid links and shape rules. | `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0. |
| REQ-005 | `DESIGN.md` holds the nine required headings and `START.md` holds the three required headings and the change-a-thing table. | `rg -n '^## (Tokens|Pick a token|Colour ledger|Type scale|Shape and space|Motion|Layout|Theme rules|Related)$' design-system/DESIGN.md | wc -l` prints 9. `rg -n '^## (Change a thing|Commands|Limits)$' design-system/START.md | wc -l` prints 3. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | `scripts/README.md` names `check-icons.mjs` and `guides/README.md` names the three new guides, without dropping earlier rows. | `rg -n 'check-icons.mjs' design-system/scripts/README.md | wc -l` prints 1. `rg -n 'visual-language.md|controls.md|sizes-and-zoom.md' design-system/guides/README.md | wc -l` prints 3. |
| REQ-007 | If writing reveals a changed screen or rule, update the design system folder and the code skill in the same change, with both in one commit. | `test -f design-system/START.md && test -f fork/sk-code--holyarrs/SKILL.md && (node design-system/scripts/check.mjs)` exits 0. |
| REQ-008 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T018 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-009 | `START.md` has a row for loading, empty, failed load, yes or no, password prompt and Undo. | `rg -q 'ask\.svelte\.ts' design-system/START.md && rg -q 'toasts\.svelte\.ts' design-system/START.md && rg -q 'load-error' design-system/START.md` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok` and exits 0, and `node --test design-system/scripts/test_check_icons.mjs` exits 0.
- **SC-002**: `(node design-system/scripts/component-pages.mjs --check)`, `(node design-system/scripts/check-readme-shape.mjs)` and `(node design-system/scripts/check.mjs)` exit 0.
- **SC-003**: `git status --porcelain -- app docs deploy` prints no lines, so no upstream file changed.
- **SC-004**: `DESIGN.md`, `START.md` and the three guides carry the required headings, and both index files name the new items.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `003-token-export-and-guide`, `004-manifest-and-part-pages`, `007-shape-words-and-driver` and `009-part-docs-organisms` | Links to tokens, parts and checks may dead-end if a predecessor is missing | Run the approved phase order and confirm the setup tasks before writing guides |
| Risk | Literal icon scan catches non-icon strings such as a name attribute on another element | Medium | Parse Svelte markup and TS script with the app's `svelte/compiler` and `typescript` packages, limit to `icon` and `iconAfter` props plus `IconName` typed literals, and pin every form in fixture tests |
| Risk | A new icon lands without an `assets/icons.md` row | High | The check exits 1 on a missing row, and `START.md` names `node design-system/scripts/check-icons.mjs` as the command to run |
| Risk | `DESIGN.md` copies token values that later drift | Medium | Use the token names from `tokens.css`, link `tokens/tokens.json` and `guides/tokens.md`, and rerun `tokens-export.mjs --check` and the release loop |
| Risk | Drive-by edits touch `scripts/README.md` or `guides/README.md` rows owned by other phases | Low | Add only the new rows and leave every existing row unchanged |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `check-icons.mjs` write missing icon rows? Decision: no, it is read-only. A missing row fails with a file and line, and the person adds the row in the same commit.
- Which phase adds the `check-icons.mjs` and guide rows to the index files? Decision: this phase adds one row each because phase 013 only runs the maintenance loop.
- Does phase 010 edit the single driver `check.mjs` to call `check-icons.mjs`? Decision: no, `check.mjs` is owned by phases 007 and 013. This phase names the command in `START.md` and the scripts table, and phase 013 wires `check-icons.mjs` into the driver order.
<!-- /ANCHOR:questions -->

---
