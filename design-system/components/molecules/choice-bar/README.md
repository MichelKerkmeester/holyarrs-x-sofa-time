---
title: "ChoiceBar"
description: "A short radio group drawn as pills, with an optional trailing menu."
layer: "molecules"
component: "ChoiceBar"
file: "app/frontend/src/lib/ui/ChoiceBar.svelte"
---

# ChoiceBar

A short radio group drawn as pills, with arrow key support and an optional trailing menu for a custom choice.

![ChoiceBar gallery](choice-bar.png)

![ChoiceBar states](../../../states/molecules/choice-bar-states.png)

The states picture shows rest, hover, focused and chosen, with the fit and custom forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `ChoiceBar` |
| Code | `../../../../app/frontend/src/lib/ui/ChoiceBar.svelte` |
| Follows | Own design |

## When to use it

Use it for a pick between three to six named options above a list. A two to four way switch uses [segmented-control](../segmented-control/README.md), and one toggle uses [chip](../chip/README.md).

## Anatomy

The part is a row of pill buttons inside a labelled group. Each pill is a radio, and an optional trailing slot holds a menu for a custom choice.

## Variants

- The `fit` prop shrinks the bar to its content.
- The `more` slot adds a trailing menu, lit when `moreOn` is set.
- The `arrows` prop turns the bar into one tab stop with arrow keys.

## Sizes

Pills are 32 pixels tall, and 44 pixels on touch screens. Under 420 pixels wide they lose padding and drop to a smaller font.

## States

- The chosen pill carries a raised light background.
- Hover brightens an unchosen pill, and a disabled pill keeps the default cursor.
- Focus draws the shared focus ring.

## Behaviour

Arrow keys move the pick only when `arrows` is set, and they wrap at both ends. In a right-to-left language the left and right arrows swap.

## Keyboard and screen reader

The group is a radiogroup named by the `label` prop, and each pill is a radio with `aria-checked`. Without `arrows`, Tab reaches every pill.

With `arrows`, the chosen pill keeps the tab stop and the others leave it. The arrow keys move the pick and the focus.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `options` | `{ value: V; label: string; title?: string }[]` | Yes | none |
| `value` | `V \| null \| undefined` | Yes | none |
| `label` | `string` | Yes | none |
| `onpick` | `(v: V) => void` | Yes | none |
| `disabled` | `boolean` | No | `false` |
| `arrows` | `boolean` | No | `false` |
| `fit` | `boolean` | No | `false` |
| `more` | `Snippet` | No | none |
| `moreOn` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--shade` | `#000` | `#000` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
<!-- component-pages:where-used:end -->
