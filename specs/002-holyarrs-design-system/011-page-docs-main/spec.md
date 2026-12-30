---
title: "Feature Specification: Main page documentation for the HolyArrs design system"
description: "Write a README with four real pictures for each of the 47 pages outside Settings so every screen has documented layout, states, rules and change links."
trigger_phrases:
  - "main page docs"
  - "holyarrs page documentation"
  - "page doc screenshots"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: page-docs-main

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
| **Phase** | 11 of 14 |
| **Predecessor** | 010-icons-guides-front-pages |
| **Successor** | 012-page-docs-settings |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Write the page README and four real pictures for all 47 routes outside Settings. Do not edit Settings pages, guides, app code or maintained tokens.

**Dependencies**:
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for the page README shape, guides and index links.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `capture-screenshots.mjs` and `pictures.json`.
- `specs/002-holyarrs-design-system/006-links-and-pages/` for page folders, code links and `check-pages.mjs`.
- `specs/002-holyarrs-design-system/007-shape-words-and-driver/` for `check-readme-shape.mjs` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` for the same-change sync rule and its frontend references.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- 47 hand-written page READMEs under `design-system/pages/<route>/README.md` for routes outside Settings.
- Four real pictures per main page in `design-system/pages/<route>/screenshots/`.
- Passing shape, link, route and driver checks.
- A code skill sync note when a page screen or rule changes.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has 47 rendered pages outside Settings, and none has a written page document or a captured picture set in the design system. A new screen can copy a layout from code, but no one can check the page states, breakpoints, words or shared parts without reading every file again.

### Purpose
Give every page outside Settings one short README with real desktop and phone pictures in light and dark, recorded from the code and the running app.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls design-system/pages 2>&1
$ find app/frontend/src/routes -name '+page.svelte' -not -path '*/settings/*' | wc -l
ls: design-system/pages: No such file or directory
      47
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write one page README for each of the 47 routes outside Settings at the mapped folder path.
- Capture and store four real pictures per page for desktop light, desktop dark, phone light and phone dark.
- Describe layout, window widths, states, rules, keyboard behavior and screen reader behavior from the page source and module parts.
- Link each page README to its code under `code/` and to its pictures with relative links.
- Keep every README within the shape and banned-word rules and update the code skill when a page rule changes.

### Out of Scope
- The 42 Settings pages and the themes, routes and pictures guides - owned by `012-page-docs-settings`.
- Part pages and system guides - owned by `008-part-docs-atoms`, `009-part-docs-organisms` and `010-icons-guides-front-pages`.
- App source, tokens, routes, messages, backend code and database files - read only in this phase.
- Feature screens planned in `specs/context/holyarrs/concept/` - owned by the feature topic folders.
- New tables, API routes or picture generators - the phase uses files and scripts built in earlier phases.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/pages/<route>/README.md` | Modify | Replace the phase 006 skeleton of each of the 47 main routes with the page document. |
| `design-system/pages/<route>/screenshots/desktop-light.png` | Modify only when stale | Desktop light picture per main page, first captured in phase 005. |
| `design-system/pages/<route>/screenshots/desktop-dark.png` | Modify only when stale | Desktop dark picture per main page, first captured in phase 005. |
| `design-system/pages/<route>/screenshots/phone-light.png` | Modify only when stale | Phone light picture per main page, first captured in phase 005. |
| `design-system/pages/<route>/screenshots/phone-dark.png` | Modify only when stale | Phone dark picture per main page, first captured in phase 005. |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify only when a page rule changes | Keep the code skill in step with the page docs in the same change. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Each of the 47 non-Settings routes has one page README at its mapped folder path. | `find design-system/pages -mindepth 2 -name 'README.md' -not -path '*/settings/*' -not -path '*/code/*' -not -path '*/screenshots/*' | wc -l` prints `47` and `node design-system/scripts/check-pages.mjs` exits 0. |
| REQ-002 | Each main page has four real pictures for desktop light, desktop dark, phone light and phone dark. | `find design-system/pages -path '*/screenshots/desktop-light.png' -not -path '*/settings/*' | wc -l` prints `47`. `node design-system/scripts/component-links.mjs --check` exits 0. |
| REQ-003 | Each page README uses the fixed page sections, stays within shape limits and links one picture before its first section. | `node design-system/scripts/check-readme-shape.mjs` exits 0 and prints `issues 0`. |
| REQ-004 | The whole design system driver passes with the new page docs. | `node design-system/scripts/check.mjs` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | Each page README links its code under `code/` and records the route, module, main parts, message files, states, widths and keyboard rules. | `rg -l 'code/README.md' design-system/pages --glob '*.md' | wc -l` prints at least `47`. Each `code/README.md` link resolves through `component-links.mjs --check`. |
| REQ-006 | When this phase records a changed screen or shared rule, the same change updates the code skill reference, under `fork/sk-code--holyarrs/references/frontend/`. | `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line. |
| REQ-007 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T021 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-008 | Every page README answers the seven states of `plan.md` and shows its desktop light picture. | The task T022 command prints `47 ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: All 47 main page folders hold `README.md` and the four named PNG pictures.
- **SC-002**: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0` and exits 0.
- **SC-003**: `node design-system/scripts/component-links.mjs --check` and `node design-system/scripts/check-pages.mjs` exit 0.
- **SC-004**: `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Earlier phase `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` | Med | Wait for the page shape and scripts to land. Do not hand-write a second checker. |
| Dependency | Throwaway demo install and Chromium from `specs/002-holyarrs-design-system/005-capture-screenshots/` | Med | Use `app/tests/setups/design-system.mjs` and `capture-screenshots.mjs`. Never point the capture at a real library. |
| Risk | Held or hidden pages such as `/ai`, `/requests`, `/music` and `/library/import` need enabled parts or seeded records | High | The capture setup seeds a throwaway owner install with all parts. If a screen needs a specific empty state, record that state in the page README and capture it from the same demo install. |
| Risk | Dynamic route folders such as `library/[id]` contain bracket characters that a shell can expand | Low | Quote every path in commands and use the literal folder map in `plan.md`. |
| Risk | A picture looks right but goes stale after a later UI change | Med | The capture writes source hashes to `pictures.json`. Phase `013-maintenance-release-gate` wires the release check and `component-links.mjs --older` catches stale pages. |
| Risk | A page doc copies words or behavior that the code no longer uses | Med | Write every fact from the current page source, layouts and message files. Link the source under `code/` so the next reader can check it. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How should the redirect-only route `/plugins/[...rest]` be documented? Decision: it has no screen and stays out of both the 47 page READMEs and `pages.json`. It is documented only in `guides/routes.md`.
- How should dynamic routes get a real picture? Decision: capture one seeded sample record per dynamic route and name the sample in the page facts table.
- Do shared parts outside `lib/ui` get their own part page here? Decision: no. Page docs name them and link their source under `code/`. Part pages stay inside `lib/ui` and the landing frame.
<!-- /ANCHOR:questions -->

---
