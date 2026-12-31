---
title: "Popover"
description: "A button that opens a floating panel kept inside the viewport."
layer: "organisms"
component: "Popover"
file: "app/frontend/src/lib/ui/Popover.svelte"
---

# Popover

A trigger button with a floating panel that places itself to stay inside the viewport.

![Popover gallery](popover.png)

![Popover states](../../../states/organisms/popover-states.png)

The states picture shows rest, hover, open, pressed and focused on the icon trigger. The button, row and plain panel forms sit on their own rows. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Single part |
| Svelte component | `Popover` |
| Code | `../../../../app/frontend/src/lib/ui/Popover.svelte` |
| Follows | Own design |

## When to use it

Use it as the base of menus, pickers and small panels. Menu and ActionMenu build on it.

## Anatomy

- A trigger button with an icon, a text label or a custom snippet.
- A floating panel placed under or above the trigger, kept inside the viewport.
- The panel takes a width prop and scrolls when its content is taller.

## Variants

- The icon variant is a round button with the label as its name and title.
- The button variant shows text and a chevron. The row variant fills its row.
- The beside option opens the panel next to a menu row instead of under the button.

## States

- The trigger shows aria-expanded and takes a pressed look while open.
- The panel flips to the roomier side and keeps 8 pixels from the edges.
- It follows the reading direction and re-places itself on scroll and resize.
- An outside press or a focus move outside closes the panel.

## Behaviour

With portal set, the panel moves to the top level of the page. Inside an open modal it joins the top layer of the dialog.

The panel animates in and out with the shared pop transitions.

## Keyboard and screen reader

- Escape closes the panel and focus returns to the trigger.
- An outside press closes it without moving focus.
- When the panel role is dialog, focus moves to the first focusable element inside.
- The trigger carries aria-haspopup, aria-expanded and aria-controls.
- The part adds no arrow key handling. Menu adds that on top.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `icon` | `IconName` | No | none |
| `text` | `string` | No | none |
| `trigger` | `Snippet` | No | none |
| `variant` | `'icon' \| 'button' \| 'row'` | No | `'icon'` |
| `align` | `'start' \| 'end'` | No | `'start'` |
| `placement` | `'below' \| 'above'` | No | `'below'` |
| `open` | `boolean` | No | `$bindable(false)` |
| `haspopup` | `'dialog' \| 'menu' \| 'listbox'` | No | `'dialog'` |
| `panelRole` | `'dialog' \| 'menu' \| 'none'` | No | `'dialog'` |
| `width` | `number` | No | `240` |
| `children` | `Snippet<[() => void]>` | Yes | none |
| `onopen` | `(panel: HTMLElement) => void` | No | none |
| `ontriggerkey` | `(e: KeyboardEvent) => void` | No | none |
| `tabindex` | `number` | No | none |
| `portal` | `boolean` | No | `false` |
| `panelClass` | `string` | No | `''` |
| `beside` | `() => HTMLElement \| null \| undefined` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--menu-r`, `--tint-bg`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/LanguagePicker.svelte`
- `app/frontend/src/lib/downloads/DlMorePop.svelte`
- `app/frontend/src/lib/health/LogsView.svelte`
- `app/frontend/src/lib/mediafiles/ColumnChooser.svelte`
- `app/frontend/src/lib/mediafiles/LibraryToolbar.svelte`
- `app/frontend/src/lib/setup/FinishSetupCard.svelte`
- `app/frontend/src/lib/ui/Menu.svelte`
- `app/frontend/src/routes/(frame)/SidebarItem.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick Menu for a list of actions with arrow keys.
- Pick ActionMenu for a glass trigger over art.
- Pick Sheet for a modal step that traps focus.
- Pick HoverPreview for a peek that opens on hover alone.
- Placement maths lives in `popover-place.ts`.
