---
title: "StatusCard"
description: "The Library tab's status card for a movie, a show and an artist."
layer: "molecules"
component: "StatusCard"
file: "app/frontend/src/lib/ui/StatusCard.svelte"
---

# StatusCard

The status card of a Library tab: what you have, what is happening, a few facts, one bar and the buttons.

![StatusCard gallery](status-card.png)

![StatusCard states](../../../states/molecules/status-card-states.png)

The states picture shows the four kinds, have, downloading, failed and missing, each on its own row.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `StatusCard` |
| Code | `../../../../app/frontend/src/lib/ui/StatusCard.svelte` |
| Follows | Own design |

## When to use it

Use it at the top of the Library tab of a title page. A small state word on a card uses [status-pill](../status-pill/README.md), and a row state uses [status-label](../status-label/README.md).

## Anatomy

The card holds a title line with a status dot, a sub line, a warning and fact chips. A progress bar and an action row can follow. A heading reads Status above the card.

## Variants

The `kind` prop picks have, downloading, failed or missing, and sets the card class and data kind. The `fact` slot replaces the icon of one chip.

## States

- A failed card tints its background with the fail color.
- The warning line shows an alert icon in the fail text color.
- A percent shows the small neutral progress bar under the facts.
- On phones the action buttons share the full width.

## Behaviour

The dot pulses while the kind is downloading. Fact chips cut off with dots when they grow too long.

## Keyboard and screen reader

The card is not interactive, and the buttons come from the `actions` slot. The dot is hidden from screen readers, so the title words carry the state. The progress bar reports its value as a progressbar.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `'have' \| 'downloading' \| 'failed' \| 'missing'` | Yes | none |
| `title` | `string` | Yes | none |
| `sub` | `string` | No | none |
| `pct` | `number \| null` | No | `null` |
| `facts` | `StatusFact[]` | No | `[]` |
| `warn` | `string` | No | none |
| `actions` | `Snippet` | No | none |
| `fact` | `Snippet<[StatusFact]>` | No | none |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/downloads/HistoryTimeline.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The bar label reads Download progress, and the heading word is fixed to Status.
