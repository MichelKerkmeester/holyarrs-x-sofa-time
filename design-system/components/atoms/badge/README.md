---
title: "Badge"
description: "A tiny label chip, drawn as an art pill when placed over artwork."
layer: "atoms"
component: "Badge"
file: "app/frontend/src/lib/ui/Badge.svelte"
---

# Badge

A tiny label chip that switches to a frosted art pill when it sits over artwork.

![Badge gallery](badge.png)

![Badge variants](../../../states/atoms/badge-states.png)

The variants picture shows the surface chip and the art pill, the second on a drawn backdrop.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Compound part |
| Svelte component | `Badge` |
| Code | `../../../../app/frontend/src/lib/ui/Badge.svelte` |
| Follows | Own design |

## When to use it

Use it for a short state word on a card corner or a list row.

A state with a colour and a word uses [StatusPill](../../molecules/status-pill/README.md). A dot without words uses [StatusDot](../status-dot/README.md).

## Anatomy

The badge is one small outlined chip with a single word. Server lines are shown in the picked language before they render.

## Variants

- `on` set to `art` draws the badge as a frosted art pill.
- The default `surface` form draws the outlined chip.

## States

The chip ignores pointer and keys. A `title` adds a hover tooltip with more words.

## Keyboard and screen reader

The chip handles no keys itself. The surface form reads its word as plain text. The art form passes its `title` on as the pill label.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `on` | `'surface' \| 'art'` | No | `'surface'` |
| `title` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line-strong` | `rgb(0 0 0 / 16%)` | `rgb(255 255 255 / 18%)` |
| `--tag-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--tag-h` | `1.25rem` | `1.25rem` |
| `--tag-pad` | `0 .4375rem` | `0 .4375rem` |
| `--tag-r` | `calc(5px * var(--radius-scale))` | `calc(5px * var(--radius-scale))` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/CalListRows.svelte`
- `app/frontend/src/lib/discover/CalTile.svelte`
- `app/frontend/src/lib/discover/ComingSoon.svelte`
- `app/frontend/src/lib/mediafiles/CopyControls.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/plugins/PluginInfo.svelte`
- `app/frontend/src/lib/plugins/RemoteAccess.svelte`
- `app/frontend/src/lib/sources/ExperimentalBadge.svelte`
- `app/frontend/src/lib/ui/PosterCard.svelte`
- `app/frontend/src/lib/ui/WideCard.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/library/copies/+page.svelte`
- `app/frontend/src/routes/library/import-files/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The word runs through `serverWords` first.
