---
title: "ArtPlaceholder"
description: "A generated stand-in tile with initials, shown when art is missing."
layer: "atoms"
component: "ArtPlaceholder"
file: "app/frontend/src/lib/ui/ArtPlaceholder.svelte"
---

# ArtPlaceholder

A tile generated from a name, with initials and a hue, shown while art loads or when it is missing.

![ArtPlaceholder gallery](art-placeholder.png)

![ArtPlaceholder states](../../../states/atoms/art-placeholder-states.png)

The states picture shows rest and busy for the poster shape, with every shape on its own row.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `ArtPlaceholder` |
| Code | `../../../../app/frontend/src/lib/ui/ArtPlaceholder.svelte` |
| Follows | Own design |

## When to use it

Use it wherever a poster, circle or wide tile has no image yet.

## Anatomy

The tile draws up to two initials over a colour gradient. The name picks the hue, so the same name keeps the same colour. The letters scale with the tile through a size container.

## Variants

- `shape` sets `circle`, `square`, `poster` or `wide`.
- `inline` lets the tile sit in flow with a fixed aspect ratio.
- `color` tints the gradient and picks dark or light letters.

## States

- The placeholder never reacts to pointer or keys.
- `loading` adds a soft sweep that shows art is on its way.
- The sweep pauses while the tile is off screen.
- Reduced motion stops the sweep.

## Keyboard and screen reader

No key does anything inside the tile. The tile is always hidden from readers with `aria-hidden`. A nearby word must name the title, because the initials carry no meaning for them.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `name` | `string` | Yes | none |
| `shape` | `'circle' \| 'square' \| 'poster' \| 'wide'` | No | `'square'` |
| `loading` | `boolean` | No | `false` |
| `inline` | `boolean` | No | `false` |
| `size` | `string` | No | none |
| `color` | `string \| null` | No | `null` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |

Set in the part or at run time: `--c`, `--h`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/core/art-placeholder.test.ts`
- `app/frontend/src/lib/discover/CalThumb.svelte`
- `app/frontend/src/lib/discover/CalTile.svelte`
- `app/frontend/src/lib/discover/GlassDropdown.svelte`
- `app/frontend/src/lib/discover/TitleTrailers.svelte`
- `app/frontend/src/lib/mediafiles/LibraryPoster.svelte`
- `app/frontend/src/lib/music/ArtistAbout.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/ArtistTopSongs.svelte`
- `app/frontend/src/lib/music/MusicTrendingRows.svelte`
- `app/frontend/src/lib/shows/SeasonFolds.svelte`
- `app/frontend/src/lib/ui/Avatar.svelte`
- `app/frontend/src/lib/ui/Billboard.svelte`
- `app/frontend/src/lib/ui/PersonCircle.svelte`
- `app/frontend/src/lib/ui/Poster.svelte`
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- A lone number stays whole, so a year reads as a year.
- The hue comes from a hash of the lowercased name.
