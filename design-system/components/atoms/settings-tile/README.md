---
title: "SettingsTile"
description: "A small colored square holding a settings icon."
layer: "atoms"
component: "SettingsTile"
file: "app/frontend/src/lib/ui/SettingsTile.svelte"
---

# SettingsTile

A small tinted square that holds one icon, scaled so the padding looks even at every size.

![SettingsTile gallery](settings-tile.png)

![SettingsTile variants](../../../states/atoms/settings-tile-states.png)

The variants picture shows all four sizes.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `SettingsTile` |
| Code | `../../../../app/frontend/src/lib/ui/SettingsTile.svelte` |
| Follows | Own design |

## When to use it

Use it as the icon of a settings category tile.

## Anatomy

The tile is a small rounded square with a white icon. A gradient lightens the top of the square. The tint sets the base colour.

## Variants

- `tint` picks gray, graphite, blue, indigo, purple, pink, red, orange, amber, green or teal.
- Gray is the default.

## Sizes

- `xs` is 20px with a 12px icon.
- `sm` is 24px with a 14px icon.
- `md` is the default at 28px with a 16px icon.
- `lg` is 34px with a 19px icon.

## States

The tile takes no input of its own. Any state belongs to the row around it.

## Keyboard and screen reader

The tile ignores every key. The tile stays hidden from readers with `aria-hidden`. The row around it must name the setting in words.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `tint` | `Tint` | No | `'gray'` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | No | `'md'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--shade` | `#000` | `#000` |
| `--tile` | none | none |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/routes/(home)/HomeOverview.svelte`
- `app/frontend/src/routes/(home)/HomeSystemBoard.svelte`
- `app/frontend/src/routes/settings/+page.svelte`
- `app/frontend/src/routes/settings/[group]/+page.svelte`
- `app/frontend/src/routes/settings/download-apps/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The icon stroke is thicker here than the default.
