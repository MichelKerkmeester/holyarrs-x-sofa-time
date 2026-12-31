---
title: "SettingRow"
description: "One row of a settings page: a label, a short tip and the control."
layer: "molecules"
component: "SettingRow"
file: "app/frontend/src/lib/ui/SettingRow.svelte"
---

# SettingRow

One settings row with a label, a short tip and the control on the right, or under it when wide.

![SettingRow gallery](setting-row.png)

![SettingRow states](../../../states/molecules/setting-row-states.png)

The states picture shows rest, hover, focused and disabled, with the direction, wrap, stack and danger forms on their own rows.

| Fact | Value |
|------|-------|
| Layer | Molecule |
| Kind | Single part |
| Svelte component | `SettingRow` |
| Code | `../../../../app/frontend/src/lib/ui/SettingRow.svelte` |
| Follows | Own design |

## When to use it

Use it for every row of a settings page, so labels and controls line up. The control inside is often [setting-pick](../setting-pick/README.md).

## Anatomy

The row holds a bold label, an optional tip under it and the control on the right. A wide control can move under the label instead.

## Variants

- With `onclick`, the whole row becomes one button.
- The `stack` prop puts the control on its own line under the label.
- The `danger` prop colors the label and the icons in the fail color.
- The `detail` slot adds a small preview under the tip.

## States

- An action row darkens on hover and shows a progress cursor when disabled.
- Focus draws an inset ring inside the row.
- Rows after the first carry a hairline on top.

## Behaviour

The tip cuts to one line with dots, unless `tipWrap` lets it run over several lines. The `dir` prop sets the text direction of the tip.

## Keyboard and screen reader

An action row is a native button, so Tab, Enter and Space work there. A plain row is a div and takes no focus. The label and tip are plain text inside the row.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `label` | `string` | Yes | none |
| `tip` | `string` | No | none |
| `tipWrap` | `boolean` | No | `false` |
| `tipTestid` | `string` | No | none |
| `stack` | `boolean` | No | `false` |
| `danger` | `boolean` | No | `false` |
| `onclick` | `() => void` | No | none |
| `disabled` | `boolean` | No | `false` |
| `title` | `string` | No | none |
| `testid` | `string` | No | none |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | No | none |
| `detail` | `Snippet` | No | none |
| `children` | `Snippet` | No | none |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--fail-text` | `#b3000f` | `var(--fail)` |
| `--font-ui` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` | `'Geist Variable', 'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', ui-sans-serif, system-ui, 'Segoe UI', sans-serif` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/discover/DetailsSourceRow.svelte`
- `app/frontend/src/lib/discover/OwnTitleRow.svelte`
- `app/frontend/src/lib/discover/SearchWordsRow.svelte`
- `app/frontend/src/lib/discover/SeasonFoldersRow.svelte`
- `app/frontend/src/lib/discover/SeasonPacksRow.svelte`
- `app/frontend/src/lib/discover/TitleLeftovers.svelte`
- `app/frontend/src/lib/discover/TitleLibrary.svelte`
- `app/frontend/src/lib/mediafiles/SavedTrailerRow.svelte`
- `app/frontend/src/lib/music/ArtistLibrary.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
<!-- component-pages:where-used:end -->
