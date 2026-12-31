---
title: "SettingsGroup"
description: "One group of a title's Settings tab, a heading over a card of rows."
layer: "molecules"
component: "SettingsGroup"
file: "app/frontend/src/lib/ui/SettingsGroup.svelte"
---

# SettingsGroup

A titled group of a title's Settings tab, with a section heading over a card of setting rows.

![SettingsGroup gallery](settings-group.png)

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `SettingsGroup` |
| Code | `../../../../app/frontend/src/lib/ui/SettingsGroup.svelte` |
| Follows | Own design |

## When to use it

Use it to wrap one topic of a title's Settings tab, like naming or danger. A group inside a settings card uses [setting-group](../setting-group/README.md).

## Anatomy

The part is a section with an optional heading over a card. The card holds the rows of the group.

## States

There is nothing to hover or focus here. With `danger` and no title, the heading reads Danger.

## Keyboard and screen reader

No key does anything here, because the part only wraps content. The heading is an `h3`, so it joins the page outline, and the card is plain content.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `string` | No | `''` |
| `danger` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--r-panel` | `calc(16px * var(--radius-scale))` | `calc(16px * var(--radius-scale))` |
| `--surface-1` | `#ffffff` | `#161618` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The heading style matches the library section heading of the title page.
