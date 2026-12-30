---
title: "Implementation Plan: Phase 9: part-docs-organisms"
description: "Fill the 27 organism and 10 skeleton READMEs in design-system with hand-written layout, state, behaviour, accessibility and engineering notes outside the generated blocks, then prove the shape, manifest and driver checks."
trigger_phrases:
  - "part docs organisms plan"
  - "holyarrs organism skeleton documentation plan"
  - "design system large part readme plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: part-docs-organisms

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown documentation over Svelte 5 parts, checked by Node 26 ESM scripts |
| **Framework** | HolyArrs SvelteKit web app, read only |
| **Storage** | None. Static files under `design-system/` |
| **Testing** | `node --test`, `node design-system/scripts/component-pages.mjs --check`, `node design-system/scripts/check-readme-shape.mjs`, `node design-system/scripts/check.mjs` |

### Overview
Fill the hand-written prose in 27 organism and 10 skeleton READMEs under `design-system/components/`. Each page follows the shared part shape and keeps the generated Properties, Tokens and Where it is used blocks from phase 004. Prove it with the shape check, the component-pages check, the single `check.mjs` driver and a clean upstream tree.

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
- [ ] `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0
- [ ] `(node design-system/scripts/component-pages.mjs --check)` and `(node design-system/scripts/check.mjs)` exit 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Static documentation over existing Svelte parts

### Key Components
- **`design-system/components/organisms/<part>/README.md`**: hand prose for 27 larger parts. Each page reads its `.svelte` file under `app/frontend/src/lib/ui/`, its helpers and its generated blocks.
- **`design-system/components/skeletons/<part>/README.md`**: hand prose for 10 loading parts. The code lives under `app/frontend/src/lib/ui/sk/`, while the docs live under the `skeletons` layer folder from phase 004.
- **`design-system/scripts/component-pages.mjs`**: writes and checks the Properties, Tokens, Where it is used, folder-list and manifest-list blocks. This phase edits only text outside its markers.
- **`design-system/scripts/check-readme-shape.mjs`**: checks shape limits, section order, link targets and banned words. It is the main gate for the new prose.
- **`design-system/scripts/check.mjs`**: single driver command `node design-system/scripts/check.mjs` from the repository root.

### Data Flow
Phase 004 builds the layer folders, `components.json`, skeleton pages and marker blocks. Phase 014 adds gallery pictures. Phase 006 adds code links. This phase reads each `.svelte` source, its props and style tokens, the shared `.sk` rules in `app/frontend/src/lib/core/tokens.css` and its words in `app/frontend/src/lib/core/i18n/messages/en/ui.json`, then writes hand prose outside the markers. The checks read the pages and fail on missing sections, shape faults, dead links or stale generated blocks.

**Data and API surface**
- Tables and columns: None. No table is created, altered or read by this phase.
- Route methods, request and answer fields: None. No HTTP route or API answer changes.
- Permission, scope, part owner and Kid rule: None. No route or data access is added, and no account rule changes.
- Component names and message files: the 27 organisms and 10 skeletons listed in `spec.md` are the documented components. No message file under `app/frontend/src/lib/core/i18n/messages/` changes. The READMEs quote existing keys where a part calls `t(...)`.
- Upstream files edited: None. Every file sits under `design-system/`, which is a new folder in our fork. A move to a newer release has no upstream edit to conflict. If a newer release changes a part source or token, `check-readme-shape.mjs`, `component-pages.mjs --check` and `check.mjs` report it. Update the prose in the same commit as the release move. If `repin.sh` aborts and prints its rebase command, keep our `design-system/` folder, resolve any source change, run the checks again and finish the rebase.
- Design system and code skill update: if writing reveals a screen or rule change, update `design-system/` and `fork/sk-code--holyarrs/` in the same change, with both in one commit. No such change is planned here.
### Traps and neighbours each page must state
Read each from the source before writing it.

- `confirm`: this part asks for the password again before a sensitive action. It is not a yes or no question. In Settings a pressed button asks it in a `Sheet` pop-up and keeps the page, and a page that could not load shows the box in its place (`app/frontend/src/routes/settings/+layout.svelte`).
- Yes or no questions use `ask()` and `choose()` of `lib/ui/ask.svelte.ts`, drawn by the frame. The button text names the action, and `danger` marks an action that loses something.
- `sheet`, `menu`, `action-menu`, `popover` and `hover-preview` each say when the other four fit better, what closes them and where focus goes then.
- Undo is not part of `lib/ui`. It is the `action` of a toast in `lib/core/toasts.svelte.ts`. `confirm`, `sheet` and `action-menu` name it where an action can be taken back.
- `page-loader` is for a whole page, the `sk-*` parts copy one shape, and `Skeleton` is the plain block.
- `poster-card`, `wide-card`, `shelf`, `library-row` and `title-rows` state what they do with a long list: lazy pictures, row windowing or nothing. Name the helper, such as `row-window.ts`.

Shaped by these screens: Plex, Deleting a review (the question says what goes), and Spotify, Hiding a song (Undo right after the action).
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the 37 part folders and the phase 004 to 007 checks. Implementation writes organism prose in four grouped tasks and skeleton prose in one task. Verification runs the shape check, the component-pages check, the driver check, the skeleton rule check, the code skill check and a clean upstream check.

The last task, T016, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these checklist commands from the root of the repository:
- `node design-system/scripts/component-pages.mjs --check` exits 0 with no stale or missing block.
- `node design-system/scripts/check-readme-shape.mjs` prints `issues 0` and exits 0.
- `node design-system/scripts/check.mjs` exits 0.

<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase 004 `002-holyarrs-design-system/004-manifest-and-part-pages/` for `components.json`, layer folders, generated blocks and code links.
- Phase 014 `002-holyarrs-design-system/014-part-gallery-pictures/` for part pictures.
- Phase 006 `002-holyarrs-design-system/006-links-and-pages/` for link checks.
- Phase 007 `002-holyarrs-design-system/007-shape-words-and-driver/` for `check-readme-shape.mjs` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` for `fork/sk-code--holyarrs/` only if a screen or rule changes.
- Node 26.13.0 is present in the lab. No new package is needed. The scripts resolve `typescript` and `svelte/compiler` from `app/frontend/node_modules` through `createRequire` as phase 004 specifies.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: any README states behaviour not present in the source, a generated marker block is changed, or `check-readme-shape.mjs` or `component-pages.mjs --check` fails after the edit. Revert the single phase commit with `git revert <sha>`. The files are Markdown only and no upstream file, table, route or app screen changes, so the previous generated pages return with one revert.
<!-- /ANCHOR:rollback -->

---
