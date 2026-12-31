---
title: "HoverPreview"
description: "A small floating preview card shown on hover."
layer: "organisms"
component: "HoverPreview"
file: "app/frontend/src/lib/ui/HoverPreview.svelte"
---

# HoverPreview

A small floating card that appears on hover near its anchor, with art, facts and an optional trailer.

![HoverPreview gallery](hover-preview.png)

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `HoverPreview` |
| Code | `../../../../app/frontend/src/lib/ui/HoverPreview.svelte` |
| Follows | Own design |

## When to use it

Use it on a dense row where a full grow card would cover too much.

## Anatomy

- A fixed card that portals to the body, so no parent can clip it.
- A media link with the art and an optional looping trailer.
- A body row with the title link, a facts line and an action snippet.

## States

- The card scales open from the anchor centre with a spring ease.
- New details re-place the card, because the facts line changes its height.
- Reduced motion skips the open animation.

## Behaviour

Any scroll or resize closes the card, because it sits fixed over the page. Escape closes it too. The trailer loads only when autoplay is allowed.

## Keyboard and screen reader

- Escape closes the card through the window key handler.
- The media link stays out of the tab order and carries aria-hidden.
- The title link in the body is the real link, with a focus ring.
- The card is a group labelled with the preview word and the title.
- The part adds no arrow keys of its own.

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
| `badge` | `Snippet` | No | none |
| `action` | `Snippet` | No | none |
| `onenter` | `() => void` | No | none |
| `onleave` | `() => void` | No | none |
| `onclose` | `() => void` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--dur` | `240ms` | `240ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-spring` | `var(--ease-out)` | `var(--ease-out)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--shadow-modal` | `0 1.5rem 4rem color-mix(in srgb, var(--shade, #000) 24%, transparent)` | `0 1.5rem 4rem color-mix(in srgb, var(--shade, #000) 56%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--from`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/WideCard.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Pick GrowCard when the preview should grow out of the tile.
- Pick Popover for a panel that opens on click.
- Pick Sheet for a focused step.
- Pick Menu for a list of actions.
- Placement maths lives in `trailer.ts` beside the player helpers.
