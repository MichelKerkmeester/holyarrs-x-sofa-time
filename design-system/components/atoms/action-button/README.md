---
title: "ActionButton"
description: "A glass action button, round with a hover label or a pill with text."
layer: "atoms"
component: "ActionButton"
file: "app/frontend/src/lib/ui/ActionButton.svelte"
---

# ActionButton

A frosted action button that stays round with a hover label, or turns into a pill with text when it is primary.

![ActionButton gallery](action-button.png)

![ActionButton states](../../../states/atoms/action-button-states.png)

The states picture shows rest, hover, pressed, focused, disabled, busy and chosen, plus both tip positions and the pill form.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `ActionButton` |
| Code | `../../../../app/frontend/src/lib/ui/ActionButton.svelte` |
| Follows | Own design |

## When to use it

Use it for the floating actions of a card or hero, where a round glass button fits the artwork.

Form actions use [Button](../button/README.md) instead. Header icons use [IconButton](../icon-button/README.md).

## Anatomy

The part draws one icon and one word. The round form hides its word until hover or focus. The pill form shows the word beside the icon.

## Variants

- `primary` turns the button into a white pill with dark text.
- `pill` shows the word next to the icon without the white fill.
- `tipAt` opens the hover label below by default or above at the start.

## States

- Hover lightens the glass fill and border.
- Focus draws a dark and white double ring.
- `pressed` fills a round button white through `aria-pressed`.
- `busy` sets `aria-busy` on the button form and pulses it.
- Disabled dims the button and sets a not-allowed cursor.

## Behaviour

The hover label waits half a second before it shows. Touch screens never show it. A link with `target` opens a new tab and sets `rel` to noopener noreferrer.

## Keyboard and screen reader

The part is a native button or link, so Enter and Space work alone. The round form reads its `label` through `aria-label`.

A differing `caption` also sets `aria-label`. The hover label stays hidden from readers.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `glyph` | `Snippet` | No | none |
| `tipAt` | `'below' \| 'above-start'` | No | `'below'` |
| `label` | `string` | Yes | none |
| `caption` | `string` | No | none |
| `href` | `string` | No | none |
| `target` | `'_blank'` | No | none |
| `primary` | `boolean` | No | `false` |
| `pill` | `boolean` | No | `false` |
| `pressed` | `boolean` | No | none |
| `busy` | `boolean` | No | `false` |
| `type` | inherited | No | `'button'` |
| `class` | inherited | No | `''` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--disabled-opacity` | `.6` | `.55` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | `cubic-bezier(.65, 0, .35, 1)` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--inverse` | `#1d1d1f` | `#f5f5f7` |
| `--inverse-text` | `var(--bg)` | `var(--bg)` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--radius-scale` | `1` | `1` |
| `--shade` | `#000` | `#000` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/mediaservers/WatchLinks.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/ui/FollowButton.svelte`
- `app/frontend/src/lib/ui/TitleHero.svelte`
- `app/frontend/src/routes/library/[id]/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/music/album/[mbid]/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- `glyph` replaces the icon with your own snippet.
- `caption` overrides the visible word while `label` names the part.
- The busy pulse stops under reduced motion.
