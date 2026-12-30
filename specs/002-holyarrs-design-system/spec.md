---
title: "Feature Specification: HolyArrs design system"
description: "Describe the design of HolyArrs 1.4.26 as it is, so that every new screen follows it."
trigger_phrases:
  - "holyarrs design system phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "002-holyarrs-design-system"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: HolyArrs design system

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 002-holyarrs-design-system |
| **Predecessor** | 001-holyarrs-code-skill |
| **Successor** | 003-fork-agents-file |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has colour tokens, shared parts and a small parts page, but no written design documentation, so new screens can drift from the app.

### Purpose
Describe the design of HolyArrs 1.4.26 as it is, so that every new screen follows it.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Scaffold folder and planned list: The design-system folder exists with a baseline version pin, empty manifests, folder READMEs and the separate planned concept-parts list that features can name early.
- Export tokens and write token guide: tokens.json is generated from tokens.css for light, dark, system-dark and look selectors and the token guide explains token use, aliases and theme overrides.
- Manifest and generated part pages: components.json lists every lib/ui part and shared helper and every part README carries generated Props, Tokens, Where-used, folder-list and manifest-list blocks.
- Capture screenshot pipeline: A Playwright script captures light, dark, desktop and phone pictures for every route from a throwaway demo install and records source hashes for staleness checks.
- Folder links and route coverage: Part and page folders hold real READMEs and pictures with code symlinks, and every one of the 89 routes is listed and checked in pages.json.
- Shape, words and one driver check: One command, node design-system/scripts/check.mjs, checks README shape, links, banned words and every other design system rule in order.
- Part docs: atoms and molecules: Every small shared part has a written README with use, states, sizes, words and accessibility.
- Part docs: larger parts: Every larger shared part has a written README with use, states, sizes, words and accessibility.
- Icons, guides and front pages: The icon list is checked against the code, and DESIGN.md, START.md and the guides explain the visual system.
- Page docs: main pages: Every page outside Settings has a README with real pictures on desktop and phone, light and dark.
- Page docs: Settings pages: Every Settings page has a README with real pictures, and the guides for themes, routes and pictures are written.
- Maintenance loop and release gate: Written guides, version checks, a release diff report and the planned-list gate keep the folder true across code changes and newer HolyArrs releases.
- Pictures of all parts: A preview page draws all 91 parts with sample content, and every part has one picture with light and dark on desktop and phone.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `design-system/README.md` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/START.md` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/DESIGN.md` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/version.json` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/components.json` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/pages/pages.json` | Create or modify | 002-scaffold-planned-list | Scaffold folder and planned list |
| `design-system/scripts/tokens-export.mjs` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `design-system/scripts/test_tokens_export.mjs` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `design-system/tokens/tokens.json` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `design-system/tokens/README.md` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `design-system/guides/tokens.md` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Create or modify | 003-token-export-and-guide | Export tokens and write token guide |
| `design-system/scripts/build-manifest.mjs` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/scripts/test_build_manifest.mjs` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/scripts/component-pages.mjs` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/scripts/test_component_pages.mjs` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/components/<layer>/<part>/README.md` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/components/<layer>/README.md` | Create or modify | 004-manifest-and-part-pages | Manifest and generated part pages |
| `design-system/scripts/capture-screenshots.mjs` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `design-system/scripts/test_capture_screenshots.mjs` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `design-system/pictures.json` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `app/tests/setups/design-system.mjs` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `design-system/pages/<route>/screenshots/*.png` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `design-system/scripts/README.md` | Create or modify | 005-capture-screenshots | Capture screenshot pipeline |
| `design-system/scripts/component-links.mjs` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/scripts/test_component_links.mjs` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/scripts/check-pages.mjs` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/scripts/test_check_pages.mjs` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/pages/README.md` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/pages/<route>/README.md` | Create or modify | 006-links-and-pages | Folder links and route coverage |
| `design-system/scripts/check-readme-shape.mjs` | Create or modify | 007-shape-words-and-driver | Shape, words and one driver check |
| `design-system/scripts/test_check_readme_shape.mjs` | Create or modify | 007-shape-words-and-driver | Shape, words and one driver check |
| `design-system/scripts/check.mjs` | Create or modify | 007-shape-words-and-driver | Shape, words and one driver check |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Create or modify | 007-shape-words-and-driver | Shape, words and one driver check |
| `design-system/components/atoms/<part>/README.md` | Create or modify | 008-part-docs-atoms | Part docs: atoms and molecules |
| `design-system/components/molecules/<part>/README.md` | Create or modify | 008-part-docs-atoms | Part docs: atoms and molecules |
| `design-system/components/organisms/<part>/README.md` | Create or modify | 009-part-docs-organisms | Part docs: larger parts |
| `design-system/components/skeletons/<part>/README.md` | Create or modify | 009-part-docs-organisms | Part docs: larger parts |
| `design-system/scripts/check-icons.mjs` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/scripts/test_check_icons.mjs` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/assets/icons.md` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/guides/visual-language.md` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/guides/controls.md` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/guides/sizes-and-zoom.md` | Create or modify | 010-icons-guides-front-pages | Icons, guides and front pages |
| `design-system/pages/<route>/screenshots/` | Create or modify | 011-page-docs-main | Page docs: main pages |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Create or modify | 011-page-docs-main | Page docs: main pages |
| `design-system/pages/settings/<route>/README.md` | Create or modify | 012-page-docs-settings | Page docs: Settings pages |
| `design-system/guides/themes.md` | Create or modify | 012-page-docs-settings | Page docs: Settings pages |
| `design-system/guides/routes.md` | Create or modify | 012-page-docs-settings | Page docs: Settings pages |
| `design-system/guides/pictures.md` | Create or modify | 012-page-docs-settings | Page docs: Settings pages |
| `design-system/guides/keeping-it-true.md` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/guides/releases.md` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/scripts/check-version.mjs` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/scripts/test_check_version.mjs` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/scripts/release-diff.mjs` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/scripts/test_release_diff.mjs` | Create or modify | 013-maintenance-release-gate | Maintenance loop and release gate |
| `design-system/scripts/part-preview.mjs` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
| `design-system/scripts/test_part_preview.mjs` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
| `design-system/preview/index.html` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
| `design-system/preview/main.ts` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
| `design-system/preview/stubs/app-navigation.ts` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
| `design-system/preview/stubs/app-state.ts` | Create or modify | 014-part-gallery-pictures | Pictures of all parts |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-holyarrs-design-system/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-scaffold-planned-list/ | The design-system folder exists with a baseline version pin, empty manifests, folder READMEs and the separate planned concept-parts list that features can name early. | Draft |
| 3 | 003-token-export-and-guide/ | tokens.json is generated from tokens.css for light, dark, system-dark and look selectors and the token guide explains token use, aliases and theme overrides. | Draft |
| 4 | 004-manifest-and-part-pages/ | components.json lists every lib/ui part and shared helper and every part README carries generated Props, Tokens, Where-used, folder-list and manifest-list blocks. | Draft |
| 5 | 005-capture-screenshots/ | A Playwright script captures light, dark, desktop and phone pictures for every route from a throwaway demo install and records source hashes for staleness checks. | Draft |
| 6 | 006-links-and-pages/ | Part and page folders hold real READMEs and pictures with code symlinks, and every one of the 89 routes is listed and checked in pages.json. | Draft |
| 7 | 007-shape-words-and-driver/ | One command, node design-system/scripts/check.mjs, checks README shape, links, banned words and every other design system rule in order. | Draft |
| 8 | 008-part-docs-atoms/ | Every small shared part has a written README with use, states, sizes, words and accessibility. | Draft |
| 9 | 009-part-docs-organisms/ | Every larger shared part has a written README with use, states, sizes, words and accessibility. | Draft |
| 10 | 010-icons-guides-front-pages/ | The icon list is checked against the code, and DESIGN.md, START.md and the guides explain the visual system. | Draft |
| 11 | 011-page-docs-main/ | Every page outside Settings has a README with real pictures on desktop and phone, light and dark. | Draft |
| 12 | 012-page-docs-settings/ | Every Settings page has a README with real pictures, and the guides for themes, routes and pictures are written. | Draft |
| 13 | 013-maintenance-release-gate/ | Written guides, version checks, a release diff report and the planned-list gate keep the folder true across code changes and newer HolyArrs releases. | Draft |
| 14 | 014-part-gallery-pictures/ | A preview page draws all 91 parts with sample content, and every part has one picture with light and dark on desktop and phone. | Draft |

### Phase Transition Rules

- The folder number is not the build order for phase 14. It is built after phase 005 and before phase 006, and phase 013 is the last one
- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-holyarrs-design-system | 002-scaffold-planned-list | The owner approved the phase list | Approval recorded in this file |
| 002-scaffold-planned-list | 003-token-export-and-guide | The design-system folder exists with a baseline version pin, empty manifests, folder READMEs and the separate planned concept-parts list that features can name early. | Every Verify line in `tasks.md` of 002-scaffold-planned-list passes |
| 003-token-export-and-guide | 004-manifest-and-part-pages | tokens.json is generated from tokens.css for light, dark, system-dark and look selectors and the token guide explains token use, aliases and theme overrides. | Every Verify line in `tasks.md` of 003-token-export-and-guide passes |
| 004-manifest-and-part-pages | 005-capture-screenshots | components.json lists every lib/ui part and shared helper and every part README carries generated Props, Tokens, Where-used, folder-list and manifest-list blocks. | Every Verify line in `tasks.md` of 004-manifest-and-part-pages passes |
| 005-capture-screenshots | 006-links-and-pages | A Playwright script captures light, dark, desktop and phone pictures for every route from a throwaway demo install and records source hashes for staleness checks. | Every Verify line in `tasks.md` of 005-capture-screenshots passes |
| 006-links-and-pages | 007-shape-words-and-driver | Part and page folders hold real READMEs and pictures with code symlinks, and every one of the 89 routes is listed and checked in pages.json. | Every Verify line in `tasks.md` of 006-links-and-pages passes |
| 007-shape-words-and-driver | 008-part-docs-atoms | One command, node design-system/scripts/check.mjs, checks README shape, links, banned words and every other design system rule in order. | Every Verify line in `tasks.md` of 007-shape-words-and-driver passes |
| 008-part-docs-atoms | 009-part-docs-organisms | Every small shared part has a written README with use, states, sizes, words and accessibility. | Every Verify line in `tasks.md` of 008-part-docs-atoms passes |
| 009-part-docs-organisms | 010-icons-guides-front-pages | Every larger shared part has a written README with use, states, sizes, words and accessibility. | Every Verify line in `tasks.md` of 009-part-docs-organisms passes |
| 010-icons-guides-front-pages | 011-page-docs-main | The icon list is checked against the code, and DESIGN.md, START.md and the guides explain the visual system. | Every Verify line in `tasks.md` of 010-icons-guides-front-pages passes |
| 011-page-docs-main | 012-page-docs-settings | Every page outside Settings has a README with real pictures on desktop and phone, light and dark. | Every Verify line in `tasks.md` of 011-page-docs-main passes |
| 012-page-docs-settings | 013-maintenance-release-gate | Every Settings page has a README with real pictures, and the guides for themes, routes and pictures are written. | Every Verify line in `tasks.md` of 012-page-docs-settings passes |
| 013-maintenance-release-gate | 014-part-gallery-pictures | Written guides, version checks, a release diff report and the planned-list gate keep the folder true across code changes and newer HolyArrs releases. | Every Verify line in `tasks.md` of 013-maintenance-release-gate passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer
