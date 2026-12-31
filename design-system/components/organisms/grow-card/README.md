---
title: "GrowCard"
description: "A hover card that grows out of a poster and plays a trailer after a pause."
layer: "organisms"
component: "GrowCard"
file: "app/frontend/src/lib/ui/GrowCard.svelte"
---

# GrowCard

A card that grows out of a poster or tile on hover and plays a trailer after a short pause.

![GrowCard gallery](grow-card.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `GrowCard` |
| Code | `../../../../app/frontend/src/lib/ui/GrowCard.svelte` |
| Follows | Own design |

## When to use it

Use it on a grid of posters where a hover should reveal more.

## Anatomy

- A fixed card that grows out of its anchor tile with a clip and scale animation.
- A media link with the art, an optional trailer and the title logo or name.
- An info panel with buttons, the title, facts, tags and an optional context line.

## States

- The card stays hidden until it is placed, so it never flashes at the wrong spot.
- The info panel fades in after the grow animation settles.
- The trailer stays faded out for a short hold, so the card settles first.
- Reduced motion skips the grow and shrink animations.

## Behaviour

The card portals to the body, or into an open dialog top layer. Any scroll or resize closes it. A follow bell flips the follow state and reports failures through a toast.

## Keyboard and screen reader

- The card is a group labelled with the preview word and the title.
- Arrow keys pass through to the anchor row. Tab at either end leaves the card.
- Escape closes the card, and inside a dialog it closes only the card.
- The follow bell is a toggle button with aria-pressed.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `anchor` | `HTMLElement` | Yes | none |
| `kind` | `'movie' \| 'show'` | Yes | none |
| `tmdb` | `string` | Yes | none |
| `title` | `string` | Yes | none |
| `href` | `string` | No | none |
| `year` | `number` | No | none |
| `image` | `string \| null` | No | none |
| `logo` | `string \| null` | No | none |
| `lifted` | `boolean` | No | `false` |
| `leaving` | `boolean` | No | `false` |
| `badge` | `Snippet` | No | none |
| `action` | `Snippet` | No | none |
| `onenter` | `() => void` | No | none |
| `onleave` | `() => void` | No | none |
| `onclose` | `(back?: boolean) => void` | Yes | none |
| `ongone` | `() => void` | Yes | none |
| `onmore` | `(from: DOMRect) => void` | No | none |
| `focusIn` | `boolean` | No | `false` |
| `ontab` | `(back: boolean) => void` | No | none |
| `returnTo` | `HTMLElement` | No | none |
| `followId` | `number` | No | none |
| `followTmdb` | `boolean` | No | `false` |
| `context` | `{ text: string; kind: 'house' \| 'why' } \| null` | No | `null` |
| `service` | `{ name: string; logo?: string } \| null` | No | `null` |
| `owned` | `CardOwned \| null` | No | `null` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur` | `240ms` | `240ms` |
| `--dur-fast` | `150ms` | `150ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-display` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--tag-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--tag-h` | `1.25rem` | `1.25rem` |
| `--tag-pad` | `0 .4375rem` | `0 .4375rem` |
| `--tag-r` | `calc(5px * var(--radius-scale))` | `calc(5px * var(--radius-scale))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--wide-ratio` | `16 / 9` | `16 / 9` |

Set in the part or at run time: `--grow-shadow`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick HoverPreview when a smaller card fits the row better.
- Pick Popover for a panel that opens on click.
- Placement and timing live in `grow.ts` and `grow-lines.ts`.
