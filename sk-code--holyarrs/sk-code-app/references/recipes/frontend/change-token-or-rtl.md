---
title: "Recipe: Change a Token or a Right-to-Left Style"
description: "Copy-ready steps and code to change a design token or a right-to-left style in the HolyArrs web app, with the checks that prove the change."
trigger_phrases:
  - "holyarrs change a design token"
  - "holyarrs right to left rtl style recipe"
  - "holyarrs logical css property recipe"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Change a Token or a Right-to-Left Style

The full rules stand in [ui-tokens-rtl-a11y.md](../../frontend/ui-tokens-rtl-a11y.md). This recipe gives the steps and the code.

---

## 1. OVERVIEW

### Purpose

A reader changes a design token or a right-to-left style through `tokens.css` and logical properties, with the browser checks that prove it.

### When to Use

- A change touches a colour, a size, a duration or a text direction.
- A page hardcodes a value that belongs in `tokens.css`.
- A layout must hold at phone width, in both themes and right to left.

---

## 2. STEPS

1. Find the value in `app/frontend/src/lib/core/tokens.css`. Every value comes from there. Never hardcode a colour, a size or a duration in a page.
   - The type scale stands in the `:root` block. [SOURCE: app/frontend/src/lib/core/tokens.css:42-56]
   - Space uses a 4px grid. [SOURCE: app/frontend/src/lib/core/tokens.css:73-75]
   - `--tap: 44px` is the layout size for a tap target. [SOURCE: app/frontend/src/lib/core/tokens.css:96]
2. Add or change the token in `tokens.css`. Keep the light and the dark palette in step. Light stands under `:root, [data-theme='light']` and dark under `:root[data-theme='dark']`. [SOURCE: app/frontend/src/lib/core/tokens.css:154-161] [SOURCE: app/frontend/src/lib/core/tokens.css:235]
3. Put shared styles in `app/frontend/src/app.css`. It imports `tokens.css` and holds layout and shared parts only. [SOURCE: app/frontend/src/app.css:1-4]
4. Write logical properties first: `margin-inline-start`, `padding-inline`, `inset-inline-start`, `inset-inline-end` and `text-align: start`. The settings rows do this. [SOURCE: app/frontend/src/routes/(frame)/settings-content.css:47-48]

```css
.row {
	margin-inline-start: var(--s-4);
	padding-inline: var(--s-3);
	text-align: start;
}
```

5. Multiply sideways slides and offsets by `--dir`. It is 1 left to right at the root. [SOURCE: app/frontend/src/app.css:6-8] `[dir='rtl']` sets it to -1. [SOURCE: app/frontend/src/app.css:501]

```css
.slide {
	transform: translateX(calc(12px * var(--dir)));
}
```

6. Use `:global([dir='rtl'])` only where a physical flip is needed, such as a fill that grows from the other side. [SOURCE: app/frontend/src/lib/ui/ProgressBar.svelte:35]
7. Check the change in a browser at phone width and in both themes.
8. Run a right-to-left check in Playwright. Set `dir='rtl'` on the root element and call `noSidewaysScroll`. It fails when a page is wider than the screen. [SOURCE: app/tests/helpers/helpers.ts:334-335] The settings layout spec stresses every width and a right-to-left run this way. [SOURCE: app/tests/whole-app/settings-layout.spec.ts:145-157] The pick rules spec sets the direction itself for Arabic. [SOURCE: app/tests/downloads/pick-rules-tags.spec.ts:48-58]

```ts
// app/tests/<module>/<name>.spec.ts
import { test } from '@playwright/test';
import { noSidewaysScroll } from '../helpers/helpers.ts';

test('the page holds right to left', async ({ page }) => {
	await page.goto('/<page>');
	await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
	await noSidewaysScroll(page);
});
```

9. Update `design-system/` and this code skill in the same piece of work when a screen or shared rule changes. Run `node design-system/scripts/check.mjs` from the repository root. [SOURCE: specs/context/decisions/review-notes.md:22]

Before you run the browser checks, read [testing-and-checks.md](../../frontend/testing-and-checks.md). Build the web app first.

---

## 3. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/src/lib/core/tokens.css` lines 42-56, 73-75, 96, 154-161, 235
- `app/frontend/src/app.css` lines 1-4, 6-8, 501
- `app/frontend/src/routes/(frame)/settings-content.css` lines 47-48
- `app/frontend/src/lib/ui/ProgressBar.svelte` line 35
- `app/tests/helpers/helpers.ts` lines 334-335
- `app/tests/whole-app/settings-layout.spec.ts` lines 145-157
- `app/tests/downloads/pick-rules-tags.spec.ts` lines 48-58
- `specs/context/decisions/review-notes.md` line 22
