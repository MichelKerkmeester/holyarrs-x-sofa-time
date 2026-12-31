---
title: "ActionMenu"
description: "A glass menu trigger, round or pill, that opens a menu of items."
layer: "organisms"
component: "ActionMenu"
file: "app/frontend/src/lib/ui/ActionMenu.svelte"
---

# ActionMenu

A glass trigger button, round or pill, that opens a Menu of items at the top level of the page.

![ActionMenu gallery](action-menu.png)

![ActionMenu states](../../../states/organisms/action-menu-states.png)

The states picture shows rest, hover, open, pressed and focused on the round trigger. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `ActionMenu` |
| Code | `../../../../app/frontend/src/lib/ui/ActionMenu.svelte` |
| Follows | Own design |

## When to use it

Use it for the overflow actions of a card or a hero. The glass trigger stays readable over art.

## Anatomy

- A glass trigger button, round with one icon or a pill with caption and chevron.
- The trigger opens a Menu panel at the top level of the page, so a sticky bar cannot cover it.
- A round trigger shows a tooltip with its label on hover, after a short delay.

## Variants

The more dots icon gives a round trigger by default. Any other icon gives a pill with the caption. The round prop overrides this choice. The caption hides on screens under 360 pixels.

## States

- Hover brightens the glass. Pressed scales the trigger down to 95 percent.
- The open trigger turns white with dark text, so it reads as active.
- Keyboard focus shows a double ring around the trigger.
- Touch screens show no tooltip, and reduced motion drops the press scale.

## Keyboard and screen reader

The trigger is a button that carries aria-haspopup and aria-expanded from Popover. Its accessible name is the label prop.

The caption and tooltip are hidden from assistive tech. Arrow keys, Escape and Tab belong to the Menu inside. This part handles no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `caption` | `string` | No | none |
| `icon` | `IconName` | No | `'more'` |
| `round` | `boolean` | No | none |
| `items` | `MenuItem[]` | Yes | none |
| `width` | `number` | No | `260` |
| `align` | `'start' \| 'end'` | No | `'start'` |
| `open` | `boolean` | No | `$bindable(false)` |
| `panelClass` | `string` | No | `''` |
| `head` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--dur-instant` | `90ms` | `90ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-spring` | `var(--ease-out)` | `var(--ease-out)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--inverse` | `#1d1d1f` | `#f5f5f7` |
| `--inverse-text` | `var(--bg)` | `var(--bg)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/ui/TitleInfoMenu.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick Menu when the trigger sits on a normal surface.
- Pick Popover when the panel holds custom content.
- Pick Sheet for a focused step over the page.
- Pick HoverPreview for a peek that needs no click.
- A menu action that can be taken back offers Undo in its toast, from `toasts.svelte.ts`, not in the menu.
