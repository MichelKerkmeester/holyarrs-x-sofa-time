---
title: "StatusLabel"
description: "A row's state as a pill: the shared dot and its words."
layer: "molecules"
component: "StatusLabel"
file: "app/frontend/src/lib/ui/StatusLabel.svelte"
---

# StatusLabel

A pill that pairs the shared status dot with the state words of a row.

![StatusLabel gallery](status-label.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `StatusLabel` |
| Code | `../../../../app/frontend/src/lib/ui/StatusLabel.svelte` |
| Follows | Own design |

## When to use it

Use it in a list row where the state needs words next to the dot. A state without words uses [status-dot](../../atoms/status-dot/README.md), and a card corner uses [card-badges](../card-badges/README.md).

## Anatomy

The part is one pill that pairs the shared status dot with the state words. The words come from the content inside the part.

## States

- The `have` tone colors the pill in the ok color.
- The `downloading` tone uses the info color, and `failed` uses the fail color.
- The `future` tone keeps no fill and draws a thin ring instead.
- Any other tone keeps the neutral pill background.

## Behaviour

The dot pulses when the tone is downloading, and rests otherwise. Reduced motion stops the pulse.

## Keyboard and screen reader

There is no focus and no key handling in this pill. The dot is hidden from screen readers, and the state words are read from the content.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `tone` | `string` | Yes | none |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--info` | `#0071e3` | `#409cff` |
| `--info-text` | `#0068d1` | `var(--info)` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->
