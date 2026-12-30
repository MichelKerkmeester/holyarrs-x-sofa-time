---
title: "Implementation Plan: Phase 10: icons-guides-front-pages"
description: "Add a read-only icon checker and tests, the 93-icon list, three guides that explain the real HolyArrs visual code, and the DESIGN.md and START.md front pages with their index rows."
trigger_phrases:
  - "icons guides front pages plan"
  - "holyarrs icon check plan"
  - "design system guides and front pages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: icons-guides-front-pages

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node 26 ESM `.mjs` scripts and Markdown docs over Svelte 5 source |
| **Framework** | HolyArrs SvelteKit web app, read only. Scripts parse with `svelte/compiler` and `typescript` from `app/frontend/node_modules` |
| **Storage** | None. Inputs are `app/frontend/src/lib/ui/Icon.svelte`, `app/frontend/src/lib/core/tokens.css`, `app/frontend/src/app.css`, `app/frontend/src/lib/accounts/theme-file.ts`, `theme-apply.ts`, `themes/schema.json`, `app/frontend/src/lib/core/motion.ts` and part sources |
| **Testing** | `node --test`, `node design-system/scripts/check-icons.mjs`, `node design-system/scripts/component-pages.mjs --check`, `node design-system/scripts/check-readme-shape.mjs`, `node design-system/scripts/check.mjs` |

### Overview
Add `check-icons.mjs` and its fixture tests, write `assets/icons.md` from the 93 icon names in `Icon.svelte`, and fill three guides plus `DESIGN.md` and `START.md` from the real token, theme and control code. Prove the result with the icon check, the icon tests, the shape check, the component-pages check and the single design-system driver.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(node design-system/scripts/check-icons.mjs)` prints `icons 93 ok` and exits 0
- [ ] `(node --test design-system/scripts/test_check_icons.mjs)`, `node design-system/scripts/component-pages.mjs --check`, `node design-system/scripts/check-readme-shape.mjs` and `node design-system/scripts/check.mjs` exit 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Read-only inventory check and static documentation

### Key Components
- **`design-system/scripts/check-icons.mjs`**: reads the keys between `const paths = {` and `} as const;` in `app/frontend/src/lib/ui/Icon.svelte`. It scans `app/frontend/src` `.svelte` and `.ts` files with `svelte/compiler` and `typescript` for literal icon names in `icon` and `iconAfter` props and literals typed `IconName`. It reads the rows between `<!-- icons:start -->` and `<!-- icons:end -->` in `assets/icons.md`. It prints `icons 93 ok` on success, or fault lines and `issues <N>` with exit 1. `--check` is the default, `--root <dir>` points at a fixture and the script never writes.
- **`design-system/scripts/test_check_icons.mjs`**: uses `node:test` and a temporary fixture root to prove clean input, every accepted literal form, unknown names, missing, extra and duplicate doc rows, broken markers and read-only behaviour.
- **`design-system/assets/icons.md`**: lists all 93 names in the marker block with a `Name | Flips in right-to-left | Notes` table. The four flipping names are `chevronLeft`, `chevronRight`, `arrow` and `back`. `contrast` has the filled half path. A `label` gives the icon role and accessible name.
- **`design-system/guides/visual-language.md`**: explains `tokens.css` base and mode selectors, the palette and status roles, Geist type, shape and motion, `ThemeFile` fields, the 25 palette keys, the 8192 byte cap, the 4.5 contrast minimum, option lists in `schema.json`, the `FLAGS` list in `theme-apply.ts` and the split between theme `data-*` switches and state hooks such as `data-press`, `data-reveal`, `data-input` and `data-testid`.
- **`design-system/guides/controls.md`**: explains `Button` variants and sizes from `Button.svelte`, `IconButton` variants and sizes from `IconButton.svelte`, `Chip`, `SegmentedControl`, `ChoiceBar`, `FilterChips`, `Field`, the `.input` and `.switch` styles in `app.css`, the `--focus-ring` and `--disabled-opacity` tokens, coarse-pointer 44px targets, the `press` action and its 0.97, 0.92 and 0.98 scales, and the `data-controls` modern, square and classic blocks in `tokens.css`.
- **`design-system/guides/sizes-and-zoom.md`**: explains the type tokens at `tokens.css` lines 43 to 56, the 4px space grid at lines 74 to 77, the small label tokens at lines 62 to 64, the radius scale at lines 82 to 86, the layout tokens at lines 96 to 105, the 768px phone breakpoint, the 16px field rule for iOS at `app.css` lines 467 to 469, the 44px tap size and the `--z` zoom step used by the login and invite panels on very large screens.
- **`design-system/DESIGN.md`**: holds the token tables, colour ledger, type scale, shape, motion, layout, theme rules and related links. It defers exact values to `tokens/tokens.json` and `guides/tokens.md`.
- **`design-system/START.md`**: holds the change-a-thing table, the real commands and the same-commit limits.
- **`design-system/scripts/README.md` and `design-system/guides/README.md`**: receive one row per new item, keeping all earlier rows.

### Data Flow
`check-icons.mjs` reads `Icon.svelte` as the name source, scans app source for literal uses and reads `assets/icons.md` as the documented set. It writes nothing and reports each fault with a file and line. The guides and front pages read the token, theme, motion, control and part source files and link to the checked token export, component manifest and part pages. The shape check reads links and shape limits and fails on broken links or banned words.

**Data and API surface**
- Tables and columns: None. No table is created, altered or read by this phase.
- Route methods, request and answer fields: None. No HTTP route or API answer changes.
- Permission, scope, part owner and Kid rule: None. No route or data access is added, and no account rule changes.
- Component names and message files: no Svelte component changes. The docs read `Icon.svelte` with props `name`, `size` default 20, `label` and `stroke` default 1.75, and name the shared parts in the guides. No file under `app/frontend/src/lib/core/i18n/messages/` changes. The docs quote existing keys where a part calls `t(...)`.
- Upstream files edited: None. `Icon.svelte`, `tokens.css`, `app.css`, theme files, `package.json` and `docs/dev` are read only. Every file sits under `design-system/`, which is a new folder in our fork. A move to a newer release has no upstream edit to conflict. If a newer release adds or removes an icon, token or part, run `node design-system/scripts/check-icons.mjs`, `node design-system/scripts/tokens-export.mjs --check` and `node design-system/scripts/check.mjs`, then update `assets/icons.md`, the guides and the front pages in the same commit. If `repin.sh` aborts and prints its rebase command, keep our `design-system/` folder, resolve any source change, run the checks again and finish the rebase.
- Design system and code skill update: if writing reveals a screen or rule change, update `design-system/` and `fork/sk-code--holyarrs/` in the same change, with both in one commit. No such change is planned here.
### Rows every builder looks for
The `I want to change | Open | Look with` table of `START.md` also answers these, each with a link to the part page or the source file.

| Need | Open |
|---|---|
| Show that a page or a block is loading | `page-loader`, the `sk-*` pages, `skeleton` |
| Show that there is nothing yet | `empty-state` |
| Show that loading failed | `load-error` |
| Ask yes or no | `lib/ui/ask.svelte.ts` |
| Ask for the password again | `confirm` |
| Say what happened and offer Undo | `lib/core/toasts.svelte.ts` |

`guides/controls.md` adds the rules for the last three: what the source shows for button texts, red actions, how long a toast stays, hold on hover or focus, and how it is read out. The frame draws the toasts in `routes/(frame)/ToastList.svelte`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the source inventory and the earlier checks. Implementation adds the icon check and tests, the icon list, the three guides, the two front pages and the two index rows. Verification runs every checklist command, confirms the code skill sync, checks the upstream tree and confirms the icon check output.

The last task, T018, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository and expect each to pass:
- `node --test design-system/scripts/test_check_icons.mjs` exits 0.
- `node design-system/scripts/check-icons.mjs` prints `icons 93 ok` and exits 0.
- `node design-system/scripts/component-pages.mjs --check` exits 0.
- `node design-system/scripts/check-readme-shape.mjs` prints `issues 0` and exits 0.
- `node design-system/scripts/check.mjs` exits 0.

Also run `node --check design-system/scripts/check-icons.mjs` and expect exit 0. Run the two script commands from the design-system folder and confirm `git status --porcelain -- app docs deploy` prints no lines, so the check never writes into the app tree.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase 003 `002-holyarrs-design-system/003-token-export-and-guide/` for `tokens/tokens.json`, `tokens/README.md` and `guides/tokens.md`.
- Phase 004 `002-holyarrs-design-system/004-manifest-and-part-pages/` for `components.json` and part folders.
- Phase 007 `002-holyarrs-design-system/007-shape-words-and-driver/` for `check-readme-shape.mjs` and `check.mjs`.
- Phase 009 `002-holyarrs-design-system/009-part-docs-organisms/` for finished organism and skeleton pages.
- Phase 008 `002-holyarrs-design-system/008-part-docs-atoms/` for finished atom and molecule pages.
- `specs/001-holyarrs-code-skill/` for `fork/sk-code--holyarrs/` only if a screen or rule changes.
- Node 26.13.0 is present. Scripts resolve `typescript` and `svelte/compiler` from `app/frontend/node_modules` with `createRequire` from `app/frontend/package.json`. No new package is needed.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `check-icons.mjs` reports a false fault on valid source, its tests fail, a guide states a rule not in the cited code, or a link or shape check fails. Revert the single phase commit with `git revert <sha>`. No table, route, app source or screen changes, so one revert returns `DESIGN.md` and `START.md` to the phase 002 scaffold and removes the new script, tests, icon list and guides. Later phases keep their own files.
<!-- /ANCHOR:rollback -->

---
