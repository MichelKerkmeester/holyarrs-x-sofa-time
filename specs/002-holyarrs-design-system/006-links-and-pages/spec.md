---
title: "Feature Specification: Phase 6: Folder links and route coverage"
description: "Give every part and page folder a real README and real pictures with relative code symlinks, and list and check all 89 routes in pages.json."
trigger_phrases:
  - "links and pages"
  - "holyarrs page folders"
  - "design system route coverage"
  - "phase 6 links and pages"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: Folder links and route coverage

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
| **Phase** | 6 of 14 |
| **Predecessor** | 014-part-gallery-pictures |
| **Successor** | 007-shape-words-and-driver |
| **Handoff Criteria** | `pages.json` lists 89 routes, every page folder holds a README, pictures and code symlinks, every part folder holds a code symlink, and both checks and tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add `component-links.mjs`, `check-pages.mjs`, their tests, the filled `pages/pages.json`, the 89 page folders and part code symlinks. Update `pages/README.md`, `scripts/README.md` and the code skill pointer. Do not write final part or page prose, the shape checker or the driver.

**Dependencies**:
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `pictures.json` and route PNGs.
- `specs/002-holyarrs-design-system/014-part-gallery-pictures/` for the 91 part gallery PNGs. It is built before this phase.
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for `components.json`, part folders and generated part READMEs.
- `specs/002-holyarrs-design-system/002-scaffold-planned-list/` for `pages/pages.json` top-level keys and folder scaffold.
- `specs/001-holyarrs-code-skill/` for the code skill pointer under `fork/sk-code--holyarrs/references/generated-files.md`.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- `design-system/scripts/component-links.mjs` and `design-system/scripts/test_component_links.mjs`.
- `design-system/scripts/check-pages.mjs` and `design-system/scripts/test_check_pages.mjs`.
- `design-system/pages/pages.json` with 89 route entries.
- 89 page folders with `README.md`, `code/README.md`, `screenshots/README.md`, four PNG files and code symlinks.
- Part code symlinks at `components/<layer>/<part>/<part>.svelte`.
- Updated `pages/README.md`, `scripts/README.md` and code skill pointer.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phases 5 and 14 write route pictures and part galleries, but the design system still has no route manifest and no code links. Nothing fails when a route is added without a page folder, when a README or picture becomes a symlink, when a code symlink goes stale or when a page shows no picture.

### Purpose
Make every part folder and every one of the 89 routes browsable in one place, with real docs and pictures, relative code links and checks that fail on any missing or stale entry.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system 2>&1
find app/frontend/src/routes -name '+page.svelte' | wc -l | tr -d ' '
find app/frontend/src/routes/settings -name '+page.svelte' | wc -l | tr -d ' '
find app/frontend/src/routes -name '+page.ts' | wc -l | tr -d ' '
ls: design-system: No such file or directory
89
42
8
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `component-links.mjs` with `--check`, `--apply` and `--older` and `--root <dir>` for fixture tests.
- Add `check-pages.mjs` to derive routes from `app/frontend/src/routes/**/+page.svelte` and compare them with `pages/pages.json`.
- Fill `pages.json` with 89 entries with exact fields for folder, name, route, code patterns and screenshot patterns.
- Require a README only where `pages.json` or `components.json` names the folder, and in the `code/`, `screenshots/` and layer folders. Route parents with no page, such as `activity/` and `music/`, get none.
- Create 89 page folders with a real skeleton `README.md`, generated `code/README.md` and `screenshots/README.md`, four real PNG pictures and relative code symlinks under `code/`.
- Create one relative code symlink `<part>.svelte` in each part folder and check that READMEs and pictures are real files.
- Update `pages/README.md` with the page list, update `scripts/README.md` and the code skill pointer.
- Add Node tests for folder checks, link repairs, older pictures and route coverage.

### Out of Scope
- Final hand-written part docs and page docs - owned by `008-part-docs-atoms`, `009-part-docs-organisms`, `011-page-docs-main` and `012-page-docs-settings`.
- Capturing or recapturing pictures - owned by `005-capture-screenshots` and the later docs phases.
- The README shape checker, banned-word checker and `check.mjs` driver - owned by `007-shape-words-and-driver`.
- App source, routes, tokens, messages, tables or API routes - read only in this phase.
- Redirect-only `+page.ts` routes such as `/plugins/[...rest]` - they have no `+page.svelte` screen and stay out of `pages.json`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/component-links.mjs` | Create | Folder layout, symlink, generated README and older-picture check |
| `design-system/scripts/test_component_links.mjs` | Create | Node tests for folder links |
| `design-system/scripts/check-pages.mjs` | Create | Route coverage check and optional page manifest writer |
| `design-system/scripts/test_check_pages.mjs` | Create | Node tests for route coverage |
| `design-system/pages/pages.json` | Modify | Fill with 89 route entries |
| `design-system/pages/README.md` | Modify | Page folder guide and generated page list |
| `design-system/pages/<route>/README.md` | Create | Real skeleton page README for each route |
| `design-system/pages/<route>/screenshots/README.md` | Create | Generated picture list for the page |
| `design-system/pages/<route>/code/README.md` | Create | Generated code list for the page |
| `design-system/pages/<route>/code/<file>` | Create | Relative symlinks to route source files |
| `design-system/components/<layer>/<part>/<part>.svelte` | Create | Relative symlink to each `lib/ui` part source |
| `design-system/scripts/README.md` | Modify | Document link, route and older checks |
| `fork/sk-code--holyarrs/references/generated-files.md` | Modify only when a folder or coverage rule changes | Keep the code skill pointer in step |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `pages/pages.json` lists all 89 routes with `folder`, `name`, `route`, `code` and `screenshots`, and check-pages exits 0 on the tree. | `node design-system/scripts/check-pages.mjs` prints `routes 89 pages 89 ok` and exits 0. |
| REQ-002 | `check-pages.mjs` fails on a missing route, a stale page entry, a duplicate folder or route and a pattern with no matching file. The route walk ignores `(group)` folders, maps `/` to `home` and keeps brackets in dynamic folders. | `node --test design-system/scripts/test_check_pages.mjs` exits 0. |
| REQ-003 | `component-links.mjs --check` checks real READMEs and pictures, relative code symlinks, generated folder READMEs, duplicate folders, missing sources, bare folders, pages without pictures and orphan pictures. A README is required only in page folders listed in `pages.json`, their `code/` and `screenshots/` folders, part folders and layer folders. Parent folders that only hold subfolders are exempt. | `node design-system/scripts/component-links.mjs --check` exits 0 and `node --test design-system/scripts/test_component_links.mjs` exits 0. |
| REQ-004 | Each of the 89 page folders holds a real `README.md`, `code/README.md`, `screenshots/README.md`, the four named PNG files and relative symlinks to the route source files. | `find design-system/pages -mindepth 2 -name README.md -not -path '*/code/*' -not -path '*/screenshots/*' | wc -l` prints `89`, and `find design-system/pages -path '*/code/+page.svelte' -type l | wc -l` prints `89`. |
| REQ-005 | Each of the 91 part folders holds a relative code symlink named after the part source file. README and gallery PNG stay real files. | `find design-system/components -type l -name '*.svelte' | wc -l` prints `91`, and `find design-system/components -name README.md -type l | wc -l` prints `0`. |
| REQ-006 | `component-links.mjs --older` reads git history, lists pictures whose code changed after the picture bytes were committed and exits 0. It prints `no older pictures` when none is older. | `node design-system/scripts/component-links.mjs --older` exits 0 and prints `no older pictures` on a fresh capture. The older-picture test passes. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | `component-links.mjs --apply` repairs missing folders, relative symlinks and generated `code/README.md` and `screenshots/README.md` lists and `pages/README.md` without overwriting hand-written READMEs or real pictures. | `node --test design-system/scripts/test_component_links.mjs` exits 0 and `node design-system/scripts/component-links.mjs --apply` prints `applied 0 changes` on a clean tree. |
| REQ-008 | `pages/README.md`, `scripts/README.md` and the code skill pointer explain the page map, folder rules, link rules, route check and older list. | `rg -n 'component-links\\.mjs' design-system/scripts/README.md` prints at least one line, and `rg -n 'component-links' fork/sk-code--holyarrs/references/generated-files.md` does too. |
| REQ-009 | No existing upstream file changes. | `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`. |
| REQ-010 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T017 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-011 | `check-pages.mjs --write` keeps the hand-set `name` and patterns of existing entries. | The route test renames an entry, runs `--write` on a tree with one new route, and finds the name kept and the route added. |
| REQ-012 | `component-links.mjs --apply` never deletes a real file, and a page `code/` folder links only the files directly in its route folder. | The link test puts a real file in `code/` and a route below another route, then finds the file kept and no link to the lower route. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node design-system/scripts/check-pages.mjs` prints `routes 89 pages 89 ok` and exits 0.
- **SC-002**: `node design-system/scripts/component-links.mjs --check` exits 0.
- **SC-003**: Both Node test files pass with `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs`.
- **SC-004**: `node design-system/scripts/component-links.mjs --older` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/002-holyarrs-design-system/005-capture-screenshots/` for pictures and `pictures.json` | Page folders have no pictures and checks fail | Wait for phase 005. Read expected picture names from `plan.md` and fail with the page folder name when a picture is missing. |
| Dependency | `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for `components.json`, page paths and layers | Part folders and code symlinks cannot be built | Use only `components.json` entries. Do not guess a layer from a file name. |
| Risk | A real file stands where a code symlink belongs, or a symlink goes stale after an upstream move | GitHub or a reader opens wrong code | `--check` fails with the exact path. `--apply` replaces the file with a relative symlink only when it is a link target copy or missing, never a README or picture. |
| Risk | Git on a system without symlink support checks symlinks out as text files | Every link check fails after clone | Run `git config core.symlinks true` and `component-links.mjs --apply`. Record the symptom and fix in `scripts/README.md`. |
| Risk | Dynamic folder names such as `[id]` are expanded by the shell | Commands and tests miss routes | Quote paths in every command. Treat brackets as literal characters in the code pattern matcher. |
| Risk | Skeleton page READMEs look like final docs | Readers trust thin auto-written prose | Keep the skeleton short and factual. Phases 011 and 012 replace the hand prose and keep the front matter keys. |
| Risk | `--older` runs in a folder without git history | The check crashes or gives a false pass | Fail with exit 2 and a clear message when git is missing. List only committed pictures and report untracked pictures as not yet committed. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which routes belong in `pages.json`? Decision: the 89 routes with a `+page.svelte` file. The 8 `+page.ts` files are redirects and stay out of `pages.json` and out of the 89 page folders.
- How does a route map to a page folder? Decision: the route path without a leading slash. The root `/` maps to `home`. Group folders in parentheses are skipped. Dynamic segments keep their literal brackets, such as `title/[kind]/[tmdb]` and `music/[kind=musicpage]/[slug]`.
- What does a page `code/` folder link? Decision: the non-test `.svelte`, `.ts` and `.svelte.ts` files directly in the route directory, matched by glob patterns in `pages.json`. Shared modules and `lib/ui` parts stay in their own folders and are linked from the page README.
- What does the page skeleton README contain? Decision: front matter keys `title`, `description` and `route`, one H1, one sentence, one desktop light picture, a small facts table and all eight page sections with short factual lines. Phases 011 and 012 replace the prose.
- How are generated folder READMEs written? Decision: `component-links.mjs --apply` writes `code/README.md` and `screenshots/README.md` with a `component-pages:folder-list` block and writes the page list in `pages/README.md` with the same block kind. Hand prose outside markers is kept.
<!-- /ANCHOR:questions -->

---
