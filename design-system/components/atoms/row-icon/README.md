---
title: "RowIcon"
description: "A small round icon button on a Library row."
layer: "atoms"
component: "RowIcon"
file: "app/frontend/src/lib/ui/RowIcon.svelte"
---

# RowIcon

A small round icon button for the row actions of a Library list, like choosing a release or deleting.

![RowIcon gallery](row-icon.png)

![RowIcon states](../../../states/atoms/row-icon-states.png)

The states picture shows rest, hover, focused and disabled for the search icon.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `RowIcon` |
| Code | `../../../../app/frontend/src/lib/ui/RowIcon.svelte` |
| Follows | Own design |

## When to use it

Use it at the end of a row where a full button would crowd the text.

A standalone header action uses [IconButton](../icon-button/README.md) instead.

## Anatomy

The part is one 32px round button with a 15px icon. The background stays clear until hover. The label also serves as the hover title.

## Sizes

- The button is 32px square on fine pointers.
- Coarse pointers raise it to 44px square.

## States

- Hover adds a faint fill and the full text colour.
- Disabled fades the button to 30 percent.

## Keyboard and screen reader

The part is a native button and needs no key code. Readers hear the `label` as the button name. A separate `title` can override the hover words. The ring around it is the shared focus token.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `label` | `string` | Yes | none |
| `title` | inherited | No | none |
| `type` | inherited | No | `'button'` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--radius-scale` | `1` | `1` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/lib/ui/LibraryRow.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- The icon size is fixed at 15px.
