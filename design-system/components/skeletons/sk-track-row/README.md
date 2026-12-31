---
title: "SkTrackRow"
description: "A loading stand-in for a track or episode row."
layer: "skeletons"
component: "SkTrackRow"
file: "app/frontend/src/lib/ui/sk/SkTrackRow.svelte"
---

# SkTrackRow

A loading stand-in for a track or episode row, with a chosen height and two text lines.

![SkTrackRow gallery](sk-track-row.png)

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Single part |
| Svelte component | `SkTrackRow` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkTrackRow.svelte` |
| Follows | Own design |

## When to use it

Use it in a track list or an episode list while rows load.

## Anatomy

- A row with a number line, a title line and a duration line.
- The duration line sits at the far end like the real column.

## States

- The height prop matches the real row height.
- Rows take the shared `.sk` shimmer of `app/frontend/src/lib/core/tokens.css`.
- Reduced motion keeps a still tinted tile instead of the sweep.

## Keyboard and screen reader

- The stand-in is aria-hidden and takes no focus.
- The spoken state comes from Silhouette with aria-busy or Orbit with `role="status"`, never from this row.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `height` | `number` | No | `48` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/GlassDropdown.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- A hairline border separates the rows like the real list.
