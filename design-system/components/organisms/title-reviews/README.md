---
title: "TitleReviews"
description: "A review shelf for a title: score summary, source pills and review cards."
layer: "organisms"
component: "TitleReviews"
file: "app/frontend/src/lib/ui/TitleReviews.svelte"
---

# TitleReviews

A review shelf with a score summary, source pills, sort pills and review cards.

![TitleReviews gallery](title-reviews.png)

![TitleReviews states](../../../states/organisms/title-reviews-states.png)

The states picture shows rest and hover on the movie form. The show form sits on its own row. The phone views show rest only.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Compound part |
| Svelte component | `TitleReviews` |
| Code | `../../../../app/frontend/src/lib/ui/TitleReviews.svelte` |
| Follows | Own design |

## When to use it

Use it in the reviews block of a title page.

## Anatomy

- A shelf of review cards with a score summary in its tools row.
- Source pills and sort pills sit beside the summary.
- A card shows the author, the date, the text and a more button.

## States

- Spoiler text stays blurred behind a warning line until opened.
- Long text clamps at five lines and offers a more button.
- A failed load shows a short note. An empty source keeps its pills.
- The more-reviews card shows a busy state while it loads the next page.

## Behaviour

Changing the source or the sort reloads from page one and cancels the request in flight. The server can switch the source when the asked one has nothing.

## Keyboard and screen reader

- The pills are toggle buttons with aria-pressed in labelled groups.
- The more button opens a sheet with the full review.
- The star glyphs are hidden from assistive tech.
- The shelf and the sheet handle their own keys. This part adds none.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `kind` | `'movie' \| 'show'` | Yes | none |
| `tmdb` | `string \| null \| undefined` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur` | `240ms` | `240ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-spring` | `var(--ease-out)` | `var(--ease-out)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--pill-font` | `600 .75rem / 1 var(--font-ui)` | `600 .75rem / 1 var(--font-ui)` |
| `--pill-h` | `1.5rem` | `1.5rem` |
| `--pill-pad` | `0 .625rem` | `0 .625rem` |
| `--pill-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--r-pill` | `999px` | `999px` |
| `--shadow-lift` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 8%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 14%, transparent)` | `0 .125rem .25rem color-mix(in srgb, var(--shade, #000) 34%, transparent), 0 .75rem 1.75rem color-mix(in srgb, var(--shade, #000) 44%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-body` | `400 .9375rem / 1.5 var(--font-ui)` | `400 .9375rem / 1.5 var(--font-ui)` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--h`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/TitleRows.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Review words and ordering live in `title-reviews.ts`.
- Pages load one at a time through the more-reviews card, not through row windowing.
