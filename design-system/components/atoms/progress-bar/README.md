---
title: "ProgressBar"
description: "A thin progress bar that turns into a check mark at 100 percent."
layer: "atoms"
component: "ProgressBar"
file: "app/frontend/src/lib/ui/ProgressBar.svelte"
---

# ProgressBar

A thin bar with a progressbar role that fills with the value and draws a check mark at 100.

![ProgressBar gallery](progress-bar.png)

![ProgressBar variants](../../../states/atoms/progress-bar-states.png)

The variants picture shows every tone, both sizes, the art form and the finished check.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `ProgressBar` |
| Code | `../../../../app/frontend/src/lib/ui/ProgressBar.svelte` |
| Follows | Own design |

## When to use it

Use it for a download or a scan that reports a percent.

## Anatomy

The bar is a thin track with a fill that slides in. A tick or a percent word can sit at its end. The fill colour follows the tone.

## Variants

- `tone` picks `accent`, `info`, `ok` or `neutral`.
- `neutral` greys the fill while a library bar fills.
- `on` set to `art` lightens the track over artwork.

## Sizes

- `md` draws a 6px track and is the default.
- `sm` draws a 4px track with a smaller tick.

## States

- The bar is read only.
- At 100 percent the bar shows a check tick.
- The tick pulses once when it appears.
- Bad input counts as zero so the bar never breaks.

## Behaviour

- The fill slides with a transform instead of resizing.
- Right-to-left text grows the fill from the right.

## Keyboard and screen reader

No key changes the bar. The track carries the role `progressbar` with value bounds and the current value.

The label names it through `aria-label`. The value text reads the percent, or Finished at 100. The tick and the percent word stay hidden from readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `value` | `number` | Yes | none |
| `label` | `string` | Yes | none |
| `showValue` | `boolean` | No | `false` |
| `size` | `'sm' \| 'md'` | No | `'md'` |
| `tone` | `'accent' \| 'info' \| 'ok' \| 'neutral'` | No | `'accent'` |
| `on` | `'surface' \| 'art'` | No | `'surface'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent` | `#e5352b` | `#ff453a` |
| `--dur` | `240ms` | `240ms` |
| `--dur-slow` | `360ms` | `360ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--info` | `#0071e3` | `#409cff` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--on-art` | `#fff` | `#fff` |
| `--radius-scale` | `1` | `1` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/mediafiles/ImportProgress.svelte`
- `app/frontend/src/lib/mediafiles/RenamePreview.svelte`
- `app/frontend/src/lib/ui/LibraryRow.svelte`
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/StatusCard.svelte`
- `app/frontend/src/lib/updates/UpdateScreen.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/import/+page.svelte`
- `app/frontend/src/routes/library/missing-subtitles/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The word Finished is the translated key `ui.progressBar.finished`.
