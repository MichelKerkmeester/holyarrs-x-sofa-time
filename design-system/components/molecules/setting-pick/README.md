---
title: "SettingPick"
description: "The menu picker of a Settings row: the chosen word and a chevron."
layer: "molecules"
component: "SettingPick"
file: "app/frontend/src/lib/ui/SettingPick.svelte"
---

# SettingPick

A button that shows the chosen word with a chevron and opens the choices in a menu.

![SettingPick gallery](setting-pick.png)

![SettingPick states](../../../states/molecules/setting-pick-states.png)

The states picture shows rest and hover for the pick trigger.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Compound part |
| Svelte component | `SettingPick` |
| Code | `../../../../app/frontend/src/lib/ui/SettingPick.svelte` |
| Follows | Own design |

## When to use it

Use it as the control of a settings row that picks one value from a list. The row around it comes from [setting-row](../setting-row/README.md).

## Anatomy

The part is a menu trigger that shows the chosen word and a chevron. The choices open in a menu below.

## Sizes

The trigger is 34 pixels tall, and the menu width defaults to 220 pixels. The trigger caps at 55 percent of the row width.

## States

- Hover and the open state paint a soft background behind the trigger.
- A long chosen word cuts off with dots.
- Touch screens raise the trigger to 44 pixels.

## Keyboard and screen reader

The keyboard handling lives in the menu, not here. The trigger opens the menu with Enter, Space or the arrow keys, and the menu moves focus into its entries. The trigger reports its expanded state.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `text` | `string` | Yes | none |
| `items` | `MenuItem[]` | Yes | none |
| `width` | `number` | No | `220` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/DetailsSourceRow.svelte`
- `app/frontend/src/lib/discover/SeasonFoldersRow.svelte`
- `app/frontend/src/lib/discover/SeasonPacksRow.svelte`
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The `label` prop names the menu, and `text` is the visible chosen word.
