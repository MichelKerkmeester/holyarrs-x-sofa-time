---
title: "PosterCard"
description: "A poster tile with art, badges, status and an optional hover preview."
layer: "organisms"
component: "PosterCard"
file: "app/frontend/src/lib/ui/PosterCard.svelte"
---

# PosterCard

A poster tile with art, corner badges, a status line and an optional hover preview card.

![PosterCard gallery](poster-card.png)

![PosterCard states](../../../states/organisms/poster-card-states.png)

The states picture shows rest, hover, pressed and focused on the movie card. The square, round and episode forms sit on their own rows. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `PosterCard` |
| Code | `../../../../app/frontend/src/lib/ui/PosterCard.svelte` |
| Follows | Own design |

## When to use it

Use it for one title in a poster grid. It carries the art, the badges and the status of one title.

## Anatomy

- A link tile with the art box, the title line and an optional subtitle.
- Badges and a status pill sit on the art, with a freshness strip under them.
- A progress bar can sit at the bottom of the art.

## Variants

- Shapes are poster, square and round. Round cuts the art into a circle.
- The typed prop adds the kind word, such as movie or show, before the subtitle.

## States

- A placeholder with the title name shows until the picture loads.
- Pictures load only near the viewport, through the shared lazy art helpers.
- Hover lifts the art and zooms the picture slightly, on fine pointers only.
- A missing picture hides the whole tile when needsArt is set.
- Music tiles try a fallback picture once before they give up.

## Behaviour

The optional preview opens a GrowCard after a short hover pause, or on keyboard focus. It stays shut near the row arrows, during a scroll and while a dialog is open.

## Keyboard and screen reader

- The tile is a link named by the title, with the extra facts as its description.
- Keyboard focus opens the preview, and Tab inside it moves to the next tile.
- The part adds no arrow keys of its own. The row around it does that.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `href` | `string` | No | none |
| `image` | `string \| null` | No | none |
| `subtitle` | `string` | No | none |
| `badges` | `string[]` | No | `[]` |
| `status` | `StatusKind` | No | none |
| `statusLabel` | `string` | No | none |
| `progress` | `number` | No | none |
| `vtName` | `string` | No | none |
| `width` | `string` | No | none |
| `kind` | `'movie' \| 'show' \| 'artist' \| 'episode'` | No | none |
| `typed` | `boolean` | No | `false` |
| `row` | `string` | No | none |
| `owned` | `{ state: 'available' \| 'partial' \| 'downloading' \| 'requested' \| 'declined'; label: string } \| null` | No | none |
| `actionOnHover` | `boolean` | No | `false` |
| `shape` | `'poster' \| 'square' \| 'round'` | No | `'poster'` |
| `preview` | `{ kind: 'movie' \| 'show'; tmdb: string; year?: number; titleId?: number } \| null` | No | none |
| `fresh` | `Fresh \| null` | No | none |
| `music` | `boolean` | No | `false` |
| `action` | `Snippet` | No | none |
| `growAction` | `Snippet` | No | none |
| `followTmdb` | `boolean` | No | `false` |
| `color` | `string \| null` | No | `null` |
| `eager` | `boolean` | No | `false` |
| `high` | `boolean` | No | `false` |
| `fallback` | `string \| null` | No | none |
| `needsArt` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--lift` | `-.1875rem` | `-.1875rem` |
| `--poster-ratio` | `2 / 3` | `2 / 3` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--shadow-card` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 6%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 6%, transparent)` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 30%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 28%, transparent), var(--ring-dark)` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/TopServicesRow.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/music/MusicTrendingRows.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Lazy pictures come from `lazy-art.ts`. A long row windows its cards in `row-window.ts`, not here.
- Preview timing comes from `trailer.ts` and `grow.ts`.
