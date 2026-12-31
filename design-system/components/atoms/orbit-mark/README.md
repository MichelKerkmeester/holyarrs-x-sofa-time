---
title: "OrbitMark"
description: "The loading screen's mark with a ring that turns around it."
layer: "atoms"
component: "OrbitMark"
file: "app/frontend/src/lib/ui/OrbitMark.svelte"
---

# OrbitMark

The brand mark with a ring that turns around it, used on the loading screen and the update screen.

![OrbitMark gallery](orbit-mark.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Compound part |
| Svelte component | `OrbitMark` |
| Code | `../../../../app/frontend/src/lib/ui/OrbitMark.svelte` |
| Follows | Own design |

## When to use it

Use it where the whole page waits, not inside a small region.

A region that waits uses [Skeleton](../skeleton/README.md) shapes instead. The full loading screen is [PageLoader](../../organisms/page-loader/README.md).

## Anatomy

The mark sits in a 64px box with a track ring around it. The brand mark breathes at the centre. A second ring turns around the box while loading continues.

## Variants

- `still` stops the ring and the breathing for a screen that has ended.

## States

- Pointer and keys leave the box alone.
- The ring turns and the mark breathes while waiting.
- Reduced motion replaces the turn with a soft pulse.
- Classic controls draw a square track with a running dash.

## Keyboard and screen reader

The box handles no keys. The whole box stays hidden from readers with `aria-hidden`. A waiting screen must announce its state in words elsewhere.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `still` | `boolean` | No | `false` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--logo-ring` | `#e5352b` | `#ff453a` |
| `--logo-track` | `rgb(124 124 128 / 30%)` | `rgb(124 124 128 / 30%)` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/ui/PageLoader.svelte`
- `app/frontend/src/lib/updates/UpdateScreen.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The box and mark sizes come from `loader-mark.ts`.
