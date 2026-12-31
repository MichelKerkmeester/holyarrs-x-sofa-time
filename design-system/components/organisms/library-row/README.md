---
title: "LibraryRow"
description: "One row of a Library tab: a season of a show or an album of an artist."
layer: "organisms"
component: "LibraryRow"
file: "app/frontend/src/lib/ui/LibraryRow.svelte"
---

# LibraryRow

One Library row for a season or an album, with a cover, a count and actions, opening to its children.

![LibraryRow gallery](library-row.png)

![LibraryRow states](../../../states/organisms/library-row-states.png)

The states picture shows rest, focused and open, with the full, part and none count forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `LibraryRow` |
| Code | `../../../../app/frontend/src/lib/ui/LibraryRow.svelte` |
| Follows | Own design |

## When to use it

Use it for each season of a show or album of an artist in the Library tab.

## Anatomy

- A head row with an optional cover, the name, a note line and a count pill.
- A main button toggles the open body with the children snippet.
- Icon actions sit at the end, or move into one menu on phones.

## Variants

- The count pill takes a tone: full, part or none.
- A slim progress bar can show how much of the row is in the Library.

## States

- The chevron turns when the row opens.
- A dim row marks one that is left out.
- A broken cover image hides itself.
- On phones the icon actions hide and one more menu takes over.

## Behaviour

The open body shows the children snippet under a hairline. The actions list also feeds a Menu, so both stay in step.

## Keyboard and screen reader

- The main button carries aria-expanded for the open state.
- The chevron is hidden from assistive tech.
- The menu keeps the keys of Menu. The row adds none of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `string` | Yes | none |
| `open` | `boolean` | No | `false` |
| `ontoggle` | `() => void` | Yes | none |
| `cover` | `string` | No | none |
| `note` | `Snippet` | No | none |
| `count` | `string` | No | none |
| `countTone` | `'full' \| 'part' \| 'none' \| ''` | No | `''` |
| `pct` | `number \| null` | No | `null` |
| `dim` | `boolean` | No | `false` |
| `lead` | `Snippet` | No | none |
| `notes` | `Snippet` | No | none |
| `extra` | `Snippet` | No | none |
| `actions` | `RowAction[]` | No | `[]` |
| `actionsLabel` | `string` | No | none |
| `testid` | `string` | No | none |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--count-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--count-h` | `1.125rem` | `1.125rem` |
| `--count-pad` | `0 .3125rem` | `0 .3125rem` |
| `--count-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--wait` | `#b25000` | `#ffb340` |
| `--wait-text` | `#8f4000` | `var(--wait)` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- This part renders one row. It does no windowing of its own.
- The actions type exports from the module script for callers.
