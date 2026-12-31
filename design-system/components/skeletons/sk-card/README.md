---
title: "SkCard"
description: "A loading stand-in for a poster card."
layer: "skeletons"
component: "SkCard"
file: "app/frontend/src/lib/ui/sk/SkCard.svelte"
---

# SkCard

A loading stand-in for a poster card, with the same poster ratio and optional text lines.

![SkCard gallery](sk-card.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkCard` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkCard.svelte` |
| Follows | Own design |

## When to use it

Use it in a grid while the real cards load.

## Anatomy

- An art box with the poster ratio of the real card.
- Two text lines sit under it when text is on.

## Variants

- The round prop cuts the art into a circle for person tiles.

## States

- The `.sk` class paints its shimmer with the colours of `app/frontend/src/lib/core/tokens.css`.
- Reduced motion swaps the sweep for a still tinted tile.
- The whole stand-in hides from assistive tech with aria-hidden.

## Behaviour

The box keeps the height of the loaded card, so the grid does not jump.

## Keyboard and screen reader

- The stand-in is aria-hidden and takes no focus.
- The spoken loading word comes from Silhouette with aria-busy or Orbit with `role="status"`.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `boolean` | No | `true` |
| `round` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--poster-ratio` | `2 / 3` | `2 / 3` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/ui/sk/SkGrid.svelte`
- `app/frontend/src/lib/ui/sk/SkRail.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- SkGrid and SkRail compose this card for grids and rows.
