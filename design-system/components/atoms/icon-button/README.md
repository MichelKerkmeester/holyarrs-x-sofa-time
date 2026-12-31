---
title: "IconButton"
description: "A round icon button that renders as a link when given an href."
layer: "atoms"
component: "IconButton"
file: "app/frontend/src/lib/ui/IconButton.svelte"
---

# IconButton

A round button that holds one icon, shows a tooltip with its label and becomes a link when given an href.

![IconButton gallery](icon-button.png)

![IconButton states](../../../states/atoms/icon-button-states.png)

The states picture shows rest, hover, pressed, focused, disabled, chosen and open, plus every look, size and tip side.

| Fact | Value |
|------|-------|
| Layer | Atom |
| Kind | Single part |
| Svelte component | `IconButton` |
| Code | `../../../../app/frontend/src/lib/ui/IconButton.svelte` |
| Follows | Own design |

## When to use it

Use it for a single clear action in a header, a row or a floating bar.

An action with a word uses [Button](../button/README.md). A glass action over art uses [ActionButton](../action-button/README.md).

## Anatomy

The button is a round grid with one icon at its centre. A count bubble can sit at its top corner. A CSS tooltip can hang off any side.

## Variants

- `plain` draws no fill until hover.
- `tinted` keeps a soft surface fill.
- `filled` uses the accent fill with white text.
- `glass` blurs the artwork behind the button.

## Sizes

- `sm` is 32px with a 16px icon.
- `md` is the default at 36px with a 19px icon.
- `lg` is 44px with a 22px icon.
- On a touch screen `sm` and `md` grow to 44px.

## States

- Hover changes the fill of every variant.
- `aria-pressed` or `aria-expanded` fills the button.
- A disabled button fades out.
- A `badge` above 99 shows 99+.

## Behaviour

- The tooltip waits half a second, then fades in.
- Touch screens never show the tooltip.
- The tooltip also shows on keyboard focus.
- `tipSide` picks below, below-end, above or right.
- Right-to-left text mirrors the below-end tooltip.

## Keyboard and screen reader

Tab reaches the part and Enter or Space activates it. The `label` is always read through `aria-label`. The count bubble stays hidden from readers. The focus ring comes from the shared token.

## Properties

<!-- component-pages:properties:start -->
| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `icon` | `IconName` | Yes | none |
| `label` | `string` | Yes | none |
| `variant` | `'plain' \| 'tinted' \| 'filled' \| 'glass'` | No | `'plain'` |
| `size` | `'sm' \| 'md' \| 'lg'` | No | `'md'` |
| `href` | `string` | No | none |
| `badge` | `number` | No | `0` |
| `tooltip` | `boolean` | No | `true` |
| `tipSide` | `'below' \| 'below-end' \| 'above' \| 'right'` | No | `'below'` |
| `type` | inherited | No | `'button'` |
| `class` | inherited | No | `''` |
| `node` | `HTMLElement` | No | `$bindable()` |
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
| Token | Light | Dark |
| --- | --- | --- |
| `--accent-fill` | `#d42d24` | `#d42d24` |
| `--accent-fill-hover` | `#c42a21` | `#c42a21` |
| `--bg` | `#ffffff` | `#0b0b0c` |
| `--count-font` | `600 .6875rem / 1 var(--font-ui)` | `600 .6875rem / 1 var(--font-ui)` |
| `--count-h` | `1.125rem` | `1.125rem` |
| `--count-pad` | `0 .3125rem` | `0 .3125rem` |
| `--count-r` | `var(--r-pill)` | `var(--r-pill)` |
| `--disabled-opacity` | `.6` | `.55` |
| `--dur-fast` | `150ms` | `150ms` |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | `cubic-bezier(.22, 1, .36, 1)` |
| `--focus-ring` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` | `0 0 0 2px var(--bg), 0 0 0 4px color-mix(in srgb, var(--text, #fff) 35%, transparent)` |
| `--on-art` | `#fff` | `#fff` |
| `--on-art-fill` | `rgb(255 255 255 / 16%)` | `rgb(255 255 255 / 16%)` |
| `--on-art-fill-hover` | `rgb(255 255 255 / 28%)` | `rgb(255 255 255 / 28%)` |
| `--on-art-ring` | `rgb(255 255 255 / 22%)` | `rgb(255 255 255 / 22%)` |
| `--r-sm` | `calc(6px * var(--radius-scale))` | `calc(6px * var(--radius-scale))` |
| `--surface-2` | `#f2f2f4` | `#1e1e21` |
| `--surface-3` | `#e9e9ec` | `#2a2a2e` |
| `--t-footnote` | `500 .75rem / 1.3 var(--font-ui)` | `500 .75rem / 1.3 var(--font-ui)` |
| `--text` | `#1d1d1f` | `#f5f5f7` |
| `--text-muted` | `#6e6e73` | `#a1a1a6` |
| `--text-on-red` | `#ffffff` | `#ffffff` |
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
- `app/frontend/src/lib/accounts/LanguagePackNotice.svelte`
- `app/frontend/src/lib/accounts/SigninLoginForm.svelte`
- `app/frontend/src/lib/accounts/SigninPerson.svelte`
- `app/frontend/src/lib/accounts/SigninServerForm.svelte`
- `app/frontend/src/lib/accounts/SigninTheme.svelte`
- `app/frontend/src/lib/accounts/ThemeEditor.svelte`
- `app/frontend/src/lib/discover/CalListRows.svelte`
- `app/frontend/src/lib/discover/CalTile.svelte`
- `app/frontend/src/lib/discover/CatalogFilters.svelte`
- `app/frontend/src/lib/discover/CatalogGrid.svelte`
- `app/frontend/src/lib/discover/MiniMonth.svelte`
- `app/frontend/src/lib/downloads/HistoryPage.svelte`
- `app/frontend/src/lib/downloads/OwnTraits.svelte`
- `app/frontend/src/lib/mediafiles/ImportToolbar.svelte`
- `app/frontend/src/lib/mediafiles/LibraryList.svelte`
- `app/frontend/src/lib/mediafiles/LibrarySelectBar.svelte`
- `app/frontend/src/lib/mediafiles/LibraryToolbar.svelte`
- `app/frontend/src/lib/mediafiles/StorageGroups.svelte`
- `app/frontend/src/lib/migrate/ChooseStep.svelte`
- `app/frontend/src/lib/migrate/ReadSheet.svelte`
- `app/frontend/src/lib/music/ArtistHeroBanner.svelte`
- `app/frontend/src/lib/music/ArtistOverview.svelte`
- `app/frontend/src/lib/music/MusicNewTab.svelte`
- `app/frontend/src/lib/music/MusicTrendingRows.svelte`
- `app/frontend/src/lib/plugins/AddOnHub.svelte`
- `app/frontend/src/lib/plugins/PluginInfo.svelte`
- `app/frontend/src/lib/plugins/RefreshButton.svelte`
- `app/frontend/src/lib/plugins/ScrollRow.svelte`
- `app/frontend/src/lib/plugins/ThemeHub.svelte`
- `app/frontend/src/lib/requests/QualityLines.svelte`
- `app/frontend/src/lib/setup/ConnectServer.svelte`
- `app/frontend/src/lib/setup/DownloadsForm.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/sources/ConnectBridge.svelte`
- `app/frontend/src/lib/subtitles/LanguageWants.svelte`
- `app/frontend/src/lib/ui/GrowCard.svelte`
- `app/frontend/src/lib/ui/Sheet.svelte`
- `app/frontend/src/lib/ui/Shelf.svelte`
- `app/frontend/src/lib/ui/TitleRows.svelte`
- `app/frontend/src/lib/ui/TrailerPlayer.svelte`
- `app/frontend/src/routes/(frame)/Sidebar.svelte`
- `app/frontend/src/routes/(frame)/Theater.svelte`
- `app/frontend/src/routes/(frame)/TopBar.svelte`
- `app/frontend/src/routes/(home)/+page.svelte`
- `app/frontend/src/routes/(home)/DemoHome.svelte`
- `app/frontend/src/routes/add-ons/+page.svelte`
- `app/frontend/src/routes/add-ons/[plugin]/[page]/+page.svelte`
- `app/frontend/src/routes/calendar/+page.svelte`
- `app/frontend/src/routes/dev/ui/+page.svelte`
- `app/frontend/src/routes/explore/+page.svelte`
- `app/frontend/src/routes/invite/[token]/+page.svelte`
- `app/frontend/src/routes/library/+page.svelte`
- `app/frontend/src/routes/library/[id]/albums/[album]/+page.svelte`
- `app/frontend/src/routes/library/stats/+page.svelte`
- `app/frontend/src/routes/login/+page.svelte`
- `app/frontend/src/routes/people/[id]/+page.svelte`
- `app/frontend/src/routes/popular/+page.svelte`
- `app/frontend/src/routes/search/+page.svelte`
- `app/frontend/src/routes/settings/backups/+page.svelte`
- `app/frontend/src/routes/settings/media-servers/+page.svelte`
- `app/frontend/src/routes/settings/pick-rules/[id]/+page.svelte`
- `app/frontend/src/routes/welcome/+page.svelte`
<!-- component-pages:where-used:end -->

## Notes for engineers

- Coarse pointers raise `sm` and `md` to 44px.
- The `node` prop binds the underlying element.
