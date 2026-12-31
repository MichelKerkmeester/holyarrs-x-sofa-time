---
title: "AddChoices"
description: "The option rows of an Add window, with icon, title, description and chevron."
layer: "molecules"
component: "AddChoices"
file: "app/frontend/src/lib/ui/AddChoices.svelte"
---

# AddChoices

The clickable option rows of an Add window, each with an icon, a title, a one-line description and a chevron.

![AddChoices gallery](add-choices.png)

![AddChoices states](../../../states/molecules/add-choices-states.png)

The states picture shows rest, hover, focused and open for the option rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `AddChoices` |
| Code | `../../../../app/frontend/src/lib/ui/AddChoices.svelte` |
| Follows | Own design |

## When to use it

Use it when an Add window offers a short list of things to add, such as plugins or themes. A single toggle uses [chip](../chip/README.md), and a ranked pick uses [choice-bar](../choice-bar/README.md) or [segmented-control](../segmented-control/README.md).

## Anatomy

The part renders one group of rows, and each row is a button.

- A leading icon tile holds the row icon.
- The middle holds a bold title over a muted one-line description.
- A chevron sits at the trailing end.

## Sizes

Rows are at least 60 pixels tall, and 64 pixels on touch screens. The icon tile is 36 pixels square.

## States

- Hover darkens the row background.
- Pressing scales the row down slightly.
- Focus draws a two pixel outline around the row.
- An expanded row keeps a stronger border and the darker background.

## Behaviour

- A row that opens a panel below passes `expanded`, and its chevron turns 90 degrees.
- In a right-to-left language a rule mirrors the closed chevron.
- On narrow screens the description wraps to two lines instead of one.
- Reduced motion removes the transitions and the press scale.

## Keyboard and screen reader

The rows are buttons, so Tab, Enter and Space work with no own key handling. The group carries the `label` prop as its accessible name.

The icon and the chevron are hidden from screen readers. A row announces its expanded state only when the item passes `expanded`.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `items` | `AddChoice[]` | Yes | none |
| `onpick` | `(id: string) => void` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--line` | `rgb(0 0 0 / 8%)` | `rgb(255 255 255 / 9%)` |
| `--line-strong` | `rgb(0 0 0 / 16%)` | `rgb(255 255 255 / 18%)` |
| `--r-card` | `calc(12px * var(--radius-scale))` | `calc(12px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-1` | `#ffffff` | `#161618` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/ThemeAddSheet.svelte`
- `app/frontend/src/lib/plugins/AddSheet.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

The `onpick` callback receives the item id, not the item.
