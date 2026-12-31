---
title: "SkWide"
description: "A loading stand-in for a wide card."
layer: "skeletons"
component: "SkWide"
file: "app/frontend/src/lib/ui/sk/SkWide.svelte"
---

# SkWide

A loading stand-in for a wide card, sized to match the real one, with an optional text line.

![SkWide gallery](sk-wide.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkWide` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkWide.svelte` |
| Follows | Own design |

## When to use it

Use it in a wide row while the real cards load.

## Anatomy

- An art box with the wide ratio of the real card.
- One text line can sit under it.

## States

- The art box carries the `.sk` shimmer from `app/frontend/src/lib/core/tokens.css`.
- Reduced motion replaces the sweep with a still tinted tile.
- The stand-in hides from assistive tech with aria-hidden.

## Behaviour

The box keeps the height of the loaded card, so the row does not jump.

## Keyboard and screen reader

- The stand-in is aria-hidden and takes no focus.
- Silhouette marks the wait with aria-busy, Orbit with `role="status"`. The tile itself says nothing.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `text` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--wide-ratio` | `16 / 9` | `16 / 9` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/sk/SkGrid.svelte`
- `app/frontend/src/lib/ui/sk/SkRail.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- SkGrid and SkRail compose this card for wide rows.
