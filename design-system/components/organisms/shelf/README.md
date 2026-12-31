---
title: "Shelf"
description: "A titled horizontal row of cards with paging arrows."
layer: "organisms"
component: "Shelf"
file: "app/frontend/src/lib/ui/Shelf.svelte"
---

# Shelf

A titled horizontal row of cards with paging arrows, a see-all link and lazy mounting near the viewport.

![Shelf gallery](shelf.png)

![Shelf states](../../../states/organisms/shelf-states.png)

The states picture shows rest and hover on the row. The phone views show rest only.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `Shelf` |
| Code | `../../../../app/frontend/src/lib/ui/Shelf.svelte` |
| Follows | Own design |

## When to use it

Use it for each row of cards on a home or title page.

## Anatomy

- A header with the title, an optional subtitle, a see-all link and a tools slot.
- A horizontal row of cards that scrolls, snaps and drags.
- Paging arrows float at both ends of the row.

## Variants

- The whole prop pages by exact card rows and can centre a short row.
- The defer prop shows a sized placeholder until the row nears the viewport.

## States

- The arrows hide at the start and the end of the row, and on touch screens.
- A placeholder keeps the final height while cards are still coming.
- A row whose cards all removed themselves hides completely.

## Behaviour

Deferred rows mount once they are within 1.5 screens of the view or the browser is idle, one row per frame. Cards render in growing chunks as the row scrolls.

## Keyboard and screen reader

- The row is a group labelled by the title.
- One card keeps the tab stop and the arrow keys move between cards, from `rove.ts`.
- The paging arrows stay out of the tab order and disappear on touch.
- The see-all link names the shelf title for screen readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `href` | `string` | No | none |
| `seeAll` | `string` | No | `t('ui.shelf.seeAll')` |
| `subtitle` | `string` | No | none |
| `item` | `string` | No | `'180px'` |
| `anchor` | `string` | No | none |
| `onseeall` | `() => void` | No | none |
| `tools` | `Snippet` | No | none |
| `listKey` | `string` | No | `''` |
| `items` | `readonly T[]` | No | none |
| `card` | `Snippet<[T, number]>` | No | none |
| `key` | `(it: T, i: number) => string \| number` | No | `(_it: T, i: number) => i` |
| `defer` | `boolean` | No | `false` |
| `placeholder` | `'poster' \| 'square' \| 'round' \| 'wide'` | No | `'poster'` |
| `lines` | `1 \| 2` | No | `2` |
| `whole` | `boolean` | No | `false` |
| `centerFew` | `boolean` | No | `false` |
| `waiting` | `boolean` | No | `false` |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-text` | `#cf2c23` | `var(--accent)` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--gutter` | `clamp(1rem, 3vw, 2.5rem)` | `clamp(1rem, 3vw, 2.5rem)` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--shelf-gap` | `1rem` | `1rem` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-title2` | `700 1.375rem / 1.2 var(--font-title, var(--font-display))` | `700 1.375rem / 1.2 var(--font-title, var(--font-display))` |
| `--t-title2-track` | `-0.018em` | `-0.018em` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--art`, `--item`, `--per`, `--text-h`, `--w`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CategoryStrip.svelte`
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/discover/TitleTrailers.svelte`
- `app/frontend/src/lib/discover/TopServicesRow.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/ArtistVideos.svelte`
- `app/frontend/src/lib/music/MusicGenreTiles.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/music/MusicTrendingRows.svelte`
- `app/frontend/src/lib/music/MusicVideoRow.svelte`
- `app/frontend/src/lib/shows/SeasonFolds.svelte`
- `app/frontend/src/lib/ui/TitleCast.svelte`
- `app/frontend/src/lib/ui/TitleReviews.svelte`
- `app/frontend/src/lib/ui/TitleRows.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Row windowing lives in `row-window.ts`. Lazy mounting and near view come from `lazy-art.ts`.
- Drag to scroll comes from `drag-scroll.ts`.
