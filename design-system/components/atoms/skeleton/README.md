---
title: "Skeleton"
description: "Placeholder shapes shown while content loads."
layer: "atoms"
component: "Skeleton"
file: "app/frontend/src/lib/ui/Skeleton.svelte"
---

# Skeleton

One placeholder shape, a line, a block, a poster, a wide box or a circle, shown while content loads.

![Skeleton gallery](skeleton.png)

![Skeleton variants](../../../states/atoms/skeleton-states.png)

The variants picture shows every shape and a stack of three lines.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `Skeleton` |
| Code | `../../../../app/frontend/src/lib/ui/Skeleton.svelte` |
| Follows | Own design |

## When to use it

Use it inside a custom loading layout that the sk parts do not cover.

A whole page that found nothing uses [EmptyState](../../molecules/empty-state/README.md). A failed load uses [LoadError](../../molecules/load-error/README.md).

## Anatomy

The skeleton is one grey shape or a stack of lines. A stack shortens its last line to read like real text. Fixed sizes keep the layout from jumping.

## Variants

- `shape` picks `line`, `block`, `poster`, `wide` or `circle`.
- `lines` above one stacks that many lines.

## Sizes

- `width` and `height` set explicit sizes as CSS lengths.
- A line is 12px tall and a block is 80px tall.

## States

- No input reaches the shape.
- The global `sk` class paints a grey base with a sweeping highlight.
- Reduced motion stops the sweep, on the device or in the app.

## Keyboard and screen reader

Keys leave the shape alone. Every shape stays hidden from readers with `aria-hidden`. Loading must be announced in words by the screen around it.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `shape` | `'line' \| 'block' \| 'poster' \| 'wide' \| 'circle'` | No | `'line'` |
| `width` | `string` | No | none |
| `height` | `string` | No | none |
| `lines` | `number` | No | `1` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--poster-ratio` | `2 / 3` | `2 / 3` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--wide-ratio` | `16 / 9` | `16 / 9` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/downloads/HistoryFrame.svelte`
- `app/frontend/src/lib/health/HealthSections.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/FileCheck.svelte`
- `app/frontend/src/lib/mediafiles/LibraryCards.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/ReleaseList.svelte`
- `app/frontend/src/lib/mediafiles/RenamePreview.svelte`
- `app/frontend/src/lib/mediafiles/TidyFolders.svelte`
- `app/frontend/src/lib/shows/SeasonFolds.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/shows/ShowSeasons.svelte`
- `app/frontend/src/lib/ui/TitleCast.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The sk parts under the ui folder cover common layouts.
