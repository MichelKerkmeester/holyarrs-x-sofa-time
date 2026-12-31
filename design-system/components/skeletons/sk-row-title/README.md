---
title: "SkRowTitle"
description: "A loading stand-in for a shelf heading."
layer: "skeletons"
component: "SkRowTitle"
file: "app/frontend/src/lib/ui/sk/SkRowTitle.svelte"
---

# SkRowTitle

A loading stand-in for a shelf heading, with the same box height as the real heading and an optional subtitle line.

![SkRowTitle gallery](sk-row-title.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkRowTitle` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkRowTitle.svelte` |
| Follows | Own design |

## When to use it

Use it above a row of skeleton cards.

## Anatomy

- A title line with the height of the real shelf heading.
- An optional subtitle line sits under it.

## States

- The box keeps 44 pixels, so the shelf below does not shift.
- Its lines use the `.sk` shimmer from `app/frontend/src/lib/core/tokens.css`.
- Reduced motion turns the sweep into a still tinted tile.

## Keyboard and screen reader

- The stand-in is aria-hidden and takes no focus.
- Announcements belong to the wrapper. Silhouette uses aria-busy, Orbit uses `role="status"`.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `width` | `string` | No | `'180px'` |
| `subtitle` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
This part uses no tokens.
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/ui/sk/SkRail.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- SkRail puts this heading above its row of cards.
