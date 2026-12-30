---
title: "Feature Specification: Phase 9: part-docs-organisms"
description: "The 27 larger shared parts and 10 loading stand-ins in app/frontend/src/lib/ui have no design-system README. This phase writes the hand prose for every organism and skeleton around the generated blocks from phase 004."
trigger_phrases:
  - "part docs organisms"
  - "phase 9 part docs organisms"
  - "holyarrs organism and skeleton readmes"
  - "design system larger part docs"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: part-docs-organisms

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
| **Phase** | 9 of 14 |
| **Predecessor** | 008-part-docs-atoms |
| **Successor** | 010-icons-guides-front-pages |
| **Handoff Criteria** | Every organism and skeleton README passes `check-readme-shape.mjs` and `component-pages.mjs --check`, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Writes hand prose only in the 37 organism and skeleton part READMEs under `design-system/components/`. It does not edit app code, generated marker blocks, `components.json`, scripts, pictures, atom or molecule pages, page docs, guides or front pages.

**Dependencies**:
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` creates `components.json`, the layer folders, generated blocks and code links.
- `specs/002-holyarrs-design-system/014-part-gallery-pictures/` creates part pictures and their `pictures.json` entries.
- `specs/002-holyarrs-design-system/006-links-and-pages/` creates folder link checks and route coverage.
- `specs/002-holyarrs-design-system/007-shape-words-and-driver/` creates `check-readme-shape.mjs` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` owns `fork/sk-code--holyarrs/`, which changes only if a screen or rule changes.
- Phase 008 writes the atom and molecule pages in parallel in a separate folder tree.

**Deliverables**:
- Hand-written README prose for 27 organisms under `design-system/components/organisms/<part>/README.md`.
- Hand-written README prose for 10 skeletons under `design-system/components/skeletons/<part>/README.md`.
- Required layout, state, behaviour, accessibility and engineering sections beside the generated Properties, Tokens and Where it is used blocks.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The web app has 81 root Svelte parts in `app/frontend/src/lib/ui` and 10 loading parts in `app/frontend/src/lib/ui/sk`. None has a Markdown README in the source tree. The 27 larger root parts hold whole areas of a page, such as cards, shelves, menus, overlays and title blocks, and the 10 loading parts copy their shapes while data loads. A builder who changes them must read long component files and their tests to learn layout, states, scroll behaviour and accessibility. Without written organism and skeleton pages, new screens can copy the wrong pattern.

### Purpose
Give every organism and skeleton a short, checked README beside its code link, picture and generated blocks, so a builder can see its layout, states, words and accessibility before opening the source.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls design-system 2>&1
ls: design-system: No such file or directory
$ find app/frontend/src/lib/ui -maxdepth 1 -name '*.svelte' | wc -l
      81
$ find app/frontend/src/lib/ui/sk -name '*.svelte' | wc -l
      10
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write READMEs for these 27 organisms: ActionMenu, Billboard, Confirm, FolderBrowse, FolderField, FolderPopup, GrowCard, HeroMotion, HoverPreview, LibraryRow, Menu, PageLoader, PluginCards, Popover, PosterCard, SaveBar, SettingsCard, Sheet, Shelf, TagInput, TitleCast, TitleHero, TitleInfoMenu, TitleReviews, TitleRows, TrailerPlayer, WideCard.
- Write READMEs for these 10 skeletons: Orbit, Silhouette, SkCard, SkGrid, SkPerson, SkRail, SkRowTitle, SkSettings, SkTrackRow, SkWide.
- Give every form the shared shape: title, one-line description, gallery picture, `Fact | Value` table with rows `Layer`, `Kind`, `Svelte component`, `Code` and `Follows`, then the section order `When to use it`, `Anatomy`, `Variants` (optional), `Sizes` (optional), `States`, `Behaviour` (optional), `Keyboard and screen reader`, `Properties`, `Tokens`, `Where it is used`, `Notes for engineers` (optional).
- Name every part folder in kebab case, as phase 004 creates it, such as `sk-card`. The lists above give the component names.
- Replace every `Not written yet.` line of the phase 004 skeleton.
- Keep the five generated blocks from `component-pages.mjs` untouched between `<!-- component-pages:<kind>:start -->` and `:end` markers.
- Describe the real source facts: props from the `$props()` type, classes and tokens from the `.svelte` style block, words from `app/frontend/src/lib/core/i18n/messages/en/ui.json` or the component literals, focus and disabled states, touch sizes, right-to-left behaviour, scroll and overlay behaviour.
- State the shared loading rule in every skeleton page: the `.sk` shimmer and colours come from `app/frontend/src/lib/core/tokens.css`, stand-ins hide from assistive tech with `aria-hidden`, `Silhouette` carries `aria-busy` and its status text, `Orbit` exposes `role="status"` with a screen-reader loading label, and reduced motion turns the shimmer into a still tinted tile.
- Follow the shape limits from `scripts/README.md`: sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading, heading depth at most 3, no semicolons, no em dashes, and no banned app words.

### Out of Scope
- Atoms and molecules - owned by `008-part-docs-atoms`.
- Icons, guides, `DESIGN.md` and `START.md` - owned by `010-icons-guides-front-pages`.
- Page READMEs and screenshots - owned by `011-page-docs-main` and `012-page-docs-settings`.
- Changes to upstream app files such as `app/frontend/src`, `docs/dev` or `package.json` - topic 002 edits no upstream file.
- New tables, routes, permissions or app behaviour - this phase writes Markdown documentation only.
- Editing generated marker bodies by hand - `component-pages.mjs` owns them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/components/organisms/<part>/README.md` | Modify | Fill hand prose outside generated blocks for the 27 organisms: ActionMenu, Billboard, Confirm, FolderBrowse, FolderField, FolderPopup, GrowCard, HeroMotion, HoverPreview, LibraryRow, Menu, PageLoader, PluginCards, Popover, PosterCard, SaveBar, SettingsCard, Sheet, Shelf, TagInput, TitleCast, TitleHero, TitleInfoMenu, TitleReviews, TitleRows, TrailerPlayer, WideCard |
| `design-system/components/skeletons/<part>/README.md` | Modify | Fill hand prose outside generated blocks for the 10 skeletons: Orbit, Silhouette, SkCard, SkGrid, SkPerson, SkRail, SkRowTitle, SkSettings, SkTrackRow, SkWide |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Write a README for each of the 27 organisms and 10 skeletons in the layer folders from phase 004. | `find design-system/components/organisms design-system/components/skeletons -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 37. `rg -l 'Not written yet' design-system/components/organisms design-system/components/skeletons` prints no line. |
| REQ-002 | Each README carries the required section order, a picture before the first section, the facts table and the shape limits. | `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0. `rg -l '^## Keyboard and screen reader$' design-system/components/organisms design-system/components/skeletons | wc -l` prints 37. |
| REQ-003 | Preserve each generated Properties, Tokens and Where it is used block and every folder code link. | `(node design-system/scripts/component-pages.mjs --check)` exits 0. |
| REQ-004 | Use the app words from `app/frontend/src/lib/core/i18n/messages/en/ui.json` and the component source, with no banned words and no semicolons or em dashes. | `(node design-system/scripts/check-readme-shape.mjs)` exits 0. |
| REQ-005 | Each skeleton README explains the shared `.sk` shimmer, the hidden stand-ins, status announcement and the reduced-motion rule. | `rg -l '\.sk|shimmer|reduced motion' design-system/components/skeletons | wc -l` prints 10. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | Describe keyboard and screen reader behaviour, label and aria props, focus return, overlay closing and right-to-left behaviour where the source has them. | `rg -l '^## Keyboard and screen reader$' design-system/components/organisms design-system/components/skeletons | wc -l` prints 37. `rg -n 'aria-busy|role="status"' design-system/components/skeletons/silhouette/README.md design-system/components/skeletons/orbit/README.md` prints at least two lines. |
| REQ-007 | If writing reveals a changed screen or rule, update the design system folder and the code skill in the same change, with both in one commit. | `test -f design-system/START.md && test -f fork/sk-code--holyarrs/SKILL.md && (node design-system/scripts/check.mjs)` exits 0. |
| REQ-008 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T016 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-009 | The `confirm` page says it is a password prompt and points to `ask.svelte.ts` for yes or no questions. | `rg -q 'ask\.svelte\.ts' design-system/components/organisms/confirm/README.md` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: All 37 organism and skeleton READMEs exist with hand prose and the required sections, and `check-readme-shape.mjs` exits 0.
- **SC-002**: `component-pages.mjs --check` exits 0 and `(node design-system/scripts/check.mjs)` exits 0.
- **SC-003**: `git status --porcelain -- app docs deploy` prints no lines, so no upstream file changed.
- **SC-004**: All 10 skeleton pages name the shared `.sk` shimmer, and the Silhouette and Orbit pages state their assistive-tech labels.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `004-manifest-and-part-pages`, `014-part-gallery-pictures`, `006-links-and-pages` and `007-shape-words-and-driver` | Folders, markers, pictures, code links or checks may be missing | Run the phase order first and confirm the setup tasks before writing prose |
| Risk | Hand prose drifts from the larger Svelte source | Medium | Read the `.svelte`, prop type, messages and generated blocks for every part, then run `component-pages.mjs --check` |
| Risk | Skeleton pages omit the reduced-motion or hidden-stand-in rule | Medium | Write the shared loading rule in every skeleton page and run the skeleton grep check |
| Risk | A writer edits inside a generated marker block | Medium | Edit only hand prose outside the markers and prove it with `component-pages.mjs --check` |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the 10 loading parts each get a full page or one group page? Decision: each gets its own README under `components/skeletons/<part>/README.md`.
- Should skeleton pages repeat the shared shimmer rule on every page? Decision: yes, one short paragraph per page so a reader needs no second file.
<!-- /ANCHOR:questions -->

---
