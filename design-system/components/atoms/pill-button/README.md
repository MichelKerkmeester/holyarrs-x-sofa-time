---
title: "PillButton"
description: "The pill button of a Library tab, primary or plain, regular or small."
layer: "atoms"
component: "PillButton"
file: "app/frontend/src/lib/ui/PillButton.svelte"
---

# PillButton

The rounded pill button of a Library tab, for actions like searching now or adding a version.

![PillButton gallery](pill-button.png)

![PillButton states](../../../states/atoms/pill-button-states.png)

The states picture shows rest, hover, focused and disabled, with the primary and small forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `PillButton` |
| Code | `../../../../app/frontend/src/lib/ui/PillButton.svelte` |
| Follows | Own design |

## When to use it

Use it in the tab bar of a title page, not in a form footer.

A form footer action uses [Button](../button/README.md) instead.

## Anatomy

The pill holds an optional icon and a text run. It renders as a button or as a link when given an href.

## Variants

- `primary` inverts the pill to a dark fill with light text.
- `small` tightens the padding and drops the font size.

## Sizes

- The regular pill stands 36px tall with a 16px icon.
- The small pill keeps 36px but uses a 15px icon.

## States

- Hover brightens the pill while it is enabled.
- Disabled fades the pill to half opacity.
- Coarse pointers raise the pill to 40px tall.

## Keyboard and screen reader

Enter and Space need no extra key handling here. A visible ring marks keyboard focus. The link form keeps only the click handler and test id.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `primary` | `boolean` | No | `false` |
| `small` | `boolean` | No | `false` |
| `icon` | `IconName` | No | none |
| `href` | `string` | No | none |
| `download` | `boolean` | No | none |
| `type` | inherited | No | `'button'` |
| `children` | `Snippet` | Yes | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--r-btn` | `calc(10px * var(--radius-scale))` | `calc(10px * var(--radius-scale))` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/downloads/HistoryTimeline.svelte`
- `app/frontend/src/lib/mediafiles/SavedTrailerRow.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The `download` prop marks the link as a download.
