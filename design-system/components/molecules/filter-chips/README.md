---
title: "FilterChips"
description: "A small pill group that filters a list, with an optional trailing control."
layer: "molecules"
component: "FilterChips"
file: "app/frontend/src/lib/ui/FilterChips.svelte"
---

# FilterChips

A row of filter pills with an optional trailing control like Expand all.

![FilterChips gallery](filter-chips.png)

![FilterChips states](../../../states/molecules/filter-chips-states.png)

The states picture shows rest, hover, focused and chosen for the row of chips.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `FilterChips` |
| Code | `../../../../app/frontend/src/lib/ui/FilterChips.svelte` |
| Follows | Own design |

## When to use it

Use it above a list that a person can narrow to one state. A single switchable tag uses [chip](../chip/README.md), and a ranked pick uses [segmented-control](../segmented-control/README.md).

## Anatomy

The part is a row of pill buttons with an optional trailing control. The pills sit in a labelled group, and the trailing slot holds things like an expand all button.

## Sizes

Each pill is 32 pixels tall, growing to 44 pixels on touch screens. Under 600 pixels wide they keep a smaller side padding.

## States

- The chosen pill inverts to a dark fill with light text.
- Hover brightens the pill slightly.
- Focus draws the shared focus ring without an outline.

## Behaviour

The pill group renders only when more than one option is passed. With one option or none, only the trailing control shows.

## Keyboard and screen reader

Each pill is a button that reports its pressed state, so the keyboard needs no own handling here. The `label` prop names the group for screen readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `options` | `{ value: T; label: string; testid?: string }[]` | Yes | none |
| `value` | `T` | Yes | none |
| `label` | `string` | Yes | none |
| `onchange` | `(v: T) => void` | Yes | none |
| `end` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
<!-- component-pages:where-used:end -->
