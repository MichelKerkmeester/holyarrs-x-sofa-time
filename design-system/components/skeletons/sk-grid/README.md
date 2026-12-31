---
title: "SkGrid"
description: "A loading stand-in for a card grid."
layer: "skeletons"
component: "SkGrid"
file: "app/frontend/src/lib/ui/sk/SkGrid.svelte"
---

# SkGrid

A loading stand-in for a card grid, with enough items to fill a tall screen so the page does not jump.

![SkGrid gallery](sk-grid.png)

![SkGrid states](../../../states/skeletons/sk-grid-states.png)

The states picture shows the poster, wide and person grids, each on its own row.

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Compound part |
| Svelte component | `SkGrid` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkGrid.svelte` |
| Follows | Own design |

## When to use it

Use it where a grid of cards is about to load.

## Anatomy

- A grid that copies the column rule of the real grid.
- It fills with card, wide or person stand-ins.

## States

- The count defaults to 18, enough to fill a tall screen.
- Every tile takes the `.sk` shimmer defined in `app/frontend/src/lib/core/tokens.css`.
- With reduced motion the sweep stops and a still tinted tile remains.
- The grid hides from assistive tech with aria-hidden.

## Behaviour

Same columns as the loaded grid, so nothing shifts when data lands.

## Keyboard and screen reader

- The whole grid is aria-hidden and takes no focus.
- A wrapper like Silhouette announces the wait with aria-busy, and Orbit uses `role="status"`.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `'poster' \| 'wide' \| 'person'` | No | `'poster'` |
| `min` | `string` | No | `'150px'` |
| `count` | `number` | No | `18` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--shelf-gap` | `1rem` | `1rem` |

Set in the part or at run time: `--min`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/routes/search/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick SkRail for one shelf row instead of a grid.
