---
title: "Checklist: frontend change"
description: "Short tick list for a frontend change on the HolyArrs fork at release 1.4.26: thin page, module import, route map, message files, tokens, logical properties and the design system sync rule."
trigger_phrases:
  - "holyarrs frontend change checklist"
  - "holyarrs svelte change tick list"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: frontend change

Tick every box before you call a frontend change done. The references and recipes hold the rules. This list only names them and points to them.

---

## 1. OVERVIEW

### Purpose

One list proves a frontend change complete. It covers the page, the module border, the message files and the style rules a Svelte change touches.

### Usage

Work down the list against the change in front of you. Follow the pointer of an item to its reference or recipe when the item needs steps. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. PAGE AND MODULE

- [ ] The page stays thin. It combines module parts [SOURCE: docs/dev/architecture.md:31-34].
- [ ] Module code is imported through `#lib/<module>/index.ts` [SOURCE: app/frontend/package.json:38-39]. A page may not import past the module index [SOURCE: app/frontend/src/lib/core/structure.test.ts:40-46].
- [ ] Every module folder has an `index.ts` and imports only modules on a lower layer [SOURCE: app/frontend/src/structure-graph.ts:9-33].
- [ ] A new page gets a `ROUTES` row in `structure-graph.ts` [SOURCE: app/frontend/src/structure-graph.ts:78-107].
- [ ] `lib/core` keeps its file cap and tests stay out of the page folders [SOURCE: app/frontend/src/lib/core/structure.test.ts:4-5] [SOURCE: app/frontend/src/lib/core/structure.test.ts:64-93].
- [ ] A part in `lib/ui/` is used by two or more modules [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:4-16].
- [ ] A new page gets a `screenOwners` row [SOURCE: app/backend/internal/core/parts/table_screens.go:10-13]. Run `go test ./app/backend/internal/core/parts`.
- [ ] Page shape: `assets/templates/frontend-route-page.md`. Steps: `references/recipes/frontend/add-a-page.md`.

---

## 3. WORDS AND MESSAGES

- [ ] New app text goes in the English message files under `messages/en/`, not in the page [SOURCE: AGENTS.md:15].
- [ ] `node scripts/page-words.mjs` runs from `app/frontend`. It fails on English typed straight into a page [SOURCE: app/frontend/scripts/page-words.mjs:1-5].
- [ ] Steps: `references/recipes/frontend/add-messages.md` and `references/recipes/add-strings.md`.

---

## 4. STYLE AND DIRECTIONS

- [ ] Every value comes from `tokens.css` [SOURCE: app/frontend/src/lib/core/tokens.css:1-3].
- [ ] Logical properties are used so right-to-left mirrors. `--dir` multiplies the sideways offsets [SOURCE: app/frontend/src/app.css:1-12].
- [ ] Settings pages share one look from `settings-content.css`. That file changes, not a page override [SOURCE: AGENTS.md:16].
- [ ] The screen works in light and dark, on desktop and phone, and right to left [SOURCE: specs/context/decisions/shared-decisions.md:37].
- [ ] When a screen or a rule changes, `design-system/` and this skill are updated in the same piece of work. Run `node design-system/scripts/check.mjs` from the repository root [SOURCE: specs/context/decisions/shared-decisions.md:70].
- [ ] Token and right-to-left steps: `references/recipes/frontend/change-token-or-rtl.md`. Rules: `references/frontend/ui-tokens-rtl-a11y.md`.
