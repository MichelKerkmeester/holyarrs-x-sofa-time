---
title: "Silhouette"
description: "A wrapper that shows a skeleton while loading and fades content in."
layer: "skeletons"
component: "Silhouette"
file: "app/frontend/src/lib/ui/sk/Silhouette.svelte"
---

# Silhouette

A wrapper that shows its skeleton while loading and fades the real content in once timing rules allow.

![Silhouette gallery](silhouette.png)

![Silhouette states](../../../states/skeletons/silhouette-states.png)

The states picture shows rest and busy, the loaded content and the loading stand-in.

| Fact | Value |
|------|-------|
| Layer | Skeleton |
| Kind | Compound part |
| Svelte component | `Silhouette` |
| Code | `../../../../app/frontend/src/lib/ui/sk/Silhouette.svelte` |
| Follows | Own design |

## When to use it

Use it around a region that has both a skeleton and real content.

## Anatomy

- A wrapper that shows the skeleton snippet while loading.
- A status box can float over it with the ring and a line.
- The children snippet replaces the skeleton once loading ends.

## States

- Quick loads under 150 milliseconds never show the skeleton.
- The ring joins after half a second, and a reassure line after ten seconds.
- A shown skeleton holds for a minimum time, so it never blinks.
- The content fades in over 200 milliseconds, unless motion is reduced.

## Behaviour

Silhouette wraps the `.sk` stand-ins. Their shimmer and colours come from `app/frontend/src/lib/core/tokens.css`, and reduced motion turns the shimmer into a still tinted tile. The wrapper itself carries `aria-busy` and its label while it shows the skeleton.

## Keyboard and screen reader

- The skeleton wrapper carries `aria-busy` and the loading label.
- The ring inside exposes `role="status"` for the spoken word.
- The stand-ins hide with aria-hidden, so only the label is read.
- The retry button is a native button. The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `loading` | `boolean` | Yes | none |
| `skeleton` | `Snippet` | Yes | none |
| `children` | `Snippet` | No | none |
| `status` | `string` | No | `''` |
| `label` | `string` | No | `t('ui.skSilhouette.loading')` |
| `cached` | `boolean` | No | `false` |
| `onretry` | `() => void` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--accent-fill-hover` | `#c42a21` | `#c42a21` |
| `--dur` | `240ms` | `240ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--shadow-card` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 6%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 6%, transparent)` | `0 1px .125rem color-mix(in srgb, var(--shade, #000) 30%, transparent), 0 .25rem .75rem color-mix(in srgb, var(--shade, #000) 28%, transparent), var(--ring-dark)` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--t-callout` | `400 .875rem / 1.4 var(--font-ui)` | `400 .875rem / 1.4 var(--font-ui)` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--text-on-red` | `#ffffff` | `#ffffff` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
No other file imports this part.
<!-- component-pages:where-used:end -->

## Notes for engineers

- Timing rules live in `silhouette.ts` beside the page loader rules.
- The cached prop skips the hold for a warm load.
