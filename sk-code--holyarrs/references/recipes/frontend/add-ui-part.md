---
title: "Recipe: Add a Shared UI Part"
description: "Copy-ready steps and code to add a shared Svelte part in the HolyArrs web app, with the two-module rule, typed props and the checks that prove it."
trigger_phrases:
  - "holyarrs add a shared ui part"
  - "holyarrs new svelte component in lib ui"
  - "holyarrs reusable component recipe"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Add a Shared UI Part

The folder and border rules stand in [architecture-and-modules.md](../../frontend/architecture-and-modules.md). This recipe gives the steps and the code.

---

## 1. OVERVIEW

### Purpose

A reader adds a shared Svelte part that two or more modules use, with typed props and the design system manifest in step.

### When to Use

- A part of the UI is needed more than once.
- A part in `lib/ui` fails the usage test with fewer than two users.
- A new part must enter the design system manifest and its part page.

---

## 2. STEPS

1. Decide the home of the part. Two or more modules will use it: put it at `app/frontend/src/lib/ui/<Part>.svelte`. One module will use it: put it inside that module's folder instead. `lib/ui` holds only parts used by two or more modules. The test `app/frontend/src/lib/ui/ui-usage.test.ts` counts the modules that import each part and fails a part with fewer than two users. [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:4-16]
2. Name the file PascalCase ending in `.svelte`. Component files start with a capital letter. TypeScript files use lowercase words joined by hyphens. [SOURCE: app/frontend/src/lib/core/structure.test.ts:15-16]
3. Keep the imports small. `lib/ui` imports only `lib/core`. [SOURCE: app/frontend/eslint.config.js:16]
4. Type the props and read them with `$props()`. `Button` does this. [SOURCE: app/frontend/src/lib/ui/Button.svelte:20]
5. Take content as a snippet. Declare `children: Snippet` and render it with `{@render children()}`. [SOURCE: app/frontend/src/lib/ui/Button.svelte:28]
6. Use `$bindable` for state the parent owns. `Sheet` binds `open` this way. [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:35]
7. Derive ids with `$props.id()` for aria wiring. `Sheet` derives its title id and points `aria-labelledby` at it. [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:71] [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:212]
8. Reuse the shared parts where they fit.
   - `Button` for actions. It defaults `type = 'button'` and sets `aria-busy` while busy. [SOURCE: app/frontend/src/lib/ui/Button.svelte:20] [SOURCE: app/frontend/src/lib/ui/Button.svelte:31]
   - `Sheet` for a dialog that adapts to a centered box, bottom sheet, drawer or side panel. [SOURCE: app/frontend/src/lib/ui/Sheet.svelte:1]
   - `PageHeader` for a page title with optional subtitle and actions. [SOURCE: app/frontend/src/lib/ui/PageHeader.svelte:2]
   - `EmptyState` for a centered placeholder with icon, text and one optional action. [SOURCE: app/frontend/src/lib/ui/EmptyState.svelte:2]
   - `Field` for a label, an input slot, a hint and an error text. [SOURCE: app/frontend/src/lib/ui/Field.svelte:2]
   - `SettingsCard` for a titled settings panel with an optional collapsible Advanced section. [SOURCE: app/frontend/src/lib/ui/SettingsCard.svelte:1]
   - `Badge` for a tiny label chip. [SOURCE: app/frontend/src/lib/ui/Badge.svelte:2]
9. Put new app text in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, not in the part itself. [SOURCE: AGENTS.md:15]
10. Run the checks. `npm --prefix app/frontend run test` runs the Vitest node tests, including `ui-usage.test.ts`. Vitest runs the `*.test.ts` files under `src` in a node environment. [SOURCE: app/frontend/vite.config.ts:42-43] [SOURCE: app/frontend/package.json:13] `npm --prefix app/frontend run check` runs svelte-check on the app and on the tests. [SOURCE: app/frontend/package.json:12]
11. Count the users through the route map. `ui-usage.test.ts` reads its graph from `app/frontend/src/structure-graph.ts`. [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:2] `ROUTES` there maps a route file to the module whose page it is, for counting who uses a shared part. [SOURCE: app/frontend/src/structure-graph.ts:78-79] A new page counts toward the right module only when its route stands in that map.
12. Update the design system in the same piece of work. Add the part name to the layer table in `design-system/scripts/build-manifest.mjs`. A new part fails with `unknown part <Name>` until that line exists. [SOURCE: design-system/scripts/build-manifest.mjs:22-24] [SOURCE: design-system/scripts/README.md:17] Run `node design-system/scripts/build-manifest.mjs --apply` to regenerate the manifest `design-system/components.json`. [SOURCE: design-system/scripts/README.md:11] Run `node design-system/scripts/component-pages.mjs --apply` to fill the generated blocks of the part pages. [SOURCE: design-system/scripts/README.md:21] Write the hand prose of the part page outside the markers. [SOURCE: design-system/scripts/README.md:29] Run both scripts with `--check` before you commit. [SOURCE: design-system/scripts/README.md:11] [SOURCE: design-system/scripts/README.md:21]

---

## 3. CODE

A part with typed props, a bindable open state and a derived title id follows the patterns of `Button` and `Sheet`.

```svelte
<!-- app/frontend/src/lib/ui/<Part>.svelte -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		open?: boolean;
		children: Snippet;
	};

	let { title, open = $bindable(false), children }: Props = $props();
	const id = $props.id();
</script>

<section aria-labelledby="{id}-t">
	<h2 id="{id}-t">{title}</h2>
	{#if open}
		{@render children()}
	{/if}
</section>
```

---

## 4. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/src/lib/ui/ui-usage.test.ts` lines 2, 4-16
- `app/frontend/src/lib/core/structure.test.ts` lines 15-16
- `app/frontend/eslint.config.js` line 16
- `app/frontend/src/lib/ui/Button.svelte` lines 20, 28, 31
- `app/frontend/src/lib/ui/Sheet.svelte` lines 1, 35, 71, 212
- `app/frontend/src/lib/ui/PageHeader.svelte` line 2
- `app/frontend/src/lib/ui/EmptyState.svelte` line 2
- `app/frontend/src/lib/ui/Field.svelte` line 2
- `app/frontend/src/lib/ui/SettingsCard.svelte` line 1
- `app/frontend/src/lib/ui/Badge.svelte` line 2
- `app/frontend/vite.config.ts` lines 42-43
- `app/frontend/package.json` lines 12-13
- `app/frontend/src/structure-graph.ts` lines 78-79
- `AGENTS.md` line 15
- `design-system/scripts/build-manifest.mjs` lines 22-24
- `design-system/scripts/README.md` lines 11, 17, 21 and 29
