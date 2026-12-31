---
title: "TitleTabs"
description: "The tab row of a title page."
layer: "molecules"
component: "TitleTabs"
file: "app/frontend/src/lib/ui/TitleTabs.svelte"
---

# TitleTabs

The tab row of a title page that writes the open tab to the address and stays sticky on phones.

![TitleTabs gallery](title-tabs.png)

![TitleTabs states](../../../states/molecules/title-tabs-states.png)

The states picture shows rest, hover, focused and chosen, with the count form on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `TitleTabs` |
| Code | `../../../../app/frontend/src/lib/ui/TitleTabs.svelte` |
| Follows | Own design |

## When to use it

Use it at the top of a title page to switch between its tabs. The blocks below come from [title-section](../title-section/README.md).

## Anatomy

The part is a tab row with one button per tab. A tab can carry a count and an alert mark next to its label.

## States

- The selected tab darkens and keeps an underline.
- A row with one tab or none renders nothing.
- Hover darkens an unselected tab.

## Behaviour

- The open tab is written to the address, so reload and Back land on the same tab.
- The `fallback` tab stays out of the address.
- On phones the row sticks under the top bar while the page scrolls.

## Keyboard and screen reader

The row is a tablist, and each tab is a tab button with `aria-selected`. Only the selected tab is in the tab order.

Arrow keys move the selection and wrap, Home and End jump to the ends, and left and right swap in right-to-left. Focus follows the selection.

An alert tab reads the words needs attention after its mark.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `tabs` | `TitleTabItem[]` | Yes | none |
| `value` | `TitleTab` | Yes | none |
| `onchange` | `(v: TitleTab) => void` | Yes | none |
| `fallback` | `TitleTab` | No | `'overview'` |
| `landing` | `(node: HTMLElement) => void \| { destroy: () => void }` | No | none |
| `testid` | `string` | No | `'own-tabs'` |
| `label` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--tag-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--tag-h` | `1.25rem` | `1.25rem` |
| `--tag-pad` | `0 .4375rem` | `0 .4375rem` |
| `--tag-r` | `calc(5px * var(--radius-scale))` | `calc(5px * var(--radius-scale))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--topbar` | `4.0625rem` | `4.0625rem` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->
