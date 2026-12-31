---
title: "KeepTick"
description: "The keep-up-to-date tick box of a season, episode or album."
layer: "atoms"
component: "KeepTick"
file: "app/frontend/src/lib/ui/KeepTick.svelte"
---

# KeepTick

A tick box with three looks, off, on and partly on, for keeping a season or an album up to date.

![KeepTick gallery](keep-tick.png)

![KeepTick states](../../../states/atoms/keep-tick-states.png)

The states picture shows rest, focused, disabled and chosen, with every look and the small form on its own row.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `KeepTick` |
| Code | `../../../../app/frontend/src/lib/ui/KeepTick.svelte` |
| Follows | Own design |

## When to use it

Use it on a row of a show, a season or an artist where tracking can be partial.

## Anatomy

The tick is a small square button with one icon inside. The icon is a check or a dash. A coarse pointer grows the hit area around the box.

## Variants

- `look` set to `on` fills the box with the ok colour.
- `look` set to `part` draws a dash in the ok colour.
- `look` set to `off` draws an empty box.
- `small` shrinks the icon and tightens the radius.

## States

- Disabled fades the box and keeps the default cursor.
- Keyboard focus draws the shared ring.

## Keyboard and screen reader

The part is a native button, so Enter and Space toggle it. `aria-pressed` reads true, false or mixed for the three looks. The `label` names the box through `aria-label`.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `look` | `'on' \| 'off' \| 'part'` | Yes | none |
| `label` | `string` | Yes | none |
| `title` | `string` | No | none |
| `small` | `boolean` | No | `false` |
| `disabled` | `boolean` | No | `false` |
| `onclick` | `(e: MouseEvent) => void` | Yes | none |
| `testid` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--ok` | `#248a3d` | `#2d8449` |
| `--ok-text` | `#1a6e2e` | `#55b074` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The caller passes the click handler as `onclick`.
