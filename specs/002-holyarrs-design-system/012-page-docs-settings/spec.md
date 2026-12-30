---
title: "Feature Specification: Settings page documentation and theme, route and picture guides"
description: "Write a README with four real pictures for each of the 42 Settings pages and add the themes, routes and pictures guides so theme, navigation and capture rules are written down."
trigger_phrases:
  - "settings page docs"
  - "holyarrs settings documentation"
  - "themes routes pictures guides"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 12: page-docs-settings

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
| **Phase** | 12 of 14 |
| **Predecessor** | 011-page-docs-main |
| **Successor** | 013-maintenance-release-gate |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 12** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Write the 42 Settings page READMEs with real pictures and the themes, routes and pictures guides. Do not edit main page docs, app code, theme schema or maintenance checks.

**Dependencies**:
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the page README shape and picture set proven on main pages.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `capture-screenshots.mjs` and `pictures.json`.
- `specs/002-holyarrs-design-system/006-links-and-pages/` for `pages.json`, page folders and `check-pages.mjs`.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for the other guides and the token guide.
- `specs/001-holyarrs-code-skill/` for the same-change sync rule and frontend references.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- 42 Settings page READMEs under `design-system/pages/settings/`.
- Verified real pictures for each Settings page under its `screenshots/` folder.
- Guides `themes.md`, `routes.md` and `pictures.md` under `design-system/guides/`.
- Passing shape, link, route and driver checks.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has 42 Settings route files and no written Settings page documents in the design system. Theme behavior, route coverage and picture capture rules also live only in source and scripts, so a new Settings page or theme change can drift from the rest of the app.

### Purpose
Document every Settings page with real pictures and write the themes, routes and pictures guides so a designer can check Settings, themes, route coverage and capture rules in one folder.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls design-system/guides/themes.md design-system/guides/routes.md design-system/guides/pictures.md 2>&1
$ find app/frontend/src/routes/settings -name '+page.svelte' | wc -l
ls: design-system/guides/pictures.md: No such file or directory
ls: design-system/guides/routes.md: No such file or directory
ls: design-system/guides/themes.md: No such file or directory
      42
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write one Settings page README for each of the 42 Settings routes, with `pages/settings/README.md` for the Settings home and `pages/settings/<route>/README.md` below it.
- Check and, through the phase 5 script, recapture four real pictures per Settings page for desktop light, desktop dark, phone light and phone dark.
- Record Settings layout, groups, permissions, hidden pages, states, save behavior, keyboard behavior and screen reader behavior from source.
- Write `guides/themes.md`, `guides/routes.md` and `guides/pictures.md` from the current code and prior scripts.
- Keep every doc within the shape, banned-word and link rules and update the code skill when a Settings or theme rule changes.

### Out of Scope
- The 47 main page READMEs and their pictures - owned by `011-page-docs-main`.
- Maintenance loop, release gate, version checks, release diff and planned-list gate - owned by `013-maintenance-release-gate`.
- App code, tokens, theme schema, routes, messages, backend code and database files - read only in this phase.
- Feature screens planned in `specs/context/holyarrs/concept/` - owned by the feature topic folders.
- New tables, API routes or picture scripts - the phase uses files and scripts from earlier phases.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/pages/settings/README.md` | Create | Page doc for the Settings home `/settings`. |
| `design-system/pages/settings/<route>/README.md` | Create | Page docs for the remaining 41 Settings routes, including `[group]`, `pick-rules/[id]` and `sources/[id]`. |
| `design-system/guides/themes.md` | Create | Token overrides, theme file fields, schema limits, switches and state hooks. |
| `design-system/guides/routes.md` | Create | Route tree, 89 route count, folder map and `pages.json` rules. |
| `design-system/guides/pictures.md` | Create | Capture set, throwaway demo install, source hashes and recapture rules. |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify only when a theme or route rule changes | Keep the code skill in step with the guides in the same change. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Each of the 42 Settings route files has one page README at its mapped path, with `pages/settings/README.md` for `/settings` and `pages/settings/<route>/README.md` for the rest. | `find design-system/pages/settings -name 'README.md' -not -path '*/code/*' -not -path '*/screenshots/*' | wc -l` prints `42` and `node design-system/scripts/check-pages.mjs` exits 0. |
| REQ-002 | Each Settings page README links four real pictures in its `screenshots/` folder for desktop light, desktop dark, phone light and phone dark. | `find design-system/pages/settings -path '*/screenshots/desktop-light.png' | wc -l` prints `42` and `node design-system/scripts/component-links.mjs --check` exits 0. |
| REQ-003 | `guides/themes.md` explains the token source, theme overrides, theme file fields, schema limits, built-in and fixture themes, the picked theme keys and the difference between theme switches and state hooks. | `rg -n 'holyarrs-theme-v2' design-system/guides/themes.md` prints at least one line, and `rg -n 'FLAGS' design-system/guides/themes.md` does too. |
| REQ-004 | `guides/routes.md` explains how routes are found and lists the 89 routes, the 42 Settings route files, route groups, page folder mapping and `pages.json`. | `rg -n '89 routes' design-system/guides/routes.md` prints at least one line and `node design-system/scripts/check-pages.mjs` exits 0. |
| REQ-005 | `guides/pictures.md` explains the four-picture set, the throwaway demo install, real picture files, `pictures.json` source hashes, recapture of one page and the `--older` inspection. | `rg -n 'pictures.json' design-system/guides/pictures.md` prints at least one line. |
| REQ-006 | All Settings page docs and guides use the fixed shape and pass word, link, route and driver checks. | `node design-system/scripts/check-readme-shape.mjs` prints `issues 0` and `node design-system/scripts/check.mjs` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | When this phase records a changed Settings screen or theme rule, the same change updates the code skill reference, under `fork/sk-code--holyarrs/references/frontend/`. | `rg -n 'same change' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` prints at least one line. |
| REQ-008 | The single driver command passes with the new docs. | `node design-system/scripts/check.mjs` exits 0. |
| REQ-009 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T025 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-010 | Every page README answers the seven states of `plan.md` and shows its desktop light picture. | The task T026 command prints `42 ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `find design-system/pages/settings -name 'README.md' -not -path '*/code/*' -not -path '*/screenshots/*' | wc -l` prints `42`.
- **SC-002**: `find design-system/pages/settings -path '*/screenshots/desktop-light.png' | wc -l` prints `42`.
- **SC-003**: `ls design-system/guides/themes.md design-system/guides/routes.md design-system/guides/pictures.md` prints three paths.
- **SC-004**: `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Earlier phase `specs/002-holyarrs-design-system/011-page-docs-main/` | Med | Reuse the page README shape and picture names it proves. Do not fork a second template. |
| Dependency | Picture script and demo setup from `specs/002-holyarrs-design-system/005-capture-screenshots/` | Med | Use `capture-screenshots.mjs` and `app/tests/setups/design-system.mjs`. Never capture a real library. |
| Risk | Hidden Settings pages such as `/settings/title-defaults`, `/settings/music`, `/settings/schedules`, `/settings/security` and `/settings/logs` need a direct path and permission | High | Capture with the seeded owner account and record the reach path and permission in the page README. |
| Risk | Dynamic routes `/settings/[group]`, `/settings/pick-rules/[id]` and `/settings/sources/[id]` need sample ids | Med | Use stable seeded sample ids from the demo setup and name them in the facts table. |
| Risk | The themes guide treats every `data-*` attribute as a theme axis | High | Separate `FLAGS` from `theme-apply.ts` and state hooks such as `data-press`, `data-reveal`, `data-input`, `data-tint`, `data-tip`, `data-vt-root`, `data-testid`, `data-discreet-signin` and `data-signin-panel`. |
| Risk | A Settings picture shows a secret, key or real user detail | High | Use only invented demo data. Check each Settings screenshot before committing and recapture from a clean throwaway config if needed. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How should `/settings/[group]` be documented? Decision: one page at `pages/settings/[group]/README.md` covering the eight group landing pages named by `lib/core/settings.ts`. Each concrete settings section keeps its own `pages/settings/<route>/README.md`.
- Should hidden Settings pages get a page doc? Decision: yes. All 42 Settings route files get a doc, including hidden pages, and each doc says how the page is reached.
- Should the guides repeat part anatomy? Decision: no. Guides state cross-page rules and link part pages for anatomy and props.
<!-- /ANCHOR:questions -->

---
