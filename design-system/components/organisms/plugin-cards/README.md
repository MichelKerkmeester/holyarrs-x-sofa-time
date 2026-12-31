---
title: "PluginCards"
description: "Cards from plugins, drawn from plain data."
layer: "organisms"
component: "PluginCards"
file: "app/frontend/src/lib/ui/PluginCards.svelte"
---

# PluginCards

Cards that plugins contribute, drawn by the app from plain data rather than plugin markup.

![PluginCards gallery](plugin-cards.png)

![PluginCards states](../../../states/organisms/plugin-cards-states.png)

The states picture shows rest, hover and focused on a card. The phone views show rest and focused.

| Fact | Value |
|------|-------|
| Layer | Organism |
| Kind | Single part |
| Svelte component | `PluginCards` |
| Code | `../../../../app/frontend/src/lib/ui/PluginCards.svelte` |
| Follows | Own design |

## When to use it

Use it where a home widget or a title page section comes from a plugin.

## Anatomy

- A grid of cards, each a section labelled by its title.
- Rows are plain text, links or figure rows with a large value.
- A sub line can sit under a row.

## States

- External links open in a new tab with an arrow icon and a spoken host name.
- Figure type shrinks on narrow screens and narrow home columns.
- Forced colors get a plain border on each card.

## Behaviour

Nothing renders when the cards list is empty. Links come from the card data, checked by the card link helper.

## Keyboard and screen reader

- Each card is a section with its title as the label and an h2.
- Links are ordinary links with a visible focus ring.
- The part adds no keys of its own.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `cards` | `PluginCard[]` | Yes | none |
| `testid` | `string` | No | `'plugin-cards'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-display` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Display', ui-sans-serif, system-ui, sans-serif` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--r-modal` | `calc(20px * var(--radius-scale))` | `calc(20px * var(--radius-scale))` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--t-headline` | `600 1rem / 1.35 var(--font-ui)` | `600 1rem / 1.35 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |

Set in the part or at run time: `--drop`, `--edge`, `--sheet-a`, `--sheet-b`
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Card data and link checking live in `plugin-cards.ts`.
- Plugins give plain data. The app draws the markup, never the plugin.
