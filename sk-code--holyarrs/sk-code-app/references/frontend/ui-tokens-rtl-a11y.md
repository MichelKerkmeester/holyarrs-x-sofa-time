---
title: "HolyArrs UI Tokens, Right to Left and Accessibility"
description: "The design tokens, the logical CSS rule, the right-to-left pattern, the accessibility checks and the design system companion folder for HolyArrs 1.4.26."
trigger_phrases:
  - "holyarrs frontend tokens rtl accessibility"
  - "holyarrs design tokens css"
  - "holyarrs right to left styles"
  - "holyarrs axe wcag checks"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# UI Tokens, Right to Left and Accessibility

Open this when a change touches colours, spacing, direction or accessibility.

---

## 1. OVERVIEW

### Purpose

A reader can change a token or a direction style and prove it in both themes and both directions. The accessibility checks that guard the change are named with their commands.

### When to Use

- A change touches a colour, a size, a duration or a text direction.
- An accessibility or right-to-left check must be added or run.

---

## 2. TOKENS

Every value comes from `app/frontend/src/lib/core/tokens.css`. Do not hardcode a colour, a size or a duration in a page.

- The type scale stands in the `:root` block. [SOURCE: app/frontend/src/lib/core/tokens.css:42-56]
- Space uses a 4px grid. [SOURCE: app/frontend/src/lib/core/tokens.css:73-75]
- The radius scale rounds every corner at once. [SOURCE: app/frontend/src/lib/core/tokens.css:79-84]
- `--tap: 44px` is the layout size for a tap target. [SOURCE: app/frontend/src/lib/core/tokens.css:96]
- One motion set serves the whole app. Every transition and animation uses these durations. [SOURCE: app/frontend/src/lib/core/tokens.css:107-124]
- Light is the default. The light palette stands under `:root, [data-theme='light']` and the dark palette under `:root[data-theme='dark']`. [SOURCE: app/frontend/src/lib/core/tokens.css:154-161] [SOURCE: app/frontend/src/lib/core/tokens.css:235]

The generated export `design-system/tokens/tokens.json` lists every token with its values per mode and per look. The guide `design-system/guides/tokens.md` explains token use, aliases, look overrides, theme overrides and state hooks. After a change to `tokens.css`, regenerate the export with `node design-system/scripts/tokens-export.mjs --apply` and prove it with `--check` and `node --test design-system/scripts/test_tokens_export.mjs`.

`app/frontend/src/app.css` imports `tokens.css` and holds layout and shared parts only. [SOURCE: app/frontend/src/app.css:1-4]

---

## 3. DIRECTION AND LOGICAL PROPERTIES

The app reads in both directions. Write styles that mirror.

- Use logical properties first: `margin-inline-start`, `padding-inline`, `inset-inline-end` and `text-align: start`. The settings rows do this. [SOURCE: app/frontend/src/routes/(frame)/settings-content.css:47-48]
- `--dir` is 1 left to right and -1 right to left. Sideways slides and offsets multiply by it. [SOURCE: app/frontend/src/app.css:6-8]
- `[dir='rtl']` sets `--dir: -1`. [SOURCE: app/frontend/src/app.css:501]
- Use `:global([dir='rtl'])` only where a physical flip is needed, such as a fill that grows from the other side. [SOURCE: app/frontend/src/lib/ui/ProgressBar.svelte:35]
- Settings pages share one look from `settings-content.css`. Change that file rather than adding a page override. [SOURCE: AGENTS.md:16]

---

## 4. ACCESSIBILITY

- `.sr-only` hides text visually but keeps it for screen readers. [SOURCE: app/frontend/src/app.css:136-145]
- The shared focus ring shows for keyboard users only. [SOURCE: app/frontend/src/app.css:148-162]
- The axe helper scans a settled page against the WCAG A and AA rule tags up to WCAG 2.2 and fails on serious and critical problems. [SOURCE: app/tests/helpers/axe.ts:15-31]
- `noSidewaysScroll` fails when a page is wider than the screen. [SOURCE: app/tests/helpers/helpers.ts:334-335]

---

## 5. RIGHT TO LEFT CHECKS

- The settings layout spec stresses every width from a small phone to 200% zoom and a right-to-left run. [SOURCE: app/tests/whole-app/settings-layout.spec.ts:145-157]
- The pick rules spec runs its card in English, German and Arabic and sets the right-to-left direction itself for Arabic. [SOURCE: app/tests/downloads/pick-rules-tags.spec.ts:48-58]
- A new page needs its own RTL and phone checks. The phone audit coverage test fails until the page stands in `pages` or `notAudited`. [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80]

---

## 6. DESIGN SYSTEM COMPANION

`design-system/` is the companion design folder. Its own docs start at `design-system/README.md` [SOURCE: design-system/README.md:1-3]. This reference cites the upstream source at release 1.4.26. When a screen or shared rule changes, update `design-system/` and this code skill in the same piece of work. The full rule stands in `traps-and-release-moves.md`.

---

## 7. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/src/lib/core/tokens.css` lines 42-56, 73-75, 79-84, 96, 107-124, 154-161, 235
- `app/frontend/src/app.css` lines 1-4, 6-8, 136-145, 148-162, 501
- `app/frontend/src/routes/(frame)/settings-content.css` lines 47-48
- `app/frontend/src/lib/ui/ProgressBar.svelte` line 35
- `app/tests/helpers/axe.ts` lines 15-31
- `app/tests/helpers/helpers.ts` lines 334-335
- `app/tests/whole-app/settings-layout.spec.ts` lines 145-157
- `app/tests/downloads/pick-rules-tags.spec.ts` lines 48-58
- `app/tests/whole-app/phone-audit.spec.ts` lines 30, 70-80
- `design-system/README.md` lines 1-3
- `AGENTS.md` line 16
