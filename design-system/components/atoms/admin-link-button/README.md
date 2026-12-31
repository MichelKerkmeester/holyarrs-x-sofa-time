---
title: "AdminLinkButton"
description: "A link styled as a button, with variants and sizes."
layer: "atoms"
component: "AdminLinkButton"
file: "app/frontend/src/lib/ui/AdminLinkButton.svelte"
---

# AdminLinkButton

An anchor that looks and behaves like a Button, for admin links that must navigate.

![AdminLinkButton gallery](admin-link-button.png)

![AdminLinkButton states](../../../states/atoms/admin-link-button-states.png)

The states picture shows rest, hover, pressed and focused, with every variant and size on its own row.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `AdminLinkButton` |
| Code | `../../../../app/frontend/src/lib/ui/AdminLinkButton.svelte` |
| Follows | Own design |

## When to use it

Use it when the action opens another page and the row already holds real buttons.

A click that changes data uses [Button](../button/README.md) instead.

## Anatomy

The part is one anchor with an optional icon and a text span. The icon size follows the button size.

## Variants

- `primary` fills with the accent colour and white text.
- `secondary` uses the second surface colour and is the default.
- `plain` draws no fill and uses the accent text colour.
- `destructive` tints the fail colour behind fail text.

## Sizes

- `lg` stands 44px tall and draws a 20px icon.
- `md` is the default, 36px tall with an 18px icon.
- `sm` stands 30px tall and draws a 16px icon.

## States

- Hover changes the fill of `primary`, `secondary` and `plain`.
- The shared token draws the focus ring.
- Coarse pointers raise every size to 44px tall.
- Narrow screens grow `sm` to 36px tall.

## Keyboard and screen reader

The part is a plain link, so Enter follows it and Tab reaches it.

It keeps the link role and adds no aria of its own. The icon stays hidden from readers because it carries no label.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `href` | `string` | Yes | none |
| `variant` | `'primary' \| 'secondary' \| 'plain' \| 'destructive'` | No | `'secondary'` |
| `size` | `'lg' \| 'md' \| 'sm'` | No | `'md'` |
| `icon` | `IconName` | No | none |
| `children` | `Snippet` | Yes | none |
| `class` | inherited | No | `''` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--accent-fill-hover` | `#c42a21` | `#c42a21` |
| `--accent-soft` | `rgb(229 53 43 / 10%)` | `rgb(255 69 58 / 16%)` |
| `--accent-text` | `#cf2c23` | `var(--accent)` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--fail` | `#d70015` | `#ff6961` |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--t-subhead` | `500 .8125rem / 1.35 var(--font-ui)` | `500 .8125rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-on-red` | `#ffffff` | `#ffffff` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/routes/settings/api/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/move/+page.svelte`
- `app/frontend/src/routes/settings/this-app/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The shared press action scales the link while held.
- Long labels ellipsize inside the text span.
