---
title: "WideCard"
description: "A wide poster card with cover art, badges and a hover grow preview."
layer: "organisms"
component: "WideCard"
file: "app/frontend/src/lib/ui/WideCard.svelte"
---

# WideCard

A wide card with cover art, badges at the top or bottom, a status line and a hover grow preview.

![WideCard gallery](wide-card.png)

![WideCard states](../../../states/organisms/wide-card-states.png)

The states picture shows rest, pressed and focused on the movie card. The show, artist, episode and badges below forms sit on their own rows. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `WideCard` |
| Code | `../../../../app/frontend/src/lib/ui/WideCard.svelte` |
| Follows | Own design |

## When to use it

Use it for one title in a wide row or list.

## Anatomy

- A link tile with a wide art box, the title line and optional subtitle and meta lines.
- Badges sit at the top or the bottom of the art, with a status pill.
- A thin progress line can run along the bottom edge.

## Variants

- The cover prop puts a logo on the art and hides the text under it from screen readers.
- The big prop rounds the art more. An inset picture can float on the art.

## States

- A placeholder shows until the picture loads, and pictures load only near the viewport.
- A broken wide picture falls back to the poster, then to the placeholder.
- A tall poster shows whole over a blurred copy, never cut.
- Hover lifts the art on fine pointers, except in cover mode.
- A missing picture hides the whole tile when needsArt is set.

## Behaviour

The preview opens a GrowCard in cover mode and a HoverPreview otherwise, after a short hover pause or on keyboard focus. It stays shut while dragging, scrolling or while a dialog is open.

## Keyboard and screen reader

- The tile is a link named by the title with its facts.
- In cover mode the visible text hides from screen readers and the label carries the words.
- The progress line is a progressbar with its value exposed.
- Keyboard focus opens the preview, and Tab inside it moves past the card.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | Yes | none |
| `href` | `string` | No | none |
| `image` | `string \| null` | No | none |
| `poster` | `string \| null` | No | none |
| `subtitle` | `string` | No | none |
| `meta` | `string` | No | none |
| `badges` | `string[]` | No | `[]` |
| `status` | `StatusKind` | No | none |
| `statusLabel` | `string` | No | none |
| `progress` | `number` | No | none |
| `vtName` | `string` | No | none |
| `width` | `string` | No | none |
| `kind` | `'movie' \| 'show' \| 'artist' \| 'episode'` | No | none |
| `action` | `Snippet` | No | none |
| `statusTestid` | `string` | No | none |
| `badgesAt` | `'top' \| 'bottom'` | No | `'top'` |
| `preview` | `{ kind: 'movie' \| 'show'; tmdb: string; year?: number; titleId?: number } \| null` | No | none |
| `fresh` | `Fresh \| null` | No | none |
| `owned` | `CardOwned \| null` | No | none |
| `typed` | `boolean` | No | `false` |
| `row` | `string` | No | none |
| `cover` | `boolean` | No | `false` |
| `logo` | `string \| null` | No | none |
| `growAction` | `Snippet` | No | none |
| `onmore` | `(from: DOMRect) => void` | No | none |
| `big` | `boolean` | No | `false` |
| `inset` | `string \| null` | No | none |
| `art` | `CardArtPick` | No | none |
| `growContext` | `{ text: string; kind: 'house' \| 'why' } \| null` | No | `null` |
| `growService` | `{ name: string; logo?: string } \| null` | No | `null` |
| `followTmdb` | `boolean` | No | `false` |
| `needsArt` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent` | `#e5352b` | `#ff453a` |
| `--dur` | `240ms` | `240ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--lift` | `-.1875rem` | `-.1875rem` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--shade` | `#000` | `#000` |
| `--shadow-card` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 6%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 6%, transparent)` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 30%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 28%, transparent), var(--ring-dark)` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--wide-ratio` | `16 / 9` | `16 / 9` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/SearchShowCard.svelte`
- `app/frontend/src/lib/ui/TitleRows.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Lazy pictures come from `lazy-art.ts`. Art picking lives in `card-art.ts`.
- A long row windows its cards in `row-window.ts`, not here.
