---
title: "SkRail"
description: "A loading stand-in for a whole shelf row."
layer: "skeletons"
component: "SkRail"
file: "app/frontend/src/lib/ui/sk/SkRail.svelte"
---

# SkRail

A loading stand-in for a whole shelf row, with a heading placeholder and a row of card placeholders.

![SkRail gallery](sk-rail.png)

![SkRail states](../../../states/skeletons/sk-rail-states.png)

The states picture shows the poster, wide and person rails and the rail without a title.

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Compound part |
| Svelte component | `SkRail` |
| Code | `../../../../app/frontend/src/lib/ui/sk/SkRail.svelte` |
| Follows | Own design |

## When to use it

Use it where a shelf of cards is about to load.

## Anatomy

- An optional heading placeholder above a row of card stand-ins.
- Column widths copy the real shelf, so cards line up once loaded.

## States

- The row clips on the right, so extra cards never add a scrollbar.
- The `.sk` tiles share one sweep from `app/frontend/src/lib/core/tokens.css`.
- Under reduced motion the tiles stay still and tinted.

## Keyboard and screen reader

- The whole rail is aria-hidden and takes no focus.
- The rail itself is silent. Silhouette announces with aria-busy and Orbit with `role="status"`.
- The part handles no keys.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `'poster' \| 'wide' \| 'person'` | No | `'poster'` |
| `item` | `string` | No | none |
| `count` | `number` | No | `8` |
| `title` | `boolean` | No | `true` |
| `titleWidth` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--shelf-gap` | `16px` | `16px` |

Set in the part or at run time: `--item`, `--poster-item`, `--title-item`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick SkGrid for a wrapping grid of cards.
